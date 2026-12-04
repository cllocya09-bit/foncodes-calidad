import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { adminApi, ApiError } from '../api';
import { useGestion } from '../store';
import type { ProyectoEnPapelera } from '../types';
import { Button, EmptyState, fmtDate } from '../ui';

/** Proyectos eliminados: se pueden restaurar con todo lo suyo o borrar de forma definitiva. */
export const Papelera: React.FC = () => {
  const { reload } = useGestion();
  const [lista, setLista] = useState<ProyectoEnPapelera[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    try {
      setLista(await adminApi.listarPapelera());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la papelera.');
    }
  }, []);
  useEffect(() => {
    void cargar();
  }, [cargar]);

  const accion = async (hacer: () => Promise<void>, mensaje: string) => {
    try {
      await hacer();
      setAviso(mensaje);
      await cargar();
      await reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo completar la acción.');
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-700 max-w-3xl">
        Al eliminar un proyecto se mueve aquí, con sus actividades, presupuesto y evidencias, y deja de verse en el sistema y en el portal. Desde aquí se puede
        restaurar o eliminar para siempre. Si lo elimina para siempre se borran también sus imágenes y no se puede deshacer.
      </p>
      {aviso && <p role="status" className="rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-sm px-3 py-2">{aviso}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-100 border border-red-300 text-red-900 text-sm px-3 py-2">{error}</p>}
      {lista === null && !error ? (
        <EmptyState>Cargando la papelera…</EmptyState>
      ) : lista && lista.length === 0 ? (
        <EmptyState>La papelera está vacía. Los proyectos que elimine aparecerán aquí.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {lista?.map(({ project, eliminadoEn, eliminadoPor }) => (
            <li key={project.id} className="bg-white rounded-xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-mono text-stone-600">{project.code}</p>
                <p className="font-semibold text-stone-900">{project.name}</p>
                <p className="text-xs text-stone-600 mt-0.5">
                  Eliminado el {fmtDate(eliminadoEn.slice(0, 10))} por {eliminadoPor || 'una persona sin nombre'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => accion(() => adminApi.restaurar(project.id), `Se restauró "${project.name}".`)}>
                  <RotateCcw className="w-4 h-4" aria-hidden="true" /> Restaurar
                </Button>
                <Button
                  variant="danger"
                  onClick={() => window.confirm(`¿Eliminar para siempre "${project.name}"? Se borran sus datos e imágenes y no se puede deshacer.`) && accion(() => adminApi.eliminarDefinitivo(project.id), `Se eliminó definitivamente "${project.name}".`)}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" /> Eliminar para siempre
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
