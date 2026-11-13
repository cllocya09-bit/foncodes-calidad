export type ProjectStatus = 'Planificado' | 'En ejecución' | 'Culminado' | 'Paralizado';

export interface Person {
  id: string;
  name: string;
  role: string;
  email: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  department: string;
  province: string;
  district: string;
  description: string;
  status: ProjectStatus;
  startDate: string; // AAAA-MM-DD
  endDate: string;
  budget: number; // presupuesto asignado (S/)
  responsibleId: string;
}

export interface Activity {
  id: string;
  projectId: string;
  name: string;
  responsibleId: string;
  startDate: string;
  endDate: string;
  progress: number; // 0 a 100
  goalTarget: number;
  goalAchieved: number;
  goalUnit: string;
}

export interface BudgetEntry {
  id: string;
  projectId: string;
  concept: string;
  planned: number;
  executed: number;
}

export interface Evidence {
  id: string;
  projectId: string;
  activityId?: string;
  description: string;
  date: string;
  fileName?: string;
  authorId: string;
}

export interface HistoryEntry {
  id: string;
  at: string; // ISO con hora
  projectId: string;
  action: string;
  detail: string;
}

export interface GestionState {
  people: Person[];
  projects: Project[];
  activities: Activity[];
  budget: BudgetEntry[];
  evidence: Evidence[];
  history: HistoryEntry[];
}

export const PROJECT_STATUSES: ProjectStatus[] = ['Planificado', 'En ejecución', 'Culminado', 'Paralizado'];
