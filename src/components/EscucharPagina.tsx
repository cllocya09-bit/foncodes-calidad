import React, { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useIdioma } from '../hooks/useIdioma';

/** Parte el texto en frases cortas: los navegadores cortan las lecturas largas. */
export function partirEnFrases(texto: string, max = 220): string[] {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (!limpio) return [];
  const frases = limpio.match(/[^.!?;:]+[.!?;:]?/g) ?? [limpio];
  const trozos: string[] = [];
  let actual = '';
  for (const f of frases) {
    if ((actual + f).length > max && actual) {
      trozos.push(actual.trim());
      actual = '';
    }
    actual += f;
  }
  if (actual.trim()) trozos.push(actual.trim());
  return trozos;
}

/** Lee en voz alta el contenido principal con la voz del propio navegador. Solo está en español. */
export const EscucharPagina: React.FC = () => {
  const { t } = useIdioma();
  const [leyendo, setLeyendo] = useState(false);
  const disponible = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => () => { if (disponible) window.speechSynthesis.cancel(); }, [disponible]);

  if (!disponible) return null;

  const detener = () => {
    window.speechSynthesis.cancel();
    setLeyendo(false);
  };

  const leer = () => {
    const main = document.getElementById('contenido');
    const frases = partirEnFrases(main?.innerText ?? '');
    if (frases.length === 0) return;
    window.speechSynthesis.cancel();
    frases.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = 'es-PE';
      u.rate = 0.95;
      if (i === frases.length - 1) u.onend = () => setLeyendo(false);
      u.onerror = () => setLeyendo(false);
      window.speechSynthesis.speak(u);
    });
    setLeyendo(true);
  };

  return (
    <button
      type="button"
      onClick={leyendo ? detener : leer}
      aria-pressed={leyendo}
      className="h-11 px-4 rounded-full bg-white text-stone-900 border border-stone-300 text-xs font-semibold shadow-lg flex items-center gap-2 hover:bg-stone-100 transition-colors"
    >
      {leyendo ? <Square className="w-4 h-4 text-red-800" aria-hidden="true" /> : <Volume2 className="w-4 h-4 text-red-800" aria-hidden="true" />}
      <span className="hidden sm:inline">{leyendo ? t('detener') : t('escuchar')}</span>
      <span className="sr-only sm:hidden">{leyendo ? t('detener') : t('escuchar')}</span>
    </button>
  );
};
