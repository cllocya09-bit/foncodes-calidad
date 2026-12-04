// Ubicación referencial de las obras: se usa la capital del departamento, no la coordenada exacta de la obra.
export interface Punto { lat: number; lon: number }

export const CAPITALES: Record<string, Punto> = {
  Cusco: { lat: -13.52, lon: -71.97 },
  Puno: { lat: -15.84, lon: -70.02 },
  Huancavelica: { lat: -12.79, lon: -74.97 },
  Loreto: { lat: -3.75, lon: -73.25 },
  Cajamarca: { lat: -7.16, lon: -78.51 },
  Ayacucho: { lat: -13.16, lon: -74.22 },
  Lima: { lat: -12.05, lon: -77.04 },
};

/** Distancia en km sobre la superficie terrestre (fórmula de haversine). */
export function distanciaKm(a: Punto, b: Punto): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Ordena de la más cercana a la más lejana. Las obras de departamentos sin capital conocida van al final. */
export function ordenarPorCercania<T extends { id: string; department: string }>(
  obras: T[],
  desde: Punto,
): Array<{ obra: T; km: number | null }> {
  return obras
    .map((obra) => {
      const c = CAPITALES[obra.department];
      return { obra, km: c ? Math.round(distanciaKm(desde, c)) : null };
    })
    .sort((x, y) => (x.km ?? Infinity) - (y.km ?? Infinity));
}

/** Posición de un pin dentro del departamento: varias obras del mismo departamento se reparten en abanico. */
export function desplazamientoPin(indice: number, total: number): { dx: number; dy: number } {
  if (total <= 1) return { dx: 0, dy: 0 };
  const ang = (2 * Math.PI * indice) / total;
  return { dx: Math.round(Math.cos(ang) * 11), dy: Math.round(Math.sin(ang) * 11) };
}
