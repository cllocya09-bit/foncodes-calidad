import { createSeed, createSeedPublicaciones } from '../src/gestion/seed';
import type { Activity, BudgetEntry, EntradaAuditoria, Evidence, GestionState, HistoryEntry, Person, Project, ProyectoEnPapelera, Publicacion } from '../src/gestion/types';
import type { Repo, UserRecord } from './repo';

const clone = <T>(v: T): T => structuredClone(v);

/** Los mismos códigos de error que devuelve MySQL (mysql2), para que el contrato sea idéntico en ambas implementaciones. */
function dbError(code: 'ER_DUP_ENTRY' | 'ER_NO_REFERENCED_ROW_2' | 'ER_ROW_IS_REFERENCED_2'): Error & { code: string } {
  return Object.assign(new Error(code), { code });
}

/**
 * Repositorio en memoria (para pruebas). Respeta las mismas restricciones del esquema MySQL que aplican las operaciones
 * del contrato: UNIQUE (código y nombre), claves foráneas y RESTRICT al eliminar responsables asignados (principio LSP).
 */
interface Papelera {
  project: Project;
  activities: Activity[];
  budget: BudgetEntry[];
  evidence: Evidence[];
  history: HistoryEntry[];
  publication: Publicacion | null;
  by: string;
  at: string;
}

export class MemoryRepo implements Repo {
  private s: GestionState;
  private pubs: Record<string, Publicacion>;
  private trash = new Map<string, Papelera>();
  private users = new Map<string, UserRecord>();
  private sessions = new Map<string, { userId: string; creadaEn: string; expiraEn: string }>();
  private audit: EntradaAuditoria[] = [];

  constructor(initial: GestionState = createSeed()) {
    this.s = clone(initial);
    this.pubs = clone(createSeedPublicaciones());
  }

  async getState() {
    return clone({ ...this.s, history: [...this.s.history].sort((a, b) => b.at.localeCompare(a.at)) });
  }
  async ping() {}
  async resetDemo() {
    this.s = clone(createSeed());
    this.pubs = clone(createSeedPublicaciones());
    this.trash.clear(); // los usuarios, las sesiones y la auditoría no se tocan
  }

  // ---------- comprobaciones de integridad (equivalentes a las claves foráneas) ----------
  private requirePerson(id: string) {
    if (!this.s.people.some((p) => p.id === id)) throw dbError('ER_NO_REFERENCED_ROW_2');
  }
  private requireProject(id: string) {
    if (!this.s.projects.some((p) => p.id === id)) throw dbError('ER_NO_REFERENCED_ROW_2');
  }

  // ---------- Proyectos ----------
  async listProjects() {
    return clone(this.s.projects);
  }
  async getProject(id: string) {
    return clone(this.s.projects.find((p) => p.id === id) ?? null);
  }
  async insertProject(p: Project) {
    const enPapelera = [...this.trash.values()].some((t) => t.project.code.toLowerCase() === p.code.toLowerCase()); // el código sigue reservado (UNIQUE)
    if (enPapelera || this.s.projects.some((x) => x.code.toLowerCase() === p.code.toLowerCase())) throw dbError('ER_DUP_ENTRY');
    this.requirePerson(p.responsibleId);
    this.s.projects.unshift(clone(p));
  }
  async updateProject(p: Project) {
    this.s.projects = this.s.projects.map((x) => (x.id === p.id ? clone(p) : x));
  }
  async deleteProject(id: string) {
    this.trash.delete(id);
    delete this.pubs[id];
    this.s.projects = this.s.projects.filter((p) => p.id !== id);
    this.s.activities = this.s.activities.filter((x) => x.projectId !== id);
    this.s.budget = this.s.budget.filter((x) => x.projectId !== id);
    this.s.evidence = this.s.evidence.filter((x) => x.projectId !== id);
    this.s.history = this.s.history.filter((x) => x.projectId !== id);
  }

  // ---------- Actividades ----------
  async getActivity(id: string) {
    return clone(this.s.activities.find((a) => a.id === id) ?? null);
  }
  async insertActivity(a: Activity) {
    this.requireProject(a.projectId);
    this.requirePerson(a.responsibleId);
    this.s.activities.push(clone(a));
  }
  async updateActivity(a: Activity) {
    this.s.activities = this.s.activities.map((x) => (x.id === a.id ? clone(a) : x));
  }
  async deleteActivity(id: string) {
    this.s.activities = this.s.activities.filter((a) => a.id !== id);
    this.s.evidence = this.s.evidence.map((e) => (e.activityId === id ? { ...e, activityId: undefined } : e));
  }

  // ---------- Partidas ----------
  async getBudgetEntry(id: string) {
    return clone(this.s.budget.find((b) => b.id === id) ?? null);
  }
  async insertBudgetEntry(b: BudgetEntry) {
    this.requireProject(b.projectId);
    this.s.budget.push(clone(b));
  }
  async updateBudgetEntry(b: BudgetEntry) {
    this.s.budget = this.s.budget.map((x) => (x.id === b.id ? clone(b) : x));
  }
  async deleteBudgetEntry(id: string) {
    this.s.budget = this.s.budget.filter((b) => b.id !== id);
  }

  // ---------- Evidencias ----------
  async getEvidence(id: string) {
    return clone(this.s.evidence.find((e) => e.id === id) ?? null);
  }
  async insertEvidence(e: Evidence) {
    this.requireProject(e.projectId);
    this.requirePerson(e.authorId);
    this.s.evidence.unshift(clone(e));
  }
  async deleteEvidence(id: string) {
    this.s.evidence = this.s.evidence.filter((e) => e.id !== id);
  }

  // ---------- Responsables ----------
  async listPeople() {
    return clone(this.s.people);
  }
  async getPerson(id: string) {
    return clone(this.s.people.find((p) => p.id === id) ?? null);
  }
  async insertPerson(p: Person) {
    if (this.s.people.some((x) => x.name.toLowerCase() === p.name.toLowerCase())) throw dbError('ER_DUP_ENTRY');
    this.s.people.push(clone(p));
  }
  async deletePerson(id: string) {
    if ((await this.countAssignments(id)) > 0) throw dbError('ER_ROW_IS_REFERENCED_2');
    this.s.people = this.s.people.filter((p) => p.id !== id);
  }
  async countAssignments(personId: string) {
    return (
      this.s.projects.filter((p) => p.responsibleId === personId).length +
      this.s.activities.filter((a) => a.responsibleId === personId).length +
      this.s.evidence.filter((e) => e.authorId === personId).length
    );
  }

  // ---------- Historial ----------
  async addHistory(h: HistoryEntry) {
    this.requireProject(h.projectId);
    this.s.history.unshift(clone(h));
  }

  // ---------- Publicación en el portal ----------
  async getPublication(projectId: string) {
    return clone(this.pubs[projectId] ?? null);
  }
  async savePublication(projectId: string, p: Publicacion) {
    this.requireProject(projectId);
    this.pubs[projectId] = clone(p);
  }
  async listPublications() {
    const visibles = new Set(this.s.projects.map((p) => p.id));
    return clone(Object.fromEntries(Object.entries(this.pubs).filter(([id]) => visibles.has(id))));
  }
  async setEvidencePhoto(evidenceId: string, photo: string | null) {
    this.s.evidence = this.s.evidence.map((e) => (e.id === evidenceId ? { ...e, photo: photo ?? undefined } : e));
  }

  // ---------- Papelera ----------
  async trashProject(id: string, by: string, at: string) {
    const project = this.s.projects.find((p) => p.id === id);
    if (!project) return;
    this.trash.set(id, {
      project: clone(project),
      activities: this.s.activities.filter((x) => x.projectId === id),
      budget: this.s.budget.filter((x) => x.projectId === id),
      evidence: this.s.evidence.filter((x) => x.projectId === id),
      history: this.s.history.filter((x) => x.projectId === id),
      publication: this.pubs[id] ? clone(this.pubs[id]) : null,
      by,
      at,
    });
    this.s.projects = this.s.projects.filter((p) => p.id !== id);
    this.s.activities = this.s.activities.filter((x) => x.projectId !== id);
    this.s.budget = this.s.budget.filter((x) => x.projectId !== id);
    this.s.evidence = this.s.evidence.filter((x) => x.projectId !== id);
    this.s.history = this.s.history.filter((x) => x.projectId !== id);
  }
  async restoreProject(id: string) {
    const t = this.trash.get(id);
    if (!t) return;
    this.s.projects.unshift(t.project);
    this.s.activities.push(...t.activities);
    this.s.budget.push(...t.budget);
    this.s.evidence.push(...t.evidence);
    this.s.history.push(...t.history);
    this.trash.delete(id);
  }
  async listTrashed(): Promise<ProyectoEnPapelera[]> {
    return clone([...this.trash.values()].sort((a, b) => b.at.localeCompare(a.at)).map((t) => ({ project: t.project, eliminadoEn: t.at, eliminadoPor: t.by })));
  }
  async listEvidencePhotos(projectId: string) {
    const t = this.trash.get(projectId);
    const todas = t ? t.evidence : this.s.evidence.filter((e) => e.projectId === projectId);
    return todas.map((e) => e.photo).filter((x): x is string => Boolean(x));
  }
  async getTrashedProject(id: string) {
    return clone(this.trash.get(id)?.project ?? null);
  }

  // ---------- Cuentas y sesiones ----------
  async findUserByName(usuario: string) {
    return clone([...this.users.values()].find((u) => u.usuario.toLowerCase() === usuario.toLowerCase()) ?? null);
  }
  async getUser(id: string) {
    return clone(this.users.get(id) ?? null);
  }
  async listUsers() {
    return clone([...this.users.values()]);
  }
  async insertUser(u: UserRecord) {
    if ([...this.users.values()].some((x) => x.usuario.toLowerCase() === u.usuario.toLowerCase())) throw dbError('ER_DUP_ENTRY');
    this.users.set(u.id, clone(u));
  }
  async setLoginState(id: string, intentosFallidos: number, bloqueadoHasta: string | null) {
    const u = this.users.get(id);
    if (u) this.users.set(id, { ...u, intentosFallidos, bloqueadoHasta: bloqueadoHasta ?? undefined });
  }
  async createSession(tokenHash: string, userId: string, creadaEn: string, expiraEn: string) {
    if (!this.users.has(userId)) throw dbError('ER_NO_REFERENCED_ROW_2');
    this.sessions.set(tokenHash, { userId, creadaEn, expiraEn });
  }
  async getSession(tokenHash: string) {
    const ses = this.sessions.get(tokenHash);
    const user = ses && this.users.get(ses.userId);
    return ses && user ? clone({ expiraEn: ses.expiraEn, user }) : null;
  }
  async deleteSession(tokenHash: string) {
    this.sessions.delete(tokenHash);
  }
  async deleteExpiredSessions(ahoraIso: string) {
    for (const [h, ses] of this.sessions) if (ses.expiraEn <= ahoraIso) this.sessions.delete(h);
  }

  // ---------- Auditoría ----------
  async addAudit(e: EntradaAuditoria) {
    this.audit.unshift(clone(e));
  }
  async listAudit(limit: number) {
    return clone(this.audit.slice(0, limit));
  }
}
