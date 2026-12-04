import type { Rol } from './types';

/**
 * Qué puede hacer cada rol. Es un espejo de lo que exige el servidor (server/app.ts), que es quien decide de verdad:
 * aquí solo sirve para no mostrar botones que el servidor rechazaría.
 */
export type Accion =
  | 'proyectos.editar'
  | 'proyectos.eliminar'
  | 'proyectos.publicar'
  | 'actividades.editar'
  | 'actividades.avance'
  | 'presupuesto.editar'
  | 'evidencias.agregar'
  | 'evidencias.eliminar'
  | 'responsables.editar'
  | 'papelera.ver';

const ADMIN: Rol[] = ['administrador'];
const GESTION: Rol[] = ['administrador', 'jefe_proyecto'];
const CAMPO: Rol[] = ['administrador', 'jefe_proyecto', 'monitor'];

export const PERMISOS: Record<Accion, Rol[]> = {
  'proyectos.editar': GESTION,
  'proyectos.eliminar': ADMIN,
  'proyectos.publicar': ADMIN,
  'actividades.editar': GESTION,
  'actividades.avance': CAMPO,
  'presupuesto.editar': ADMIN,
  'evidencias.agregar': CAMPO,
  'evidencias.eliminar': GESTION,
  'responsables.editar': ADMIN,
  'papelera.ver': ADMIN,
};

/** Acciones que solo existen con el servidor (en el modo local no hay papelera ni publicación en el portal). */
export const SOLO_CON_SERVIDOR: Accion[] = ['proyectos.publicar', 'papelera.ver'];

export const puede = (rol: Rol | null | undefined, accion: Accion): boolean => (rol ? PERMISOS[accion].includes(rol) : false);
