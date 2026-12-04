import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useGestion } from '../store';
import { validateEmail } from '../../lib/validators';
import { Button, EmptyState, TextField } from '../ui';

export const People: React.FC = () => {
  const { state, dispatch, can } = useGestion();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 5) errs.name = 'Ingrese nombres y apellidos.';
    else if (state.people.some((p) => p.name.toLowerCase() === name.trim().toLowerCase())) errs.name = 'Este responsable ya está registrado.';
    if (role.trim().length < 3) errs.role = 'Ingrese el cargo.';
    if (!validateEmail(email).valid) errs.email = 'Correo electrónico no válido.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: 'addPerson', person: { name: name.trim(), role: role.trim(), email: email.trim() } });
    setName('');
    setRole('');
    setEmail('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {can('responsables.editar') && <form onSubmit={submit} noValidate className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 self-start">
        <h2 className="font-serif font-bold text-lg text-stone-900">Nuevo responsable</h2>
        <TextField id="r-name" label="Nombres y apellidos" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <TextField id="r-role" label="Cargo" value={role} onChange={(e) => setRole(e.target.value)} error={errors.role} />
        <TextField id="r-email" label="Correo electrónico" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Button type="submit">Registrar responsable</Button>
      </form>}

      <section aria-labelledby="lista-resp" className="lg:col-span-2">
        <h2 id="lista-resp" className="font-serif font-bold text-lg text-stone-900 mb-3">
          Responsables ({state.people.length})
        </h2>
        {state.people.length === 0 ? (
          <EmptyState>No hay responsables registrados.</EmptyState>
        ) : (
          <ul className="space-y-2">
            {state.people.map((p) => {
              const projects = state.projects.filter((x) => x.responsibleId === p.id).length;
              const acts = state.activities.filter((x) => x.responsibleId === p.id).length;
              const inUse = projects + acts > 0;
              return (
                <li key={p.id} className="bg-white rounded-xl border border-stone-200 p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-900">{p.name}</p>
                    <p className="text-xs text-stone-600">{p.role} · {p.email}</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">{projects} proyecto(s) · {acts} actividad(es) asignada(s)</p>
                  </div>
                  {can('responsables.editar') && <button
                    aria-label={inUse ? `${p.name} tiene asignaciones y no puede eliminarse` : `Eliminar a ${p.name}`}
                    disabled={inUse}
                    title={inUse ? 'Tiene proyectos o actividades asignadas' : 'Eliminar'}
                    onClick={() => dispatch({ type: 'deletePerson', id: p.id })}
                    className="p-1.5 rounded hover:bg-red-50 text-red-800 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
