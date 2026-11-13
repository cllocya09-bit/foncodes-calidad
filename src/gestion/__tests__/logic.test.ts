import { describe, expect, it } from 'vitest';
import {
  activityDelayDays,
  activityStatus,
  budgetSummary,
  computeIndicators,
  expectedProgress,
  findDuplicateProjects,
  goalCompliance,
  projectHealth,
  projectProgress,
  toCsv,
  validateActivity,
  validateBudgetEntry,
  validateProject,
} from '../logic';
import { reducer } from '../store';
import { createSeed } from '../seed';
import type { Activity, Project } from '../types';

const TODAY = new Date(2026, 9, 22); // 22-oct-2026

const act = (over: Partial<Activity> = {}): Activity => ({
  id: 'a', projectId: 'p', name: 'Actividad', responsibleId: 'r',
  startDate: '2026-10-01', endDate: '2026-11-01', progress: 0, goalTarget: 10, goalAchieved: 0, goalUnit: 'u', ...over,
});

const proj = (over: Partial<Project> = {}): Project => ({
  id: 'p', code: 'PRY-1', name: 'Proyecto de prueba', department: 'Cusco', province: 'X', district: 'Y',
  description: '', status: 'En ejecución', startDate: '2026-01-01', endDate: '2026-12-31', budget: 1000, responsibleId: 'r', ...over,
});

describe('estado de actividades', () => {
  it('completada al 100 %', () => expect(activityStatus(act({ progress: 100 }), TODAY)).toBe('Completada'));
  it('pendiente si aún no empieza', () =>
    expect(activityStatus(act({ startDate: '2026-11-01', endDate: '2026-12-01' }), TODAY)).toBe('Pendiente'));
  it('retrasada si venció sin completarse', () => {
    const a = act({ startDate: '2026-08-01', endDate: '2026-10-01', progress: 80 });
    expect(activityStatus(a, TODAY)).toBe('Retrasada');
    expect(activityDelayDays(a, TODAY)).toBe(21);
  });
  it('retrasada si el avance está 20 puntos bajo lo esperado', () => {
    const a = act({ startDate: '2026-10-12', endDate: '2026-11-01', progress: 10 }); // esperado 50 %
    expect(expectedProgress(a, TODAY)).toBe(50);
    expect(activityStatus(a, TODAY)).toBe('Retrasada');
  });
  it('en curso si va según lo esperado', () =>
    expect(activityStatus(act({ startDate: '2026-10-12', endDate: '2026-11-01', progress: 45 }), TODAY)).toBe('En curso'));
  it('sin retraso en días si está completada', () =>
    expect(activityDelayDays(act({ endDate: '2026-01-01', progress: 100 }), TODAY)).toBe(0));
});

describe('avance y metas', () => {
  it('sin actividades el avance es 0', () => expect(projectProgress([])).toBe(0));
  it('pondera por duración', () => {
    const largo = act({ startDate: '2026-01-01', endDate: '2026-01-10', progress: 100 }); // 10 días
    const corto = act({ startDate: '2026-02-01', endDate: '2026-02-10', progress: 0 }); // 10 días
    expect(projectProgress([largo, corto])).toBe(50);
  });
  it('cumplimiento de metas con tope en 100 %', () => {
    expect(goalCompliance([act({ goalTarget: 10, goalAchieved: 20 }), act({ goalTarget: 10, goalAchieved: 0 })])).toBe(50);
    expect(goalCompliance([act({ goalTarget: 0 })])).toBe(0);
  });
});

describe('presupuesto', () => {
  const e = (planned: number, executed: number) => ({ id: 'x', projectId: 'p', concept: 'c', planned, executed });
  it('suma, saldo y porcentaje', () => {
    const s = budgetSummary([e(100, 40), e(100, 60)]);
    expect(s).toMatchObject({ planned: 200, executed: 100, balance: 100, execPercent: 50, overrun: false });
  });
  it('detecta sobre-ejecución', () => expect(budgetSummary([e(100, 120)]).overrun).toBe(true));
  it('sin partidas no falla', () => expect(budgetSummary([]).execPercent).toBe(0));
});

describe('salud del proyecto', () => {
  it('crítico si venció su plazo', () =>
    expect(projectHealth(proj({ endDate: '2026-10-01' }), [], [], TODAY)).toBe('Crítico'));
  it('crítico con dos actividades retrasadas', () => {
    const late = act({ startDate: '2026-08-01', endDate: '2026-10-01', progress: 10 });
    expect(projectHealth(proj(), [late, { ...late, id: 'b' }], [], TODAY)).toBe('Crítico');
  });
  it('en riesgo con una actividad retrasada', () => {
    const late = act({ startDate: '2026-08-01', endDate: '2026-10-01', progress: 10 });
    expect(projectHealth(proj(), [late], [], TODAY)).toBe('En riesgo');
  });
  it('un proyecto culminado es normal', () =>
    expect(projectHealth(proj({ status: 'Culminado', endDate: '2025-01-01' }), [], [], TODAY)).toBe('Normal'));
});

describe('validaciones y duplicados', () => {
  const base = (({ id: _id, ...rest }) => rest)(proj());
  it('proyecto válido sin errores', () => expect(validateProject(base, [])).toEqual({}));
  it('rechaza código duplicado', () =>
    expect(validateProject({ ...base, name: 'Otro nombre' }, [proj({ id: 'z' })]).code).toBeTruthy());
  it('permite editar sin chocar consigo mismo', () => expect(validateProject(base, [proj()], 'p')).toEqual({}));
  it('rechaza fechas invertidas y presupuesto cero', () => {
    const e = validateProject({ ...base, endDate: '2025-01-01', budget: 0 }, []);
    expect(e.endDate).toBeTruthy();
    expect(e.budget).toBeTruthy();
  });
  it('la actividad debe caber en el periodo del proyecto', () => {
    const { id: _id, ...a } = act({ startDate: '2025-12-01', endDate: '2027-01-01' });
    const e = validateActivity(a, proj());
    expect(e.startDate).toBeTruthy();
    expect(e.endDate).toBeTruthy();
  });
  it('avance fuera de rango', () => {
    const { id: _id, ...a } = act({ progress: 120 });
    expect(validateActivity(a, proj()).progress).toBeTruthy();
  });
  it('partida con montos negativos', () =>
    expect(validateBudgetEntry({ concept: 'Materiales', planned: -1, executed: 0 }).planned).toBeTruthy());
  it('detecta pares duplicados', () => {
    const pairs = findDuplicateProjects([proj({ id: '1' }), proj({ id: '2', code: 'pry-1' }), proj({ id: '3', code: 'OTRO', name: 'Distinto' })]);
    expect(pairs).toHaveLength(1);
  });
});

describe('indicadores y exportación', () => {
  it('cuenta proyectos y actividades retrasadas de los datos demo', () => {
    const s = createSeed(TODAY);
    const i = computeIndicators(s, TODAY);
    expect(i.totalProjects).toBe(5);
    expect(i.running + i.finished + i.planned + i.stalled).toBe(5);
    expect(i.delayedActivities).toBeGreaterThan(0);
    expect(i.avgProgress).toBeGreaterThan(0);
  });
  it('CSV escapa comas, comillas y saltos de línea', () => {
    expect(toCsv([['a,b', 'c"d', 1]])).toBe('"a,b","c""d",1');
  });
});

describe('reducer', () => {
  it('crea un proyecto y registra el historial', () => {
    const s = createSeed(TODAY);
    const { id: _id, ...p } = proj({ code: 'NUEVO-1', name: 'Proyecto nuevo' });
    const n = reducer(s, { type: 'addProject', project: p });
    expect(n.projects).toHaveLength(s.projects.length + 1);
    expect(n.history[0].action).toBe('Proyecto creado');
  });
  it('actualiza el avance con tope 0-100 y deja historial', () => {
    const s = createSeed(TODAY);
    const n = reducer(s, { type: 'setProgress', id: 'act-3', progress: 250 });
    expect(n.activities.find((a) => a.id === 'act-3')?.progress).toBe(100);
    expect(n.history[0].detail).toContain('→ 100 %');
  });
  it('eliminar un proyecto elimina sus datos asociados', () => {
    const s = createSeed(TODAY);
    const n = reducer(s, { type: 'deleteProject', id: 'pro-1' });
    expect(n.activities.some((a) => a.projectId === 'pro-1')).toBe(false);
    expect(n.budget.some((b) => b.projectId === 'pro-1')).toBe(false);
  });
  it('no permite eliminar un responsable asignado', () => {
    const s = createSeed(TODAY);
    expect(reducer(s, { type: 'deletePerson', id: 'per-1' }).people).toHaveLength(s.people.length);
  });
});
