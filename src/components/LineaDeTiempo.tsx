import React from 'react';
import { useInView } from '../hooks/useInView';

/** Línea de tiempo: la línea se dibuja de arriba hacia abajo y cada hito aparece en su turno. */
export const LineaDeTiempo: React.FC<{ children: React.ReactNode[] }> = ({ children }) => {
  const [ref, visible] = useInView<HTMLOListElement>(0.2);
  const hitos = React.Children.toArray(children);
  return (
    <ol ref={ref} className="relative space-y-3 pl-4">
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-full w-0.5 origin-top bg-stone-200 transition-transform duration-[1400ms] ease-out"
        style={{ transform: visible ? 'scaleY(1)' : 'scaleY(0)' }}
      />
      {hitos.map((hito, i) => (
        <li
          key={i}
          className="relative transition-all duration-500 ease-out"
          style={{ transitionDelay: `${300 + i * 250}ms`, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(-8px)' }}
        >
          {hito}
        </li>
      ))}
    </ol>
  );
};
