import type { Check } from './testSuite';

/** Vista de un caso de prueba con su último resultado (la usan el panel QA y el informe). */
export interface VistaCaso {
  id: string;
  code: string;
  name: string;
  category: string;
  objective: string;
  inputData: string;
  expectedResult: string;
  isoStandard: string;
  characteristic: string;
  status: 'idle' | 'running' | 'passed' | 'failed';
  executionTimeMs?: number;
  actualResult?: string;
  assertions: Check[];
}

/** Genera el informe de pruebas en Markdown a partir del estado real de los casos. */
export function generarInforme(testCases: VistaCaso[], fecha: Date = new Date()): string {
  const passedCount = testCases.filter((t) => t.status === 'passed').length;
  const failedCount = testCases.filter((t) => t.status === 'failed').length;
  const executedCount = passedCount + failedCount;
  const dateStr = fecha.toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });
  const times = testCases.filter((t) => t.executionTimeMs !== undefined).map((t) => t.executionTimeMs as number);
  const totalMs = times.reduce((a, b) => a + b, 0);
  const state =
    executedCount === 0
      ? 'SIN EJECUTAR'
      : failedCount > 0
      ? 'OBSERVADO (hay pruebas fallidas)'
      : executedCount < testCases.length
      ? 'PARCIAL (faltan casos por ejecutar)'
      : 'APROBADO';
  const failedChecks =
    testCases
      .flatMap((t) => t.assertions.filter((a) => !a.passed).map((a) => `- **${t.code}** ${a.name}: ${a.detail}`))
      .join('\n') || '- Ninguna en la última ejecución.';
  const rows = testCases
    .map((t) => `| ${t.code} | ${t.name} | ${t.category} | ${t.status.toUpperCase()} | ${t.actualResult ?? '-'} | ${t.characteristic} |`)
    .join('\n');
  return `# INFORME DE PRUEBAS Y CALIDAD DE SOFTWARE
**Sistema:** Portal FONCODES (proyecto académico, datos de muestra)
**Marco de referencia:** ISO/IEC 25010 y WCAG 2.1
**Fecha de ejecución:** ${dateStr}
**Estado:** ${state}

---

## 1. Resumen de ejecución
- Casos planificados: ${testCases.length}
- Casos ejecutados: ${executedCount}
- Aprobados: ${passedCount} | Fallidos: ${failedCount}
- Tiempo total medido: ${totalMs.toFixed(1)} ms

## 2. Matriz de resultados

| Código | Caso de prueba | Categoría | Estado | Detalle | Característica ISO |
|---|---|---|---|---|---|
${rows}

## 3. Verificaciones fallidas
${failedChecks}

## 4. Alcance y limitaciones
- Las pruebas automáticas cubren validaciones, filtros, cálculos, contraste de color, estructura accesible del DOM y un micro-benchmark local.
- No se midió rendimiento de red, seguridad del servidor ni accesibilidad con lectores de pantalla.
- Los datos de beneficiarios, proyectos y estadísticas son ficticios.
`;
}
