import { createSeed } from '../src/gestion/seed';
import type { Activity, BudgetEntry, Evidence, GestionState, HistoryEntry, Person, Project } from '../src/gestion/types';
import type { Repo } from './repo';

const clone = <T>(v: T): T => structuredClone(v);

/** Los mismos códigos de error que devuelve MySQL (mysql2), para que el contrato sea idéntico en ambas implementaciones. */
function dbError(code: 'ER_DUP_ENTRY' | 'ER_NO_REFERENCED_ROW_2' | 'ER_ROW_IS_REFERENCED_2'): Error & { code: string } {
  return Object.assign(new Error(code), { code });
}

/**
 * Repositorio en memoria (para pruebas). Respeta las mismas restricciones del esquema MySQL que aplican las operaciones
 * del contrato: UNIQUE (código y nombre), claves foráneas y RESTRICT al eliminar responsables asignados (principio LSP).
 */
export class MemoryRepo implements Repo {
  private s: GestionState;

  constructor(initial: GestionState = createSeed()) {
    this.s = clone(initial);
  }

  async getState() {
    return clone({ ...this.s, history: [...this.s.history].sort((a, b) => b.at.localeCompare(a.at)) });
  }
  async ping() {}
  async resetDemo() {
    this.s = clone(createSeed());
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
    if (this.s.projects.some((x) => x.code.toLowerCase() === p.code.toLowerCase())) throw dbError('ER_DUP_ENTRY');
    this.requirePerson(p.responsibleId);
    this.s.projects.unshift(clone(p));
  }
  async updateProject(p: Project) {
    this.s.projects = this.s.projects.map((x) => (x.id === p.id ? clone(p) : x));
  }
  async deleteProject(id: string) {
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
}
