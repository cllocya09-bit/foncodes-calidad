import { readFileSync } from 'node:fs';
import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';
import type { Activity, BudgetEntry, Evidence, GestionState, HistoryEntry, Person, Project, ProjectStatus } from '../src/gestion/types';
import type { Repo } from './repo';

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

type Row = RowDataPacket;

const toProject = (r: Row): Project => ({
  id: r.id,
  code: r.codigo,
  name: r.nombre,
  department: r.departamento,
  province: r.provincia,
  district: r.distrito,
  description: r.descripcion ?? '',
  status: r.estado as ProjectStatus,
  startDate: r.fecha_inicio,
  endDate: r.fecha_fin,
  budget: Number(r.presupuesto),
  responsibleId: r.responsable_id,
});

const toActivity = (r: Row): Activity => ({
  id: r.id,
  projectId: r.proyecto_id,
  name: r.nombre,
  responsibleId: r.responsable_id,
  startDate: r.fecha_inicio,
  endDate: r.fecha_fin,
  progress: Number(r.avance),
  goalTarget: Number(r.meta_programada),
  goalAchieved: Number(r.meta_lograda),
  goalUnit: r.meta_unidad,
});

const toBudget = (r: Row): BudgetEntry => ({
  id: r.id,
  projectId: r.proyecto_id,
  concept: r.concepto,
  planned: Number(r.programado),
  executed: Number(r.ejecutado),
});

const toEvidence = (r: Row): Evidence => ({
  id: r.id,
  projectId: r.proyecto_id,
  activityId: r.actividad_id ?? undefined,
  description: r.descripcion,
  date: r.fecha,
  fileName: r.archivo ?? undefined,
  authorId: r.autor_id,
});

const toPerson = (r: Row): Person => ({ id: r.id, name: r.nombre, role: r.cargo, email: r.correo });

const toHistory = (r: Row): HistoryEntry => ({
  id: r.id,
  projectId: r.proyecto_id,
  // DATETIME(3) en UTC -> ISO 8601
  at: new Date(`${String(r.fecha_hora).replace(' ', 'T')}Z`).toISOString(),
  action: r.accion,
  detail: r.detalle,
});

/** Implementación de Repo sobre MySQL. Todas las consultas usan parámetros (sin concatenar datos del usuario). */
export class MysqlRepo implements Repo {
  readonly pool: Pool;

  constructor(cfg: DbConfig) {
    this.pool = mysql.createPool({
      ...cfg,
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
      dateStrings: true, // DATE llega como 'AAAA-MM-DD', sin conversiones de zona horaria
      decimalNumbers: true,
      timezone: 'Z',
    });
  }

  async close() {
    await this.pool.end();
  }

  async ping() {
    await this.pool.query('SELECT 1');
  }

  private async rows(sql: string, params: unknown[] = []): Promise<Row[]> {
    const [rows] = await this.pool.query<Row[]>(sql, params);
    return rows;
  }

  /** Devuelve la primera fila convertida con `map`, o null si no hay resultados. */
  private async one<T>(sql: string, params: unknown[], map: (r: Row) => T): Promise<T | null> {
    const found = await this.rows(sql, params);
    return found[0] ? map(found[0]) : null;
  }

  async getState(): Promise<GestionState> {
    const [people, projects, activities, budget, evidence, history] = await Promise.all([
      this.rows('SELECT * FROM responsables ORDER BY nombre'),
      this.rows('SELECT * FROM proyectos ORDER BY codigo DESC'),
      this.rows('SELECT * FROM actividades ORDER BY fecha_inicio, nombre'),
      this.rows('SELECT * FROM partidas ORDER BY concepto'),
      this.rows('SELECT * FROM evidencias ORDER BY fecha DESC, id'),
      this.rows('SELECT * FROM historial ORDER BY fecha_hora DESC LIMIT 1000'),
    ]);
    return {
      people: people.map(toPerson),
      projects: projects.map(toProject),
      activities: activities.map(toActivity),
      budget: budget.map(toBudget),
      evidence: evidence.map(toEvidence),
      history: history.map(toHistory),
    };
  }

  // ---------- Proyectos ----------

  async listProjects() {
    return (await this.rows('SELECT * FROM proyectos')).map(toProject);
  }
  async getProject(id: string) {
    return this.one('SELECT * FROM proyectos WHERE id = ?', [id], toProject);
  }
  async insertProject(p: Project) {
    await this.pool.query(
      `INSERT INTO proyectos (id, codigo, nombre, departamento, provincia, distrito, descripcion, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.id, p.code, p.name, p.department, p.province, p.district, p.description, p.status, p.startDate, p.endDate, p.budget, p.responsibleId],
    );
  }
  async updateProject(p: Project) {
    await this.pool.query(
      `UPDATE proyectos SET codigo = ?, nombre = ?, departamento = ?, provincia = ?, distrito = ?, descripcion = ?, estado = ?,
         fecha_inicio = ?, fecha_fin = ?, presupuesto = ?, responsable_id = ? WHERE id = ?`,
      [p.code, p.name, p.department, p.province, p.district, p.description, p.status, p.startDate, p.endDate, p.budget, p.responsibleId, p.id],
    );
  }
  async deleteProject(id: string) {
    await this.pool.query('DELETE FROM proyectos WHERE id = ?', [id]); // actividades, partidas, evidencias e historial caen en cascada
  }

  // ---------- Actividades ----------

  async getActivity(id: string) {
    return this.one('SELECT * FROM actividades WHERE id = ?', [id], toActivity);
  }
  async insertActivity(a: Activity) {
    await this.pool.query(
      `INSERT INTO actividades (id, proyecto_id, nombre, responsable_id, fecha_inicio, fecha_fin, avance, meta_programada, meta_lograda, meta_unidad)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [a.id, a.projectId, a.name, a.responsibleId, a.startDate, a.endDate, a.progress, a.goalTarget, a.goalAchieved, a.goalUnit],
    );
  }
  async updateActivity(a: Activity) {
    await this.pool.query(
      `UPDATE actividades SET nombre = ?, responsable_id = ?, fecha_inicio = ?, fecha_fin = ?, avance = ?,
         meta_programada = ?, meta_lograda = ?, meta_unidad = ? WHERE id = ?`,
      [a.name, a.responsibleId, a.startDate, a.endDate, a.progress, a.goalTarget, a.goalAchieved, a.goalUnit, a.id],
    );
  }
  async deleteActivity(id: string) {
    await this.pool.query('DELETE FROM actividades WHERE id = ?', [id]); // evidencias.actividad_id pasa a NULL
  }

  // ---------- Partidas ----------

  async getBudgetEntry(id: string) {
    return this.one('SELECT * FROM partidas WHERE id = ?', [id], toBudget);
  }
  async insertBudgetEntry(b: BudgetEntry) {
    await this.pool.query('INSERT INTO partidas (id, proyecto_id, concepto, programado, ejecutado) VALUES (?, ?, ?, ?, ?)', [
      b.id, b.projectId, b.concept, b.planned, b.executed,
    ]);
  }
  async updateBudgetEntry(b: BudgetEntry) {
    await this.pool.query('UPDATE partidas SET concepto = ?, programado = ?, ejecutado = ? WHERE id = ?', [b.concept, b.planned, b.executed, b.id]);
  }
  async deleteBudgetEntry(id: string) {
    await this.pool.query('DELETE FROM partidas WHERE id = ?', [id]);
  }

  // ---------- Evidencias ----------

  async getEvidence(id: string) {
    return this.one('SELECT * FROM evidencias WHERE id = ?', [id], toEvidence);
  }
  async insertEvidence(e: Evidence) {
    await this.pool.query(
      'INSERT INTO evidencias (id, proyecto_id, actividad_id, descripcion, fecha, archivo, autor_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [e.id, e.projectId, e.activityId ?? null, e.description, e.date, e.fileName ?? null, e.authorId],
    );
  }
  async deleteEvidence(id: string) {
    await this.pool.query('DELETE FROM evidencias WHERE id = ?', [id]);
  }

  // ---------- Responsables ----------

  async listPeople() {
    return (await this.rows('SELECT * FROM responsables ORDER BY nombre')).map(toPerson);
  }
  async getPerson(id: string) {
    return this.one('SELECT * FROM responsables WHERE id = ?', [id], toPerson);
  }
  async insertPerson(p: Person) {
    await this.pool.query('INSERT INTO responsables (id, nombre, cargo, correo) VALUES (?, ?, ?, ?)', [p.id, p.name, p.role, p.email]);
  }
  async deletePerson(id: string) {
    await this.pool.query('DELETE FROM responsables WHERE id = ?', [id]);
  }
  async countAssignments(personId: string) {
    const r = await this.rows(
      `SELECT (SELECT COUNT(*) FROM proyectos WHERE responsable_id = ?)
            + (SELECT COUNT(*) FROM actividades WHERE responsable_id = ?)
            + (SELECT COUNT(*) FROM evidencias WHERE autor_id = ?) AS total`,
      [personId, personId, personId],
    );
    return Number(r[0].total);
  }

  // ---------- Historial ----------

  async addHistory(h: HistoryEntry) {
    await this.pool.query('INSERT INTO historial (id, proyecto_id, fecha_hora, accion, detalle) VALUES (?, ?, ?, ?, ?)', [
      h.id, h.projectId, new Date(h.at), h.action, h.detail.slice(0, 500),
    ]);
  }

  // ---------- Datos de demostración ----------

  async resetDemo() {
    const sql = readFileSync(new URL('../database/seed.sql', import.meta.url), 'utf8');
    const conn = await this.pool.getConnection();
    try {
      // seed.sql incluye "USE foncodes_gestion;" y varias sentencias: se ejecutan una a una
      for (const stmt of splitStatements(sql)) await conn.query(stmt);
    } finally {
      conn.release();
    }
  }
}

/** Separa un script SQL en sentencias, ignorando comentarios de línea y respetando las comillas simples. */
export function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inStr = false;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (!inStr && c === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      continue;
    }
    if (c === "'") {
      if (inStr && sql[i + 1] === "'") {
        cur += "''";
        i++;
        continue;
      }
      inStr = !inStr;
    }
    if (c === '\\' && inStr) {
      cur += c + (sql[i + 1] ?? '');
      i++;
      continue;
    }
    if (c === ';' && !inStr) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
