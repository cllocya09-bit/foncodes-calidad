import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Repo } from './repo';
import { GestionService, HttpError } from './service';

export interface AppOptions {
  /** Orígenes permitidos para CORS; en desarrollo la web usa el proxy de Vite y no lo necesita. */
  corsOrigins?: string[];
  /** Permite POST /api/demo/reset (restaura los datos de demostración). */
  allowReset?: boolean;
}

type Handler = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};

/** Ruta DELETE estándar: ejecuta la baja y responde 204 sin contenido. */
const remove = (action: (id: string) => Promise<unknown>) =>
  wrap(async (req, res) => {
    await action(req.params.id as string);
    res.status(204).end();
  });

export function createApp(repo: Repo, opts: AppOptions = {}) {
  const app = express();
  const svc = new GestionService(repo);

  app.disable('x-powered-by');
  app.use(cors({ origin: opts.corsOrigins ?? false }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', wrap(async (_req, res) => {
    await repo.ping();
    res.json({ status: 'ok', database: 'conectada' });
  }));

  app.get('/api/gestion', wrap(async (_req, res) => res.json(await svc.getState())));

  // Proyectos
  app.post('/api/proyectos', wrap(async (req, res) => res.status(201).json(await svc.createProject(req.body))));
  app.put('/api/proyectos/:id', wrap(async (req, res) => res.json(await svc.updateProject(req.params.id as string, req.body))));
  app.delete('/api/proyectos/:id', remove((id) => svc.deleteProject(id)));

  // Actividades
  app.post('/api/actividades', wrap(async (req, res) => res.status(201).json(await svc.createActivity(req.body))));
  app.put('/api/actividades/:id', wrap(async (req, res) => res.json(await svc.updateActivity(req.params.id as string, req.body))));
  app.patch('/api/actividades/:id/avance', wrap(async (req, res) => res.json(await svc.setProgress(req.params.id as string, req.body))));
  app.delete('/api/actividades/:id', remove((id) => svc.deleteActivity(id)));

  // Partidas presupuestales
  app.post('/api/partidas', wrap(async (req, res) => res.status(201).json(await svc.createBudgetEntry(req.body))));
  app.put('/api/partidas/:id', wrap(async (req, res) => res.json(await svc.updateBudgetEntry(req.params.id as string, req.body))));
  app.delete('/api/partidas/:id', remove((id) => svc.deleteBudgetEntry(id)));

  // Evidencias
  app.post('/api/evidencias', wrap(async (req, res) => res.status(201).json(await svc.createEvidence(req.body))));
  app.delete('/api/evidencias/:id', remove((id) => svc.deleteEvidence(id)));

  // Responsables
  app.post('/api/responsables', wrap(async (req, res) => res.status(201).json(await svc.createPerson(req.body))));
  app.delete('/api/responsables/:id', remove((id) => svc.deletePerson(id)));

  // Datos de demostración
  app.post('/api/demo/reset', wrap(async (_req, res) => {
    if (!opts.allowReset) throw new HttpError(403, 'El restablecimiento de datos está deshabilitado.');
    await svc.resetDemo();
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
