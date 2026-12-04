import { describe, expect, it } from 'vitest';
import { CAPITALES, desplazamientoPin, distanciaKm, ordenarPorCercania } from '../ubicacion';

describe('ubicación referencial', () => {
  it('calcula la distancia Cusco–Lima cerca de los 570 km reales (en línea recta)', () => {
    const km = distanciaKm(CAPITALES.Cusco, CAPITALES.Lima);
    expect(km).toBeGreaterThan(550);
    expect(km).toBeLessThan(600);
  });

  it('la distancia de un punto a sí mismo es cero', () => {
    expect(distanciaKm(CAPITALES.Puno, CAPITALES.Puno)).toBe(0);
  });

  it('ordena de la más cercana a la más lejana y deja al final los departamentos sin capital conocida', () => {
    const obras = [
      { id: 'a', department: 'Loreto' },
      { id: 'b', department: 'Cusco' },
      { id: 'c', department: 'Tumbes' },
      { id: 'd', department: 'Puno' },
    ];
    const desdeJuliaca = { lat: -15.5, lon: -70.13 };
    const orden = ordenarPorCercania(obras, desdeJuliaca).map((x) => x.obra.id);
    expect(orden).toEqual(['d', 'b', 'a', 'c']);
  });

  it('una sola obra en el departamento no se desplaza; varias se reparten sin superponerse', () => {
    expect(desplazamientoPin(0, 1)).toEqual({ dx: 0, dy: 0 });
    const a = desplazamientoPin(0, 3);
    const b = desplazamientoPin(1, 3);
    expect(a).not.toEqual(b);
  });
});
