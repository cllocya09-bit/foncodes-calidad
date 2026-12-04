import { readFileSync } from 'node:fs';
import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';
import type { Activity, BudgetEntry, EntradaAuditoria, Evidence, GestionState, HistoryEntry, Person, Project, ProjectStatus, ProyectoEnPapelera, Publicacion } from '../src/gestion/types';
import type { Repo, UserRecord } from './repo';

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
  photo: r.foto ?? undefined,
  authorId: r.autor_id,
});

/** DATETIME(3) en UTC (la conexión usa timezone 'Z' y dateStrings) -> ISO 8601 */
const iso = (v: unknown) => new Date(`${String(v).replace(' ', 'T')}Z`).toISOString();
const jsonLista = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'string') {
    try {
      const x = JSON.parse(v);
      return Array.isArray(x) ? x.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
};
const toPublication = (r: Row): Publicacion => ({
  publicado: Boolean(r.publicado),
  programa: r.programa,
  comunidad: r.comunidad,
  familias: Number(r.familias),
  nucleoEjecutor: r.nucleo,
  yachachiq: r.yachachiq,
  resumen: r.resumen,
  componentes: jsonLista(r.componentes),
  portada: r.portada ?? undefined,
  portadaAlt: r.portada_alt ?? undefined,
  portadaAntes: r.portada_antes ?? undefined,
});
const toUser = (r: Row): UserRecord => ({
  id: r.id,
  usuario: r.usuario,
  nombre: r.nombre,
  rol: r.rol,
  claveHash: r.clave_hash,
  intentosFallidos: Number(r.intentos_fallidos),
  bloqueadoHasta: r.bloqueado_hasta ? iso(r.bloqueado_hasta) : undefined,
  creadoEn: iso(r.creado_en),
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
      this.rows('SELECT * FROM proyectos WHERE eliminado_en IS NULL ORDER BY codigo DESC'),
      this.rows('SELECT a.* FROM actividades a JOIN proyectos p ON p.id = a.proyecto_id WHERE p.eliminado_en IS NULL ORDER BY a.fecha_inicio, a.nombre'),
      this.rows('SELECT b.* FROM partidas b JOIN proyectos p ON p.id = b.proyecto_id WHERE p.eliminado_en IS NULL ORDER BY b.concepto'),
      this.rows('SELECT e.* FROM evidencias e JOIN proyectos p ON p.id = e.proyecto_id WHERE p.eliminado_en IS NULL ORDER BY e.fecha DESC, e.id'),
      this.rows('SELECT h.* FROM historial h JOIN proyectos p ON p.id = h.proyecto_id WHERE p.eliminado_en IS NULL ORDER BY h.fecha_hora DESC LIMIT 1000'),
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
    return (await this.rows('SELECT * FROM proyectos WHERE eliminado_en IS NULL')).map(toProject);
  }
  async getProject(id: string) {
    return this.one('SELECT * FROM proyectos WHERE id = ? AND eliminado_en IS NULL', [id], toProject);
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

  // ---------- Publicación en el portal ----------

  async getPublication(projectId: string) {
    return this.one('SELECT * FROM publicaciones WHERE proyecto_id = ?', [projectId], toPublication);
  }
  async savePublication(projectId: string, p: Publicacion) {
    await this.pool.query(
      `INSERT INTO publicaciones (proyecto_id, publicado, programa, comunidad, familias, nucleo, yachachiq, resumen, componentes, portada, portada_alt, portada_antes, actualizado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE publicado = VALUES(publicado), programa = VALUES(programa), comunidad = VALUES(comunidad), familias = VALUES(familias),
         nucleo = VALUES(nucleo), yachachiq = VALUES(yachachiq), resumen = VALUES(resumen), componentes = VALUES(componentes),
         portada = VALUES(portada), portada_alt = VALUES(portada_alt), portada_antes = VALUES(portada_antes), actualizado_en = VALUES(actualizado_en)`,
      [projectId, p.publicado ? 1 : 0, p.programa, p.comunidad, p.familias, p.nucleoEjecutor, p.yachachiq, p.resumen, JSON.stringify(p.componentes), p.portada ?? null, p.portadaAlt ?? null, p.portadaAntes ?? null, new Date()],
    );
  }
  async listPublications() {
    const filas = await this.rows('SELECT pu.* FROM publicaciones pu JOIN proyectos p ON p.id = pu.proyecto_id WHERE p.eliminado_en IS NULL');
    return Object.fromEntries(filas.map((r) => [r.proyecto_id as string, toPublication(r)]));
  }
  async setEvidencePhoto(evidenceId: string, photo: string | null) {
    await this.pool.query('UPDATE evidencias SET foto = ? WHERE id = ?', [photo, evidenceId]);
  }

  // ---------- Papelera ----------

  async trashProject(id: string, by: string, at: string) {
    await this.pool.query('UPDATE proyectos SET eliminado_en = ?, eliminado_por = ? WHERE id = ? AND eliminado_en IS NULL', [new Date(at), by.slice(0, 120), id]);
  }
  async restoreProject(id: string) {
    await this.pool.query('UPDATE proyectos SET eliminado_en = NULL, eliminado_por = NULL WHERE id = ?', [id]);
  }
  async listTrashed(): Promise<ProyectoEnPapelera[]> {
    const filas = await this.rows('SELECT * FROM proyectos WHERE eliminado_en IS NOT NULL ORDER BY eliminado_en DESC');
    return filas.map((r) => ({ project: toProject(r), eliminadoEn: iso(r.eliminado_en), eliminadoPor: r.eliminado_por ?? '' }));
  }
  async listEvidencePhotos(projectId: string) {
    return (await this.rows('SELECT foto FROM evidencias WHERE proyecto_id = ? AND foto IS NOT NULL', [projectId])).map((r) => r.foto as string);
  }
  async getTrashedProject(id: string) {
    return this.one('SELECT * FROM proyectos WHERE id = ? AND eliminado_en IS NOT NULL', [id], toProject);
  }

  // ---------- Cuentas y sesiones ----------

  async findUserByName(usuario: string) {
    return this.one('SELECT * FROM usuarios WHERE usuario = ?', [usuario], toUser);
  }
  async getUser(id: string) {
    return this.one('SELECT * FROM usuarios WHERE id = ?', [id], toUser);
  }
  async listUsers() {
    return (await this.rows('SELECT * FROM usuarios ORDER BY usuario')).map(toUser);
  }
  async insertUser(u: UserRecord) {
    await this.pool.query('INSERT INTO usuarios (id, usuario, nombre, rol, clave_hash, intentos_fallidos, bloqueado_hasta, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      u.id, u.usuario, u.nombre, u.rol, u.claveHash, u.intentosFallidos, u.bloqueadoHasta ? new Date(u.bloqueadoHasta) : null, new Date(u.creadoEn),
    ]);
  }
  async setLoginState(id: string, intentosFallidos: number, bloqueadoHasta: string | null) {
    await this.pool.query('UPDATE usuarios SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id = ?', [intentosFallidos, bloqueadoHasta ? new Date(bloqueadoHasta) : null, id]);
  }
  async createSession(tokenHash: string, userId: string, creadaEn: string, expiraEn: string) {
    await this.pool.query('INSERT INTO sesiones (token_hash, usuario_id, creada_en, expira_en) VALUES (?, ?, ?, ?)', [tokenHash, userId, new Date(creadaEn), new Date(expiraEn)]);
  }
  async getSession(tokenHash: string) {
    const f = await this.rows('SELECT s.expira_en, u.* FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = ?', [tokenHash]);
    return f[0] ? { expiraEn: iso(f[0].expira_en), user: toUser(f[0]) } : null;
  }
  async deleteSession(tokenHash: string) {
    await this.pool.query('DELETE FROM sesiones WHERE token_hash = ?', [tokenHash]);
  }
  async deleteExpiredSessions(ahoraIso: string) {
    await this.pool.query('DELETE FROM sesiones WHERE expira_en <= ?', [new Date(ahoraIso)]);
  }

  // ---------- Auditoría ----------

  async addAudit(e: EntradaAuditoria) {
    await this.pool.query('INSERT INTO auditoria (id, fecha_hora, usuario, accion, entidad, entidad_id, detalle) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      e.id, new Date(e.at), e.usuario.slice(0, 120), e.accion.slice(0, 80), e.entidad.slice(0, 40), e.entidadId.slice(0, 40), e.detalle.slice(0, 500),
    ]);
  }
  async listAudit(limit: number): Promise<EntradaAuditoria[]> {
    const f = await this.rows('SELECT * FROM auditoria ORDER BY fecha_hora DESC LIMIT ?', [Math.max(1, Math.min(500, Math.trunc(limit)))]);
    return f.map((r) => ({ id: r.id, at: iso(r.fecha_hora), usuario: r.usuario, accion: r.accion, entidad: r.entidad, entidadId: r.entidad_id, detalle: r.detalle }));
  }

  // ---------- Datos de demostración ----------

  async resetDemo() {
    const sql = readFileSync(new URL('../database/seed.sql', import.meta.url), 'utf8');
    const conn = await this.pool.getConnection();
    try {
      // seed.sql incluye "USE foncodes_gestion;" con el nombre escrito a mano. Se omite: la conexión ya apunta a la base
      // configurada (DB_NAME). Ejecutarlo cambiaría la base de esa conexión del pool y el reinicio de datos podría
      // borrar o escribir en otra base distinta (p. ej. la de la aplicación al probar sobre la de pruebas).
      for (const stmt of splitStatements(sql)) if (!/^\s*USE\s/i.test(stmt)) await conn.query(stmt);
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
