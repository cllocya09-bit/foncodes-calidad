// @vitest-environment node
/**
 * Contrato del repositorio (principio de sustitución de Liskov): MemoryRepo y MysqlRepo deben comportarse igual.
 * La misma batería se ejecuta sobre las dos implementaciones; la de MySQL solo si hay credenciales de prueba
 * (TEST_DB_PASSWORD) y usa una base propia de pruebas, igual que mysql.integration.test.ts.
 */
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createSeed } from '../../src/gestion/seed';
import { MemoryRepo } from '../memoryRepo';
import { MysqlRepo, splitStatements } from '../mysqlRepo';
import type { Repo } from '../repo';

const FECHA = new Date(2026, 9, 22);

function contrato(crear: () => Promise<Repo>) {
  let repo: Repo;
  beforeEach(async () => {
    repo = await crear();
  });

  it('devuelve null al buscar un registro que no existe', async () => {
    expect(await repo.getProject('nada')).toBeNull();
    expect(await repo.getActivity('nada')).toBeNull();
    expect(await repo.getBudgetEntry('nada')).toBeNull();
    expect(await repo.getEvidence('nada')).toBeNull();
    expect(await repo.getPerson('nada')).toBeNull();
  });

  it('rechaza un código de proyecto repetido (UNIQUE)', async () => {
    const [p] = await repo.listProjects();
    await expect(repo.insertProject({ ...p, id: 'pro-dup' })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  it('rechaza un responsable repetido (UNIQUE)', async () => {
    const [persona] = await repo.listPeople();
    await expect(repo.insertPerson({ ...persona, id: 'per-dup' })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  // ---------- Publicación, papelera, cuentas y auditoría ----------

  it('publicaciones: guarda, reemplaza y lista solo las de proyectos visibles; exige que el proyecto exista', async () => {
    const lista = await repo.listPublications();
    expect(Object.keys(lista).sort()).toEqual(['pro-1', 'pro-2', 'pro-3', 'pro-4', 'pro-5']);
    const actual = (await repo.getPublication('pro-1'))!;
    expect(actual).toMatchObject({ publicado: true, programa: 'haku_winay', familias: 420 });
    expect(actual.componentes.length).toBeGreaterThan(0);
    await repo.savePublication('pro-1', { ...actual, resumen: 'Otro resumen', publicado: false, portadaAntes: undefined });
    expect(await repo.getPublication('pro-1')).toMatchObject({ resumen: 'Otro resumen', publicado: false });
    expect(await repo.getPublication('nada')).toBeNull();
    await expect(repo.savePublication('nada', actual)).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
  });

  it('papelera: oculta el proyecto con todo lo suyo, lo restaura, y el borrado definitivo lo elimina', async () => {
    const antes = await repo.getState();
    await repo.trashProject('pro-1', 'Ana Prueba', '2026-12-01T10:00:00.000Z');
    expect(await repo.getProject('pro-1')).toBeNull();
    const oculto = await repo.getState();
    expect(oculto.projects.some((p) => p.id === 'pro-1')).toBe(false);
    for (const k of ['activities', 'budget', 'evidence', 'history'] as const) expect(oculto[k].some((x) => x.projectId === 'pro-1')).toBe(false);
    expect((await repo.listProjects()).some((p) => p.id === 'pro-1')).toBe(false);
    expect(Object.keys(await repo.listPublications())).not.toContain('pro-1');
    const papelera = await repo.listTrashed();
    expect(papelera).toHaveLength(1);
    expect(papelera[0]).toMatchObject({ eliminadoPor: 'Ana Prueba', eliminadoEn: '2026-12-01T10:00:00.000Z' });
    expect(papelera[0].project.id).toBe('pro-1');
    expect((await repo.getTrashedProject('pro-1'))?.id).toBe('pro-1');

    await repo.restoreProject('pro-1');
    const despues = await repo.getState();
    expect(despues.projects).toHaveLength(antes.projects.length);
    expect(despues.activities).toHaveLength(antes.activities.length);
    expect(despues.evidence).toHaveLength(antes.evidence.length);
    expect(await repo.listTrashed()).toEqual([]);

    await repo.trashProject('pro-1', 'Ana Prueba', '2026-12-01T10:00:00.000Z');
    await repo.deleteProject('pro-1');
    expect(await repo.getTrashedProject('pro-1')).toBeNull();
    expect(await repo.listTrashed()).toEqual([]);
    expect(await repo.getPublication('pro-1')).toBeNull();
  });

  it('papelera: el código de un proyecto eliminado sigue reservado', async () => {
    const [p] = await repo.listProjects();
    await repo.trashProject(p.id, 'Ana', '2026-12-01T10:00:00.000Z');
    await expect(repo.insertProject({ ...p, id: 'pro-otro' })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  it('fotos de evidencias: se guardan, se listan por proyecto y se quitan', async () => {
    const ev = (await repo.getState()).evidence[0];
    await repo.setEvidencePhoto(ev.id, '/api/media/prueba.webp');
    expect((await repo.getEvidence(ev.id))?.photo).toBe('/api/media/prueba.webp');
    expect(await repo.listEvidencePhotos(ev.projectId)).toContain('/api/media/prueba.webp');
    await repo.setEvidencePhoto(ev.id, null);
    expect((await repo.getEvidence(ev.id))?.photo).toBeUndefined();
  });

  it('cuentas: crea, busca por nombre, guarda el estado de los intentos y rechaza usuarios repetidos', async () => {
    const usuario = `u${Math.random().toString(36).slice(2, 10)}`;
    const u = { id: `usr-${usuario}`, usuario, nombre: 'Persona de prueba', rol: 'monitor' as const, claveHash: 'scrypt$x', intentosFallidos: 0, creadoEn: '2026-12-01T10:00:00.000Z' };
    await repo.insertUser(u);
    expect(await repo.findUserByName(usuario)).toMatchObject({ id: u.id, rol: 'monitor', nombre: 'Persona de prueba', intentosFallidos: 0 });
    expect((await repo.getUser(u.id))?.usuario).toBe(usuario);
    expect(await repo.findUserByName('no-existe-nunca')).toBeNull();
    await expect(repo.insertUser({ ...u, id: `${u.id}-2` })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
    await repo.setLoginState(u.id, 3, '2026-12-01T10:15:00.000Z');
    expect(await repo.getUser(u.id)).toMatchObject({ intentosFallidos: 3, bloqueadoHasta: '2026-12-01T10:15:00.000Z' });
    await repo.setLoginState(u.id, 0, null);
    expect((await repo.getUser(u.id))?.bloqueadoHasta).toBeUndefined();
    expect((await repo.listUsers()).some((x) => x.id === u.id)).toBe(true);
  });

  it('sesiones: se crean, devuelven al usuario, se borran y se limpian las vencidas', async () => {
    const usuario = `s${Math.random().toString(36).slice(2, 10)}`;
    const u = { id: `usr-${usuario}`, usuario, nombre: 'Sesión', rol: 'gerente' as const, claveHash: 'scrypt$x', intentosFallidos: 0, creadoEn: '2026-12-01T10:00:00.000Z' };
    await repo.insertUser(u);
    await repo.createSession(`h-${usuario}`.padEnd(64, '0').slice(0, 64), u.id, '2026-12-01T10:00:00.000Z', '2026-12-01T18:00:00.000Z');
    const hash = `h-${usuario}`.padEnd(64, '0').slice(0, 64);
    expect(await repo.getSession(hash)).toMatchObject({ expiraEn: '2026-12-01T18:00:00.000Z', user: { id: u.id, rol: 'gerente' } });
    expect(await repo.getSession('x'.repeat(64))).toBeNull();
    await expect(repo.createSession('y'.repeat(64), 'usr-inexistente', '2026-12-01T10:00:00.000Z', '2026-12-01T18:00:00.000Z')).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
    await repo.deleteExpiredSessions('2026-12-01T17:59:59.000Z');
    expect(await repo.getSession(hash)).not.toBeNull();
    await repo.deleteExpiredSessions('2026-12-01T18:00:00.000Z');
    expect(await repo.getSession(hash)).toBeNull();
    await repo.createSession(hash, u.id, '2026-12-01T10:00:00.000Z', '2026-12-01T18:00:00.000Z');
    await repo.deleteSession(hash);
    expect(await repo.getSession(hash)).toBeNull();
  });

  it('auditoría: agrega y lista primero lo más reciente', async () => {
    const t = Date.now();
    await repo.addAudit({ id: `aud-a-${t}`, at: new Date(t).toISOString(), usuario: 'Ana (ana)', accion: 'Primera', entidad: 'proyecto', entidadId: 'pro-1', detalle: 'uno' });
    await repo.addAudit({ id: `aud-b-${t}`, at: new Date(t + 1000).toISOString(), usuario: 'Ana (ana)', accion: 'Segunda', entidad: 'proyecto', entidadId: 'pro-1', detalle: 'dos' });
    const [ultima, anterior] = await repo.listAudit(2);
    expect(ultima).toMatchObject({ accion: 'Segunda', detalle: 'dos' });
    expect(anterior.accion).toBe('Primera');
  });

  it('rechaza referencias a registros inexistentes (clave foránea)', async () => {
    const [p] = await repo.listProjects();
    await expect(repo.insertProject({ ...p, id: 'pro-x', code: 'PRY-X', responsibleId: 'per-999' })).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
    const a = (await repo.getActivity('act-1'))!;
    await expect(repo.insertActivity({ ...a, id: 'act-x', projectId: 'no-existe' })).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
    await expect(repo.insertBudgetEntry({ id: 'bud-x', projectId: 'no-existe', concept: 'X', planned: 1, executed: 0 })).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
  });

  it('no elimina un responsable con asignaciones (RESTRICT) pero sí uno libre', async () => {
    await expect(repo.deletePerson('per-1')).rejects.toMatchObject({ code: 'ER_ROW_IS_REFERENCED_2' });
    await repo.insertPerson({ id: 'per-libre', name: 'Persona Libre Prueba', role: 'Monitor', email: 'libre@ejemplo.pe' });
    await repo.deletePerson('per-libre');
    expect(await repo.getPerson('per-libre')).toBeNull();
  });

  it('cuenta las asignaciones de un responsable', async () => {
    expect(await repo.countAssignments('per-1')).toBeGreaterThan(0);
    await repo.insertPerson({ id: 'per-sin', name: 'Persona Sin Asignaciones', role: 'Monitor', email: 'sin@ejemplo.pe' });
    expect(await repo.countAssignments('per-sin')).toBe(0);
  });

  it('eliminar un proyecto elimina en cascada actividades, partidas, evidencias e historial', async () => {
    await repo.deleteProject('pro-1');
    const s = await repo.getState();
    for (const k of ['activities', 'budget', 'evidence', 'history'] as const) {
      expect(s[k].some((x: { projectId: string }) => x.projectId === 'pro-1')).toBe(false);
    }
  });

  it('eliminar una actividad deja sus evidencias sin actividad (SET NULL)', async () => {
    await repo.deleteActivity('act-1');
    const ev = await repo.getEvidence('evi-1');
    expect(ev).not.toBeNull();
    expect(ev?.activityId).toBeUndefined();
  });

  it('el historial se devuelve del más reciente al más antiguo', async () => {
    await repo.addHistory({ id: 'his-nuevo', projectId: 'pro-1', at: '2030-01-01T10:00:00.000Z', action: 'Prueba', detail: 'El más reciente' });
    const s = await repo.getState();
    expect(s.history[0].id).toBe('his-nuevo');
    const fechas = s.history.map((h) => h.at);
    expect([...fechas].sort().reverse()).toEqual(fechas);
  });

  it('guarda y devuelve el mismo texto (tildes, comillas, HTML y SQL)', async () => {
    const [p] = await repo.listProjects();
    const nombre = `Niño's "riego" <b>áéíóú</b>'; DROP TABLE proyectos;--`;
    await repo.insertProject({ ...p, id: 'pro-esp', code: 'PRY-ESP', name: nombre });
    expect((await repo.getProject('pro-esp'))?.name).toBe(nombre);
  });

  it('las fechas se devuelven como AAAA-MM-DD y los montos como números', async () => {
    const [p] = await repo.listProjects();
    expect(p.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof p.budget).toBe('number');
  });

  it('resetDemo restaura los datos de demostración', async () => {
    await repo.deleteProject('pro-1');
    await repo.resetDemo();
    expect((await repo.listProjects()).length).toBe(5);
  });
}

describe('Contrato de Repo — MemoryRepo', () => {
  contrato(async () => new MemoryRepo(createSeed(FECHA)));
});

const hayMysql = process.env.TEST_DB_PASSWORD !== undefined;
const nombreBd = process.env.TEST_DB_NAME ?? 'foncodes_gestion_test';
const cfg = {
  host: process.env.TEST_DB_HOST ?? '127.0.0.1',
  port: Number(process.env.TEST_DB_PORT ?? 3306),
  user: process.env.TEST_DB_USER ?? 'root',
  password: process.env.TEST_DB_PASSWORD ?? '',
  database: nombreBd,
};
const script = (f: string) => readFileSync(new URL(`../../database/${f}`, import.meta.url), 'utf8').replaceAll('foncodes_gestion', nombreBd);

describe.skipIf(!hayMysql)('Contrato de Repo — MysqlRepo (MySQL real)', () => {
  let admin: mysql.Connection;
  let mysqlRepo: MysqlRepo;

  beforeAll(async () => {
    expect(nombreBd).toMatch(/test/); // nunca se recrea una base que no sea de pruebas
    admin = await mysql.createConnection({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password });
    for (const stmt of splitStatements(script('schema.sql'))) await admin.query(stmt);
    mysqlRepo = new MysqlRepo(cfg);
  });
  afterAll(async () => {
    await mysqlRepo?.close();
    await admin?.end();
  });

  contrato(async () => {
    for (const stmt of splitStatements(script('seed.sql'))) await admin.query(stmt);
    return mysqlRepo;
  });
});
