import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, ImagePlus } from 'lucide-react';
import { adminApi, ApiError, MAX_IMAGEN_MB } from '../../api';
import { PROGRAMAS, type Programa, type Project, type Publicacion } from '../../types';
import { Badge, Button, SelectField, TextAreaField, TextField } from '../../ui';

const programas = (Object.keys(PROGRAMAS) as Programa[]).map((k) => ({ value: k, label: PROGRAMAS[k] }));

/** Cómo aparece la obra en el portal público: datos, imágenes y si está publicada o no. Solo para el administrador. */
export const PortalTab: React.FC<{ project: Project }> = ({ project }) => {
  const [pub, setPub] = useState<Publicacion | null>(null);
  const [componentes, setComponentes] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState('');
  const [fallo, setFallo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const cargadoPara = useRef('');

  useEffect(() => {
    let vigente = true;
    cargadoPara.current = project.id;
    adminApi
      .getPublicacion(project.id)
      .then((p) => {
        if (!vigente) return;
        setPub(p);
        setComponentes(p.componentes.join('\n'));
      })
      .catch((e) => vigente && setFallo(e instanceof Error ? e.message : 'No se pudo cargar la publicación.'));
    return () => {
      vigente = false;
    };
  }, [project.id]);

  if (!pub) return fallo ? <p role="alert" className="rounded-lg bg-red-100 border border-red-300 text-red-900 text-sm px-3 py-2">{fallo}</p> : <p className="text-sm text-stone-600">Cargando…</p>;

  const cambiar = <K extends keyof Publicacion>(k: K, v: Publicacion[K]) => setPub({ ...pub, [k]: v });

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrores({});
    setAviso('');
    setFallo('');
    setOcupado(true);
    try {
      const nueva = await adminApi.savePublicacion(project.id, { ...pub, componentes: componentes.split('\n').map((c) => c.trim()).filter(Boolean) });
      setPub(nueva);
      setAviso(nueva.publicado ? 'Guardado. La obra se ve en el portal público.' : 'Guardado. La obra no se muestra en el portal.');
    } catch (err) {
      if (err instanceof ApiError && err.errors) setErrores(err.errors);
      setFallo(err instanceof Error ? err.message : 'No se pudo guardar.');
    } finally {
      setOcupado(false);
    }
  };

  const subir = async (tipo: 'portada' | 'antes', archivo: File | undefined) => {
    if (!archivo) return;
    setErrores({});
    setAviso('');
    setFallo('');
    setOcupado(true);
    try {
      const nueva = await adminApi.subirImagenDeObra(project.id, tipo, archivo, tipo === 'portada' ? pub.portadaAlt : undefined);
      setPub({ ...pub, portada: nueva.portada, portadaAntes: nueva.portadaAntes, portadaAlt: nueva.portadaAlt ?? pub.portadaAlt });
      setAviso(tipo === 'portada' ? 'La portada se actualizó.' : 'La imagen de "antes" se actualizó.');
    } catch (err) {
      setFallo(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setOcupado(false);
    }
  };

  const imagen = (tipo: 'portada' | 'antes', titulo: string, ruta: string | undefined, descripcion: string) => (
    <div className="rounded-xl border border-stone-200 p-3">
      <p className="text-sm font-semibold text-stone-900">{titulo}</p>
      <p className="text-xs text-stone-600">{descripcion}</p>
      <div className="mt-2 aspect-[16/9] rounded-lg bg-stone-100 overflow-hidden flex items-center justify-center">
        {ruta ? <img src={ruta} alt={tipo === 'portada' ? pub.portadaAlt || `Portada de ${project.name}` : `Antes de la obra ${project.name}`} className="w-full h-full object-cover" /> : <span className="text-xs text-stone-600">Sin imagen</span>}
      </div>
      <label className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 cursor-pointer hover:underline">
        <ImagePlus className="w-4 h-4" aria-hidden="true" />
        {ruta ? 'Cambiar imagen' : 'Subir imagen'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={ocupado} onChange={(e) => { void subir(tipo, e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <p className="text-[11px] text-stone-600 mt-1">JPG, PNG o WebP de hasta {MAX_IMAGEN_MB} MB. Se reduce y se le quitan los datos ocultos (como la ubicación).</p>
    </div>
  );

  return (
    <form onSubmit={guardar} noValidate className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Estado en el portal: <Badge tone={pub.publicado ? 'ok' : 'neutral'}>{pub.publicado ? 'Publicada' : 'No publicada'}</Badge>
          </p>
          <p className="text-xs text-stone-600 mt-1">Una obra publicada aparece en el mapa de obras del portal público. El avance y el gasto se toman de este sistema.</p>
        </div>
        {pub.publicado && (
          <a href={`#obra/${project.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-800 hover:underline">
            Ver en el portal <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {aviso && <p role="status" className="rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-sm px-3 py-2">{aviso}</p>}
      {fallo && <p role="alert" className="rounded-lg bg-red-100 border border-red-300 text-red-900 text-sm px-3 py-2">{fallo}</p>}

      <div className="grid md:grid-cols-2 gap-4">
        {imagen('portada', 'Imagen de portada', pub.portada, 'Es la foto que se ve en la tarjeta de la obra.')}
        {imagen('antes', 'Imagen de "antes" (opcional)', pub.portadaAntes, 'Si la sube, la ficha muestra un comparador de antes y después.')}
      </div>
      {errores.portada && <p role="alert" className="text-xs text-red-700">{errores.portada}</p>}
      <TextField id="pub-alt" label="Descripción de la portada (para lectores de pantalla)" value={pub.portadaAlt ?? ''} error={errores.portadaAlt} onChange={(e) => cambiar('portadaAlt', e.target.value)} maxLength={200} hint="Describa lo que se ve, por ejemplo: «Familias junto al nuevo tanque de agua de la comunidad»." />

      <div className="grid md:grid-cols-2 gap-4">
        <SelectField id="pub-programa" label="Programa" value={pub.programa} error={errores.programa} onChange={(e) => cambiar('programa', e.target.value as Programa)} options={programas} />
        <TextField id="pub-comunidad" label="Comunidad" value={pub.comunidad} error={errores.comunidad} onChange={(e) => cambiar('comunidad', e.target.value)} maxLength={120} />
        <TextField id="pub-familias" label="Familias beneficiadas" type="number" min={0} value={Number.isNaN(pub.familias) ? '' : pub.familias} error={errores.familias} onChange={(e) => cambiar('familias', e.target.value === '' ? NaN : Number(e.target.value))} />
        <TextField id="pub-nucleo" label="Núcleo ejecutor" value={pub.nucleoEjecutor} onChange={(e) => cambiar('nucleoEjecutor', e.target.value)} maxLength={160} />
        <TextField id="pub-yachachiq" label="Yachachiq / supervisor a cargo" value={pub.yachachiq} onChange={(e) => cambiar('yachachiq', e.target.value)} maxLength={120} />
      </div>
      <TextAreaField id="pub-resumen" label="Resumen para el público" rows={4} value={pub.resumen} error={errores.resumen} onChange={(e) => cambiar('resumen', e.target.value)} maxLength={1200} hint={`${pub.resumen.length} de 1200 caracteres. Mínimo 20 para publicar.`} />
      <TextAreaField id="pub-componentes" label="Componentes y entregables (uno por línea)" rows={4} value={componentes} onChange={(e) => setComponentes(e.target.value)} />

      <div className="flex items-start gap-3 rounded-xl border border-stone-300 p-4">
        <input id="pub-publicado" type="checkbox" aria-describedby="pub-publicado-ayuda" checked={pub.publicado} onChange={(e) => cambiar('publicado', e.target.checked)} className="mt-0.5 h-4 w-4 accent-red-800" />
        <div>
          <label htmlFor="pub-publicado" className="block text-sm font-semibold text-stone-900 cursor-pointer">Publicar esta obra en el portal público</label>
          <p id="pub-publicado-ayuda" className="text-xs text-stone-600">Requiere portada con descripción, comunidad y un resumen. Puede retirarla cuando quiera, sin borrar nada.</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar cambios'}</Button>
      </div>
    </form>
  );
};
