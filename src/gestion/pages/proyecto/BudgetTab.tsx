import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useGestion } from '../../store';
import { budgetSummary, validateBudgetEntry, type Errors } from '../../logic';
import type { BudgetEntry, Project } from '../../types';
import { Button, EmptyState, Kpi, Modal, money, ProgressBar, TextField } from '../../ui';

// ---------- Presupuesto ----------

const BudgetForm: React.FC<{ project: Project; entry?: BudgetEntry; onClose: () => void }> = ({ project, entry, onClose }) => {
  const { dispatch } = useGestion();
  const [concept, setConcept] = useState(entry?.concept ?? '');
  const [planned, setPlanned] = useState(entry?.planned ?? 0);
  const [executed, setExecuted] = useState(entry?.executed ?? 0);
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateBudgetEntry({ concept, planned, executed });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (entry) dispatch({ type: 'updateBudget', entry: { ...entry, concept, planned, executed } });
    else dispatch({ type: 'addBudget', entry: { projectId: project.id, concept, planned, executed } });
    onClose();
  };

  return (
    <Modal title={entry ? 'Editar partida' : 'Nueva partida presupuestal'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="b-concept" label="Concepto" value={concept} onChange={(e) => setConcept(e.target.value)} error={errors.concept} />
        <div className="grid grid-cols-2 gap-4">
          <TextField id="b-planned" label="Programado (S/)" type="number" min={0} value={planned} onChange={(e) => setPlanned(Number(e.target.value))} error={errors.planned} />
          <TextField id="b-exec" label="Ejecutado (S/)" type="number" min={0} value={executed} onChange={(e) => setExecuted(Number(e.target.value))} error={errors.executed} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit">Guardar partida</Button>
        </div>
      </form>
    </Modal>
  );
};

export const BudgetTab: React.FC<{ project: Project }> = ({ project }) => {
  const { state, dispatch, can } = useGestion();
  const [editing, setEditing] = useState<BudgetEntry | 'new' | null>(null);
  const entries = state.budget.filter((b) => b.projectId === project.id);
  const s = budgetSummary(entries);
  const assignedDiff = project.budget - s.planned;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Presupuesto asignado" value={money(project.budget)} />
        <Kpi label="Programado en partidas" value={money(s.planned)} hint={assignedDiff !== 0 ? `${assignedDiff > 0 ? 'Faltan' : 'Sobran'} ${money(Math.abs(assignedDiff))} por distribuir` : 'Distribuido por completo'} />
        <Kpi label="Ejecutado" value={money(s.executed)} hint={`${s.execPercent}% de lo programado`} tone={s.overrun ? 'bad' : 'default'} />
        <Kpi label="Saldo" value={money(s.balance)} tone={s.balance < 0 ? 'bad' : 'good'} />
      </div>
      {can('presupuesto.editar') && (
        <div className="flex justify-end">
          <Button onClick={() => setEditing('new')}><Plus className="w-4 h-4" aria-hidden="true" /> Nueva partida</Button>
        </div>
      )}
      {entries.length === 0 ? (
        <EmptyState>No hay partidas registradas.</EmptyState>
      ) : (
        <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200">
          <table className="w-full text-sm">
            <caption className="sr-only">Partidas presupuestales</caption>
            <thead>
              <tr className="text-left text-xs text-stone-600 border-b border-stone-200 bg-stone-50">
                <th scope="col" className="p-3">Concepto</th>
                <th scope="col" className="p-3 text-right">Programado</th>
                <th scope="col" className="p-3 text-right">Ejecutado</th>
                <th scope="col" className="p-3 text-right">Diferencia</th>
                <th scope="col" className="p-3">Ejecución</th>
                <th scope="col" className="p-3"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {entries.map((b) => {
                const diff = b.planned - b.executed;
                return (
                  <tr key={b.id}>
                    <td className="p-3 font-medium text-stone-900">{b.concept}</td>
                    <td className="p-3 text-right font-mono text-xs">{money(b.planned)}</td>
                    <td className="p-3 text-right font-mono text-xs">{money(b.executed)}</td>
                    <td className={`p-3 text-right font-mono text-xs ${diff < 0 ? 'text-red-700 font-bold' : ''}`}>{money(diff)}</td>
                    <td className="p-3"><ProgressBar value={b.planned ? Math.round((b.executed / b.planned) * 100) : 0} label={`Ejecución de ${b.concept}`} tone={diff < 0 ? 'red' : 'green'} /></td>
                    <td className="p-3 whitespace-nowrap">
                      {can('presupuesto.editar') && (<>
                      <button aria-label={`Editar ${b.concept}`} onClick={() => setEditing(b)} className="p-1.5 rounded hover:bg-stone-100 text-stone-700"><Pencil className="w-4 h-4" aria-hidden="true" /></button>
                      <button
                        aria-label={`Eliminar ${b.concept}`}
                        onClick={() => window.confirm(`¿Eliminar la partida "${b.concept}"?`) && dispatch({ type: 'deleteBudget', id: b.id })}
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
      {editing && <BudgetForm project={project} entry={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

