import React, { useState } from 'react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { useGestion } from '../store';
import { activityStatus, budgetSummary, goalCompliance, projectHealth, projectProgress } from '../logic';
import { Badge, Button, EmptyState, fmtDate, healthTone, Kpi } from '../ui';
import { ProjectForm } from './Projects';
import { ActivitiesTab } from './proyecto/ActivitiesTab';
import { BudgetTab } from './proyecto/BudgetTab';
import { EvidenceTab } from './proyecto/EvidenceTab';
import { HistoryTab } from './proyecto/HistoryTab';
import { PortalTab } from './proyecto/PortalTab';

type Tab = 'actividades' | 'presupuesto' | 'evidencias' | 'historial' | 'portal';

// ---------- Detalle ----------

export const ProjectDetail: React.FC<{ projectId: string; onBack: () => void }> = ({ projectId, onBack }) => {
  const { state, dispatch, today, can, mode } = useGestion();
  const [tab, setTab] = useState<Tab>('actividades');
  const [editing, setEditing] = useState(false);
  const project = state.projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <div className="space-y-3">
        <EmptyState>El proyecto ya no existe.</EmptyState>
        <Button variant="secondary" onClick={onBack}>Volver a proyectos</Button>
      </div>
    );
  }

  const acts = state.activities.filter((a) => a.projectId === project.id);
  const entries = state.budget.filter((b) => b.projectId === project.id);
  const health = projectHealth(project, acts, entries, today);
  const tabs: [Tab, string][] = [
    ['actividades', `Actividades (${acts.length})`],
    ['presupuesto', 'Presupuesto'],
    ['evidencias', `Evidencias (${state.evidence.filter((e) => e.projectId === project.id).length})`],
    ['historial', 'Historial'],
    ...(can('proyectos.publicar') ? ([['portal', 'Portal público']] as [Tab, string][]) : []),
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}><ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a proyectos</Button>

      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-stone-600">{project.code}</p>
            <h2 className="text-xl font-serif font-bold text-stone-900">{project.name}</h2>
            <p className="text-sm text-stone-600 mt-1">
              {project.district}, {project.province && `${project.province}, `}{project.department} · {fmtDate(project.startDate)} - {fmtDate(project.endDate)} · Responsable: {state.people.find((p) => p.id === project.responsibleId)?.name ?? 'Sin asignar'}
            </p>
            {project.description && <p className="text-sm text-stone-700 mt-2 max-w-3xl">{project.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={healthTone(health)}>{health}</Badge>
            <Badge tone="neutral">{project.status}</Badge>
            {can('proyectos.editar') && <Button variant="secondary" onClick={() => setEditing(true)}><Pencil className="w-4 h-4" aria-hidden="true" /> Editar</Button>}
            {can('proyectos.eliminar') && (
              <Button
                variant="danger"
                onClick={() => {
                  const aviso = mode === 'api' ? `¿Mover el proyecto "${project.name}" a la papelera? Dejará de verse en el sistema y en el portal, y podrá restaurarlo.` : `¿Eliminar el proyecto "${project.name}" y todos sus datos?`;
                  if (window.confirm(aviso)) {
                    dispatch({ type: 'deleteProject', id: project.id });
                    onBack();
                  }
                }}
              ><Trash2 className="w-4 h-4" aria-hidden="true" /> {mode === 'api' ? 'Mover a la papelera' : 'Eliminar'}</Button>
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi label="Avance del proyecto" value={`${projectProgress(acts)}%`} />
          <Kpi label="Cumplimiento de metas" value={`${goalCompliance(acts)}%`} />
          <Kpi label="Ejecución presupuestal" value={`${budgetSummary(entries).execPercent}%`} tone={budgetSummary(entries).overrun ? 'bad' : 'default'} />
          <Kpi label="Actividades retrasadas" value={String(acts.filter((a) => activityStatus(a, today) === 'Retrasada').length)} />
        </div>
      </div>

      <div>
        <div role="tablist" aria-label="Secciones del proyecto" className="flex gap-1 border-b border-stone-200 overflow-x-auto">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap ${tab === id ? 'border-red-800 text-red-800' : 'border-transparent text-stone-600 hover:text-stone-900'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-4">
          {tab === 'actividades' && <ActivitiesTab project={project} />}
          {tab === 'presupuesto' && <BudgetTab project={project} />}
          {tab === 'evidencias' && <EvidenceTab project={project} />}
          {tab === 'historial' && <HistoryTab project={project} />}
          {tab === 'portal' && <PortalTab project={project} />}
        </div>
      </div>

      {editing && <ProjectForm project={project} onClose={() => setEditing(false)} />}
    </div>
  );
};
