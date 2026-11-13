import { fmtDate } from './format';
import { activityDelayDays, activityStatus, budgetSummary, goalCompliance, projectHealth, projectProgress } from './logic';
import type { GestionState } from './types';

/**
 * Reportes del sistema. Cada reporte es una definición independiente dentro de REPORTES:
 * agregar uno nuevo es añadir un elemento a la lista, sin modificar el resto del código (principio abierto/cerrado).
 */

export interface ReportTable {
  head: string[];
  rows: (string | number)[][];
}

export interface ReportDefinition {
  id: string;
  titulo: string;
  construir(state: GestionState, hoy: Date): ReportTable;
}

const persona = (s: GestionState, id: string) => s.people.find((p) => p.id === id)?.name ?? 'Sin asignar';
const codigoProyecto = (s: GestionState, id: string) => s.projects.find((p) => p.id === id)?.code ?? '-';

function proyectosPorEstado(estado: 'En ejecución' | 'Culminado') {
  return (s: GestionState, hoy: Date): ReportTable => ({
    head: ['Código', 'Proyecto', 'Departamento', 'Responsable', 'Inicio', 'Fin', 'Avance %', 'Ejecución %', 'Situación'],
    rows: s.projects
      .filter((p) => p.status === estado)
      .map((p) => {
        const acts = s.activities.filter((a) => a.projectId === p.id);
        const partidas = s.budget.filter((b) => b.projectId === p.id);
        return [
          p.code, p.name, p.department, persona(s, p.responsibleId), fmtDate(p.startDate), fmtDate(p.endDate),
          projectProgress(acts), budgetSummary(partidas).execPercent, projectHealth(p, acts, partidas, hoy),
        ];
      }),
  });
}

function actividadesPorEstado(estados: string[]) {
  return (s: GestionState, hoy: Date): ReportTable => ({
    head: ['Proyecto', 'Actividad', 'Responsable', 'Fin programado', 'Avance %', 'Estado', 'Días de atraso'],
    rows: s.activities
      .filter((a) => estados.includes(activityStatus(a, hoy)))
      .map((a) => [codigoProyecto(s, a.projectId), a.name, persona(s, a.responsibleId), fmtDate(a.endDate), a.progress, activityStatus(a, hoy), activityDelayDays(a, hoy)]),
  });
}

export const REPORTES: ReportDefinition[] = [
  { id: 'ejecucion', titulo: 'Proyectos en ejecución', construir: proyectosPorEstado('En ejecución') },
  { id: 'culminados', titulo: 'Proyectos culminados', construir: proyectosPorEstado('Culminado') },
  { id: 'actividades', titulo: 'Actividades pendientes', construir: actividadesPorEstado(['Pendiente', 'En curso', 'Retrasada']) },
  { id: 'retrasos', titulo: 'Actividades retrasadas', construir: actividadesPorEstado(['Retrasada']) },
  {
    id: 'presupuesto',
    titulo: 'Ejecución presupuestal',
    construir: (s) => ({
      head: ['Código', 'Proyecto', 'Asignado (S/)', 'Programado (S/)', 'Ejecutado (S/)', 'Saldo (S/)', 'Ejecución %'],
      rows: s.projects.map((p) => {
        const r = budgetSummary(s.budget.filter((b) => b.projectId === p.id));
        return [p.code, p.name, p.budget, r.planned, r.executed, r.balance, r.execPercent];
      }),
    }),
  },
  {
    id: 'metas',
    titulo: 'Cumplimiento de metas',
    construir: (s) => ({
      head: ['Proyecto', 'Actividad', 'Meta', 'Lograda', 'Unidad', 'Cumplimiento %'],
      rows: [
        ...s.activities
          .filter((a) => a.goalTarget > 0)
          .map((a) => [codigoProyecto(s, a.projectId), a.name, a.goalTarget, a.goalAchieved, a.goalUnit, Math.round(Math.min(1, a.goalAchieved / a.goalTarget) * 100)]),
        ['GENERAL', 'Todas las actividades', '', '', '', goalCompliance(s.activities)],
      ],
    }),
  },
];

export function buildReport(id: string, state: GestionState, hoy: Date): ReportTable {
  const definicion = REPORTES.find((r) => r.id === id);
  if (!definicion) throw new Error(`Reporte desconocido: ${id}`);
  return definicion.construir(state, hoy);
}

/** Índices de las columnas con montos en soles (el encabezado termina en "(S/)"). */
export const columnasMoneda = (head: string[]): number[] => head.flatMap((h, i) => (/\(S\/\)/.test(h) ? [i] : []));
