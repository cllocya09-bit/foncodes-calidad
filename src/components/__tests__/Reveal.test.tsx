import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CountUp } from '../Reveal';

/**
 * DEF-15: los contadores animados de la portada podían mostrar números negativos porque el progreso se calculaba con
 * performance.now() y la marca de tiempo de requestAnimationFrame podía ser anterior.
 */
let cuadros: FrameRequestCallback[];

beforeEach(() => {
  cuadros = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => cuadros.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
});
afterEach(() => vi.unstubAllGlobals());

const visible = (c: HTMLElement) => c.querySelector('[aria-hidden="true"]')!.textContent ?? '';

/** Ejecuta el siguiente cuadro pendiente con la marca de tiempo indicada. */
const cuadro = (marca: number) => act(() => cuadros.shift()?.(marca));

describe('CountUp (contador animado)', () => {
  it('nunca muestra números negativos aunque las marcas de tiempo sean anteriores o retrocedan', () => {
    const { container } = render(<CountUp value={382450} />);
    for (const marca of [-500, 100, 50, 20, 900, 400]) {
      cuadro(marca);
      expect(visible(container)).not.toMatch(/-/);
    }
  });

  it('empieza en 0 y termina exactamente en el valor final con el formato del idioma', () => {
    const { container } = render(<CountUp value={382450} />);
    cuadro(1000); // primer cuadro: referencia
    expect(visible(container)).toBe('0');
    cuadro(1000 + 1400);
    expect(visible(container)).toBe((382450).toLocaleString('es-PE'));
  });

  it('respeta prefijo, sufijo y decimales', () => {
    const { container } = render(<CountUp value={1245.8} decimals={1} prefix="S/ " suffix=" M" />);
    cuadro(0);
    cuadro(5000);
    expect(visible(container)).toBe('S/ ' + (1245.8).toLocaleString('es-PE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' M');
  });

  it('para lectores de pantalla expone el valor final desde el inicio', () => {
    const { container } = render(<CountUp value={1845} />);
    expect(container.querySelector('.sr-only')?.textContent).toBe((1845).toLocaleString('es-PE'));
  });

  it('con movimiento reducido muestra el valor final sin animar', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { container } = render(<CountUp value={4120} />);
    expect(visible(container)).toBe((4120).toLocaleString('es-PE'));
  });
});
