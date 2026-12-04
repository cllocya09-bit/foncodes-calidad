import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { ProjectIntervention } from '../types/foncodes';
import { BarraAvance } from './BarraAvance';

interface ObraCardProps {
  project: ProjectIntervention;
  /** La primera obra se muestra grande, en horizontal, para dar jerarquía a la lista. */
  featured?: boolean;
  onPreview: () => void;
  onOpenFicha: () => void;
  /** Resalta la tarjeta (por ejemplo, cuando se pasa el cursor sobre su pin en el mapa). */
  resaltada?: boolean;
  /** Distancia aproximada (km) al departamento de la obra, cuando se ordena por cercanía. */
  distanciaKm?: number | null;
  onResaltar?: (activa: boolean) => void;
}

export const concluida = (p: ProjectIntervention) => p.status === 'Concluido y liquidado';

/** Imagen de la obra con la etiqueta "Imagen referencial" cuando es una ilustración y no una foto. */
export const ObraImagen: React.FC<{ project: ProjectIntervention; className?: string }> = ({ project, className = '' }) =>
  project.image ? (
    <div className={`relative overflow-hidden bg-stone-200 ${className}`}>
      <img src={project.image} alt={project.imageAlt ?? project.name} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      {project.imageReferential && (
        <span className="absolute right-2 bottom-2 rounded bg-stone-900/70 px-1.5 py-0.5 text-[10px] font-medium text-white">Imagen referencial</span>
      )}
    </div>
  ) : null;

export const ObraCard: React.FC<ObraCardProps> = ({ project, featured = false, onPreview, onOpenFicha, resaltada = false, onResaltar, distanciaKm = null }) => {
  const done = concluida(project);
  return (
    <article
      id={`obra-${project.id}`}
      onMouseEnter={() => onResaltar?.(true)}
      onMouseLeave={() => onResaltar?.(false)}
      className={`group relative bg-white rounded-xl border ${resaltada ? 'border-red-700 ring-2 ring-red-700/40' : 'border-stone-200'} hover:border-stone-300 transition-shadow shadow-xs hover:shadow-lg overflow-hidden flex ${
        featured ? 'md:col-span-2 lg:col-span-3 flex-col md:flex-row' : 'flex-col'
      }`}
    >
      {/* Un botón que cubre toda la tarjeta: se puede usar con ratón, dedo o teclado sin anidar controles */}
      <button
        onClick={onPreview}
        aria-label={`Vista previa de la obra: ${project.name}`}
        className="absolute inset-0 z-0 w-full h-full rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
      />

      {/* La imagen no captura el clic: lo recibe el botón que cubre la tarjeta */}
      <ObraImagen project={project} className={`pointer-events-none ${featured ? 'aspect-[16/9] md:aspect-auto md:w-[55%] md:min-h-[320px] shrink-0' : 'aspect-[16/9] shrink-0'}`} />

      <div className="relative z-10 pointer-events-none flex flex-col flex-1 min-w-0">
        <div className={featured ? 'p-6 md:p-8 flex-1' : 'p-5 flex-1'}>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className={`rounded-full px-2 py-0.5 font-semibold ${done ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>{project.status}</span>
            <span className="text-stone-600">{project.department}</span>
            <span className="font-mono text-stone-500">{project.code}</span>
          </div>

          {distanciaKm !== null && <p className="mt-2 text-[11px] font-semibold text-red-800">A unos {distanciaKm.toLocaleString('es-PE')} km de ti (en línea recta)</p>}
          <h3 className={`mt-3 font-serif font-bold text-stone-900 group-hover:text-red-800 transition-colors ${featured ? 'text-2xl md:text-3xl leading-tight' : 'text-base line-clamp-2'}`}>{project.name}</h3>
          <p className={`mt-2 text-stone-600 leading-relaxed ${featured ? 'text-sm md:text-base line-clamp-4' : 'text-xs line-clamp-3'}`}>{project.summary}</p>

          <div className="mt-4">
            <div className="flex justify-between text-xs text-stone-600 mb-1">
              <span>Avance físico de obra</span>
              <span className="font-mono font-bold text-stone-900">{project.progressPercent}%</span>
            </div>
            <BarraAvance porcentaje={project.progressPercent} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-stone-50 rounded-lg">
              <span className="text-[10px] text-stone-500 block">Presupuesto</span>
              <span className="font-mono font-bold text-stone-900">S/. {project.budgetSol.toLocaleString('es-PE')}</span>
            </div>
            <div className="p-2 bg-stone-50 rounded-lg">
              <span className="text-[10px] text-stone-500 block">Familias</span>
              <span className="font-mono font-bold text-stone-900">{project.beneficiaryFamilies} hogares</span>
            </div>
          </div>

          <p className="mt-3 text-[11px] font-semibold text-red-800">Haz clic en la tarjeta para ver una vista previa</p>
        </div>

        <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-3">
          <span className="text-xs text-stone-500 truncate">
            {project.community} ({project.district})
          </span>
          <button
            onClick={onOpenFicha}
            className="pointer-events-auto text-xs font-semibold text-red-800 hover:text-red-950 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>Ficha Técnica</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
