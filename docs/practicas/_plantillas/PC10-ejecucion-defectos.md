# Práctica de Campo 10 — Ejecución de casos de prueba y registro de defectos

> Generado el {{FECHA}}. **Todos los estados provienen de ejecuciones reales** de las suites automatizadas ese día. Los casos que no se pudieron ejecutar figuran como "No ejecutado", con su motivo; no se inventó ninguna ejecución ni ningún defecto.

## 1. Ejecución de los casos de prueba

### 1.1 Preparación del ambiente

| Elemento | Estado |
|---|---|
| Aplicación compilada (`npm run build`) | Sí, antes de las pruebas de navegador |
| Datos de prueba | Datos demo con fecha fija (22/10/2026) en las pruebas; datos locales nuevos en cada navegador de prueba |
| Navegador | Microsoft Edge 157 (Playwright, Selenium y Cucumber) |
| Java | JDK 24 (compilación para Java 21) con Maven 3.9.9 |
| Base MySQL | MySQL 8.4 en Docker (`docker compose`), con las pruebas de integración y de contrato ejecutadas contra ella; el repositorio en memoria cumple el mismo contrato |

### 1.2 Cómo se ejecutó

| Comando | Reporte guardado |
|---|---|
| `npm run lint` · `npm run typecheck` | `evidencias/ejecucion/lint.txt`, `typecheck.txt` |
| `vitest run` | `evidencias/ejecucion/vitest.json` |
| `playwright test` | `evidencias/ejecucion/playwright.json` |
| `cucumber-js` | `evidencias/ejecucion/cucumber-js.json` |
| `npm run selenium` | `evidencias/ejecucion/selenium.txt` |
| `./mvnw test` | `evidencias/ejecucion/maven.txt` y `java-tests/target/` (Surefire y Cucumber) |
| Lighthouse (4 páginas) | `docs/lighthouse/*.report.json` y `.html` |

### 1.3 Estados utilizados

Aprobado · Fallido · Bloqueado · No ejecutado. (Bloqueado: 0 casos.)

### 1.4 Resultados por caso

{{TABLA_RESULTADOS}}

## 2. Reporte de ejecución

| Indicador | Valor |
|---|---|
| Total de casos | {{N_CASOS}} |
| Casos ejecutados | {{N_EJECUTADOS}} |
| Casos aprobados | {{N_APROBADOS}} |
| Casos fallidos | {{N_FALLIDOS}} |
| Casos bloqueados | 0 |
| Casos no ejecutados | {{N_NO_EJECUTADOS}} |
| **Porcentaje de ejecución** | **{{PCT_EJECUCION}} %** |
| Pruebas automatizadas ejecutadas | {{N_PRUEBAS_AUTO}} ({{N_PRUEBAS_OMITIDAS}} omitidas; las de MySQL real se ejecutaron en Docker) |
| Defectos registrados | {{N_DEFECTOS}} (todos corregidos) |

{{METRICAS}}

### Auditoría Lighthouse (evidencia de CP-055)

{{LIGHTHOUSE}}

## 3. Registro de defectos

Los {{N_DEFECTOS}} defectos fueron **encontrados y corregidos durante el desarrollo**. La columna "Cómo se detectó" indica la fuente real (prueba, herramienta o revisión). La severidad y la prioridad son una clasificación propuesta por el equipo según su impacto; el docente puede ajustarla.

**Criterio de severidad:** Crítica = invalida resultados o la prueba no prueba nada · Alta = pérdida de funcionalidad o de seguridad · Media = funciona con fallas o afecta a un grupo de usuarios · Baja = aspecto menor.

{{TABLA_DEFECTOS}}

### 3.1 Distribución de los defectos

{{METRICAS_DEFECTOS}}

### 3.2 Detalle de cada defecto

{{DETALLE_DEFECTOS}}

## 4. Defectos reales frente a resultados esperados

| Situación | Cómo se trató |
|---|---|
| Una prueba falló por un error del producto | Se registró como defecto (DEF-02 a DEF-12 y DEF-14 a DEF-20) |
| Una prueba falló por un error de la propia prueba | Se registró como "Defecto de prueba" (DEF-13) |
| Una prueba **no se pudo ejecutar** (falta MySQL) | **No** es un defecto: figura como "No ejecutado" y como riesgo R-01 |
| Un comportamiento intencional (por ejemplo, el modo local sin API) | No es defecto; está documentado |

**Defectos abiertos hoy: 0.** Los riesgos que siguen pendientes están en la Práctica 11.

## 5. Evidencias

| Tipo | Ubicación |
|---|---|
| Reportes de las herramientas | `evidencias/ejecucion/` |
| Capturas de la aplicación | `evidencias/capturas/` |
| Capturas de la ejecución con Selenium | `evidencias/capturas/selenium-*.png` |
| Informes de Lighthouse | `docs/lighthouse/` |
| Informe de Cucumber (HTML) | `bdd-report/`, `java-tests/target/cucumber-report.html` |
| Informe de Playwright (HTML) | `playwright-report/` |

## 6. Exportación del reporte

El reporte está exportado en [`casos-de-prueba.xlsx`](casos-de-prueba.xlsx) (hojas "Resumen", "Casos de prueba", "Pruebas automatizadas", "Defectos"). **No se exportó desde TestLink ni Testomat.io**, porque no se utilizaron (ver la Práctica 9).

## 7. Análisis de resultados

- Se ejecutaron {{N_EJECUTADOS}} de {{N_CASOS}} casos ({{PCT_EJECUCION}} %), y todos los ejecutados aprobaron.
- El caso sin ejecutar tiene causa conocida: es una revisión manual con lector de pantalla (CP-054).
- Los defectos más graves (DEF-01, DEF-03, DEF-05, DEF-14) se encontraron por **revisión de código y por herramientas** (ESLint, Lighthouse), no por fallos visibles al usuario. En cambio DEF-15 (cifras negativas en la portada) era un defecto **visible** que ninguna prueba automática detectaba: se halló al **revisar las capturas de evidencia** de la Práctica 6. Mirar los resultados, y no solo leer "aprobado", es parte de la inspección.
- El defecto DEF-13 (prueba que dependía de la fecha) se detectó al **repetir la ejecución en otra fecha**: conviene volver a ejecutar la suite periódicamente.
- Una prueba que "pasa" no equivale a "sin defectos": las pruebas verifican las reglas que se pensaron; no hay garantía sobre lo que no se probó (ver riesgos).

## Entregables

| Entregable | Dónde está |
|---|---|
| Casos ejecutados | Sección 1.4 |
| Registro de resultados | Sección 1.4 y `casos-de-prueba.xlsx` |
| Registro de defectos | Sección 3 |
| Evidencias | Sección 5 |
| Reporte exportado | Sección 6 |
| Análisis de resultados | Sección 7 |
