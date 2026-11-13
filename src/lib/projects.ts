import type {
  BeneficiaryRecord,
  NucleoEjecutorDetail,
  ProgramType,
  ProjectIntervention,
} from '../types/foncodes';

export interface ProjectFilters {
  department?: string;
  program?: ProgramType | 'all';
  status?: string;
  search?: string;
}

const norm = (s: string) => s.toLowerCase();

/** Filtro multicriterio (intersección lógica AND). */
export function filterProjects(
  projects: ProjectIntervention[],
  { department = 'Todos', program = 'all', status = 'Todos', search = '' }: ProjectFilters,
): ProjectIntervention[] {
  const q = norm(search.trim());
  return projects.filter((p) => {
    const matchDept = department === 'Todos' || norm(p.department) === norm(department);
    const matchProg = program === 'all' || p.program === program;
    const matchStatus = status === 'Todos' || p.status === status;
    const matchSearch =
      q === '' ||
      [p.name, p.code, p.community, p.district].some((field) => norm(field).includes(q));
    return matchDept && matchProg && matchStatus && matchSearch;
  });
}

export function aggregateProjects(projects: ProjectIntervention[]) {
  return {
    count: projects.length,
    totalFamilies: projects.reduce((acc, p) => acc + p.beneficiaryFamilies, 0),
    totalBudget: projects.reduce((acc, p) => acc + p.budgetSol, 0),
  };
}

export function findBeneficiary(records: BeneficiaryRecord[], dni: string) {
  return records.find((b) => b.dni === dni.trim()) ?? null;
}

export function findNucleo(records: NucleoEjecutorDetail[], query: string) {
  const q = query.trim().toUpperCase();
  if (!q) return null;
  return (
    records.find((n) => n.code.toUpperCase().includes(q) || n.name.toUpperCase().includes(q)) ?? null
  );
}

/** Reglas de negocio de un núcleo ejecutor: ejecutado <= asignado, saldo no negativo. */
export function nucleoBalance(n: Pick<NucleoEjecutorDetail, 'assignedBudgetSol' | 'executedBudgetSol'>) {
  const balance = n.assignedBudgetSol - n.executedBudgetSol;
  return {
    balance,
    isConsistent: n.executedBudgetSol >= 0 && balance >= 0,
    executedPercent: n.assignedBudgetSol > 0 ? (n.executedBudgetSol / n.assignedBudgetSol) * 100 : 0,
  };
}

export const formatSoles = (n: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(n);
