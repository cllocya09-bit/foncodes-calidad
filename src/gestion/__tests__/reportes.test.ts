import { describe, expect, it } from 'vitest';
import { buildReport, columnasMoneda, REPORTES, type ReportDefinition } from '../reportes';
import { createSeed } from '../seed';

const HOY = new Date(2026, 9, 22);
const estado = createSeed(HOY);

describe('reportes (módulo puro)', () => {
  it('hay seis reportes con identificador único y título', () => {
    expect(REPORTES).toHaveLength(6);
    expect(new Set(REPORTES.map((r) => r.id)).size).toBe(6);
    expect(REPORTES.every((r) => r.titulo.length > 3)).toBe(true);
  });

  it('cada fila tiene tantas columnas como el encabezado', () => {
    for (const r of REPORTES) {
      const t = buildReport(r.id, estado, HOY);
      expect(t.head.length).toBeGreaterThan(3);
      expect(t.rows.every((fila) => fila.length === t.head.length)).toBe(true);
    }
  });

  it('proyectos en ejecución y culminados de los datos demo', () => {
    expect(buildReport('ejecucion', estado, HOY).rows).toHaveLength(3);
    const culminados = buildReport('culminados', estado, HOY);
    expect(culminados.rows).toHaveLength(1);
    expect(culminados.rows[0][0]).toBe('PRY-2026-003');
  });

  it('actividades retrasadas: incluye las vencidas y la que va 20 puntos bajo lo esperado', () => {
    const ids = buildReport('retrasos', estado, HOY).rows.map((f) => f[1]);
    expect(ids).toEqual(expect.arrayContaining(['Instalación del sistema de cloración', 'Capacitación a la JASS', 'Excavación de estanques']));
    expect(buildReport('retrasos', estado, HOY).rows).toHaveLength(4);
  });

  it('actividades pendientes incluye las futuras, las en curso y las retrasadas', () => {
    expect(buildReport('actividades', estado, HOY).rows.length).toBeGreaterThan(buildReport('retrasos', estado, HOY).rows.length);
  });

  it('presupuesto: una fila por proyecto y saldo negativo para el que excede', () => {
    const t = buildReport('presupuesto', estado, HOY);
    expect(t.rows).toHaveLength(5);
    const cangalli = t.rows.find((f) => f[0] === 'PRY-2026-002')!;
    expect(cangalli[5]).toBe(-10000);
    expect(cangalli[6]).toBe(102);
  });

  it('metas: una fila por actividad con meta y una fila GENERAL al final', () => {
    const t = buildReport('metas', estado, HOY);
    expect(t.rows).toHaveLength(estado.activities.filter((a) => a.goalTarget > 0).length + 1);
    expect(t.rows[t.rows.length - 1][0]).toBe('GENERAL');
  });

  it('un reporte desconocido lanza un error claro', () => {
    expect(() => buildReport('no-existe', estado, HOY)).toThrow('Reporte desconocido');
  });

  it('un estado vacío produce tablas sin filas (salvo la fila GENERAL de metas)', () => {
    const vacio = { people: [], projects: [], activities: [], budget: [], evidence: [], history: [] };
    expect(buildReport('ejecucion', vacio, HOY).rows).toEqual([]);
    expect(buildReport('presupuesto', vacio, HOY).rows).toEqual([]);
    expect(buildReport('metas', vacio, HOY).rows).toHaveLength(1);
  });

  it('columnasMoneda detecta los encabezados en soles', () => {
    expect(columnasMoneda(['Código', 'Asignado (S/)', 'Saldo (S/)', 'Ejecución %'])).toEqual([1, 2]);
  });

  it('OCP: se puede agregar un reporte nuevo sin modificar el código existente', () => {
    const nuevo: ReportDefinition = { id: 'conteo', titulo: 'Conteo de proyectos', construir: (s) => ({ head: ['Proyectos'], rows: [[s.projects.length]] }) };
    REPORTES.push(nuevo);
    try {
      expect(buildReport('conteo', estado, HOY).rows).toEqual([[5]]);
    } finally {
      REPORTES.pop();
    }
  });
});
