import { useEffect, useState } from 'react';
import { MOCK_PROJECTS } from '../data/mockData';
import type { ProjectIntervention } from '../types/foncodes';

export type OrigenObras = 'cargando' | 'servidor' | 'ejemplo';

export interface ObrasResultado {
  obras: ProjectIntervention[];
  /** 'servidor': vienen de la API (solo las publicadas). 'ejemplo': no hay servidor y se muestran los datos de demostración. */
  origen: OrigenObras;
}

const esObra = (x: unknown): x is ProjectIntervention =>
  !!x && typeof x === 'object' && typeof (x as ProjectIntervention).id === 'string' && typeof (x as ProjectIntervention).name === 'string' && Array.isArray((x as ProjectIntervention).components);

/** Pide al servidor las obras publicadas. Devuelve null si no hay servidor (red caída, página HTML, respuesta inválida). */
export async function cargarObrasPublicadas(fetcher: typeof fetch = fetch, timeoutMs = 4000): Promise<ProjectIntervention[] | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetcher('/api/publico/obras', { signal: ctrl.signal });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('application/json')) return null; // un servidor estático devuelve index.html
    const datos: unknown = await res.json();
    return Array.isArray(datos) && datos.every(esObra) ? datos : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Obras del mapa del portal: las publicadas desde el sistema de gestión o, sin servidor, los datos de ejemplo. */
export function useObras(activo = true): ObrasResultado {
  const [res, setRes] = useState<ObrasResultado>({ obras: [], origen: 'cargando' });
  useEffect(() => {
    if (!activo) return;
    let vigente = true;
    void cargarObrasPublicadas().then((obras) => {
      if (vigente) setRes(obras ? { obras, origen: 'servidor' } : { obras: MOCK_PROJECTS, origen: 'ejemplo' });
    });
    return () => {
      vigente = false;
    };
  }, [activo]);
  return res;
}
