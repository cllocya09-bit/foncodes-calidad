import React from 'react';
import { useGestion } from '../../store';

import type { Project } from '../../types';
import { EmptyState } from '../../ui';

// ---------- Historial ----------

export const HistoryTab: React.FC<{ project: Project }> = ({ project }) => {
  const { state } = useGestion();
  const items = state.history.filter((h) => h.projectId === project.id);
  if (items.length === 0) return <EmptyState>Aún no hay cambios registrados.</EmptyState>;
  return (
    <ol className="space-y-2">
      {items.map((h) => (
        <li key={h.id} className="bg-white rounded-xl border border-stone-200 p-3">
          <p className="text-sm font-medium text-stone-900">{h.action}</p>
          <p className="text-xs text-stone-600">{h.detail}</p>
          <p className="text-[11px] text-stone-500 mt-0.5">{new Date(h.at).toLocaleString('es-PE')}</p>
        </li>
      ))}
    </ol>
  );
};

