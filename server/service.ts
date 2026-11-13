import { randomUUID } from 'node:crypto';
import { validateActivity, validateBudgetEntry, validateProject } from '../src/gestion/logic';
import { PROJECT_STATUSES, type Activity, type BudgetEntry, type Evidence, type Person, type Project } from '../src/gestion/types';
import { validateEmail } from '../src/lib/validators';
import type { Repo } from './repo';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Lanza 422 con los mensajes por campo si hay algún error de validación. */
function assertValid(errors: Record<string, string>): void {
  if (Object.keys(errors).length) throw new HttpError(422, 'Datos no válidos.', errors);
}

const newId = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

// ---------- Lectura segura del cuerpo de la petición ----------

const str = (v: unknown, max = 500): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : NaN);
const date = (v: unknown): string => (isDate(v) ? v : '');

type Body = Record<string, unknown>;
const asBody = (b: unknown): Body => (b && typeof b === 'object' && !Array.isArray(b) ? (b as Body) : {});

export function readProject(raw: unknown): Omit<Project, 'id'> {
  const b = asBody(raw);
  const status = PROJECT_STATUSES.find((s) => s === b.status) ?? 'Planificado';
  return {
    code: str(b.code, 30),
    name: str(b.name, 200),
    department: str(b.department, 40),
    province: str(b.province, 60),
    district: str(b.district, 60),
    description: str(b.description, 2000),
    status,
    startDate: date(b.startDate),
    endDate: date(b.endDate),
    budget: num(b.budget),
    responsibleId: str(b.responsibleId, 40),
  };
}

export function readActivity(raw: unknown): Omit<Activity, 'id'> {
  const b = asBody(raw);
  return {
    projectId: str(b.projectId, 40),
    name: str(b.name, 200),
    responsibleId: str(b.responsibleId, 40),
    startDate: date(b.startDate),
    endDate: date(b.endDate),
    progress: num(b.progress),
    goalTarget: num(b.goalTarget),
    goalAchieved: num(b.goalAchieved),
    goalUnit: str(b.goalUnit, 40),
  };
}

export function readBudget(raw: unknown): Omit<BudgetEntry, 'id'> {
  const b = asBody(raw);
  return { projectId: str(b.projectId, 40), concept: str(b.concept, 160), planned: num(b.planned), executed: num(b.executed) };
}

export function readEvidence(raw: unknown): Omit<Evidence, 'id'> {
  const b = asBody(raw);
  return {
    projectId: str(b.projectId, 40),
    activityId: str(b.activityId, 40) || undefined,
    description: str(b.description, 500),
    date: date(b.date),
    fileName: str(b.fileName, 255) || undefined,
    authorId: str(b.authorId, 40),
  };
}

export function readPerson(raw: unknown): Omit<Person, 'id'> {
  const b = asBody(raw);
  return { name: str(b.name, 120), role: str(b.role, 80), email: str(b.email, 120) };
}

// ---------- Servicio ----------

export class GestionService {
  constructor(private readonly repo: Repo) {}

  getState() {
    return this.repo.getState();
  }

  private async log(projectId: string, action: string, detail: string) {
    await this.repo.addHistory({ id: newId('his'), at: new Date().toISOString(), projectId, action, detail });
  }

  private async requireProject(id: string) {
    const p = await this.repo.getProject(id);
    if (!p) throw new HttpError(404, 'El proyecto no existe.');
    return p;
  }

  private async requirePerson(id: string, field: string) {
    if (!id || !(await this.repo.getPerson(id))) throw new HttpError(422, 'Datos no válidos.', { [field]: 'El responsable no existe.' });
  }

  // ----- Proyectos -----

  async createProject(raw: unknown): Promise<Project> {
    const input = readProject(raw);
    const errors = validateProject(input, await this.repo.listProjects());
    assertValid(errors);
    await this.requirePerson(input.responsibleId, 'responsibleId');
    const project: Project = { ...input, id: newId('pro') };
    await this.repo.insertProject(project);
    await this.log(project.id, 'Proyecto creado', project.name);
    return project;
  }

  async updateProject(id: string, raw: unknown): Promise<Project> {
    await this.requireProject(id);
    const input = readProject(raw);
    const errors = validateProject(input, await this.repo.listProjects(), id);
    assertValid(errors);
    await this.requirePerson(input.responsibleId, 'responsibleId');
    const project: Project = { ...input, id };
    await this.repo.updateProject(project);
    await this.log(id, 'Proyecto actualizado', `${project.name} (${project.status})`);
    return project;
  }

  async deleteProject(id: string) {
    await this.requireProject(id);
    await this.repo.deleteProject(id);
  }

  // ----- Actividades -----

  async createActivity(raw: unknown): Promise<Activity> {
    const input = readActivity(raw);
    const project = await this.requireProject(input.projectId);
    const errors = validateActivity(input, project);
    assertValid(errors);
    await this.requirePerson(input.responsibleId, 'responsibleId');
    const activity: Activity = { ...input, id: newId('act') };
    await this.repo.insertActivity(activity);
    await this.log(project.id, 'Actividad registrada', activity.name);
    return activity;
  }

  async updateActivity(id: string, raw: unknown): Promise<Activity> {
    const current = await this.repo.getActivity(id);
    if (!current) throw new HttpError(404, 'La actividad no existe.');
    const input = { ...readActivity(raw), projectId: current.projectId };
    const errors = validateActivity(input, await this.requireProject(current.projectId));
    assertValid(errors);
    await this.requirePerson(input.responsibleId, 'responsibleId');
    const activity: Activity = { ...input, id };
    await this.repo.updateActivity(activity);
    await this.log(current.projectId, 'Actividad actualizada', `${activity.name}: ${activity.progress} %`);
    return activity;
  }

  async setProgress(id: string, raw: unknown): Promise<Activity> {
    const current = await this.repo.getActivity(id);
    if (!current) throw new HttpError(404, 'La actividad no existe.');
    const value = num(asBody(raw).progress);
    if (!Number.isFinite(value)) throw new HttpError(422, 'Datos no válidos.', { progress: 'El avance debe ser un número.' });
    const progress = Math.min(100, Math.max(0, Math.round(value)));
    const updated = { ...current, progress };
    await this.repo.updateActivity(updated);
    await this.log(current.projectId, 'Avance actualizado', `${current.name}: ${current.progress} % → ${progress} %`);
    return updated;
  }

  async deleteActivity(id: string) {
    const current = await this.repo.getActivity(id);
    if (!current) throw new HttpError(404, 'La actividad no existe.');
    await this.repo.deleteActivity(id);
    await this.log(current.projectId, 'Actividad eliminada', current.name);
  }

  // ----- Partidas -----

  async createBudgetEntry(raw: unknown): Promise<BudgetEntry> {
    const input = readBudget(raw);
    await this.requireProject(input.projectId);
    const errors = validateBudgetEntry(input);
    assertValid(errors);
    const entry: BudgetEntry = { ...input, id: newId('bud') };
    await this.repo.insertBudgetEntry(entry);
    await this.log(entry.projectId, 'Partida registrada', entry.concept);
    return entry;
  }

  async updateBudgetEntry(id: string, raw: unknown): Promise<BudgetEntry> {
    const current = await this.repo.getBudgetEntry(id);
    if (!current) throw new HttpError(404, 'La partida no existe.');
    const input = { ...readBudget(raw), projectId: current.projectId };
    const errors = validateBudgetEntry(input);
    assertValid(errors);
    const entry: BudgetEntry = { ...input, id };
    await this.repo.updateBudgetEntry(entry);
    await this.log(entry.projectId, 'Partida actualizada', `${entry.concept}: ejecutado S/ ${entry.executed.toLocaleString('es-PE')}`);
    return entry;
  }

  async deleteBudgetEntry(id: string) {
    const current = await this.repo.getBudgetEntry(id);
    if (!current) throw new HttpError(404, 'La partida no existe.');
    await this.repo.deleteBudgetEntry(id);
    await this.log(current.projectId, 'Partida eliminada', current.concept);
  }

  // ----- Evidencias -----

  async createEvidence(raw: unknown): Promise<Evidence> {
    const input = readEvidence(raw);
    await this.requireProject(input.projectId);
    const errors: Record<string, string> = {};
    if (input.description.length < 5) errors.description = 'Describa la evidencia (mínimo 5 caracteres).';
    if (!input.date) errors.date = 'La fecha no es válida.';
    assertValid(errors);
    await this.requirePerson(input.authorId, 'authorId');
    if (input.activityId) {
      const a = await this.repo.getActivity(input.activityId);
      if (!a || a.projectId !== input.projectId) throw new HttpError(422, 'Datos no válidos.', { activityId: 'La actividad no pertenece al proyecto.' });
    }
    const evidence: Evidence = { ...input, id: newId('evi') };
    await this.repo.insertEvidence(evidence);
    await this.log(evidence.projectId, 'Evidencia registrada', evidence.description);
    return evidence;
  }

  async deleteEvidence(id: string) {
    const current = await this.repo.getEvidence(id);
    if (!current) throw new HttpError(404, 'La evidencia no existe.');
    await this.repo.deleteEvidence(id);
    await this.log(current.projectId, 'Evidencia eliminada', current.description);
  }

  // ----- Responsables -----

  async createPerson(raw: unknown): Promise<Person> {
    const input = readPerson(raw);
    const errors: Record<string, string> = {};
    if (input.name.length < 5) errors.name = 'Ingrese nombres y apellidos.';
    else if ((await this.repo.listPeople()).some((p) => p.name.toLowerCase() === input.name.toLowerCase())) errors.name = 'Este responsable ya está registrado.';
    if (input.role.length < 3) errors.role = 'Ingrese el cargo.';
    if (!validateEmail(input.email).valid) errors.email = 'Correo electrónico no válido.';
    assertValid(errors);
    const person: Person = { ...input, id: newId('per') };
    await this.repo.insertPerson(person);
    return person;
  }

  async deletePerson(id: string) {
    if (!(await this.repo.getPerson(id))) throw new HttpError(404, 'El responsable no existe.');
    if ((await this.repo.countAssignments(id)) > 0) throw new HttpError(409, 'El responsable tiene proyectos, actividades o evidencias asignadas.');
    await this.repo.deletePerson(id);
  }

  resetDemo() {
    return this.repo.resetDemo();
  }
}
