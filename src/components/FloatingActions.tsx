import React from 'react';
import { ArrowUp, ShieldCheck } from 'lucide-react';
import { EscucharPagina } from './EscucharPagina';

interface FloatingActionsProps {
  showTop: boolean;
  onOpenQualitySuite: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({ showTop, onOpenQualitySuite }) => (
  <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Volver arriba"
      tabIndex={showTop ? 0 : -1}
      className={`w-11 h-11 rounded-full bg-white text-stone-800 border border-stone-300 shadow-lg flex items-center justify-center hover:bg-stone-100 transition-all duration-300 ${
        showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5" aria-hidden="true" />
    </button>
    <EscucharPagina />
    <button
      onClick={onOpenQualitySuite}
      aria-label="Panel de Pruebas QA"
      title="Abrir el panel de pruebas y calidad"
      className="h-11 px-4 rounded-full bg-red-800 hover:bg-red-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2 transition-all hover:scale-105"
    >
      <ShieldCheck className="w-4 h-4 text-amber-300" aria-hidden="true" />
      <span className="hidden sm:inline">Panel de Pruebas QA</span>
    </button>
  </div>
);
