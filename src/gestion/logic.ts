import type { Activity, BudgetEntry, GestionState, Project } from './types';

const DAY = 86_400_000;

export const parseDate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const toISODate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const daysBetween = (a: Date, b: Date): number => Math.round((b.getTime() - a.getTime()) / DAY);

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// ---------- Actividades ----------

export type ActivityStatus = 'Pendiente' | 'En curso' | 'Retrasada' | 'Completada';

/** Avance esperado (lineal) según las fechas programadas. */
export function expectedProgress(a: Pick<Activity, 'startDate' | 'endDate'>, today: Date): number {
  const start = parseDate(a.startDate);
  const end = parseDate(a.endDate);
  if (today <= start) return 0;
  if (today >= end) return 100;
  return Math.round(((today.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100);
}

/** Una actividad está retrasada si venció sin completarse o si su avance real va más de 20 puntos por debajo del esperado. */
export function activityStatus(a: Activity, today: Date): ActivityStatus {
  if (a.progress >= 100) return 'Completada';
  if (today > parseDate(a.endDate)) return 'Retrasada';
  if (today < parseDate(a.startDate)) return 'Pendiente';
  return expectedProgress(a, today) - a.progress > 20 ? 'Retrasada' : 'En curso';
}

export function activityDelayDays(a: Activity, today: Date): number {
  const end = parseDate(a.endDate);
  return a.progress < 100 && today > end ? daysBetween(end, today) : 0;
}

/** Avance del proyecto: promedio de las actividades ponderado por su duración. */
export function projectProgress(acts: Activity[]): number {
  if (acts.length === 0) return 0;
  let total = 0;
  let weighted = 0;
  for (const a of acts) {
    const w = Math.max(1, daysBetween(parseDate(a.startDate), parseDate(a.endDate)) + 1);
    total += w;
    weighted += w * clamp(a.progress, 0, 100);
  }
  return Math.round(weighted / total);
}

/** Cumplimiento de metas: promedio del logro (tope 100 %) de las actividades con meta. */
export function goalCompliance(acts: Activity[]): number {
  const withGoal = acts.filter((a) => a.goalTarget > 0);
  if (withGoal.length === 0) return 0;
  const sum = withGoal.reduce((acc, a) => acc + Math.min(1, a.goalAchieved / a.goalTarget), 0);
  return Math.round((sum / withGoal.length) * 100);
}

// ---------- Presupuesto ----------

export interface BudgetSummary {
  planned: number;
  executed: number;
  balance: number;
  execPercent: number;
  overrun: boolean;
}

export function budgetSummary(entries: BudgetEntry[]): BudgetSummary {
  const planned = entries.reduce((a, e) => a + e.planned, 0);
  const executed = entries.reduce((a, e) => a + e.executed, 0);
  return {
    planned,
    executed,
    balance: planned - executed,
    execPercent: planned > 0 ? Math.round((executed / planned) * 100) : 0,
    overrun: executed > planned,
  };
}

// ---------- Salud y prioridad del proyecto ----------

export type Health = 'Normal' | 'En riesgo' | 'Crítico';

export function projectHealth(project: Project, acts: Activity[], entries: BudgetEntry[], today: Date): Health {
  if (project.status === 'Culminado') return 'Normal';
  const delayed = acts.filter((a) => activityStatus(a, today) === 'Retrasada').length;
  const b = budgetSummary(entries);
  const overdue = today > parseDate(project.endDate);
  if (overdue || delayed >= 2 || b.overrun) return 'Crítico';
  if (delayed === 1 || b.execPercent - projectProgress(acts) > 15) return 'En riesgo';
  return 'Normal';
}

export function priorityScore(health: Health, delayedCount: number): number {
  return (health === 'Crítico' ? 100 : health === 'En riesgo' ? 50 : 0) + delayedCount * 5;
}

// ---------- Indicadores ----------

export interface Indicators {
  totalProjects: number;
  running: number;
  finished: number;
  stalled: number;
  planned: number;
  avgProgress: number;
  budget: BudgetSummary;
  goals: number;
  delayedActivities: number;
  pendingActivities: number;
}

export function computeIndicators(s: GestionState, today: Date): Indicators {
  const count = (st: Project['status']) => s.projects.filter((p) => p.status === st).length;
  const progresses = s.projects.map((p) => projectProgress(s.activities.filter((a) => a.projectId === p.id)));
  const statuses = s.activities.map((a) => activityStatus(a, today));
  return {
    totalProjects: s.projects.length,
    running: count('En ejecución'),
    finished: count('Culminado'),
    stalled: count('Paralizado'),
    planned: count('Planificado'),
    avgProgress: progresses.length ? Math.round(progresses.reduce((a, b) => a + b, 0) / progresses.length) : 0,
    budget: budgetSummary(s.budget),
    goals: goalCompliance(s.activities),
    delayedActivities: statuses.filter((x) => x === 'Retrasada').length,
    pendingActivities: statuses.filter((x) => x === 'Pendiente' || x === 'En curso').length,
  };
}

// ---------- Validación y duplicados ----------

export type Errors = Record<string, string>;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Valida un par de fechas obligatorias y que el fin no sea anterior al inicio. */
function validarRango(e: Errors, inicio: string, fin: string): void {
  if (!inicio) e.startDate = 'Ingrese la fecha de inicio.';
  if (!fin) e.endDate = 'Ingrese la fecha de fin.';
  else if (inicio && fin < inicio) e.endDate = 'La fecha de fin no puede ser anterior al inicio.';
}

export function validateProject(
  input: Omit<Project, 'id'>,
  existing: Project[],
  editingId?: string,
): Errors {
  const e: Errors = {};
  const others = existing.filter((p) => p.id !== editingId);
  if (!input.code.trim()) e.code = 'Ingrese el código del proyecto.';
  else if (others.some((p) => normalize(p.code) === normalize(input.code)))
    e.code = 'Ya existe un proyecto con ese código (registro duplicado).';
  if (input.name.trim().length < 5) e.name = 'El nombre debe tener al menos 5 caracteres.';
  else if (
    others.some((p) => normalize(p.name) === normalize(input.name) && normalize(p.district) === normalize(input.district))
  )
    e.name = 'Ya existe un proyecto con el mismo nombre en este distrito.';
  if (!input.department.trim()) e.department = 'Seleccione el departamento.';
  if (!input.district.trim()) e.district = 'Ingrese el distrito.';
  validarRango(e, input.startDate, input.endDate);
  if (!(input.budget > 0)) e.budget = 'El presupuesto debe ser mayor que cero.';
  if (!input.responsibleId) e.responsibleId = 'Asigne un responsable.';
  return e;
}

/** La actividad debe quedar dentro del periodo del proyecto. */
function validarDentroDelProyecto(e: Errors, a: Omit<Activity, 'id'>, project: Project | undefined): void {
  if (!project) return;
  if (a.startDate && a.startDate < project.startDate) e.startDate = 'La actividad no puede empezar antes del proyecto.';
  if (a.endDate && a.endDate > project.endDate) e.endDate = 'La actividad no puede terminar después del proyecto.';
}

export function validateActivity(input: Omit<Activity, 'id'>, project: Project | undefined): Errors {
  const e: Errors = {};
  if (input.name.trim().length < 3) e.name = 'Ingrese el nombre de la actividad.';
  if (!input.responsibleId) e.responsibleId = 'Asigne un responsable.';
  validarRango(e, input.startDate, input.endDate);
  validarDentroDelProyecto(e, input, project);
  if (!(input.progress >= 0 && input.progress <= 100)) e.progress = 'El avance debe estar entre 0 y 100.';
  if (input.goalTarget < 0) e.goalTarget = 'La meta no puede ser negativa.';
  if (input.goalAchieved < 0) e.goalAchieved = 'El logro no puede ser negativo.';
  return e;
}

export function validateBudgetEntry(input: Pick<BudgetEntry, 'concept' | 'planned' | 'executed'>): Errors {
  const e: Errors = {};
  if (input.concept.trim().length < 3) e.concept = 'Ingrese el concepto.';
  if (!(input.planned >= 0)) e.planned = 'El monto programado no es válido.';
  if (!(input.executed >= 0)) e.executed = 'El monto ejecutado no es válido.';
  return e;
}

/** Pares de proyectos que parecen el mismo registro (mismo código, o mismo nombre y distrito). */
export function findDuplicateProjects(projects: Project[]): [Project, Project][] {
  const out: [Project, Project][] = [];
  for (let i = 0; i < projects.length; i++) {
    for (let j = i + 1; j < projects.length; j++) {
      const a = projects[i];
      const b = projects[j];
      if (
        normalize(a.code) === normalize(b.code) ||
        (normalize(a.name) === normalize(b.name) && normalize(a.district) === normalize(b.district))
      )
        out.push([a, b]);
    }
  }
  return out;
}

// ---------- Exportación ----------

export function toCsv(rows: (string | number)[][]): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(esc).join(',')).join('\r\n');
}
