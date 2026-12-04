import type { Activity, BudgetEntry, EntradaAuditoria, Evidence, GestionState, HistoryEntry, Person, Project, ProyectoEnPapelera, Publicacion, Rol, Usuario } from '../src/gestion/types';

/*
 * Puertos de acceso a datos, segregados por agregado (principio ISP): un cliente depende solo de lo que usa.
 * Las reglas de negocio, validaciones e historial viven en GestionService; aquí solo hay operaciones simples.
 * Los implementan MysqlRepo (producción) y MemoryRepo (pruebas); ambos cumplen el mismo contrato (ver repoContract.test.ts).
 */

export interface ProjectRepo {
  listProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  insertProject(p: Project): Promise<void>;
  updateProject(p: Project): Promise<void>;
  /** Elimina también sus actividades, partidas, evidencias e historial (cascada). */
  deleteProject(id: string): Promise<void>;
}

export interface ActivityRepo {
  getActivity(id: string): Promise<Activity | null>;
  insertActivity(a: Activity): Promise<void>;
  updateActivity(a: Activity): Promise<void>;
  /** Las evidencias de la actividad se conservan sin actividad (SET NULL). */
  deleteActivity(id: string): Promise<void>;
}

export interface BudgetRepo {
  getBudgetEntry(id: string): Promise<BudgetEntry | null>;
  insertBudgetEntry(b: BudgetEntry): Promise<void>;
  updateBudgetEntry(b: BudgetEntry): Promise<void>;
  deleteBudgetEntry(id: string): Promise<void>;
}

export interface EvidenceRepo {
  getEvidence(id: string): Promise<Evidence | null>;
  insertEvidence(e: Evidence): Promise<void>;
  deleteEvidence(id: string): Promise<void>;
}

export interface PersonRepo {
  listPeople(): Promise<Person[]>;
  getPerson(id: string): Promise<Person | null>;
  insertPerson(p: Person): Promise<void>;
  /** Falla si la persona tiene proyectos, actividades o evidencias asignadas (RESTRICT). */
  deletePerson(id: string): Promise<void>;
  /** Cantidad de proyectos, actividades y evidencias que tienen asignada a la persona. */
  countAssignments(personId: string): Promise<number>;
}

export interface HistoryRepo {
  addHistory(h: HistoryEntry): Promise<void>;
}

export interface MaintenanceRepo {
  getState(): Promise<GestionState>;
  /** Vuelve a cargar los datos de demostración. */
  resetDemo(): Promise<void>;
  /** Comprueba que la base responde. */
  ping(): Promise<void>;
}

export interface PublicationRepo {
  getPublication(projectId: string): Promise<Publicacion | null>;
  /** Crea o reemplaza la publicación del proyecto (falla si el proyecto no existe). */
  savePublication(projectId: string, p: Publicacion): Promise<void>;
  /** Publicaciones de los proyectos visibles (los de la papelera no aparecen). */
  listPublications(): Promise<Record<string, Publicacion>>;
  setEvidencePhoto(evidenceId: string, photo: string | null): Promise<void>;
}

/** Papelera: un proyecto eliminado se oculta (con todo lo suyo) y se puede restaurar; `deleteProject` lo borra de forma definitiva. */
export interface TrashRepo {
  trashProject(id: string, by: string, at: string): Promise<void>;
  restoreProject(id: string): Promise<void>;
  listTrashed(): Promise<ProyectoEnPapelera[]>;
  getTrashedProject(id: string): Promise<Project | null>;
  /** Archivos de imagen de las evidencias del proyecto (esté o no en la papelera), para borrarlos al eliminarlo definitivamente. */
  listEvidencePhotos(projectId: string): Promise<string[]>;
}

export interface UserRecord extends Usuario {
  claveHash: string;
  intentosFallidos: number;
  /** ISO; mientras sea futura, la cuenta no admite intentos de entrada. */
  bloqueadoHasta?: string;
  creadoEn: string;
}

export interface AccountRepo {
  findUserByName(usuario: string): Promise<UserRecord | null>;
  getUser(id: string): Promise<UserRecord | null>;
  listUsers(): Promise<UserRecord[]>;
  insertUser(u: UserRecord): Promise<void>;
  setLoginState(id: string, intentosFallidos: number, bloqueadoHasta: string | null): Promise<void>;
  createSession(tokenHash: string, userId: string, creadaEn: string, expiraEn: string): Promise<void>;
  /** Devuelve la sesión y su usuario, o null si no existe. */
  getSession(tokenHash: string): Promise<{ expiraEn: string; user: UserRecord } | null>;
  deleteSession(tokenHash: string): Promise<void>;
  deleteExpiredSessions(ahoraIso: string): Promise<void>;
}

export interface AuditRepo {
  addAudit(e: EntradaAuditoria): Promise<void>;
  listAudit(limit: number): Promise<EntradaAuditoria[]>;
}

/** Contrato completo: la unión de todos los puertos. */
export interface Repo
  extends ProjectRepo, ActivityRepo, BudgetRepo, EvidenceRepo, PersonRepo, HistoryRepo, MaintenanceRepo, PublicationRepo, TrashRepo, AccountRepo, AuditRepo {}

export type { Rol };
