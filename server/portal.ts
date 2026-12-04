import { randomUUID } from 'node:crypto';
import { budgetSummary, projectProgress } from '../src/gestion/logic';
import { PROGRAMAS, type Programa, type ProjectStatus, type Project, type ProyectoEnPapelera, type Publicacion, type Usuario } from '../src/gestion/types';
import type { ProjectIntervention } from '../src/types/foncodes';
import { borrarImagen, NOMBRE_VALIDO, RUTA_MEDIA } from './media';
import type { Repo } from './repo';
import { HttpError } from './service';

type Body = Record<string, unknown>;
const asBody = (b: unknown): Body => (b && typeof b === 'object' && !Array.isArray(b) ? (b as Body) : {});
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : NaN);

/** Una imagen solo puede ser una ilustración del sitio (/obras/…) o una imagen que subió la API (/api/media/…). */
const RUTA_ILUSTRACION = /^\/obras\/[a-z0-9-]+\.webp$/;
export const rutaDeImagenValida = (r: unknown): r is string =>
  typeof r === 'string' && (RUTA_ILUSTRACION.test(r) || (r.startsWith(RUTA_MEDIA) && NOMBRE_VALIDO.test(r.slice(RUTA_MEDIA.length))));

export const publicacionVacia = (): Publicacion => ({ publicado: false, programa: 'haku_winay', comunidad: '', familias: 0, nucleoEjecutor: '', yachachiq: '', resumen: '', componentes: [] });

/** Lee el cuerpo de la petición. Las imágenes NO se aceptan aquí (solo por la subida): se conservan las que ya tenía. */
export function readPublicacion(raw: unknown, actual: Publicacion): Publicacion {
  const b = asBody(raw);
  const programa = (Object.keys(PROGRAMAS) as Programa[]).find((k) => k === b.programa) ?? ('' as Programa);
  const componentes = (Array.isArray(b.componentes) ? b.componentes : []).map((c) => str(c, 200)).filter(Boolean).slice(0, 12);
  return {
    publicado: b.publicado === true,
    programa,
    comunidad: str(b.comunidad, 120),
    familias: num(b.familias),
    nucleoEjecutor: str(b.nucleoEjecutor, 160),
    yachachiq: str(b.yachachiq, 120),
    resumen: str(b.resumen, 1200),
    componentes,
    portada: actual.portada,
    portadaAntes: actual.portadaAntes,
    portadaAlt: b.portadaAlt === undefined ? actual.portadaAlt : str(b.portadaAlt, 200) || undefined,
  };
}

export function validarPublicacion(p: Publicacion): Record<string, string> {
  const e: Record<string, string> = {};
  if (!p.programa) e.programa = 'Elija el programa.';
  if (!Number.isInteger(p.familias) || p.familias < 0) e.familias = 'Ingrese un número de familias (0 o más).';
  if (p.publicado) {
    if (p.comunidad.length < 3) e.comunidad = 'Ingrese la comunidad.';
    if (p.resumen.length < 20) e.resumen = 'Escriba un resumen de al menos 20 caracteres.';
    if (!p.portada) e.portada = 'Suba una imagen de portada antes de publicar.';
    else if ((p.portadaAlt ?? '').length < 5) e.portadaAlt = 'Describa la imagen para las personas que usan lector de pantalla.';
  }
  return e;
}

const ESTADO_PUBLICO: Record<ProjectStatus, ProjectIntervention['status']> = {
  Planificado: 'En formulación',
  'En ejecución': 'En ejecución',
  Culminado: 'Concluido y liquidado',
  Paralizado: 'En evaluación',
};

export class PortalService {
  constructor(
    private readonly repo: Repo,
    private readonly dirImagenes: string,
  ) {}

  async auditar(actor: Pick<Usuario, 'nombre' | 'usuario'> | string, accion: string, entidad: string, entidadId = '', detalle = '') {
    const usuario = typeof actor === 'string' ? actor : `${actor.nombre} (${actor.usuario})`;
    await this.repo.addAudit({ id: `aud-${randomUUID().slice(0, 8)}`, at: new Date().toISOString(), usuario, accion, entidad, entidadId, detalle });
  }

  private async proyecto(id: string) {
    const p = await this.repo.getProject(id);
    if (!p) throw new HttpError(404, 'El proyecto no existe.');
    return p;
  }

  private async historial(projectId: string, action: string, detail: string) {
    await this.repo.addHistory({ id: `his-${randomUUID().slice(0, 8)}`, at: new Date().toISOString(), projectId, action, detail });
  }

  // ---------- Publicación ----------

  async obtenerPublicacion(projectId: string): Promise<Publicacion> {
    await this.proyecto(projectId);
    return (await this.repo.getPublication(projectId)) ?? publicacionVacia();
  }

  async guardarPublicacion(projectId: string, raw: unknown, actor: Usuario): Promise<Publicacion> {
    const proyecto = await this.proyecto(projectId);
    const actual = (await this.repo.getPublication(projectId)) ?? publicacionVacia();
    const nueva = readPublicacion(raw, actual);
    const errores = validarPublicacion(nueva);
    if (Object.keys(errores).length) throw new HttpError(422, 'Datos no válidos.', errores);
    await this.repo.savePublication(projectId, nueva);
    if (nueva.publicado !== actual.publicado) {
      const accion = nueva.publicado ? 'Obra publicada en el portal' : 'Obra retirada del portal';
      await this.auditar(actor, accion, 'proyecto', projectId, proyecto.name);
      await this.historial(projectId, nueva.publicado ? 'Publicada en el portal' : 'Retirada del portal', proyecto.name);
    } else {
      await this.auditar(actor, 'Publicación editada', 'proyecto', projectId, proyecto.name);
    }
    return nueva;
  }

  /** Guarda la imagen ya procesada (nombre de archivo) como portada o como "antes" de la obra. */
  async asignarImagen(projectId: string, tipo: 'portada' | 'antes', nombreArchivo: string, alt: string | undefined, actor: Usuario): Promise<Publicacion> {
    const proyecto = await this.proyecto(projectId);
    const actual = (await this.repo.getPublication(projectId)) ?? publicacionVacia();
    const ruta = `${RUTA_MEDIA}${nombreArchivo}`;
    const anterior = tipo === 'portada' ? actual.portada : actual.portadaAntes;
    const nueva: Publicacion =
      tipo === 'portada'
        ? { ...actual, portada: ruta, portadaAlt: alt ? str(alt, 200) : actual.portadaAlt }
        : { ...actual, portadaAntes: ruta };
    await this.repo.savePublication(projectId, nueva);
    await borrarImagen(anterior, this.dirImagenes); // la imagen reemplazada se elimina; las ilustraciones del sitio no se tocan
    await this.auditar(actor, tipo === 'portada' ? 'Portada actualizada' : 'Imagen "antes" actualizada', 'proyecto', projectId, proyecto.name);
    return nueva;
  }

  async asignarFotoDeEvidencia(evidenceId: string, nombreArchivo: string, actor: Usuario) {
    const ev = await this.repo.getEvidence(evidenceId);
    if (!ev) throw new HttpError(404, 'La evidencia no existe.');
    await this.repo.setEvidencePhoto(evidenceId, `${RUTA_MEDIA}${nombreArchivo}`);
    await borrarImagen(ev.photo, this.dirImagenes);
    await this.auditar(actor, 'Foto de evidencia agregada', 'evidencia', evidenceId, ev.description.slice(0, 120));
  }

  // ---------- Papelera ----------

  async moverAPapelera(id: string, actor: Usuario) {
    const p = await this.proyecto(id);
    await this.repo.trashProject(id, actor.nombre, new Date().toISOString());
    await this.auditar(actor, 'Proyecto movido a la papelera', 'proyecto', id, `${p.code} · ${p.name}`);
  }

  listarPapelera(): Promise<ProyectoEnPapelera[]> {
    return this.repo.listTrashed();
  }

  async restaurar(id: string, actor: Usuario) {
    const p = await this.repo.getTrashedProject(id);
    if (!p) throw new HttpError(404, 'El proyecto no está en la papelera.');
    await this.repo.restoreProject(id);
    await this.auditar(actor, 'Proyecto restaurado', 'proyecto', id, `${p.code} · ${p.name}`);
  }

  /** Borrado definitivo: solo desde la papelera. Elimina también las imágenes subidas de ese proyecto. */
  async eliminarDefinitivo(id: string, actor: Usuario) {
    const p = await this.repo.getTrashedProject(id);
    if (!p) throw new HttpError(404, 'El proyecto no está en la papelera.');
    const pub = await this.repo.getPublication(id);
    const fotos = await this.repo.listEvidencePhotos(id);
    await this.repo.deleteProject(id);
    for (const ruta of [pub?.portada, pub?.portadaAntes, ...fotos]) await borrarImagen(ruta, this.dirImagenes);
    await this.auditar(actor, 'Proyecto eliminado definitivamente', 'proyecto', id, `${p.code} · ${p.name}`);
  }

  // ---------- Lo que ve el portal público ----------

  async obrasPublicas(): Promise<ProjectIntervention[]> {
    const [estado, pubs] = await Promise.all([this.repo.getState(), this.repo.listPublications()]);
    return estado.projects
      .filter((p: Project) => pubs[p.id]?.publicado)
      .map((p: Project): ProjectIntervention => {
        const pub = pubs[p.id];
        const acts = estado.activities.filter((a) => a.projectId === p.id);
        const partidas = budgetSummary(estado.budget.filter((b) => b.projectId === p.id));
        const evidencias = estado.evidence.filter((e) => e.projectId === p.id);
        const referencial = !!pub.portada && pub.portada.startsWith('/obras/');
        return {
          id: p.id,
          code: p.code,
          name: p.name,
          program: pub.programa,
          department: p.department,
          province: p.province,
          district: p.district,
          community: pub.comunidad,
          budgetSol: p.budget,
          progressPercent: projectProgress(acts),
          status: ESTADO_PUBLICO[p.status],
          beneficiaryFamilies: pub.familias,
          yachachiqLead: pub.yachachiq,
          nucleoEjecutorName: pub.nucleoEjecutor,
          startDate: p.startDate,
          endDate: p.endDate,
          summary: pub.resumen,
          components: pub.componentes,
          image: pub.portada,
          imageAlt: pub.portadaAlt,
          imageBefore: pub.portadaAntes,
          imageReferential: referencial,
          spending: { planned: partidas.planned, executed: partidas.executed },
          verifiedOn: evidencias.map((e) => e.date).sort().at(-1),
          timeline: evidencias.slice(0, 10).map((e) => ({ date: e.date, description: e.description, photo: e.photo })),
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  }
}
