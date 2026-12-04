import React from 'react';
import { useInView } from '../hooks/useInView';

/** Barra de avance que se llena al entrar en pantalla. Con movimiento reducido, el CSS global quita la transición. */
export const BarraAvance: React.FC<{ porcentaje: number; className?: string }> = ({ porcentaje, className = '' }) => {
  const [ref, visible] = useInView<HTMLDivElement>(0.3);
  const valor = Math.max(0, Math.min(100, porcentaje));
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label="Avance físico de la obra"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={valor}
      className={`w-full h-2 bg-stone-100 rounded-full overflow-hidden ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-[1400ms] ease-out ${valor === 100 ? 'bg-emerald-600' : 'bg-red-800'}`}
        style={{ width: visible ? `${valor}%` : '0%' }}
      />
    </div>
  );
};
