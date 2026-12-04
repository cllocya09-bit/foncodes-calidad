import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Header } from '../Header';

/**
 * DEF-16: los botones "A+" y "A++" y el logotipo tenían un aria-label que no contenía su texto visible (WCAG 2.5.3,
 * "Etiqueta en el nombre"): quien maneja la página por voz ("clic en A más") no podía activarlos por su nombre.
 */
function encabezado() {
  return render(
    <Header
      onOpenQualitySuite={vi.fn()}
      onOpenAnalysis={vi.fn()}
      onNavigateSection={vi.fn()}
      activeSection="inicio"
      progress={0}
      fontSize="normal"
      setFontSize={vi.fn()}
      highContrast={false}
      setHighContrast={vi.fn()}
      dark={false}
      setDark={vi.fn()}
    />,
  );
}

/** Texto que ve la persona: se ignoran los elementos decorativos (aria-hidden) y se separan los bloques con un espacio. */
function textoVisible(el: Element): string {
  const partes: string[] = [];
  const recorrer = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) partes.push(n.textContent ?? '');
    else if (n instanceof Element && n.getAttribute('aria-hidden') !== 'true') n.childNodes.forEach(recorrer);
  };
  recorrer(el);
  return partes.join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

describe('Encabezado: etiqueta en el nombre (WCAG 2.5.3)', () => {
  it('el nombre accesible de cada botón con texto visible contiene ese texto', () => {
    const { container } = encabezado();
    const incumplen: string[] = [];
    container.querySelectorAll('button[aria-label]').forEach((b) => {
      const visible = textoVisible(b);
      const nombre = (b.getAttribute('aria-label') ?? '').toLowerCase();
      if (visible && !nombre.includes(visible)) incumplen.push(`"${b.getAttribute('aria-label')}" no contiene "${visible}"`);
    });
    expect(incumplen).toEqual([]);
  });

  it('los botones de tamaño de letra siguen identificándose por su función', () => {
    encabezado();
    expect(screen.getByRole('button', { name: /^A\+, tamaño de letra grande$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^A\+\+, tamaño de letra extra grande$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^FONCODES Fondo de Cooperación para el Desarrollo Social$/ })).toBeInTheDocument();
  });
});
