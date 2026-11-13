import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '../api';
import type { Action } from '../store';

interface Llamada {
  method: string;
  url: string;
  body?: unknown;
}

let llamadas: Llamada[];
let respuesta: () => Response;

beforeEach(() => {
  llamadas = [];
  respuesta = () => new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    llamadas.push({ method: init?.method ?? 'GET', url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    return respuesta();
  });
});
afterEach(() => vi.unstubAllGlobals());

const proyecto = { id: 'p1', code: 'C', name: 'N', department: 'D', province: '', district: 'X', description: '', status: 'Planificado' as const, startDate: '2026-01-01', endDate: '2026-02-01', budget: 1, responsibleId: 'r' };
const actividad = { id: 'a1', projectId: 'p1', name: 'A', responsibleId: 'r', startDate: '2026-01-01', endDate: '2026-02-01', progress: 0, goalTarget: 1, goalAchieved: 0, goalUnit: '' };
const partida = { id: 'b1', projectId: 'p1', concept: 'C', planned: 1, executed: 0 };

describe('cliente de la API: acción -> petición HTTP', () => {
  const casos: [Action, string, string][] = [
    [{ type: 'reset' }, 'POST', '/api/demo/reset'],
    [{ type: 'addProject', project: proyecto }, 'POST', '/api/proyectos'],
    [{ type: 'updateProject', project: proyecto }, 'PUT', '/api/proyectos/p1'],
    [{ type: 'deleteProject', id: 'p1' }, 'DELETE', '/api/proyectos/p1'],
    [{ type: 'addActivity', activity: actividad }, 'POST', '/api/actividades'],
    [{ type: 'updateActivity', activity: actividad }, 'PUT', '/api/actividades/a1'],
    [{ type: 'setProgress', id: 'a1', progress: 40 }, 'PATCH', '/api/actividades/a1/avance'],
    [{ type: 'deleteActivity', id: 'a1' }, 'DELETE', '/api/actividades/a1'],
    [{ type: 'addBudget', entry: partida }, 'POST', '/api/partidas'],
    [{ type: 'updateBudget', entry: partida }, 'PUT', '/api/partidas/b1'],
    [{ type: 'deleteBudget', id: 'b1' }, 'DELETE', '/api/partidas/b1'],
    [{ type: 'addEvidence', evidence: { projectId: 'p1', description: 'Acta', date: '2026-01-01', authorId: 'r' } }, 'POST', '/api/evidencias'],
    [{ type: 'deleteEvidence', id: 'e1' }, 'DELETE', '/api/evidencias/e1'],
    [{ type: 'addPerson', person: { name: 'Ana Paredes', role: 'Monitora', email: 'a@b.pe' } }, 'POST', '/api/responsables'],
    [{ type: 'deletePerson', id: 'per-9' }, 'DELETE', '/api/responsables/per-9'],
  ];

  it.each(casos)('%j', async (accion, metodo, ruta) => {
    respuesta = () => (metodo === 'DELETE' ? new Response(null, { status: 204 }) : new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }));
    await api.apply(accion);
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0].method).toBe(metodo);
    expect(llamadas[0].url).toBe(ruta);
  });

  it('replace no hace ninguna petición', async () => {
    await api.apply({ type: 'replace', state: { people: [], projects: [], activities: [], budget: [], evidence: [], history: [] } });
    expect(llamadas).toHaveLength(0);
  });

  it('envía el avance en el cuerpo del PATCH', async () => {
    await api.apply({ type: 'setProgress', id: 'a1', progress: 40 });
    expect(llamadas[0].body).toEqual({ progress: 40 });
  });
});

describe('cliente de la API: errores', () => {
  it('un 422 conserva el mensaje y los errores por campo', async () => {
    respuesta = () => new Response(JSON.stringify({ message: 'Datos no válidos.', errors: { code: 'Duplicado' } }), { status: 422, headers: { 'content-type': 'application/json' } });
    await expect(api.apply({ type: 'addProject', project: proyecto })).rejects.toMatchObject({ status: 422, message: 'Datos no válidos.', errors: { code: 'Duplicado' } });
  });

  it('una respuesta sin JSON (por ejemplo, la página index.html) no se considera la API', async () => {
    respuesta = () => new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } });
    await expect(api.getState()).rejects.toBeInstanceOf(ApiError);
  });

  it('un fallo de red se convierte en ApiError con estado 0', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    await expect(api.getState()).rejects.toMatchObject({ status: 0, message: 'No se pudo conectar con el servidor.' });
  });

  it('un error del servidor sin mensaje usa un texto genérico', async () => {
    respuesta = () => new Response('{}', { status: 500, headers: { 'content-type': 'application/json' } });
    await expect(api.getState()).rejects.toMatchObject({ status: 500, message: 'Error 500' });
  });

  it('health y getState hacen GET', async () => {
    await api.health();
    await api.getState();
    expect(llamadas.map((c) => `${c.method} ${c.url}`)).toEqual(['GET /api/health', 'GET /api/gestion']);
  });
});
