# Práctica de Campo 7 — Implementación de pruebas unitarias

> Generado el 03/12/2026. Todas las cifras provienen de ejecuciones reales (reportes en `evidencias/ejecucion/` y `coverage/`). Ninguna prueba se presenta como exitosa sin haberse ejecutado.

## 1. Componentes identificados para pruebas

| Tipo | Componente | Archivo | Qué se verifica |
|---|---|---|---|
| Funciones (reglas de negocio) | `activityStatus`, `expectedProgress`, `activityDelayDays`, `projectProgress`, `goalCompliance`, `budgetSummary`, `projectHealth`, `computeIndicators` | `src/gestion/logic.ts` | Estados, retrasos, avance ponderado, presupuesto, situación del proyecto |
| Validaciones | `validateProject`, `validateActivity`, `validateBudgetEntry`, `findDuplicateProjects` | `src/gestion/logic.ts` | Campos obligatorios, rangos, duplicados |
| Validaciones del portal | `validateDni`, `validateRuc`, `validateDniOrRuc`, `validateEmail`, `validatePhone`, `sanitizeInput` | `src/lib/validators.ts` | Formato y límites |
| Funciones | `filterProjects`, `nucleoBalance`, `generateTicketCode`, `contrastRatio` | `src/lib/*.ts` | Filtros, balance, tickets únicos, contraste WCAG |
| Reportes | `buildReport`, `columnasMoneda`, `REPORTES` | `src/gestion/reportes.ts` | Seis reportes y su extensibilidad |
| Reducer (estado) | `reducer` y sus 16 acciones | `src/gestion/store.tsx` | Cambios de estado e historial |
| Cliente | `api.apply`, `api.getState`, manejo de errores | `src/gestion/api.ts` | Acción → petición HTTP; errores |
| Servicios | `GestionService` (vía la API) | `server/service.ts`, `server/app.ts` | Casos de uso, códigos HTTP, seguridad |
| Repositorios | `MemoryRepo`, `MysqlRepo` | `server/*Repo.ts` | Contrato común (LSP) |
| Clases Java | `ServicioGestion`, `RegistroProyectos` | `java-tests/src/main/java` | Las mismas reglas en Java |
| Informe | `generarInforme` | `src/qa/informe.ts` | Estados SIN EJECUTAR, PARCIAL, OBSERVADO, APROBADO |

## 2. Implementación

### 2.1 Framework y configuración

| Elemento | Configuración |
|---|---|
| Vitest 5 | `vite.config.ts`, bloque `test`: entorno `jsdom`, `globals`, `setupFiles: src/test/setup.ts`, tiempo máximo 20 s, incluye `src/**` y `server/**` |
| Testing Library + user-event | Pruebas de componentes (interacción real con la interfaz) |
| Supertest | Pruebas de la API sin abrir puertos |
| Entorno Node en servidor | Cada archivo de `server/` declara `// @vitest-environment node` |
| JUnit 5 | `java-tests/pom.xml` (Maven Surefire) con `@Nested`, `@ParameterizedTest` y `@DisplayName` |
| Cobertura | `@vitest/coverage-v8` (TypeScript) y JaCoCo 0.8.13 (Java) |

### 2.2 Archivos de pruebas y resultados

| Herramienta | Archivo de pruebas | Aprobadas | Fallidas | Omitidas | Total |
|---|---|---|---|---|---|
| JUnit 5 | RegistroProyectosTest | 6 | 0 | 0 | 6 |
| JUnit 5 | ServicioGestionTest$AvanceYMetas | 3 | 0 | 0 | 3 |
| JUnit 5 | ServicioGestionTest$EstadoDeActividades | 9 | 0 | 0 | 9 |
| JUnit 5 | ServicioGestionTest$Presupuesto | 3 | 0 | 0 | 3 |
| JUnit 5 | ServicioGestionTest$SituacionDelProyecto | 5 | 0 | 0 | 5 |
| JUnit 5 | ServicioGestionTest$Validacion | 9 | 0 | 0 | 9 |
| Vitest | __tests__/api.test.ts | 27 | 0 | 0 | 27 |
| Vitest | __tests__/mysql.integration.test.ts | 10 | 0 | 0 | 10 |
| Vitest | __tests__/repoContract.test.ts | 24 | 0 | 0 | 24 |
| Vitest | components/__tests__/Header.accesibilidad.test.tsx | 2 | 0 | 0 | 2 |
| Vitest | components/__tests__/Reveal.test.tsx | 5 | 0 | 0 | 5 |
| Vitest | components/__tests__/SoftwareQualitySuite.test.tsx | 3 | 0 | 0 | 3 |
| Vitest | gestion/__tests__/GestionApp.test.tsx | 6 | 0 | 0 | 6 |
| Vitest | gestion/__tests__/ProjectDetail.test.tsx | 18 | 0 | 0 | 18 |
| Vitest | gestion/__tests__/apiClient.test.ts | 22 | 0 | 0 | 22 |
| Vitest | gestion/__tests__/apiMode.test.tsx | 6 | 0 | 0 | 6 |
| Vitest | gestion/__tests__/gateway.test.tsx | 4 | 0 | 0 | 4 |
| Vitest | gestion/__tests__/logic.test.ts | 30 | 0 | 0 | 30 |
| Vitest | gestion/__tests__/reducer.test.ts | 10 | 0 | 0 | 10 |
| Vitest | gestion/__tests__/reportes.test.ts | 11 | 0 | 0 | 11 |
| Vitest | lib/__tests__/projects.test.ts | 16 | 0 | 0 | 16 |
| Vitest | lib/__tests__/validators.test.ts | 18 | 0 | 0 | 18 |
| Vitest | qa/__tests__/informe.test.ts | 5 | 0 | 0 | 5 |
| Vitest | qa/__tests__/suite.test.tsx | 16 | 0 | 0 | 16 |
| Vitest | test/viteConfig.test.ts | 2 | 0 | 0 | 2 |

### 2.3 Ejemplo de una prueba (valores límite)

```ts
// src/gestion/__tests__/logic.test.ts
it('retrasada si el avance está 20 puntos bajo lo esperado', () => {
  const a = act({ startDate: '2026-10-12', endDate: '2026-11-01', progress: 10 }); // esperado 50 %
  expect(expectedProgress(a, TODAY)).toBe(50);
  expect(activityStatus(a, TODAY)).toBe('Retrasada');
});
```

```java
// java-tests/.../ServicioGestionTest.java
@ParameterizedTest(name = "inicio {0}, fin {1}, avance {2} % -> {3}")
@CsvSource({
    "2026-10-12, 2026-11-01, 30, EN_CURSO",   // 50 esperado - 30 = 20: justo en el límite, no es retraso
    "2026-10-12, 2026-11-01, 29, RETRASADA"   // 21 puntos por debajo
})
void limiteDelRetraso(String inicio, String fin, int avance, EstadoActividad esperado) { ... }
```

## 3. Escenarios de prueba considerados

| Categoría | Ejemplos reales en las pruebas |
|---|---|
| Entradas válidas | DNI `45812903`; RUC `20100070970`; proyecto con todos los campos correctos |
| Entradas inválidas | DNI `4581A903`; RUC con dígito verificador erróneo; fechas invertidas; presupuesto negativo |
| Valores nulos o vacíos | DNI `""`; sin partidas (porcentaje 0, sin división por cero); estado sin proyectos (reportes vacíos); cuerpo JSON vacío en la API |
| Límites permitidos | DNI de 7, 8 y 9 dígitos; avance en `-30`, `0`, `100` y `250`; diferencia de exactamente 20 puntos; cumplimiento de metas con tope en 100 % |
| Casos borde | Un proyecto culminado nunca es crítico; avance `55,6` se redondea a `56`; "no se compara consigo mismo" al editar; código repetido con otras mayúsculas |
| Excepciones | Reporte desconocido; actividad inexistente en `actualizarAvance`; colores inválidos en `contrastRatio`; generador de tickets sin código disponible; error interno de la API (500 sin detalles) |
| Comportamientos inesperados | Texto con SQL (`'); DROP TABLE`) y con HTML; cuerpo de 200 KB; respuesta HTML en lugar de JSON; datos corruptos en el almacenamiento local |
| Mutation testing | CP-VAL-01 se ejecuta contra un validador defectuoso (acepta 7 dígitos) y **debe fallar**: comprueba que la prueba detecta el error |

## 4. Uso de inteligencia artificial

Se usó un asistente de IA (Claude) **solo como apoyo**, con este procedimiento: la IA propone un escenario, se escribe la prueba, **se ejecuta**, y el resultado decide. Nada se aceptó sin ejecución.

| Sugerencia de la IA | Validación técnica | Resultado |
|---|---|---|
| Probar el límite exacto de 20 puntos del retraso (29 y 30) | Se escribió con `@ParameterizedTest` y se ejecutó | Aprobada; confirma la regla RN-12 |
| Probar que el avance se redondea y se limita (`55,6`, `-30`, `250`) | Prueba del reducer y de la API | Aprobada |
| Probar que `MemoryRepo` y `MysqlRepo` se comportan igual | La revisión del código mostró diferencias (el repositorio en memoria no validaba claves foráneas ni bloqueaba borrar responsables asignados). Se corrigió `MemoryRepo` y se escribió un contrato común | El contrato (12 comprobaciones) pasa en `MemoryRepo`; en `MysqlRepo` está pendiente de credenciales |
| Fijar la fecha en las pruebas que usan datos demo | **Hallazgo de la ejecución, no de la IA:** al correr la suite el 12/11/2026 falló una prueba porque dependía del día actual (DEF-13). La IA propuso fijar la fecha de referencia en todas las pruebas de la API | Corregido; la suite pasa cualquier día |
| Probar la inyección SQL y el HTML en la API | Prueba de seguridad | Aprobada: el texto se guarda sin ejecutarse |
| Probar la respuesta HTML (SPA) en lugar de JSON al detectar la API | Prueba de `apiMode` | Aprobada: se usa el modo local |

La IA **no** sustituyó la validación técnica: cada prueba se leyó, se ejecutó y se comparó con la regla de negocio.

## 5. Cobertura

Herramientas: V8 (Vitest) y JaCoCo. Fecha del reporte: 03/12/2026.

### 5.1 TypeScript (lógica, API, almacén y pantallas del sistema de gestión)

| Archivo | % Sentencias | % Ramas | % Funciones | % Líneas |
|---|---|---|---|---|
| server/app.ts | 90.41 | 88.23 | 87.5 | 92.85 |
| server/memoryRepo.ts | 94.73 | 100 | 92.85 | 95.74 |
| server/mysqlRepo.ts | 87.34 | 71.42 | 83.33 | 86.56 |
| server/repo.ts | 0 | 0 | 0 | 0 |
| server/service.ts | 82.38 | 76.38 | 91.42 | 86.36 |
| src/gestion/GestionApp.tsx | 96 | 84.61 | 90.9 | 95.83 |
| src/gestion/api.ts | 97.72 | 95.23 | 95.45 | 100 |
| src/gestion/format.ts | 85.71 | 50 | 100 | 100 |
| src/gestion/logic.ts | 95.23 | 89.62 | 100 | 100 |
| src/gestion/pages/Dashboard.tsx | 94.28 | 75 | 90.9 | 92 |
| src/gestion/pages/People.tsx | 83.33 | 50 | 90 | 96.42 |
| src/gestion/pages/ProjectDetail.tsx | 96 | 91.66 | 100 | 95.45 |
| src/gestion/pages/Projects.tsx | 89.55 | 79.31 | 81.08 | 91.37 |
| src/gestion/pages/Reports.tsx | 95.83 | 80 | 90.9 | 95 |
| src/gestion/pages/proyecto/ActivitiesTab.tsx | 88.33 | 90 | 78.57 | 86.27 |
| src/gestion/pages/proyecto/BudgetTab.tsx | 100 | 85.29 | 100 | 100 |
| src/gestion/pages/proyecto/EvidenceTab.tsx | 94.44 | 72.72 | 88.23 | 96.66 |
| src/gestion/pages/proyecto/HistoryTab.tsx | 100 | 100 | 100 | 100 |
| src/gestion/reportes.ts | 100 | 75 | 100 | 100 |
| src/gestion/seed.ts | 100 | 100 | 100 | 100 |
| src/gestion/store.tsx | 94.44 | 78.18 | 98.11 | 98.01 |
| src/gestion/types.ts | 100 | 100 | 100 | 100 |
| src/gestion/ui.tsx | 100 | 89.79 | 100 | 100 |
| src/lib/a11y.ts | 77.41 | 58.33 | 90 | 83.33 |
| src/lib/contrast.ts | 100 | 100 | 100 | 100 |
| src/lib/projects.ts | 95.83 | 89.28 | 92.3 | 95.23 |
| src/lib/ticket.ts | 100 | 100 | 100 | 100 |
| src/lib/validators.ts | 100 | 100 | 100 | 100 |
| src/qa/informe.ts | 100 | 100 | 100 | 100 |
| src/qa/testSuite.ts | 94.49 | 69.76 | 91.11 | 98.86 |
| **TOTAL** | **92.26** | **82.55** | **92.18** | **94.49** |

Umbrales exigidos (si baja, `npm run coverage` falla): sentencias 85 %, ramas 75 %, funciones 80 %, líneas 85 %.

### 5.2 Java

| Clase Java | % Instrucciones | % Ramas |
|---|---|---|
| Modelo.Actividad | 100 | — |
| Modelo.EstadoActividad | 100 | — |
| Modelo.EstadoProyecto | 100 | — |
| Modelo.Partida | 100 | — |
| Modelo.Proyecto | 100 | — |
| Modelo.ResumenPresupuesto | 100 | — |
| Modelo.Situacion | 100 | — |
| RegistroProyectos | 99 | 90 |
| ServicioGestion | 93 | 79 |

### 5.3 Componentes con poca cobertura (menos del 70 % de sentencias)

| Archivo | % Sentencias | % Ramas | % Funciones |
|---|---|---|---|
| server/repo.ts | 0 | 0 | 0 |

**Análisis:**
- `server/mysqlRepo.ts` solo se puede cubrir con un MySQL real. Se ejecutó `npm run test:db` contra MySQL 8.4 en Docker (10 pruebas de integración y 12 del contrato): pasaron y su cobertura de sentencias es de 87 %. Esa ejecución halló dos defectos (DEF-18 y DEF-20) que el repositorio en memoria no podía mostrar.
- El portal público (`src/components/*`) y la interfaz de `src/hooks` no están en la medición de cobertura: se verifican con las pruebas E2E, Cucumber y Selenium, no con pruebas unitarias.
- Oportunidades: probar más ramas de error del cliente HTTP (tiempo de espera) y del reducer en modo API.

### 5.4 Advertencia sobre la cobertura

La cobertura mide qué líneas se ejecutan, **no** si las pruebas verifican lo correcto. Se complementa con valores límite, mutation testing, criterios de aceptación y revisión del código. Un número alto no equivale a calidad total.

## 6. Resultados de ejecución

**Casos de prueba registrados**

| Métrica | Valor |
|---|---|
| Total de casos | 47 |
| Ejecutados | 46 |
| Aprobados | 46 |
| Fallidos | 0 |
| Bloqueados | 0 |
| No ejecutados | 1 |
| Porcentaje de ejecución | 97.9 % |
| Porcentaje de aprobación (sobre los ejecutados) | 100.0 % |

**Por suite**

| Suite | Casos | Aprobados | Fallidos | No ejecutados |
|---|---|---|---|---|
| S01 Proyectos | 6 | 6 | 0 | 0 |
| S02 Actividades | 9 | 9 | 0 | 0 |
| S03 Presupuesto | 3 | 3 | 0 | 0 |
| S04 Responsables | 2 | 2 | 0 | 0 |
| S05 Evidencias | 2 | 2 | 0 | 0 |
| S06 Reportes | 3 | 3 | 0 | 0 |
| S07 API y base de datos | 7 | 7 | 0 | 0 |
| S09 Accesibilidad | 8 | 7 | 0 | 1 |
| S08 Portal público | 6 | 6 | 0 | 0 |
| S10 Flujo principal (Selenium) | 1 | 1 | 0 | 0 |

**Por tipo de prueba**

| Tipo | Casos | Aprobados | Fallidos | No ejecutados |
|---|---|---|---|---|
| Funcional | 21 | 21 | 0 | 0 |
| Valores límite | 7 | 7 | 0 | 0 |
| Aceptación | 5 | 5 | 0 | 0 |
| Integración | 3 | 3 | 0 | 0 |
| Unitaria | 1 | 1 | 0 | 0 |
| Seguridad | 3 | 3 | 0 | 0 |
| Accesibilidad | 6 | 5 | 0 | 1 |
| Rendimiento | 1 | 1 | 0 | 0 |

**Pruebas automatizadas ejecutadas (reportes reales)**

| Herramienta | Aprobadas | Fallidas | Omitidas | Total |
|---|---|---|---|---|
| Vitest (unitarias, componentes, API) | 235 | 0 | 0 | 235 |
| Playwright (E2E) | 15 | 0 | 0 | 15 |
| Cucumber JS + Playwright (BDD) | 9 | 0 | 0 | 9 |
| Selenium WebDriver | 5 | 0 | 0 | 5 |
| JUnit 5 (Java) | 35 | 0 | 0 | 35 |
| Cucumber-JVM (Java) | 22 | 0 | 0 | 22 |
| **Total** | 321 | 0 | 0 | 321 |

**Defectos por severidad**

| Severidad | Cantidad |
|---|---|
| Crítica | 1 |
| Alta | 5 |
| Media | 10 |
| Baja | 4 |
| **Total** | 20 |

**Defectos por estado**

| Estado | Cantidad |
|---|---|
| Corregido | 20 |


Evidencias: `evidencias/ejecucion/vitest.json`, `vitest.txt`, `maven.txt`, `cobertura-texto.txt`, `java-tests/target/site/jacoco/`.

## Entregables

| Entregable | Dónde está |
|---|---|
| Código de pruebas unitarias | `src/**/__tests__`, `server/__tests__`, `java-tests/src/test` |
| Configuración del framework | Sección 2.1 y `vite.config.ts`, `pom.xml` |
| Casos de prueba | Práctica 9 |
| Resultados de ejecución | Secciones 2.2 y 6 |
| Reporte de cobertura | Sección 5 y `coverage/` |
| Evidencias | `evidencias/ejecucion/` |
