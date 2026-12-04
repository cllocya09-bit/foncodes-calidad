// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { createSeed } from '../../src/gestion/seed';
import { MemoryRepo } from '../memoryRepo';
import { agenteCon, type Agente } from './acceso';

// Fecha fija: los datos demo son relativos a "hoy"; las pruebas no deben depender del día en que se ejecutan.
const FECHA_FIJA = new Date(2026, 9, 22);
import { splitStatements } from '../mysqlRepo';

let repo: MemoryRepo;
let api: Agente; // cliente que ya inició sesión como administrador

beforeEach(async () => {
  repo = new MemoryRepo(createSeed(FECHA_FIJA));
  api = await agenteCon(createApp(repo, { allowReset: true }), repo);
});

const proyectoValido = {
  code: 'PRY-2026-100',
  name: 'Canal de riego en Yungay',
  department: 'Áncash',
  province: 'Yungay',
  district: 'Yungay',
  description: 'Proyecto de prueba',
  status: 'Planificado',
  startDate: '2026-11-01',
  endDate: '2027-03-01',
  budget: 150000,
  responsibleId: 'per-1',
};

describe('estado y salud', () => {
  it('GET /api/health responde ok', async () => {
    const r = await api.get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ status: 'ok', database: 'conectada' });
  });

  it('GET /api/gestion devuelve todas las colecciones', async () => {
    const r = await api.get('/api/gestion');
    expect(r.status).toBe(200);
    for (const k of ['people', 'projects', 'activities', 'budget', 'evidence', 'history']) expect(Array.isArray(r.body[k])).toBe(true);
    expect(r.body.projects).toHaveLength(5);
  });

  it('envía cabeceras de seguridad y no revela el framework', async () => {
    const r = await api.get('/api/health');
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['x-frame-options']).toBeTruthy();
    expect(r.headers['content-security-policy']).toContain("default-src 'none'");
    expect(r.headers['x-powered-by']).toBeUndefined();
  });

  it('una ruta desconocida devuelve 404 en JSON', async () => {
    const r = await api.get('/api/no-existe');
    expect(r.status).toBe(404);
    expect(r.body.message).toBeTruthy();
  });
});

describe('proyectos', () => {
  it('crea un proyecto válido, devuelve 201 y deja historial', async () => {
    const r = await api.post('/api/proyectos').send(proyectoValido);
    expect(r.status).toBe(201);
    expect(r.body.id).toMatch(/^pro-/);
    const estado = (await api.get('/api/gestion')).body;
    expect(estado.projects.some((p: { code: string }) => p.code === 'PRY-2026-100')).toBe(true);
    expect(estado.history.some((h: { projectId: string; action: string }) => h.projectId === r.body.id && h.action === 'Proyecto creado')).toBe(true);
  });

  it('rechaza un código duplicado con 422 y el mensaje por campo', async () => {
    const r = await api.post('/api/proyectos').send({ ...proyectoValido, code: 'pry-2026-001' });
    expect(r.status).toBe(422);
    expect(r.body.errors.code).toMatch(/duplicado/);
  });

  it('rechaza fechas invertidas, presupuesto cero y responsable inexistente', async () => {
    const r1 = await api.post('/api/proyectos').send({ ...proyectoValido, endDate: '2026-01-01', budget: 0 });
    expect(r1.status).toBe(422);
    expect(r1.body.errors.endDate).toBeTruthy();
    expect(r1.body.errors.budget).toBeTruthy();
    const r2 = await api.post('/api/proyectos').send({ ...proyectoValido, responsibleId: 'per-999' });
    expect(r2.status).toBe(422);
    expect(r2.body.errors.responsibleId).toBeTruthy();
  });

  it('un cuerpo vacío o con tipos incorrectos no rompe el servidor', async () => {
    expect((await api.post('/api/proyectos').send({})).status).toBe(422);
    expect((await api.post('/api/proyectos').send({ code: 123, name: [], budget: 'abc' })).status).toBe(422);
    expect((await api.post('/api/proyectos').set('Content-Type', 'application/json').send('{no es json')).status).toBe(400);
  });

  it('actualiza un proyecto y permite conservar su propio código', async () => {
    const actual = (await api.get('/api/gestion')).body.projects[0];
    const r = await api.put(`/api/proyectos/${actual.id}`).send({ ...actual, name: 'Nombre actualizado del proyecto' });
    expect(r.status).toBe(200);
    expect(r.body.name).toBe('Nombre actualizado del proyecto');
  });

  it('PUT sobre un proyecto inexistente devuelve 404', async () => {
    expect((await api.put('/api/proyectos/no-existe').send(proyectoValido)).status).toBe(404);
  });

  it('eliminar un proyecto lo oculta con todo lo suyo (papelera); el borrado definitivo lo elimina en cascada', async () => {
    expect((await api.delete('/api/proyectos/pro-1')).status).toBe(204);
    const s = (await api.get('/api/gestion')).body;
    expect(s.projects.find((p: { id: string }) => p.id === 'pro-1')).toBeUndefined();
    expect(s.activities.some((a: { projectId: string }) => a.projectId === 'pro-1')).toBe(false);
    expect(s.budget.some((b: { projectId: string }) => b.projectId === 'pro-1')).toBe(false);
    expect(s.evidence.some((e: { projectId: string }) => e.projectId === 'pro-1')).toBe(false);
    expect((await api.get('/api/papelera')).body.map((x: { project: { id: string } }) => x.project.id)).toEqual(['pro-1']);
    expect((await api.delete('/api/papelera/pro-1')).status).toBe(204);
    expect((await api.get('/api/papelera')).body).toEqual([]);
    expect(await repo.listEvidencePhotos('pro-1')).toEqual([]);
  });
});

describe('actividades', () => {
  const nueva = { projectId: 'pro-1', name: 'Capacitación', responsibleId: 'per-1', startDate: '2026-06-01', endDate: '2026-12-01', progress: 0, goalTarget: 10, goalAchieved: 0, goalUnit: 'familias' };

  it('crea una actividad dentro del periodo del proyecto', async () => {
    const r = await api.post('/api/actividades').send(nueva);
    expect(r.status).toBe(201);
  });

  it('rechaza una actividad que termina después del proyecto', async () => {
    const proyecto = (await api.get('/api/gestion')).body.projects.find((p: { id: string }) => p.id === 'pro-1');
    const r = await api.post('/api/actividades').send({ ...nueva, endDate: '2099-01-01' });
    expect(r.status).toBe(422);
    expect(r.body.errors.endDate).toMatch(/después del proyecto/);
    expect(proyecto).toBeTruthy();
  });

  it('PATCH avance limita 0-100 y registra el cambio en el historial', async () => {
    const r = await api.patch('/api/actividades/act-3/avance').send({ progress: 250 });
    expect(r.status).toBe(200);
    expect(r.body.progress).toBe(100);
    const h = (await api.get('/api/gestion')).body.history;
    expect(h[0].detail).toContain('18 % → 100 %');
  });

  it('PATCH avance con valor no numérico devuelve 422', async () => {
    expect((await api.patch('/api/actividades/act-3/avance').send({ progress: 'mucho' })).status).toBe(422);
  });

  it('PATCH sobre una actividad inexistente devuelve 404', async () => {
    expect((await api.patch('/api/actividades/nada/avance').send({ progress: 10 })).status).toBe(404);
  });

  it('eliminar una actividad deja sus evidencias sin actividad (SET NULL)', async () => {
    expect((await api.delete('/api/actividades/act-1')).status).toBe(204);
    const ev = (await api.get('/api/gestion')).body.evidence.find((e: { id: string }) => e.id === 'evi-1');
    expect(ev).toBeTruthy();
    expect(ev.activityId).toBeUndefined();
  });
});

describe('partidas, evidencias y responsables', () => {
  it('crea y actualiza una partida; rechaza montos negativos', async () => {
    const creada = await api.post('/api/partidas').send({ projectId: 'pro-1', concept: 'Capacitación', planned: 1000, executed: 200 });
    expect(creada.status).toBe(201);
    const actualizada = await api.put(`/api/partidas/${creada.body.id}`).send({ concept: 'Capacitación', planned: 1000, executed: 900 });
    expect(actualizada.body.executed).toBe(900);
    const mala = await api.post('/api/partidas').send({ projectId: 'pro-1', concept: 'Materiales', planned: -1, executed: 0 });
    expect(mala.status).toBe(422);
  });

  it('registra una evidencia y rechaza una actividad de otro proyecto', async () => {
    const ok = await api.post('/api/evidencias').send({ projectId: 'pro-1', activityId: 'act-1', description: 'Acta firmada', date: '2026-10-01', authorId: 'per-1' });
    expect(ok.status).toBe(201);
    const mala = await api.post('/api/evidencias').send({ projectId: 'pro-1', activityId: 'act-5', description: 'Acta firmada', date: '2026-10-01', authorId: 'per-1' });
    expect(mala.status).toBe(422);
    expect(mala.body.errors.activityId).toBeTruthy();
  });

  it('crea un responsable válido y rechaza duplicado y correo inválido', async () => {
    const ok = await api.post('/api/responsables').send({ name: 'Ana Lucía Paredes Rojas', role: 'Monitora', email: 'ana@ejemplo.pe' });
    expect(ok.status).toBe(201);
    const dup = await api.post('/api/responsables').send({ name: 'ana lucía paredes rojas', role: 'Monitora', email: 'ana@ejemplo.pe' });
    expect(dup.status).toBe(422);
    const mail = await api.post('/api/responsables').send({ name: 'Pedro Quispe Mamani', role: 'Monitor', email: 'no-es-correo' });
    expect(mail.body.errors.email).toBeTruthy();
  });

  it('no permite eliminar un responsable con asignaciones (409) pero sí uno libre (204)', async () => {
    expect((await api.delete('/api/responsables/per-1')).status).toBe(409);
    const libre = await api.post('/api/responsables').send({ name: 'Luis Alberto Flores Díaz', role: 'Monitor', email: 'luis@ejemplo.pe' });
    expect((await api.delete(`/api/responsables/${libre.body.id}`)).status).toBe(204);
  });
});

describe('seguridad y robustez', () => {
  it('no envía la cabecera x-powered-by', async () => {
    expect((await api.get('/api/health')).headers['x-powered-by']).toBeUndefined();
  });

  it('un texto con HTML se guarda tal cual (el escape se hace al mostrarlo) y con inyección SQL no pasa nada', async () => {
    const nombre = "Robert'); DROP TABLE proyectos;-- <script>alert(1)</script>";
    const r = await api.post('/api/proyectos').send({ ...proyectoValido, code: 'PRY-INJ-1', name: nombre });
    expect(r.status).toBe(201);
    expect(r.body.name).toBe(nombre);
    expect((await api.get('/api/gestion')).body.projects.length).toBe(6);
  });

  it('limita el tamaño de la petición', async () => {
    const r = await api.post('/api/proyectos').send({ ...proyectoValido, description: 'x'.repeat(200_000) });
    expect(r.status).toBe(413);
  });

  it('un error inesperado del repositorio devuelve 500 sin detalles internos', async () => {
    repo.getState = async () => {
      throw new Error('contraseña=secreta SELECT * FROM x');
    };
    const r = await api.get('/api/gestion');
    expect(r.status).toBe(500);
    expect(JSON.stringify(r.body)).not.toMatch(/secreta|SELECT/);
  });

  it('reset restaura los datos de demostración; deshabilitado devuelve 403', async () => {
    await api.delete('/api/proyectos/pro-1');
    const r = await api.post('/api/demo/reset');
    expect(r.status).toBe(200);
    expect(r.body.projects).toHaveLength(5);
    const repoCerrado = new MemoryRepo();
    const cerrado = await agenteCon(createApp(repoCerrado, { allowReset: false }), repoCerrado);
    expect((await cerrado.post('/api/demo/reset')).status).toBe(403);
  });
});

describe('splitStatements (lector de scripts SQL)', () => {
  it('separa sentencias, ignora comentarios y respeta ; dentro de textos', () => {
    const sql = "-- comentario\nINSERT INTO t VALUES ('a;b', 'it''s');\n\nSELECT 1; -- final\n";
    expect(splitStatements(sql)).toEqual(["INSERT INTO t VALUES ('a;b', 'it''s')", 'SELECT 1']);
  });
});
