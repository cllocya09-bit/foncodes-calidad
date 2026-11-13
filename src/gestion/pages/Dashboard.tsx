import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useGestion } from '../store';
import {
  activityDelayDays,
  activityStatus,
  budgetSummary,
  computeIndicators,
  findDuplicateProjects,
  priorityScore,
  projectHealth,
  projectProgress,
} from '../logic';
import { Badge, EmptyState, healthTone, Kpi, money, ProgressBar } from '../ui';

export const Dashboard: React.FC<{ onOpenProject: (id: string) => void }> = ({ onOpenProject }) => {
  const { state, today } = useGestion();
  const ind = useMemo(() => computeIndicators(state, today), [state, today]);

  const rows = useMemo(
    () =>
      state.projects.map((p) => {
        const acts = state.activities.filter((a) => a.projectId === p.id);
        const entries = state.budget.filter((b) => b.projectId === p.id);
        const health = projectHealth(p, acts, entries, today);
        const delayed = acts.filter((a) => activityStatus(a, today) === 'Retrasada').length;
        return { p, health, delayed, progress: projectProgress(acts), budget: budgetSummary(entries), score: priorityScore(health, delayed) };
      }),
    [state, today],
  );

  const priority = [...rows].filter((r) => r.score > 0 && r.p.status !== 'Culminado').sort((a, b) => b.score - a.score).slice(0, 5);

  const lateActivities = state.activities
    .filter((a) => activityStatus(a, today) === 'Retrasada')
    .map((a) => ({ a, project: state.projects.find((p) => p.id === a.projectId), days: activityDelayDays(a, today) }))
    .sort((x, y) => y.days - x.days);

  const maxBudget = Math.max(1, ...rows.map((r) => Math.max(r.budget.planned, r.budget.executed)));
  const duplicates = findDuplicateProjects(state.projects);
  const personName = (id: string) => state.people.find((x) => x.id === id)?.name ?? 'Sin asignar';

  return (
    <div className="space-y-8">
      <section aria-labelledby="kpis">
        <h2 id="kpis" className="sr-only">
          Indicadores generales
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi label="Proyectos registrados" value={String(ind.totalProjects)} hint={`${ind.planned} planificados`} />
          <Kpi label="En ejecución" value={String(ind.running)} hint={`${ind.stalled} paralizados`} />
          <Kpi label="Culminados" value={String(ind.finished)} />
          <Kpi label="Avance promedio" value={`${ind.avgProgress}%`} />
          <Kpi
            label="Ejecución presupuestal"
            value={`${ind.budget.execPercent}%`}
            hint={`${money(ind.budget.executed)} de ${money(ind.budget.planned)}`}
            tone={ind.budget.overrun ? 'bad' : 'default'}
          />
          <Kpi label="Cumplimiento de metas" value={`${ind.goals}%`} />
          <Kpi label="Actividades retrasadas" value={String(ind.delayedActivities)} tone={ind.delayedActivities ? 'bad' : 'good'} />
          <Kpi label="Actividades pendientes o en curso" value={String(ind.pendingActivities)} />
        </div>
      </section>

      {duplicates.length > 0 && (
        <div role="alert" className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-sm text-amber-950 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            Se detectaron {duplicates.length} posible(s) registro(s) duplicado(s):{' '}
            {duplicates.map(([a, b]) => `${a.code} y ${b.code}`).join('; ')}.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section aria-labelledby="prioridad" className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 id="prioridad" className="font-serif font-bold text-stone-900 text-lg">
            Proyectos que requieren atención prioritaria
          </h2>
          {priority.length === 0 ? (
            <div className="mt-3">
              <EmptyState>Ningún proyecto está en riesgo.</EmptyState>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-stone-200">
              {priority.map((r) => (
                <li key={r.p.id} className="py-3 flex items-center gap-3 justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900 truncate">{r.p.name}</p>
                    <p className="text-xs text-stone-600">
                      {r.p.code} · {r.delayed} actividad(es) retrasada(s) · ejecución {r.budget.execPercent}%
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge tone={healthTone(r.health)}>{r.health}</Badge>
                    <button
                      onClick={() => onOpenProject(r.p.id)}
                      aria-label={`Abrir ${r.p.name}`}
                      className="p-1.5 rounded-lg text-stone-700 hover:bg-stone-100"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="retrasos" className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 id="retrasos" className="font-serif font-bold text-stone-900 text-lg">
            Actividades retrasadas
          </h2>
          {lateActivities.length === 0 ? (
            <div className="mt-3">
              <EmptyState>No hay actividades retrasadas.</EmptyState>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-stone-200 max-h-72 overflow-y-auto">
              {lateActivities.map(({ a, project, days }) => (
                <li key={a.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-stone-900">{a.name}</p>
                    <Badge tone="bad">{days > 0 ? `${days} días de atraso` : 'Avance bajo lo esperado'}</Badge>
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {project?.code} · {personName(a.responsibleId)} · avance {a.progress}%
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section aria-labelledby="avance" className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 id="avance" className="font-serif font-bold text-stone-900 text-lg">
            Avance por proyecto
          </h2>
          <ul className="mt-4 space-y-3">
            {rows.map((r) => (
              <li key={r.p.id}>
                <div className="flex justify-between text-xs text-stone-700 mb-1">
                  <span className="truncate pr-2">{r.p.name}</span>
                  <span className="shrink-0 text-stone-500">{r.p.status}</span>
                </div>
                <ProgressBar value={r.progress} label={`Avance de ${r.p.name}`} tone={r.health === 'Crítico' ? 'red' : r.health === 'En riesgo' ? 'amber' : 'green'} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="presupuesto" className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 id="presupuesto" className="font-serif font-bold text-stone-900 text-lg">
            Presupuesto: programado vs ejecutado
          </h2>
          <ul className="mt-4 space-y-4">
            {rows.map((r) => (
              <li key={r.p.id}>
                <p className="text-xs text-stone-700 mb-1 truncate">{r.p.name}</p>
                <div className="space-y-1" role="img" aria-label={`${r.p.name}: programado ${money(r.budget.planned)}, ejecutado ${money(r.budget.executed)}`}>
                  <div className="h-2.5 rounded bg-stone-300" style={{ width: `${(r.budget.planned / maxBudget) * 100}%` }} />
                  <div
                    className={`h-2.5 rounded ${r.budget.overrun ? 'bg-red-700' : 'bg-emerald-600'}`}
                    style={{ width: `${(r.budget.executed / maxBudget) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-stone-500 mt-1">
                  {money(r.budget.executed)} de {money(r.budget.planned)}
                  {r.budget.overrun && <strong className="text-red-700"> · excede lo programado</strong>}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex gap-4 text-[11px] text-stone-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-stone-300" aria-hidden="true" /> Programado
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600" aria-hidden="true" /> Ejecutado
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-red-700" aria-hidden="true" /> Excede
            </span>
          </p>
        </section>
      </div>
    </div>
  );
};
