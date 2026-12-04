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
  /** Archivo de imagen guardado por la API (se muestra en la línea de tiempo pública de la obra). */
  photo?: string;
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

// ---------- Publicación en el portal, cuentas y papelera ----------

export type Programa = 'haku_winay' | 'agua_mas' | 'nucleos_ejecutores' | 'compras_myperu' | 'mi_abrigo';
export const PROGRAMAS: Record<Programa, string> = {
  haku_winay: 'Haku Wiñay / Noa Jayatai',
  agua_mas: 'Agua Más',
  nucleos_ejecutores: 'Núcleos Ejecutores',
  compras_myperu: 'Compras a MYPErú',
  mi_abrigo: 'Mi Abrigo',
};

/** Cómo aparece una obra en el portal público. Se guarda aparte del proyecto, para que editar el proyecto no borre su publicación. */
export interface Publicacion {
  publicado: boolean;
  programa: Programa;
  comunidad: string;
  familias: number;
  nucleoEjecutor: string;
  yachachiq: string;
  resumen: string;
  componentes: string[];
  /** Ruta de la imagen de portada: una ilustración del sitio (/obras/…) o una imagen subida (/api/media/…). */
  portada?: string;
  portadaAlt?: string;
  /** Imagen del estado inicial, para el comparador "antes y después". */
  portadaAntes?: string;
}

export type Rol = 'administrador' | 'jefe_proyecto' | 'monitor' | 'gerente';
export const ROLES: Rol[] = ['administrador', 'jefe_proyecto', 'monitor', 'gerente'];
export const ROL_NOMBRE: Record<Rol, string> = {
  administrador: 'Administrador',
  jefe_proyecto: 'Jefe de proyecto',
  monitor: 'Monitor',
  gerente: 'Gerente',
};

export interface Usuario {
  id: string;
  usuario: string;
  nombre: string;
  rol: Rol;
}

export interface ProyectoEnPapelera {
  project: Project;
  eliminadoEn: string;
  eliminadoPor: string;
}

export interface EntradaAuditoria {
  id: string;
  at: string;
  usuario: string;
  accion: string;
  entidad: string;
  entidadId: string;
  detalle: string;
}
