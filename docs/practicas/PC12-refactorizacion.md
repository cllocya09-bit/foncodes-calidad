# Práctica de Campo 12 — Refactorización y actualización de pruebas automatizadas

> Generado el 03/12/2026. Regla de oro: **no cambiar el comportamiento**. Cada refactorización se hizo con la suite de pruebas en verde antes y después, y las métricas "antes" y "después" provienen de las mismas herramientas (ESLint con reglas de tamaño y complejidad, y jscpd).

## 1. Inspección del código

Medición inicial (antes de refactorizar), con `python scripts/portafolio/metricas_codigo.py antes`:

| Aspecto revisado | Hallazgo real |
|---|---|
| **Código duplicado** | Muy bajo (jscpd: 1 clon, 11 líneas, 0,14 %). Las duplicaciones eran de *patrones*: la misma verificación "si hay errores, lanzar 422" repetida en 8 métodos del servicio; el mismo "buscar uno y convertir o devolver null" en 5 métodos del repositorio; 5 rutas DELETE idénticas. |
| **Métodos demasiado extensos** | 21 funciones de más de 80 líneas (casi todas son componentes de React con mucho marcado). |
| **Complejidad** | 11 funciones con complejidad mayor que 12; las peores: `reducer` (24), `PeruMapVector` (23), `apply` del cliente de la API (17), `validateActivity` (17). |
| **Responsabilidades mal distribuidas** | `ProjectDetail.tsx` (459 líneas) mezclaba cuatro pestañas con sus formularios; `SoftwareQualitySuite.tsx` (586 líneas) mezclaba cuatro paneles y la generación del informe; `Reports.tsx` mezclaba cálculo y presentación. |
| **Acoplamiento** | `GestionProvider` dependía del módulo HTTP concreto; `MemoryRepo` no se comportaba como `MysqlRepo`. |
| **Mantenibilidad** | 5 archivos de más de 400 líneas. Una dependencia sin uso (`motion`). |
| **SOLID** | Ver Práctica 3, sección A.3. |

Archivos más largos **antes**:

| Líneas | Archivo |
|---|---|
| 586 | src/components/SoftwareQualitySuite.tsx |
| 459 | src/gestion/pages/ProjectDetail.tsx |
| 452 | src/components/ProgramsShowcase.tsx |
| 448 | src/qa/testSuite.ts |
| 399 | src/components/CitizenConsultation.tsx |
| 379 | src/components/ProjectsMapExplorer.tsx |
| 366 | src/components/DigitalFilingModal.tsx |
| 284 | server/mysqlRepo.ts |

## 2. Refactorizaciones realizadas

| N.º | Cambio | Archivos | Problema que resuelve | Principio |
|---|---|---|---|---|
| R1 | Función `assertValid(errors)` en lugar de 8 comprobaciones repetidas | `server/service.ts` | Duplicidad | DRY |
| R2 | Método privado `one(...)` para "buscar uno" | `server/mysqlRepo.ts` | Duplicidad en 5 consultas | DRY |
| R3 | Ayudante `remove(...)` para las 5 rutas DELETE | `server/app.ts` | Duplicidad | DRY |
| R4 | Interfaces segregadas por agregado (`ProjectRepo`, `ActivityRepo`, …) y `Repo` como unión | `server/repo.ts` | Interfaz de 25 métodos | ISP |
| R5 | `MemoryRepo` respeta UNIQUE, claves foráneas y RESTRICT con los mismos códigos de error que MySQL; contrato común para ambas implementaciones | `server/memoryRepo.ts`, `repoContract.test.ts` | Implementaciones no intercambiables | LSP |
| R6 | Interfaz `GestionGateway` inyectable en `GestionProvider` | `src/gestion/api.ts`, `store.tsx` | Acoplamiento a HTTP | DIP |
| R7 | Reportes como lista de definiciones (`REPORTES`) y módulo puro | `src/gestion/reportes.ts`, `pages/Reports.tsx`, `format.ts` | `switch` por tipo de reporte; cálculo mezclado con la interfaz | OCP, SRP |
| R8 | `ProjectDetail` dividido en `ActivitiesTab`, `BudgetTab`, `EvidenceTab`, `HistoryTab` | `pages/ProjectDetail.tsx`, `pages/proyecto/*` | Archivo de 459 líneas con 4 responsabilidades | SRP |
| R9 | Panel QA dividido en `TestsTab`, `IsoTab`, `LoadTab`, `ReportTab`; el informe pasó a una función pura `generarInforme` | `components/SoftwareQualitySuite.tsx`, `components/qa/*`, `src/qa/informe.ts` | Archivo de 586 líneas; informe imposible de probar sin interfaz | SRP |
| R10 | `reducer` y cliente de la API con una **tabla de manejadores** en lugar de un `switch` gigante | `store.tsx`, `api.ts` | Complejidad 24 y 17 | OCP |
| R11 | `validarRango` y `validarDentroDelProyecto` extraídas de las validaciones | `logic.ts` | Complejidad 17 y duplicidad entre proyecto y actividad | SRP |
| R12 | Eliminada la dependencia sin uso `motion` | `package.json` | Peso y superficie de mantenimiento | Limpieza |

**Qué no se cambió y por qué:** `PeruMapVector` (complejidad 23), `ProgramsShowcase`, `CitizenConsultation`, `DigitalFilingModal` y `splitStatements` siguen igual. Son código que funciona y está cubierto por E2E, pero no por pruebas unitarias finas; refactorizarlos sin ese respaldo arriesgaría el comportamiento. Quedan como mejora futura.

## 3. Pruebas automatizadas actualizadas

| Acción | Pruebas nuevas |
|---|---|
| Contrato del repositorio (LSP) | 12 (sobre `MemoryRepo`; otras 12 esperan MySQL) |
| Inyección de la pasarela (DIP) | 4 |
| Reportes como módulo puro, incluida la prueba de extensibilidad (OCP) | 11 |
| Generador del informe del panel QA | 5 |
| Configuración de Vite (regresión de DEF-14) | 2 |
| Contador animado de la portada (regresión de DEF-15, hallado después de refactorizar al revisar las capturas) | 5 |
| Pruebas previas que se **mantuvieron sin cambios** | Todas las de lógica, API, interfaz, E2E, BDD y Selenium |

Pruebas de **regresión**: no se modificó ninguna aserción existente para que pasara. Lo único que se cambió en pruebas previas fue fijar la fecha de referencia de las pruebas de la API (DEF-13), que es un defecto de esas pruebas y no del comportamiento.

## 4. Uso de inteligencia artificial

| Uso | Verificación |
|---|---|
| Identificar duplicidades, funciones largas y violaciones de SOLID con evidencia del código | Cada hallazgo se contrastó con las métricas de ESLint y jscpd |
| Proponer las refactorizaciones y escribir el código | Después de **cada** cambio se ejecutaron `tsc`, ESLint y la suite correspondiente |
| Sugerir los escenarios del contrato del repositorio y de los reportes | Se ejecutaron; todos pasaron |
| Revisar posibles omisiones en la suite | Se agregaron pruebas para los vacíos de cobertura (reducer, cliente HTTP, detalle de proyecto) |

Los resultados de esta práctica son los de las ejecuciones reales, no los que describió la IA.

## 5. Validación

### 5.1 Pruebas antes y después

| Medición | Antes de refactorizar (12/11/2026) | Después (03/12/2026) |
|---|---|---|
| Vitest: pruebas aprobadas | 171 | 235 |
| Vitest: pruebas fallidas | 0 | 0 |
| Vitest: omitidas (MySQL real) | 10 | 0 |
| E2E Playwright | 15 de 15 | 15 de 15 |
| Cucumber JS | 9 escenarios | 9 escenarios |
| Selenium | 5 de 5 pasos | 5 de 5 pasos |
| JUnit 5 | 35 | 35 (sin cambios: las refactorizaciones fueron en TypeScript) |
| Cucumber-JVM | 22 escenarios | 22 escenarios |
| ESLint y TypeScript | sin errores | sin errores |

### 5.2 Métricas de mantenibilidad

| Métrica (ESLint y jscpd) | Antes | Después |
|---|---|---|
| Funciones con complejidad mayor que 12 | 11 | 5 |
| Funciones de más de 80 líneas | 21 | 20 |
| Archivos de más de 400 líneas | 5 | 3 |
| Líneas de código del producto (sin pruebas ni datos) | 7633 | 7807 |
| Líneas duplicadas (jscpd) | 11 | 11 |
| Porcentaje de duplicación (jscpd) | 0.14 % | 0.14 % |

**Hallazgos eliminados** (archivo y regla que ya no se incumple): `server/app.ts` (complexity); `src/components/SoftwareQualitySuite.tsx` (complexity); `src/components/SoftwareQualitySuite.tsx` (max-lines); `src/gestion/api.ts` (complexity); `src/gestion/logic.ts` (complexity); `src/gestion/pages/ProjectDetail.tsx` (max-lines); `src/gestion/pages/Reports.tsx` (max-lines-per-function); `src/gestion/store.tsx` (complexity); `src/gestion/store.tsx` (max-lines-per-function)

**Hallazgos nuevos** (aparecieron tras el cambio): `src/components/qa/TestsTab.tsx` (max-lines-per-function)

Archivos más largos **después**:

| Líneas | Archivo |
|---|---|
| 452 | src/components/ProgramsShowcase.tsx |
| 448 | src/qa/testSuite.ts |
| 399 | src/components/CitizenConsultation.tsx |
| 379 | src/components/ProjectsMapExplorer.tsx |
| 366 | src/components/DigitalFilingModal.tsx |
| 285 | server/mysqlRepo.ts |
| 271 | server/service.ts |
| 244 | src/gestion/store.tsx |

### 5.3 Cobertura

| Medición | Antes de refactorizar | Después |
|---|---|---|
| Sentencias | 88,05 % | 92.26 % |
| Ramas | 79,82 % | 82.55 % |
| Funciones | 85,20 % | 92.18 % |
| Líneas | 90,74 % | 94.49 % |

(La cobertura "antes" es la medida al terminar la Práctica 7, justo antes de refactorizar. Puede bajar o subir al agregar código nuevo; lo importante es que cumple los umbrales.)

### 5.4 El comportamiento se mantiene

| Verificación | Resultado |
|---|---|
| La suite completa pasa igual antes y después | Sí |
| Los flujos de punta a punta (Playwright, Cucumber, Selenium) pasan igual | Sí |
| Defectos pendientes | 0 |

## 6. Informe final de calidad

- Las 12 refactorizaciones eliminaron duplicidad de patrones, bajaron la complejidad de las funciones más críticas (el `reducer` y el cliente de la API) y dividieron dos archivos de más de 450 líneas.
- La cantidad de **funciones largas no bajó** (siguen siendo componentes de React con mucho marcado): la métrica lo refleja y se informa tal cual.
- El código es **más fácil de extender** (agregar un reporte o una acción) y **más fácil de probar** (informe, reportes y estado sin interfaz).
- Siguen pendientes los puntos listados en "Qué no se cambió" y los riesgos de la Práctica 11.

## Entregables

| Entregable | Dónde está |
|---|---|
| Código refactorizado | `server/`, `src/gestion/`, `src/components/qa/` |
| Descripción de las mejoras | Sección 2 |
| Comparación antes y después | Sección 5 |
| Suite de pruebas automatizadas actualizada | Sección 3 y los archivos `__tests__` |
| Resultados de ejecución | Sección 5.1 y `evidencias/ejecucion/` |
| Evidencias | `evidencias/` |
| Informe final de calidad | Sección 6 |
