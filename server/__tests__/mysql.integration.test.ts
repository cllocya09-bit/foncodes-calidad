// @vitest-environment node
/**
 * Pruebas de integración contra una base MySQL real. Se omiten si no hay credenciales de prueba.
 *
 * Variables (por ejemplo en .env): TEST_DB_PASSWORD (obligatoria para ejecutarlas), TEST_DB_USER (root),
 * TEST_DB_HOST (127.0.0.1), TEST_DB_PORT (3306), TEST_DB_NAME (foncodes_gestion_test).
 * Usan una base propia de pruebas: NO tocan la base de la aplicación.
 */
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { agenteCon } from './acceso';
import { MysqlRepo, splitStatements } from '../mysqlRepo';

const env = process.env;
const enabled = env.TEST_DB_PASSWORD !== undefined;
const dbName = env.TEST_DB_NAME ?? 'foncodes_gestion_test';
const cfg = {
  host: env.TEST_DB_HOST ?? '127.0.0.1',
  port: Number(env.TEST_DB_PORT ?? 3306),
  user: env.TEST_DB_USER ?? 'root',
  password: env.TEST_DB_PASSWORD ?? '',
  database: dbName,
};

const script = (file: string) => readFileSync(new URL(`../../database/${file}`, import.meta.url), 'utf8').replaceAll('foncodes_gestion', dbName);

describe.skipIf(!enabled)('MySQL real (esquema, restricciones y repositorio)', () => {
  let repo: MysqlRepo;
  let admin: mysql.Connection;

  const reload = async () => {
    for (const stmt of splitStatements(script('seed.sql'))) await admin.query(stmt);
  };

  beforeAll(async () => {
    expect(dbName).toMatch(/test/); // nunca se recrea una base que no sea de pruebas
    admin = await mysql.createConnection({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password });
    for (const stmt of splitStatements(script('schema.sql'))) await admin.query(stmt);
    repo = new MysqlRepo(cfg);
  });

  beforeEach(reload);

  afterAll(async () => {
    await repo?.close();
    await admin?.end();
  });

  it('carga los datos de demostración con las fechas y números en el formato esperado', async () => {
    const s = await repo.getState();
    expect(s.projects).toHaveLength(5);
    expect(s.activities).toHaveLength(12);
    expect(s.projects[0].startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof s.projects[0].budget).toBe('number');
    expect(s.history[0].at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('respeta UNIQUE en el código del proyecto', async () => {
    const [p] = await repo.listProjects();
    await expect(repo.insertProject({ ...p, id: 'pro-dup' })).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  it('respeta las claves foráneas: responsable inexistente y borrado de responsable asignado', async () => {
    const [p] = await repo.listProjects();
    await expect(repo.insertProject({ ...p, id: 'pro-x', code: 'PRY-X', responsibleId: 'per-999' })).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
    await expect(repo.deletePerson('per-1')).rejects.toMatchObject({ code: 'ER_ROW_IS_REFERENCED_2' });
  });

  it('respeta los CHECK: fechas invertidas, presupuesto cero y avance fuera de rango', async () => {
    const [p] = await repo.listProjects();
    await expect(repo.insertProject({ ...p, id: 'pro-f', code: 'PRY-F', startDate: '2026-06-01', endDate: '2026-01-01' })).rejects.toMatchObject({ code: 'ER_CHECK_CONSTRAINT_VIOLATED' });
    await expect(repo.insertProject({ ...p, id: 'pro-b', code: 'PRY-B', budget: 0 })).rejects.toMatchObject({ code: 'ER_CHECK_CONSTRAINT_VIOLATED' });
    const a = (await repo.getActivity('act-1'))!;
    await expect(repo.updateActivity({ ...a, progress: 101 })).rejects.toBeTruthy();
  });

  it('eliminar un proyecto borra en cascada actividades, partidas, evidencias e historial', async () => {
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

  it('guarda y lee de vuelta caracteres especiales (tildes, ñ, comillas) y texto con HTML o SQL', async () => {
    const [p] = await repo.listProjects();
    const nombre = `Niño's "riego" <b>áéíóú</b>'; DROP TABLE proyectos;--`;
    await repo.insertProject({ ...p, id: 'pro-esp', code: 'PRY-ESP', name: nombre });
    expect((await repo.getProject('pro-esp'))?.name).toBe(nombre);
    expect((await repo.listProjects()).length).toBe(6);
  });

  it('la vista v_resumen_presupuesto calcula programado, ejecutado, saldo y porcentaje', async () => {
    const [rows] = await admin.query<mysql.RowDataPacket[]>(`SELECT * FROM ${dbName}.v_resumen_presupuesto WHERE proyecto_id = 'pro-2'`);
    expect(Number(rows[0].programado)).toBe(480000);
    expect(Number(rows[0].ejecutado)).toBe(490000);
    expect(Number(rows[0].saldo)).toBe(-10000);
    expect(Number(rows[0].porcentaje_ejecucion)).toBe(102);
  });

  it('resetDemo restaura los datos de demostración', async () => {
    await repo.deleteProject('pro-1');
    await repo.resetDemo();
    expect((await repo.listProjects()).length).toBe(5);
  });

  it('la API completa funciona sobre MySQL: crear, actualizar avance y consultar el historial', async () => {
    const api = await agenteCon(createApp(repo, { allowReset: true }), repo);
    const creado = await api.post('/api/proyectos').send({
      code: 'PRY-INT-1', name: 'Proyecto de integración', department: 'Cusco', province: '', district: 'Ccatcca', description: '',
      status: 'Planificado', startDate: '2026-11-01', endDate: '2027-02-01', budget: 12345.5, responsibleId: 'per-1',
    });
    expect(creado.status).toBe(201);
    const dup = await api.post('/api/proyectos').send({ ...creado.body, id: undefined });
    expect(dup.status).toBe(422);
    const avance = await api.patch('/api/actividades/act-3/avance').send({ progress: 70 });
    expect(avance.body.progress).toBe(70);
    const estado = (await api.get('/api/gestion')).body;
    expect(estado.history[0].detail).toContain('18 % → 70 %');
    expect(estado.projects.find((p: { code: string }) => p.code === 'PRY-INT-1').budget).toBe(12345.5);
  });
});
