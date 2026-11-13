import { describe, expect, it } from 'vitest';
import { createSeed } from '../seed';
import { reducer } from '../store';
import type { GestionState } from '../types';

const HOY = new Date(2026, 9, 22);
const base = (): GestionState => createSeed(HOY);

describe('reducer del almacén (todas las acciones)', () => {
  it('reset sin estado vuelve a los datos demo; replace reemplaza todo', () => {
    const s = base();
    expect(reducer({ ...s, projects: [] }, { type: 'reset' }).projects.length).toBe(5);
    expect(reducer(s, { type: 'replace', state: { ...s, projects: [] } }).projects).toEqual([]);
  });

  it('updateProject cambia el proyecto y registra el historial', () => {
    const s = base();
    const p = { ...s.projects[0], name: 'Nombre nuevo del proyecto', status: 'Paralizado' as const };
    const n = reducer(s, { type: 'updateProject', project: p });
    expect(n.projects.find((x) => x.id === p.id)?.status).toBe('Paralizado');
    expect(n.history[0]).toMatchObject({ action: 'Proyecto actualizado', projectId: p.id });
  });

  it('addActivity / updateActivity / deleteActivity', () => {
    let s = base();
    s = reducer(s, {
      type: 'addActivity',
      activity: { projectId: 'pro-1', name: 'Nueva actividad', responsibleId: 'per-1', startDate: '2026-11-01', endDate: '2026-12-01', progress: 0, goalTarget: 5, goalAchieved: 0, goalUnit: 'u' },
    });
    const creada = s.activities[s.activities.length - 1];
    expect(creada.name).toBe('Nueva actividad');
    s = reducer(s, { type: 'updateActivity', activity: { ...creada, progress: 40 } });
    expect(s.activities.find((a) => a.id === creada.id)?.progress).toBe(40);
    s = reducer(s, { type: 'deleteActivity', id: creada.id });
    expect(s.activities.some((a) => a.id === creada.id)).toBe(false);
    expect(s.history[0].action).toBe('Actividad eliminada');
  });

  it('eliminar una actividad deja sus evidencias sin actividad', () => {
    const n = reducer(base(), { type: 'deleteActivity', id: 'act-1' });
    expect(n.evidence.find((e) => e.id === 'evi-1')?.activityId).toBeUndefined();
  });

  it('setProgress y deleteActivity sobre una actividad inexistente no cambian nada', () => {
    const s = base();
    expect(reducer(s, { type: 'setProgress', id: 'nada', progress: 10 })).toBe(s);
    expect(reducer(s, { type: 'deleteActivity', id: 'nada' })).toBe(s);
  });

  it('setProgress redondea y limita a 0-100', () => {
    const s = base();
    expect(reducer(s, { type: 'setProgress', id: 'act-3', progress: 55.6 }).activities.find((a) => a.id === 'act-3')?.progress).toBe(56);
    expect(reducer(s, { type: 'setProgress', id: 'act-3', progress: -9 }).activities.find((a) => a.id === 'act-3')?.progress).toBe(0);
  });

  it('partidas: add, update y delete (y delete inexistente no cambia)', () => {
    let s = base();
    s = reducer(s, { type: 'addBudget', entry: { projectId: 'pro-1', concept: 'Capacitación', planned: 1000, executed: 100 } });
    const b = s.budget[s.budget.length - 1];
    s = reducer(s, { type: 'updateBudget', entry: { ...b, executed: 900 } });
    expect(s.budget.find((x) => x.id === b.id)?.executed).toBe(900);
    s = reducer(s, { type: 'deleteBudget', id: b.id });
    expect(s.budget.some((x) => x.id === b.id)).toBe(false);
    expect(reducer(s, { type: 'deleteBudget', id: 'nada' })).toBe(s);
  });

  it('evidencias: add y delete (y delete inexistente no cambia)', () => {
    let s = base();
    s = reducer(s, { type: 'addEvidence', evidence: { projectId: 'pro-1', description: 'Acta firmada', date: '2026-10-22', authorId: 'per-1' } });
    expect(s.evidence[0].description).toBe('Acta firmada');
    const id = s.evidence[0].id;
    s = reducer(s, { type: 'deleteEvidence', id });
    expect(s.evidence.some((e) => e.id === id)).toBe(false);
    expect(reducer(s, { type: 'deleteEvidence', id: 'nada' })).toBe(s);
  });

  it('responsables: add y delete de uno libre', () => {
    let s = base();
    s = reducer(s, { type: 'addPerson', person: { name: 'Ana Paredes Rojas', role: 'Monitora', email: 'ana@ejemplo.pe' } });
    const p = s.people[s.people.length - 1];
    s = reducer(s, { type: 'deletePerson', id: p.id });
    expect(s.people.some((x) => x.id === p.id)).toBe(false);
  });

  it('una acción desconocida devuelve el mismo estado', () => {
    const s = base();
    expect(reducer(s, { type: 'otra' } as never)).toBe(s);
  });
});
