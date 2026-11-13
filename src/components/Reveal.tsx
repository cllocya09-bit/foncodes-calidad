import React from 'react';
import { useInView } from '../hooks/useInView';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/** Aparición suave al hacer scroll. Con movimiento reducido, el CSS global anula la animación. */
export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const [ref, visible] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface CountUpProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

/** Contador animado que arranca cuando entra en pantalla. */
export const CountUp: React.FC<CountUpProps> = ({ value, decimals = 0, prefix = '', suffix = '', duration = 1400 }) => {
  const [ref, visible] = useInView<HTMLSpanElement>(0.4);
  const [n, setN] = React.useState(0);

  React.useEffect(() => {
    if (!visible) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setN(value);
      return;
    }
    let frame = 0;
    // La marca de tiempo del primer cuadro es la referencia. Antes se usaba performance.now(), y como la marca
    // que recibe requestAnimationFrame puede ser anterior, el progreso salía negativo y el número también (DEF-15).
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setN(Math.max(0, value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, value, duration]);

  const full = `${prefix}${value.toLocaleString('es-PE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  return (
    <span ref={ref}>
      <span className="sr-only">{full}</span>
      <span aria-hidden="true">
        {prefix}
        {n.toLocaleString('es-PE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        {suffix}
      </span>
    </span>
  );
};
