import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useGestion } from '../../store';
import { activityDelayDays, activityStatus, validateActivity, type Errors } from '../../logic';
import type { Activity, Project } from '../../types';
import { activityTone, Badge, Button, EmptyState, fmtDate, Modal, ProgressBar, SelectField, TextField } from '../../ui';

// ---------- Actividades ----------

type ActDraft = Omit<Activity, 'id'>;

const ActivityForm: React.FC<{ project: Project; activity?: Activity; onClose: () => void }> = ({ project, activity, onClose }) => {
  const { state, dispatch } = useGestion();
  const [d, setD] = useState<ActDraft>(() => {
    if (activity) {
      const { id: _id, ...rest } = activity;
      return rest;
    }
    return {
      projectId: project.id, name: '', responsibleId: project.responsibleId, startDate: project.startDate, endDate: project.endDate,
      progress: 0, goalTarget: 0, goalAchieved: 0, goalUnit: '',
    };
  });
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof ActDraft>(k: K, v: ActDraft[K]) => setD((x) => ({ ...x, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateActivity(d, project);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (activity) dispatch({ type: 'updateActivity', activity: { ...d, id: activity.id } });
    else dispatch({ type: 'addActivity', activity: d });
    onClose();
  };

  return (
    <Modal title={activity ? 'Editar actividad' : 'Nueva actividad'} onClose={onClose} wide>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="a-name" label="Nombre de la actividad" value={d.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            id="a-resp" label="Responsable" value={d.responsibleId} onChange={(e) => set('responsibleId', e.target.value)}
            error={errors.responsibleId} placeholder="Seleccione" options={state.people.map((p) => ({ value: p.id, label: p.name }))}
          />
          <TextField id="a-start" label="Inicio" type="date" value={d.startDate} onChange={(e) => set('startDate', e.target.value)} error={errors.startDate} />
          <TextField id="a-end" label="Fin" type="date" value={d.endDate} onChange={(e) => set('endDate', e.target.value)} error={errors.endDate} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <TextField id="a-prog" label="Avance (%)" type="number" min={0} max={100} value={d.progress} onChange={(e) => set('progress', Number(e.target.value))} error={errors.progress} />
          <TextField id="a-target" label="Meta programada" type="number" min={0} value={d.goalTarget} onChange={(e) => set('goalTarget', Number(e.target.value))} error={errors.goalTarget} />
          <TextField id="a-ach" label="Meta lograda" type="number" min={0} value={d.goalAchieved} onChange={(e) => set('goalAchieved', Number(e.target.value))} error={errors.goalAchieved} />
          <TextField id="a-unit" label="Unidad" value={d.goalUnit} onChange={(e) => set('goalUnit', e.target.value)} placeholder="familias" />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit">{activity ? 'Guardar cambios' : 'Registrar actividad'}</Button>
        </div>
      </form>
    </Modal>
  );
};

const ProgressEditor: React.FC<{ activity: Activity }> = ({ activity }) => {
  const { dispatch, can } = useGestion();
  const [v, setV] = useState(String(activity.progress));
  React.useEffect(() => setV(String(activity.progress)), [activity.progress]);
  const commit = () => {
    const n = Number(v);
    if (Number.isFinite(n) && n !== activity.progress) dispatch({ type: 'setProgress', id: activity.id, progress: n });
    else setV(String(activity.progress));
  };
  if (!can('actividades.avance')) return <span className="font-mono text-xs">{activity.progress}%</span>;
  return (
    <input
      type="number"
      min={0}
      max={100}
      value={v}
      aria-label={`Avance de ${activity.name} (porcentaje)`}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur())}
      className="w-16 px-2 py-1 border border-stone-300 rounded text-xs font-mono"
    />
  );
};

export const ActivitiesTab: React.FC<{ project: Project }> = ({ project }) => {
  const { state, dispatch, today, can } = useGestion();
  const [editing, setEditing] = useState<Activity | 'new' | null>(null);
  const acts = state.activities.filter((a) => a.projectId === project.id);
  const person = (id: string) => state.people.find((p) => p.id === id)?.name ?? 'Sin asignar';

  return (
    <div className="space-y-3">
      {can('actividades.editar') && (
        <div className="flex justify-end">
          <Button onClick={() => setEditing('new')}><Plus className="w-4 h-4" aria-hidden="true" /> Nueva actividad</Button>
        </div>
      )}
      {acts.length === 0 ? (
        <EmptyState>Este proyecto aún no tiene actividades.</EmptyState>
      ) : (
        <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200">
          <table className="w-full text-sm">
            <caption className="sr-only">Actividades del proyecto</caption>
            <thead>
              <tr className="text-left text-xs text-stone-600 border-b border-stone-200 bg-stone-50">
                <th scope="col" className="p-3">Actividad</th>
                <th scope="col" className="p-3">Responsable</th>
                <th scope="col" className="p-3">Plazo</th>
                <th scope="col" className="p-3">Avance</th>
                <th scope="col" className="p-3">Meta</th>
                <th scope="col" className="p-3">Estado</th>
                <th scope="col" className="p-3"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {acts.map((a) => {
                const st = activityStatus(a, today);
                const delay = activityDelayDays(a, today);
                return (
                  <tr key={a.id}>
                    <td className="p-3 font-medium text-stone-900">{a.name}</td>
                    <td className="p-3 text-xs text-stone-700">{person(a.responsibleId)}</td>
                    <td className="p-3 text-xs text-stone-600 whitespace-nowrap">{fmtDate(a.startDate)} - {fmtDate(a.endDate)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={a.progress} label={`Avance de ${a.name}`} tone={st === 'Retrasada' ? 'red' : 'green'} />
                        <ProgressEditor activity={a} />
                      </div>
                    </td>
                    <td className="p-3 text-xs font-mono whitespace-nowrap">{a.goalAchieved}/{a.goalTarget} {a.goalUnit}</td>
                    <td className="p-3">
                      <Badge tone={activityTone(st)}>{st}</Badge>
                      {delay > 0 && <p className="text-[11px] text-red-700 mt-1">{delay} días de atraso</p>}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {can('actividades.editar') && (<>
                      <button aria-label={`Editar ${a.name}`} onClick={() => setEditing(a)} className="p-1.5 rounded hover:bg-stone-100 text-stone-700"><Pencil className="w-4 h-4" aria-hidden="true" /></button>
                      <button
                        aria-label={`Eliminar ${a.name}`}
                        onClick={() => window.confirm(`¿Eliminar la actividad "${a.name}"?`) && dispatch({ type: 'deleteActivity', id: a.id })}
                        className="p-1.5 rounded hover:bg-red-50 text-red-800"
                      ><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
                      </>)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {editing && <ActivityForm project={project} activity={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

