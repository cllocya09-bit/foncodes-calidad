# Práctica de Campo 7 — Implementación de pruebas unitarias

> Generado el {{FECHA}}. Todas las cifras provienen de ejecuciones reales (reportes en `evidencias/ejecucion/` y `coverage/`). Ninguna prueba se presenta como exitosa sin haberse ejecutado.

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

{{TABLA_ARCHIVOS_PRUEBA}}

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

Herramientas: V8 (Vitest) y JaCoCo. Fecha del reporte: {{FECHA}}.

### 5.1 TypeScript (lógica, API, almacén y pantallas del sistema de gestión)

{{COBERTURA}}

Umbrales exigidos (si baja, `npm run coverage` falla): sentencias 85 %, ramas 75 %, funciones 80 %, líneas 85 %.

### 5.2 Java

{{JACOCO}}

### 5.3 Componentes con poca cobertura (menos del 70 % de sentencias)

{{COBERTURA_BAJA}}

**Análisis:**
- `server/mysqlRepo.ts` solo se puede cubrir con un MySQL real. Se ejecutó `npm run test:db` contra MySQL 8.4 en Docker (10 pruebas de integración y 12 del contrato): pasaron y su cobertura de sentencias es de 87 %. Esa ejecución halló dos defectos (DEF-18 y DEF-20) que el repositorio en memoria no podía mostrar.
- El portal público (`src/components/*`) y la interfaz de `src/hooks` no están en la medición de cobertura: se verifican con las pruebas E2E, Cucumber y Selenium, no con pruebas unitarias.
- Oportunidades: probar más ramas de error del cliente HTTP (tiempo de espera) y del reducer en modo API.

### 5.4 Advertencia sobre la cobertura

La cobertura mide qué líneas se ejecutan, **no** si las pruebas verifican lo correcto. Se complementa con valores límite, mutation testing, criterios de aceptación y revisión del código. Un número alto no equivale a calidad total.

## 6. Resultados de ejecución

{{METRICAS}}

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
