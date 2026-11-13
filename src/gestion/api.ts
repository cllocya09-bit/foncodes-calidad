import type { Action } from './store';
import type { GestionState } from './types';

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors?: Record<string, string>,
  ) {
    super(message);
  }
}

async function http<T>(method: string, path: string, body?: unknown, timeoutMs = 8000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (res.status === 204) return undefined as T;
    // Un servidor estático puede devolver index.html (200) para /api/...: eso no es la API.
    if (!(res.headers.get('content-type') ?? '').includes('application/json')) throw new ApiError(res.status, 'La API no está disponible.');
    const data = (await res.json()) as T & { message?: string; errors?: Record<string, string> };
    if (!res.ok) throw new ApiError(res.status, data.message ?? `Error ${res.status}`, data.errors);
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, 'No se pudo conectar con el servidor.');
  } finally {
    clearTimeout(timer);
  }
}

/** Abstracción de acceso a los datos remotos: el almacén depende de esta interfaz, no de fetch (principio DIP). */
export interface GestionGateway {
  health(): Promise<unknown>;
  getState(): Promise<GestionState>;
  apply(action: Action): Promise<void>;
}

type Peticion = [metodo: string, ruta: string, cuerpo?: unknown];

/** Cada acción del almacén se traduce a una petición REST; `null` significa que no necesita llamar al servidor. */
const peticiones: { [K in Action['type']]: (a: Extract<Action, { type: K }>) => Peticion | null } = {
  reset: () => ['POST', '/api/demo/reset'],
  replace: () => null,
  addProject: (a) => ['POST', '/api/proyectos', a.project],
  updateProject: (a) => ['PUT', `/api/proyectos/${a.project.id}`, a.project],
  deleteProject: (a) => ['DELETE', `/api/proyectos/${a.id}`],
  addActivity: (a) => ['POST', '/api/actividades', a.activity],
  updateActivity: (a) => ['PUT', `/api/actividades/${a.activity.id}`, a.activity],
  setProgress: (a) => ['PATCH', `/api/actividades/${a.id}/avance`, { progress: a.progress }],
  deleteActivity: (a) => ['DELETE', `/api/actividades/${a.id}`],
  addBudget: (a) => ['POST', '/api/partidas', a.entry],
  updateBudget: (a) => ['PUT', `/api/partidas/${a.entry.id}`, a.entry],
  deleteBudget: (a) => ['DELETE', `/api/partidas/${a.id}`],
  addEvidence: (a) => ['POST', '/api/evidencias', a.evidence],
  deleteEvidence: (a) => ['DELETE', `/api/evidencias/${a.id}`],
  addPerson: (a) => ['POST', '/api/responsables', a.person],
  deletePerson: (a) => ['DELETE', `/api/responsables/${a.id}`],
};

export const api: GestionGateway = {
  /** Comprueba que la API y la base de datos responden (tiempo de espera corto). */
  health: () => http<{ status: string }>('GET', '/api/health', undefined, 2500),
  getState: () => http<GestionState>('GET', '/api/gestion'),

  /** Traduce una acción del almacén a la llamada REST correspondiente. */
  async apply(a: Action): Promise<void> {
    const peticion = (peticiones[a.type] as (x: Action) => Peticion | null)(a);
    if (peticion) await http(peticion[0], peticion[1], peticion[2]);
  },
};
