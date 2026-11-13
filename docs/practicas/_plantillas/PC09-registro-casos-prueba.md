# Práctica de Campo 9 — Registro de casos de prueba en una herramienta QA

> Generado el {{FECHA}}. **Herramienta utilizada: plantilla estructurada equivalente a TestLink**, implementada como libro de Excel ([`casos-de-prueba.xlsx`](casos-de-prueba.xlsx)). **No se registró nada en TestLink ni en Testomat.io**: no se crearon cuentas ni se simularon capturas de esas herramientas.

## 1. La herramienta y por qué cumple lo pedido

La práctica permite "una plantilla estructurada equivalente" siempre que contenga todos los campos y permita identificar cada prueba. El libro `casos-de-prueba.xlsx` incluye:

| Hoja | Contenido |
|---|---|
| Resumen | Totales: casos, ejecutados, aprobados, fallidos, no ejecutados, % de ejecución, defectos |
| Casos de prueba | **{{N_CASOS}} casos** con todos los campos solicitados y su estado |
| Pruebas automatizadas | Cada prueba automatizada asociada a su caso, con su estado real |
| Trazabilidad | RQ → HU → CA → CP → Defectos |
| Historias y criterios | {{N_HU}} historias y {{N_CA}} criterios en formato Gherkin |
| Defectos | {{N_DEFECTOS}} defectos con todos sus campos |
| Riesgos pendientes | Riesgos y acciones recomendadas |

### Campos registrados en cada caso

| Campo solicitado | Columna del libro |
|---|---|
| ID | `ID` |
| Nombre del caso | `Nombre del caso` |
| Descripción | `Descripción / Objetivo` |
| Historia de usuario relacionada | `Historia de usuario` |
| Criterio de aceptación | `Criterio de aceptación` |
| Prioridad | `Prioridad` (Alta, Media, Baja) |
| Precondiciones | `Precondiciones` |
| Datos de prueba | `Datos de prueba` |
| Pasos de ejecución | `Pasos de ejecución` |
| Resultado esperado | `Resultado esperado` |
| Resultado obtenido, si ya fue ejecutado | `Resultado obtenido` |
| Estado | `Estado` (Aprobado, Fallido, Bloqueado, No ejecutado) |
| Además | `Suite`, `Módulo`, `Tipo` y el recuento de pruebas automatizadas asociadas |

### Cómo se determina el estado (sin inventar resultados)

El estado de cada caso **no se escribe a mano**: lo calcula el script `scripts/portafolio/generar.py` leyendo los reportes reales de Vitest, Playwright, Cucumber, JUnit y Selenium.

| Regla | Estado |
|---|---|
| Alguna prueba automatizada del caso falló | Fallido |
| Hay pruebas ejecutadas y todas pasaron | Aprobado |
| Solo hay pruebas omitidas (por ejemplo, requieren MySQL real) o ninguna | No ejecutado |
| Caso manual sin ejecutar | No ejecutado |
| Caso de Lighthouse | Aprobado solo si los informes reales dan accesibilidad 100 |

## 2. Organización por suites

| Suite | Casos | Módulo |
|---|---|---|
| S01 Proyectos | CP-001 a CP-006 | M1 |
| S02 Actividades | CP-010 a CP-018 | M2 |
| S03 Presupuesto | CP-020 a CP-022 | M3 |
| S04 Responsables | CP-025, CP-026 | M4 |
| S05 Evidencias | CP-030, CP-031 | M5 |
| S06 Reportes | CP-035 a CP-037 | M6 |
| S07 API y base de datos | CP-040 a CP-046 | M7 |
| S08 Portal público | CP-060 a CP-064, CP-072 | M8 |
| S09 Accesibilidad y transversales | CP-050 a CP-055, CP-070, CP-071 | M9 |
| S10 Flujo principal (Selenium) | CP-065 | M1 |

### Clasificación por tipo de prueba y prioridad

{{METRICAS_CASOS}}

## 3. Casos de prueba registrados

Resumen (la tabla completa con todos los campos está en el libro de Excel):

{{TABLA_CASOS}}

### Detalle de cada caso

{{DETALLE_CASOS}}

## 4. Trazabilidad

La trazabilidad completa (RQ → HU → CA → CP → Def) está en la Práctica 3 y en la hoja "Trazabilidad". Cada caso de prueba tiene su historia y su criterio de aceptación (ver columnas `HU` y `CA` de la tabla anterior).

## 5. Si se exige TestLink o Testomat.io

El libro se puede importar: TestLink acepta importar casos de prueba en XML y Testomat.io importa desde CSV o Excel. Las columnas del libro (suite, nombre, precondiciones, pasos, resultado esperado, prioridad) corresponden a los campos de ambas herramientas. **Esa importación no se ha realizado**; hacerla exige acceso a una instancia de la herramienta.

## Entregables

| Entregable | Dónde está |
|---|---|
| Casos de prueba registrados | `casos-de-prueba.xlsx`, hoja "Casos de prueba" |
| Organización por suites | Sección 2 |
| Prioridades | Columna `Prioridad` |
| Datos de prueba | Columna `Datos de prueba` |
| Resultados esperados | Columna `Resultado esperado` |
| Criterios de aceptación | Columna `Criterio de aceptación` |
| Evidencias del registro | El propio libro de Excel y esta documentación |
