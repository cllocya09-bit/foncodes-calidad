import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../../api';
import { useGestion } from '../../store';
import { toISODate } from '../../logic';
import type { Project } from '../../types';
import { Button, EmptyState, fmtDate, SelectField, TextAreaField } from '../../ui';

// ---------- Evidencias ----------

export const EvidenceTab: React.FC<{ project: Project }> = ({ project }) => {
  const { state, dispatch, can, mode, reload } = useGestion();
  const [fotoError, setFotoError] = useState('');
  const acts = state.activities.filter((a) => a.projectId === project.id);
  const items = state.evidence.filter((e) => e.projectId === project.id);
  const [description, setDescription] = useState('');
  const [activityId, setActivityId] = useState('');
  const [authorId, setAuthorId] = useState(project.responsibleId);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 5) {
      setError('Describa la evidencia (mínimo 5 caracteres).');
      return;
    }
    setError('');
    dispatch({
      type: 'addEvidence',
      evidence: { projectId: project.id, activityId: activityId || undefined, description: description.trim(), date: toISODate(new Date()), fileName: fileName || undefined, authorId },
    });
    setDescription('');
    setFileName('');
  };

  const shown = items.filter((e) => !filter || e.activityId === filter);

  const subirFoto = async (id: string, archivo: File | undefined) => {
    if (!archivo) return;
    setFotoError('');
    try {
      await adminApi.subirFotoDeEvidencia(id, archivo);
      await reload();
    } catch (e) {
      setFotoError(e instanceof Error ? e.message : 'No se pudo subir la foto.');
    }
  };

  return (
    <div className="space-y-4">
      {can('evidencias.agregar') && <form onSubmit={submit} noValidate className="bg-white rounded-2xl border border-stone-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <TextAreaField id="e-desc" label="Descripción de la evidencia" value={description} onChange={(e) => setDescription(e.target.value)} error={error} />
        </div>
        <SelectField id="e-act" label="Actividad relacionada" value={activityId} onChange={(e) => setActivityId(e.target.value)} placeholder="General del proyecto" options={acts.map((a) => ({ value: a.id, label: a.name }))} />
        <SelectField id="e-author" label="Registrado por" value={authorId} onChange={(e) => setAuthorId(e.target.value)} options={state.people.map((p) => ({ value: p.id, label: p.name }))} />
        <div className="md:col-span-2">
          <label htmlFor="e-file" className="block text-xs font-medium text-stone-700 mb-1">Archivo de sustento (opcional)</label>
          <input id="e-file" type="file" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} className="text-xs" />
          <p className="mt-1 text-[11px] text-stone-600">{mode === 'api' ? 'Después de registrar la evidencia puede agregarle una foto desde la lista.' : 'En este prototipo solo se guarda el nombre del archivo, no su contenido.'}</p>
        </div>
        <div className="md:col-span-2 flex justify-end"><Button type="submit">Registrar evidencia</Button></div>
      </form>}
      {fotoError && <p role="alert" className="rounded-lg bg-red-100 border border-red-300 text-red-900 text-sm px-3 py-2">{fotoError}</p>}

      <div className="max-w-xs">
        <SelectField id="e-filter" label="Filtrar por actividad" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Todas" options={acts.map((a) => ({ value: a.id, label: a.name }))} />
      </div>

      {shown.length === 0 ? (
        <EmptyState>No hay evidencias registradas.</EmptyState>
      ) : (
        <ul className="space-y-2">
          {shown.map((ev) => (
            <li key={ev.id} className="bg-white rounded-xl border border-stone-200 p-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-stone-900">{ev.description}</p>
                <p className="text-xs text-stone-600 mt-0.5">
                  {fmtDate(ev.date)} · {state.people.find((p) => p.id === ev.authorId)?.name ?? 'Sin asignar'}
                  {ev.activityId && ` · ${acts.find((a) => a.id === ev.activityId)?.name ?? ''}`}
                  {ev.fileName && ` · ${ev.fileName}`}
                </p>
                {ev.photo ? (
                  <img src={ev.photo} alt={`Foto de la evidencia: ${ev.description}`} loading="lazy" className="mt-2 h-28 rounded-lg object-cover border border-stone-200" />
                ) : (
                  mode === 'api' && can('evidencias.agregar') && (
                    <label className="mt-2 inline-block text-xs font-semibold text-red-800 cursor-pointer hover:underline">
                      Agregar foto
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label={`Agregar foto a la evidencia: ${ev.description}`} onChange={(e) => { void subirFoto(ev.id, e.target.files?.[0]); e.target.value = ''; }} />
                    </label>
                  )
                )}
              </div>
              {can('evidencias.eliminar') && <button
                aria-label={`Eliminar evidencia: ${ev.description}`}
                onClick={() => window.confirm('¿Eliminar esta evidencia?') && dispatch({ type: 'deleteEvidence', id: ev.id })}
                className="p-1.5 rounded hover:bg-red-50 text-red-800 shrink-0"
              ><Trash2 className="w-4 h-4" aria-hidden="true" /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

