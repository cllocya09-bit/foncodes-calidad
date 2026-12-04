export type ProgramType = 
  | 'haku_winay' 
  | 'agua_mas' 
  | 'nucleos_ejecutores' 
  | 'compras_myperu' 
  | 'mi_abrigo';

export interface ProjectIntervention {
  id: string;
  code: string; // e.g. CUI-248190
  name: string;
  program: ProgramType;
  department: string;
  province: string;
  district: string;
  community: string;
  budgetSol: number;
  progressPercent: number;
  status: 'En formulación' | 'En ejecución' | 'Concluido y liquidado' | 'En evaluación';
  beneficiaryFamilies: number;
  yachachiqLead: string;
  nucleoEjecutorName: string;
  startDate: string;
  endDate: string;
  summary: string;
  components: string[];
  /** Imagen de portada (ruta pública). Las del prototipo son ilustraciones referenciales, no fotos de la obra. */
  image?: string;
  imageAlt?: string;
  /** Imagen del estado inicial de la obra, para el comparador "antes y después". */
  imageBefore?: string;
  /** true si la imagen es una ilustración y no una foto real de la obra. */
  imageReferential?: boolean;
  /** Solo cuando los datos vienen de la gestión (API): presupuesto programado y ejecutado. */
  spending?: { planned: number; executed: number };
  /** Fecha de la evidencia más reciente registrada (sello "verificado"). */
  verifiedOn?: string;
  /** Evidencias recientes para la línea de tiempo pública (sin autor ni nombre de archivo). */
  timeline?: { date: string; description: string; photo?: string }[];
}

export interface BeneficiaryRecord {
  dni: string;
  fullName: string;
  department: string;
  community: string;
  program: ProgramType;
  nucleoEjecutorCode: string;
  status: 'Activo - En Asistencia Técnica' | 'Graduado' | 'En Evaluación';
  technicalPackage: string;
  registeredDate: string;
  lastInspectionDate: string;
  savingsAccountStatus: 'Aperturada (Banco de la Nación)' | 'En trámite' | 'No aplica';
}

export interface NucleoEjecutorDetail {
  code: string;
  name: string;
  president: string;
  treasurer: string;
  fiscal: string;
  secretary: string;
  assignedBudgetSol: number;
  executedBudgetSol: number;
  renditionStatus: 'Al día' | 'En revisión' | 'Observado';
  department: string;
  district: string;
}

export type TestCategory = 
  | 'Funcional' 
  | 'Valores Límite' 
  | 'Seguridad & Sanitización' 
  | 'Accesibilidad WCAG' 
  | 'Rendimiento & Carga' 
  | 'Tolerancia a Fallos';

export type TestStatus = 'idle' | 'running' | 'passed' | 'failed' | 'warning';

export interface TestCase {
  id: string;
  code: string;
  name: string;
  category: TestCategory;
  priority: 'Alta' | 'Media' | 'Baja';
  objective: string;
  preconditions: string;
  inputData: string;
  expectedResult: string;
  actualResult?: string;
  status: TestStatus;
  executionTimeMs?: number;
  assertions: {
    name: string;
    passed: boolean;
    detail: string;
  }[];
  isoStandard: string; // e.g., "ISO/IEC 25010 - Adecuación Funcional"
}

export interface ISOQualityMetric {
  characteristic: string;
  description: string;
  weight: number;
  score: number; // 0 - 100
  status: 'Excelente' | 'Aceptable' | 'Requiere Mejora';
  criteria: string[];
}

export interface DigitalTramite {
  ticketCode: string;
  dniRuc: string;
  applicantName: string;
  email: string;
  phone: string;
  subjectType: 'Solicitud de Intervención' | 'Rendición de Cuentas' | 'Denuncia Anticorrupción' | 'Consulta Ciudadana' | 'Certificación';
  description: string;
  createdAt: string;
  status: 'Recibido' | 'En Calificación' | 'Derivado a Unidad Territorial' | 'Atendido';
}
