import { resolve } from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type RequestHandler, type Response } from 'express';
import helmet from 'helmet';
import type { Rol, Usuario } from '../src/gestion/types';
import { AuthService, COOKIE, SESION_HORAS, borrarCookie, leerCookie, ponerCookie } from './auth';
import { MAX_BYTES, NOMBRE_VALIDO, guardarImagen } from './media';
import { PortalService } from './portal';
import type { Repo } from './repo';
import { GestionService, HttpError } from './service';

export interface AppOptions {
  /** Orígenes permitidos para CORS; en desarrollo la web usa el proxy de Vite y no lo necesita. */
  corsOrigins?: string[];
  /** Permite POST /api/demo/reset (restaura los datos de demostración). Solo para el administrador. */
  allowReset?: boolean;
  /** Carpeta donde se guardan las imágenes subidas. */
  dirImagenes?: string;
  /** Marca la cookie de sesión como Secure (actívelo cuando el sitio se sirva por HTTPS). */
  cookieSegura?: boolean;
}

const TODOS: Rol[] = ['administrador', 'jefe_proyecto', 'monitor', 'gerente'];
const ADMIN: Rol[] = ['administrador'];
const GESTION: Rol[] = ['administrador', 'jefe_proyecto'];
const CAMPO: Rol[] = ['administrador', 'jefe_proyecto', 'monitor'];

type Handler = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};
const actor = (res: Response) => res.locals.usuario as Usuario;
const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

export function createApp(repo: Repo, opts: AppOptions = {}) {
  const app = express();
  const svc = new GestionService(repo);
  const dirImagenes = resolve(opts.dirImagenes ?? './uploads');
  const portal = new PortalService(repo, dirImagenes);
  const auth = new AuthService(repo);
  const seguro = opts.cookieSegura ?? false;

  /** Exige sesión iniciada y que el rol esté entre los permitidos. */
  const permitir =
    (...roles: Rol[]): RequestHandler =>
    async (req, res, next) => {
      try {
        const u = await auth.autenticar(leerCookie(req, COOKIE));
        if (!u) throw new HttpError(401, 'Inicie sesión para continuar.');
        if (!roles.includes(u.rol)) throw new HttpError(403, 'No tiene permiso para esta acción.');
        res.locals.usuario = u;
        next();
      } catch (e) {
        next(e);
      }
    };

  /** Cuerpo binario de imágenes (JPG, PNG o WebP) con tope de tamaño. */
  const imagenCruda = express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_BYTES });

  app.disable('x-powered-by');
  // Cabeceras de seguridad (nosniff, HSTS, X-Frame-Options, etc.). La API solo devuelve JSON e imágenes.
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } } }));
  app.use(cors({ origin: opts.corsOrigins ?? false, credentials: true }));
  app.use(express.json({ limit: '100kb' }));

  // Las respuestas de la API no se guardan en caché (las imágenes y la lista pública fijan la suya)
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Defensa contra peticiones entre sitios: si el navegador envía "Origin", debe ser este mismo sitio (o uno permitido)
  app.use((req, _res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) || !req.headers.origin) return next();
    try {
      if (new URL(req.headers.origin).host === req.get('host') || (opts.corsOrigins ?? []).includes(req.headers.origin)) return next();
    } catch {
      /* origen mal formado: se rechaza */
    }
    next(new HttpError(403, 'Origen no permitido.'));
  });

  // ---------- Estado y acceso ----------

  app.get('/api/health', wrap(async (_req, res) => {
    await repo.ping();
    res.json({ status: 'ok', database: 'conectada' });
  }));

  app.post('/api/auth/login', wrap(async (req, res) => {
    const usuario = texto(req.body?.usuario, 40).trim();
    const clave = texto(req.body?.clave, 200);
    if (!usuario || !clave) throw new HttpError(422, 'Ingrese usuario y clave.', { ...(usuario ? {} : { usuario: 'Ingrese el usuario.' }), ...(clave ? {} : { clave: 'Ingrese la clave.' }) });
    try {
      const s = await auth.iniciarSesion(usuario, clave);
      ponerCookie(res, s.token, SESION_HORAS * 3600, seguro);
      await portal.auditar(s.usuario, 'Inicio de sesión', 'sesion');
      res.json({ usuario: s.usuario, expiraEn: s.expiraEn });
    } catch (e) {
      if (e instanceof HttpError) await portal.auditar(`(anónimo: ${usuario.slice(0, 40)})`, e.status === 429 ? 'Cuenta bloqueada por intentos fallidos' : 'Intento de acceso fallido', 'sesion');
      throw e;
    }
  }));

  app.get('/api/auth/yo', permitir(...TODOS), wrap(async (_req, res) => res.json({ usuario: actor(res) })));

  app.post('/api/auth/logout', wrap(async (req, res) => {
    await auth.cerrarSesion(leerCookie(req, COOKIE));
    borrarCookie(res, seguro);
    res.status(204).end();
  }));

  // ---------- Lo público (sin sesión) ----------

  app.get('/api/publico/obras', wrap(async (_req, res) => {
    res.setHeader('Cache-Control', 'public, no-cache'); // el navegador revalida siempre (ETag): lo que se publique o retire se ve de inmediato
    res.json(await portal.obrasPublicas());
  }));

  app.get('/api/media/:archivo', (req, res, next) => {
    const nombre = String(req.params.archivo);
    if (!NOMBRE_VALIDO.test(nombre)) return next(new HttpError(404, 'La imagen no existe.'));
    res.sendFile(nombre, { root: dirImagenes, headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } }, (err) => {
      if (err && !res.headersSent) next(new HttpError(404, 'La imagen no existe.'));
    });
  });

  // ---------- Gestión ----------

  app.get('/api/gestion', permitir(...TODOS), wrap(async (_req, res) => res.json(await svc.getState())));

  // Proyectos
  app.post('/api/proyectos', permitir(...GESTION), wrap(async (req, res) => res.status(201).json(await svc.createProject(req.body))));
  app.put('/api/proyectos/:id', permitir(...GESTION), wrap(async (req, res) => res.json(await svc.updateProject(req.params.id as string, req.body))));
  // Eliminar un proyecto lo manda a la papelera (se puede restaurar); el borrado definitivo se hace desde la papelera
  app.delete('/api/proyectos/:id', permitir(...ADMIN), wrap(async (req, res) => {
    await portal.moverAPapelera(req.params.id as string, actor(res));
    res.status(204).end();
  }));

  // Publicación en el portal
  app.get('/api/proyectos/:id/publicacion', permitir(...GESTION), wrap(async (req, res) => res.json(await portal.obtenerPublicacion(req.params.id as string))));
  app.put('/api/proyectos/:id/publicacion', permitir(...ADMIN), wrap(async (req, res) => res.json(await portal.guardarPublicacion(req.params.id as string, req.body, actor(res)))));
  app.post('/api/proyectos/:id/imagen', permitir(...ADMIN), imagenCruda, wrap(async (req, res) => {
    const tipo = req.query.tipo === 'antes' ? 'antes' : 'portada';
    const archivo = await guardarImagen(req.body, dirImagenes);
    res.status(201).json(await portal.asignarImagen(req.params.id as string, tipo, archivo, texto(req.query.alt, 200) || undefined, actor(res)));
  }));

  // Actividades
  app.post('/api/actividades', permitir(...GESTION), wrap(async (req, res) => res.status(201).json(await svc.createActivity(req.body))));
  app.put('/api/actividades/:id', permitir(...GESTION), wrap(async (req, res) => res.json(await svc.updateActivity(req.params.id as string, req.body))));
  app.patch('/api/actividades/:id/avance', permitir(...CAMPO), wrap(async (req, res) => res.json(await svc.setProgress(req.params.id as string, req.body))));
  app.delete('/api/actividades/:id', permitir(...GESTION), remover((id) => svc.deleteActivity(id)));

  // Presupuesto
  app.post('/api/partidas', permitir(...ADMIN), wrap(async (req, res) => res.status(201).json(await svc.createBudgetEntry(req.body))));
  app.put('/api/partidas/:id', permitir(...ADMIN), wrap(async (req, res) => res.json(await svc.updateBudgetEntry(req.params.id as string, req.body))));
  app.delete('/api/partidas/:id', permitir(...ADMIN), remover((id) => svc.deleteBudgetEntry(id)));

  // Evidencias
  app.post('/api/evidencias', permitir(...CAMPO), wrap(async (req, res) => res.status(201).json(await svc.createEvidence(req.body))));
  app.post('/api/evidencias/:id/foto', permitir(...CAMPO), imagenCruda, wrap(async (req, res) => {
    const archivo = await guardarImagen(req.body, dirImagenes);
    await portal.asignarFotoDeEvidencia(req.params.id as string, archivo, actor(res));
    res.status(201).json({ foto: `/api/media/${archivo}` });
  }));
  app.delete('/api/evidencias/:id', permitir(...GESTION), remover((id) => svc.deleteEvidence(id)));

  // Responsables
  app.post('/api/responsables', permitir(...ADMIN), wrap(async (req, res) => res.status(201).json(await svc.createPerson(req.body))));
  app.delete('/api/responsables/:id', permitir(...ADMIN), remover((id) => svc.deletePerson(id)));

  // Papelera y auditoría (solo administrador)
  app.get('/api/papelera', permitir(...ADMIN), wrap(async (_req, res) => res.json(await portal.listarPapelera())));
  app.post('/api/papelera/:id/restaurar', permitir(...ADMIN), wrap(async (req, res) => {
    await portal.restaurar(req.params.id as string, actor(res));
    res.status(204).end();
  }));
  app.delete('/api/papelera/:id', permitir(...ADMIN), remover(() => Promise.resolve(), async (req, res) => portal.eliminarDefinitivo(req.params.id as string, actor(res))));
  app.get('/api/auditoria', permitir(...ADMIN), wrap(async (_req, res) => res.json(await repo.listAudit(200))));

  // Datos de demostración
  app.post('/api/demo/reset', permitir(...ADMIN), wrap(async (_req, res) => {
    if (!opts.allowReset) throw new HttpError(403, 'El restablecimiento de datos está deshabilitado.');
    await svc.resetDemo();
    await portal.auditar(actor(res), 'Datos de demostración restablecidos', 'sistema');
    res.json(await svc.getState());
  }));

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Ruta no encontrada.' });
  });

  // Manejo central de errores: nunca se filtran detalles internos ni consultas SQL al cliente.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ message: err.message, errors: err.errors });
      return;
    }
    const e = err as { type?: string; code?: string };
    if (e?.type === 'entity.parse.failed') {
      res.status(400).json({ message: 'El cuerpo de la petición no es JSON válido.' });
      return;
    }
    if (e?.type === 'entity.too.large') {
      res.status(413).json({ message: 'La petición es demasiado grande.' });
      return;
    }
    if (e?.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ message: 'Ya existe un registro con esos datos.' });
      return;
    }
    if (e?.code === 'ER_NO_REFERENCED_ROW_2' || e?.code === 'ER_ROW_IS_REFERENCED_2') {
      res.status(409).json({ message: 'La operación viola una relación entre registros.' });
      return;
    }
    console.error('[api] error no controlado:', err);
    res.status(500).json({ message: 'Error interno del servidor.' });
  });

  return app;
}

/** Ruta DELETE estándar: ejecuta la baja y responde 204 sin contenido. */
function remover(accion: (id: string) => Promise<unknown>, completa?: (req: Request, res: Response) => Promise<unknown>): RequestHandler {
  return wrap(async (req, res) => {
    if (completa) await completa(req, res);
    else await accion(req.params.id as string);
    res.status(204).end();
  });
}
