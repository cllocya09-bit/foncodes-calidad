import React, { useEffect, useRef } from 'react';
import { ArrowRight, MapPin, X } from 'lucide-react';
import type { ProjectIntervention } from '../types/foncodes';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { ObraImagen, concluida } from './ObraCard';

interface ProjectPreviewProps {
  project: ProjectIntervention;
  onClose: () => void;
  /** Cierra la vista previa y abre la ficha técnica completa. */
  onOpenDetail: () => void;
}

/**
 * Vista previa rápida de una obra: lo esencial en una ventana corta y una invitación clara a ver la ficha completa.
 * Accesible: es un diálogo modal, se cierra con Escape o con un clic fuera, enfoca la acción principal al abrir
 * y devuelve el foco a la tarjeta que la abrió al cerrar.
 */
export const ProjectPreview: React.FC<ProjectPreviewProps> = ({ project, onClose, onOpenDetail }) => {
  const acción = useRef<HTMLButtonElement>(null);
  const abierto = useRef<Element | null>(null);

  useEscapeKey(true, onClose);

  useEffect(() => {
    abierto.current = document.activeElement; // la tarjeta que abrió la vista previa
    acción.current?.focus();
    return () => {
      if (abierto.current instanceof HTMLElement) abierto.current.focus();
    };
  }, []);

  const concluido = concluida(project);

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="vista-previa-titulo" className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto overflow-x-hidden">
        <ObraImagen project={project} className="aspect-[16/8]" />
        <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Vista previa de la obra</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs font-mono text-stone-500">
              <span className="font-bold text-stone-900">{project.code}</span>
              <span aria-hidden="true">·</span>
              <span className={concluido ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>{project.status}</span>
            </div>
          </div>
          <button onClick={onClose} aria-label="Cerrar vista previa" className="p-1 rounded-lg text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <h3 id="vista-previa-titulo" className="mt-3 text-lg font-serif font-bold text-stone-900 leading-snug">
          {project.name}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-600">
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {project.community} · {project.district}, {project.department}
        </p>

        <p className="mt-3 text-sm text-stone-700 leading-relaxed line-clamp-4">{project.summary}</p>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-stone-600 mb-1">
            <span>Avance físico de obra</span>
            <span className="font-mono font-bold text-stone-900">{project.progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={project.progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Avance físico de obra">
            <div className={`h-full rounded-full ${project.progressPercent === 100 ? 'bg-emerald-600' : 'bg-red-800'}`} style={{ width: `${project.progressPercent}%` }} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 bg-stone-50 rounded-lg">
            <span className="text-[10px] text-stone-500 block">Presupuesto</span>
            <span className="font-mono font-bold text-stone-900">S/. {project.budgetSol.toLocaleString('es-PE')}</span>
          </div>
          <div className="p-2.5 bg-stone-50 rounded-lg">
            <span className="text-[10px] text-stone-500 block">Familias</span>
            <span className="font-mono font-bold text-stone-900">{project.beneficiaryFamilies} hogares</span>
          </div>
        </div>

        <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-100">
          <p className="text-sm font-semibold text-stone-900">¿Quieres saber más?</p>
          <p className="text-xs text-stone-600 mt-0.5">Mira los componentes, el núcleo ejecutor, el responsable y el periodo de ejecución.</p>
          <button
            ref={acción}
            onClick={onOpenDetail}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-red-800 text-white text-sm font-semibold rounded-lg hover:bg-red-900 transition-colors cursor-pointer"
          >
            Haz clic aquí para ver la ficha técnica completa
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 text-right">
          <button onClick={onClose} className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 cursor-pointer">
            Seguir explorando
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};
