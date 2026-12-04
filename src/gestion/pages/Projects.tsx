import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useGestion } from '../store';
import { budgetSummary, projectHealth, projectProgress, validateProject, type Errors } from '../logic';
import { PROJECT_STATUSES, type Project } from '../types';
import { Badge, Button, EmptyState, healthTone, Modal, money, ProgressBar, SelectField, TextAreaField, TextField, fmtDate } from '../ui';

export const DEPARTMENTS = [
  'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín',
  'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali',
];

type Draft = Omit<Project, 'id'>;

const emptyDraft = (responsibleId = ''): Draft => ({
  code: '', name: '', department: '', province: '', district: '', description: '',
  status: 'Planificado', startDate: '', endDate: '', budget: 0, responsibleId,
});

export const ProjectForm: React.FC<{ project?: Project; onClose: () => void }> = ({ project, onClose }) => {
  const { state, dispatch } = useGestion();
  const [draft, setDraft] = useState<Draft>(() => {
    if (project) {
      const { id: _id, ...rest } = project;
      return rest;
    }
    return emptyDraft();
  });
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProject(draft, state.projects, project?.id);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    if (project) dispatch({ type: 'updateProject', project: { ...draft, id: project.id } });
    else dispatch({ type: 'addProject', project: draft });
    onClose();
  };

  return (
    <Modal title={project ? 'Editar proyecto' : 'Nuevo proyecto'} onClose={onClose} wide>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField id="p-code" label="Código" value={draft.code} onChange={(e) => set('code', e.target.value)} error={errors.code} placeholder="PRY-2026-006" />
          <div className="sm:col-span-2">
            <TextField id="p-name" label="Nombre del proyecto" value={draft.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            id="p-dep"
            label="Departamento"
            value={draft.department}
            onChange={(e) => set('department', e.target.value)}
            error={errors.department}
            placeholder="Seleccione"
            options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          />
          <TextField id="p-prov" label="Provincia" value={draft.province} onChange={(e) => set('province', e.target.value)} />
          <TextField id="p-dis" label="Distrito" value={draft.district} onChange={(e) => set('district', e.target.value)} error={errors.district} />
        </div>
        <TextAreaField id="p-desc" label="Descripción (opcional)" value={draft.description} onChange={(e) => set('description', e.target.value)} />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <TextField id="p-start" label="Inicio" type="date" value={draft.startDate} onChange={(e) => set('startDate', e.target.value)} error={errors.startDate} />
          <TextField id="p-end" label="Fin" type="date" value={draft.endDate} onChange={(e) => set('endDate', e.target.value)} error={errors.endDate} />
          <TextField
            id="p-budget"
            label="Presupuesto (S/)"
            type="number"
            min={0}
            value={draft.budget || ''}
            onChange={(e) => set('budget', Number(e.target.value))}
            error={errors.budget}
          />
          <SelectField
            id="p-status"
            label="Estado"
            value={draft.status}
            onChange={(e) => set('status', e.target.value as Project['status'])}
            options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
          />
        </div>
        <SelectField
          id="p-resp"
          label="Responsable del proyecto"
          value={draft.responsibleId}
          onChange={(e) => set('responsibleId', e.target.value)}
          error={errors.responsibleId}
          placeholder="Seleccione"
          options={state.people.map((p) => ({ value: p.id, label: `${p.name} (${p.role})` }))}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">{project ? 'Guardar cambios' : 'Registrar proyecto'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export const Projects: React.FC<{ onOpenProject: (id: string) => void }> = ({ onOpenProject }) => {
  const { state, today, can } = useGestion();
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Todos');
  const [healthFilter, setHealthFilter] = useState('Todos');

  const rows = useMemo(
    () =>
      state.projects.map((p) => {
        const acts = state.activities.filter((a) => a.projectId === p.id);
        const entries = state.budget.filter((b) => b.projectId === p.id);
        return {
          p,
          progress: projectProgress(acts),
          budget: budgetSummary(entries),
          health: projectHealth(p, acts, entries, today),
          responsible: state.people.find((x) => x.id === p.responsibleId)?.name ?? 'Sin asignar',
        };
      }),
    [state, today],
  );

  const q = query.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (status === 'Todos' || r.p.status === status) &&
      (healthFilter === 'Todos' || r.health === healthFilter) &&
      (!q || [r.p.name, r.p.code, r.p.district, r.p.department, r.responsible].some((x) => x.toLowerCase().includes(q))),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative">
            <label htmlFor="q-proy" className="sr-only">
              Buscar proyectos
            </label>
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="q-proy"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, código, distrito o responsable"
              className="pl-9 pr-3 py-2 w-72 max-w-full border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-800"
            />
          </div>
          <div className="w-40">
            <SelectField id="f-status" label="Estado" value={status} onChange={(e) => setStatus(e.target.value)} options={['Todos', ...PROJECT_STATUSES].map((s) => ({ value: s, label: s }))} />
          </div>
          <div className="w-40">
            <SelectField id="f-health" label="Situación" value={healthFilter} onChange={(e) => setHealthFilter(e.target.value)} options={['Todos', 'Normal', 'En riesgo', 'Crítico'].map((s) => ({ value: s, label: s }))} />
          </div>
        </div>
        {can('proyectos.editar') && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" /> Nuevo proyecto
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No hay proyectos que coincidan con los filtros.</EmptyState>
      ) : (
        <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200">
          <table className="w-full text-sm">
            <caption className="sr-only">Lista de proyectos sociales</caption>
            <thead>
              <tr className="text-left text-xs text-stone-600 border-b border-stone-200 bg-stone-50">
                <th scope="col" className="p-3">Proyecto</th>
                <th scope="col" className="p-3">Estado</th>
                <th scope="col" className="p-3">Avance</th>
                <th scope="col" className="p-3">Presupuesto</th>
                <th scope="col" className="p-3">Periodo</th>
                <th scope="col" className="p-3">Situación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filtered.map((r) => (
                <tr key={r.p.id} className="hover:bg-stone-50">
                  <td className="p-3">
                    <button onClick={() => onOpenProject(r.p.id)} className="text-left font-semibold text-red-800 hover:underline">
                      {r.p.name}
                    </button>
                    <p className="text-xs text-stone-600">
                      {r.p.code} · {r.p.district}, {r.p.department} · {r.responsible}
                    </p>
                  </td>
                  <td className="p-3"><Badge tone={r.p.status === 'Culminado' ? 'ok' : r.p.status === 'Paralizado' ? 'bad' : 'info'}>{r.p.status}</Badge></td>
                  <td className="p-3"><ProgressBar value={r.progress} label={`Avance de ${r.p.name}`} /></td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="font-mono text-xs">{money(r.budget.executed)}</span>
                    <span className="text-xs text-stone-500"> / {money(r.budget.planned)}</span>
                  </td>
                  <td className="p-3 text-xs text-stone-600 whitespace-nowrap">{fmtDate(r.p.startDate)} - {fmtDate(r.p.endDate)}</td>
                  <td className="p-3"><Badge tone={healthTone(r.health)}>{r.health}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating && <ProjectForm onClose={() => setCreating(false)} />}
    </div>
  );
};
