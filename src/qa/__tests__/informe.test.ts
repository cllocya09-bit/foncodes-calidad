import { describe, expect, it } from 'vitest';
import { generarInforme, type VistaCaso } from '../informe';

const caso = (over: Partial<VistaCaso> = {}): VistaCaso => ({
  id: 'CP-1', code: 'CP-1', name: 'Caso de prueba', category: 'Funcional', objective: 'o', inputData: 'i', expectedResult: 'e',
  isoStandard: 'ISO/IEC 25010 - Adecuación Funcional', characteristic: 'Adecuación Funcional', status: 'idle', assertions: [], ...over,
});

const FECHA = new Date(2026, 10, 12);

describe('generarInforme (función pura)', () => {
  it('sin ejecutar: estado SIN EJECUTAR y todos los casos pendientes', () => {
    const md = generarInforme([caso(), caso({ id: 'CP-2', code: 'CP-2' })], FECHA);
    expect(md).toContain('**Estado:** SIN EJECUTAR');
    expect(md).toContain('Casos planificados: 2');
    expect(md).toContain('Casos ejecutados: 0');
    expect(md).toContain('| CP-1 | Caso de prueba | Funcional | IDLE | - |');
  });

  it('con una prueba fallida: OBSERVADO y lista la verificación fallida', () => {
    const md = generarInforme(
      [
        caso({ status: 'passed', executionTimeMs: 2.5, actualResult: '1/1 verificaciones correctas' }),
        caso({ id: 'CP-2', code: 'CP-2', status: 'failed', executionTimeMs: 1.5, assertions: [{ name: 'DNI de 7 dígitos', passed: false, detail: 'aceptó "1234567"' }] }),
      ],
      FECHA,
    );
    expect(md).toContain('OBSERVADO');
    expect(md).toContain('Aprobados: 1 | Fallidos: 1');
    expect(md).toContain('**CP-2** DNI de 7 dígitos: aceptó "1234567"');
    expect(md).toContain('Tiempo total medido: 4.0 ms');
  });

  it('con casos pendientes y ninguno fallido: PARCIAL', () => {
    const md = generarInforme([caso({ status: 'passed' }), caso({ id: 'CP-2', code: 'CP-2' })], FECHA);
    expect(md).toContain('PARCIAL');
    expect(md).toContain('Ninguna en la última ejecución.');
  });

  it('con todos aprobados: APROBADO', () => {
    expect(generarInforme([caso({ status: 'passed' })], FECHA)).toContain('**Estado:** APROBADO');
  });

  it('incluye la fecha de ejecución recibida y la sección de limitaciones', () => {
    const md = generarInforme([], FECHA);
    expect(md).toContain('2026');
    expect(md).toContain('## 4. Alcance y limitaciones');
    expect(md).toContain('SIN EJECUTAR');
  });
});
