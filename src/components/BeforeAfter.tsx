import React, { useId, useState } from 'react';

interface BeforeAfterProps {
  before: string;
  after: string;
  altBefore: string;
  altAfter: string;
}

/**
 * Comparador "antes y después": una sola imagen con una divisoria que se arrastra con el dedo o el ratón
 * y se mueve con las flechas del teclado (el control es un deslizador nativo, así que lo anuncian los lectores de pantalla).
 */
export const BeforeAfter: React.FC<BeforeAfterProps> = ({ before, after, altBefore, altAfter }) => {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-stone-200 select-none focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-red-800">
      <img src={after} alt={altAfter} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      <img
        src={before}
        alt={altBefore}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
      />
      <span className="absolute left-3 top-3 rounded bg-stone-900/75 px-2 py-0.5 text-xs font-semibold text-white">Antes</span>
      <span className="absolute right-3 top-3 rounded bg-stone-900/75 px-2 py-0.5 text-xs font-semibold text-white">Después</span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-800 shadow-lg" aria-hidden="true">
          ⇆
        </span>
      </div>
      <label htmlFor={id} className="sr-only">
        Comparar la obra antes y después. Mueva el control para ver más de cada imagen.
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-valuetext={`Se ve ${pos} % de la imagen de antes`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
};
