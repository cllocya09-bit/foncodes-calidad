# Práctica de Campo 10 — Ejecución de casos de prueba y registro de defectos

> Generado el 03/12/2026. **Todos los estados provienen de ejecuciones reales** de las suites automatizadas ese día. Los casos que no se pudieron ejecutar figuran como "No ejecutado", con su motivo; no se inventó ninguna ejecución ni ningún defecto.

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

| ID | Nombre | Estado | Pruebas automatizadas (aprobadas / fallidas / omitidas) | Observación |
|---|---|---|---|---|
| CP-001 | Registrar un proyecto válido | Aprobado | 5 / 0 / 0 |  |
| CP-002 | Validar los campos del proyecto (fechas, presupuesto, responsable, nombre) | Aprobado | 6 / 0 / 0 |  |
| CP-003 | Rechazar un código de proyecto duplicado | Aprobado | 6 / 0 / 0 |  |
| CP-004 | Detectar posibles registros duplicados | Aprobado | 4 / 0 / 0 |  |
| CP-005 | Editar un proyecto sin chocar con su propio código | Aprobado | 4 / 0 / 0 |  |
| CP-006 | Eliminar un proyecto con confirmación y borrado de sus datos | Aprobado | 3 / 0 / 0 |  |
| CP-010 | Registrar una actividad válida | Aprobado | 4 / 0 / 0 |  |
| CP-011 | Rechazar una actividad fuera del periodo del proyecto | Aprobado | 5 / 0 / 0 |  |
| CP-012 | Limitar el avance entre 0 y 100 | Aprobado | 7 / 0 / 0 |  |
| CP-013 | Registrar en el historial cada cambio de avance | Aprobado | 6 / 0 / 0 |  |
| CP-014 | Calcular el estado de una actividad según plazo y avance | Aprobado | 16 / 0 / 0 |  |
| CP-015 | Informar los días de atraso | Aprobado | 3 / 0 / 0 |  |
| CP-016 | Calcular el avance ponderado del proyecto | Aprobado | 3 / 0 / 0 |  |
| CP-017 | Determinar la situación del proyecto y priorizar | Aprobado | 14 / 0 / 0 |  |
| CP-018 | Calcular el cumplimiento de metas con tope en 100 % | Aprobado | 2 / 0 / 0 |  |
| CP-020 | Resumen presupuestal: saldo, porcentaje y sobre-ejecución | Aprobado | 12 / 0 / 0 |  |
| CP-021 | Registrar, editar y eliminar una partida | Aprobado | 4 / 0 / 0 |  |
| CP-022 | Rechazar montos negativos en una partida | Aprobado | 2 / 0 / 0 |  |
| CP-025 | Registrar un responsable válido y rechazar duplicados o correo inválido | Aprobado | 3 / 0 / 0 |  |
| CP-026 | Bloquear la eliminación de un responsable con asignaciones | Aprobado | 3 / 0 / 0 |  |
| CP-030 | Registrar una evidencia con validación | Aprobado | 3 / 0 / 0 |  |
| CP-031 | Consultar el historial de cambios de un proyecto | Aprobado | 3 / 0 / 0 |  |
| CP-035 | Mostrar los indicadores del tablero | Aprobado | 3 / 0 / 0 |  |
| CP-036 | Seis tipos de reporte con datos | Aprobado | 8 / 0 / 0 |  |
| CP-037 | Exportar un reporte a CSV | Aprobado | 4 / 0 / 0 |  |
| CP-040 | API REST: rutas, validaciones y códigos HTTP (repositorio en memoria) | Aprobado | 21 / 0 / 0 |  |
| CP-041 | La interfaz guarda y lee a través de la API | Aprobado | 6 / 0 / 0 |  |
| CP-042 | Cliente de la API: cada acción genera la petición HTTP correcta | Aprobado | 22 / 0 / 0 |  |
| CP-043 | Seguridad de la API: SQL, HTML, tamaño y errores internos | Aprobado | 5 / 0 / 0 |  |
| CP-044 | Integridad en MySQL real: UNIQUE, FOREIGN KEY, CHECK, cascadas y vista | Aprobado | 10 / 0 / 0 |  |
| CP-045 | Modo local cuando no hay API | Aprobado | 3 / 0 / 0 |  |
| CP-046 | La vista previa no reenvía /api (las pruebas no tocan la base real) | Aprobado | 2 / 0 / 0 |  |
| CP-050 | Nombres accesibles, etiquetas y jerarquía de encabezados | Aprobado | 4 / 0 / 0 |  |
| CP-051 | Contraste de color WCAG 2.1 (≥ 4.5:1) | Aprobado | 4 / 0 / 0 |  |
| CP-052 | Operar con teclado: salto al contenido y cierre con Escape | Aprobado | 2 / 0 / 0 |  |
| CP-053 | Adaptación a móvil (375 px) sin desplazamiento horizontal | Aprobado | 1 / 0 / 0 |  |
| CP-054 | Lector de pantalla y zoom al 200 % (revisión manual) | No ejecutado | 0 / 0 / 0 | Prueba manual pendiente de ejecutar. |
| CP-055 | Auditoría Lighthouse de accesibilidad = 100 | Aprobado | 0 / 0 / 0 | Lighthouse: mobile (2026-11-13) accesibilidad 100; desktop (2026-11-13) accesibilidad 100; gestion-mobile (2026-11-13) accesibilidad 100; gestion-desktop (2026-11-13) accesibilidad 100 |
| CP-060 | Consultar un beneficiario con DNI válido | Aprobado | 3 / 0 / 0 |  |
| CP-061 | Validar el DNI (7, 8 y 9 dígitos, letras, vacío) | Aprobado | 13 / 0 / 0 |  |
| CP-062 | Filtrar las obras por departamento y criterios combinados | Aprobado | 7 / 0 / 0 |  |
| CP-072 | Los contadores animados del inicio nunca muestran números negativos | Aprobado | 5 / 0 / 0 |  |
| CP-063 | Mesa de partes: validación en vivo y ticket único | Aprobado | 14 / 0 / 0 |  |
| CP-064 | El texto con HTML malicioso se muestra como texto | Aprobado | 4 / 0 / 0 |  |
| CP-065 | Flujo principal completo con Selenium WebDriver (registrar y dar seguimiento) | Aprobado | 5 / 0 / 0 |  |
| CP-070 | Rendimiento de la consulta (2 000 consultas, promedio < 5 ms) | Aprobado | 1 / 0 / 0 |  |
| CP-071 | Aviso al perder la conexión | Aprobado | 1 / 0 / 0 |  |

## 2. Reporte de ejecución

| Indicador | Valor |
|---|---|
| Total de casos | 47 |
| Casos ejecutados | 46 |
| Casos aprobados | 46 |
| Casos fallidos | 0 |
| Casos bloqueados | 0 |
| Casos no ejecutados | 1 |
| **Porcentaje de ejecución** | **97.9 %** |
| Pruebas automatizadas ejecutadas | 321 (0 omitidas; las de MySQL real se ejecutaron en Docker) |
| Defectos registrados | 20 (todos corregidos) |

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


### Auditoría Lighthouse (evidencia de CP-055)

| Página | Fecha | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|---|
| Portal — móvil | 2026-11-13 | 96 | 100 | 100 | 100 |
| Portal — escritorio | 2026-11-13 | 99 | 100 | 100 | 100 |
| Sistema de gestión — móvil | 2026-11-13 | 95 | 100 | 100 | 100 |
| Sistema de gestión — escritorio | 2026-11-13 | 99 | 100 | 100 | 100 |

## 3. Registro de defectos

Los 20 defectos fueron **encontrados y corregidos durante el desarrollo**. La columna "Cómo se detectó" indica la fuente real (prueba, herramienta o revisión). La severidad y la prioridad son una clasificación propuesta por el equipo según su impacto; el docente puede ajustarla.

**Criterio de severidad:** Crítica = invalida resultados o la prueba no prueba nada · Alta = pérdida de funcionalidad o de seguridad · Media = funciona con fallas o afecta a un grupo de usuarios · Baja = aspecto menor.

| ID | Título | Módulo | Severidad | Prioridad | Estado |
|---|---|---|---|---|---|
| DEF-01 | Las pruebas del panel QA eran simuladas | M9 | Crítica | Alta | Corregido |
| DEF-02 | Tres beneficiarios referenciaban núcleos ejecutores inexistentes | M8 | Media | Media | Corregido |
| DEF-03 | La mesa de partes aceptaba DNI/RUC de 9 y 10 dígitos | M8 | Alta | Alta | Corregido |
| DEF-04 | El texto se escapaba dos veces (se veía "&lt;") | M8 | Baja | Media | Corregido |
| DEF-05 | Imágenes con rutas /src/assets que no existen en producción | M8 | Alta | Alta | Corregido |
| DEF-06 | El enlace "Núcleos Ejecutores" del menú no llevaba a ningún lugar | M8 | Media | Media | Corregido |
| DEF-07 | Etiquetas de formulario sin asociar a su campo | M9 | Media | Media | Corregido |
| DEF-08 | Selects, rango y tres campos de texto sin nombre accesible | M9 | Media | Media | Corregido |
| DEF-09 | Saltos en la jerarquía de encabezados (h2 → h4) | M9 | Baja | Baja | Corregido |
| DEF-10 | Contraste insuficiente (3,65:1) en el pie de página y en un banner | M9 | Media | Media | Corregido |
| DEF-11 | robots.txt inválido y favicon inexistente (404) | M9 | Baja | Baja | Corregido |
| DEF-12 | Desborde horizontal en móvil por el enlace "Sistema de gestión" de la cabecera | M9 | Media | Media | Corregido |
| DEF-13 | Una prueba de la API dependía de la fecha actual y falló el 12/11/2026 | M7 | Media | Media | Corregido |
| DEF-14 | La vista previa reenviaba /api a la API real: las pruebas E2E podían modificar la base de datos | M7 | Alta | Alta | Corregido |
| DEF-15 | Los contadores animados de la portada mostraban números negativos | M8 | Alta | Alta | Corregido |
| DEF-16 | Tres controles del encabezado no cumplían "Etiqueta en el nombre" (WCAG 2.5.3) | M9 | Media | Media | Corregido |
| DEF-17 | Textos verdes y ámbar sin contraste suficiente en el modo oscuro del portal | M9 | Media | Media | Corregido |
| DEF-18 | resetDemo ejecutaba el "USE foncodes_gestion" del seed y cambiaba de base de datos | M7 | Alta | Alta | Corregido |
| DEF-19 | Los datos de demostración con tildes y eñes se cargaban corruptos en MySQL dentro de Docker | M7 | Media | Alta | Corregido |
| DEF-20 | Las dos suites de integración recreaban la misma base de pruebas en paralelo | M7 | Baja | Media | Corregido |

### 3.1 Distribución de los defectos

**Por severidad**

| Severidad | Cantidad |
|---|---|
| Media | 10 |
| Alta | 5 |
| Baja | 4 |
| Crítica | 1 |

**Por prioridad**

| Prioridad | Cantidad |
|---|---|
| Media | 11 |
| Alta | 7 |
| Baja | 2 |

**Por módulo**

| Módulo | Cantidad |
|---|---|
| M9 | 9 |
| M8 | 6 |
| M7 | 5 |

**Por estado**

| Estado | Cantidad |
|---|---|
| Corregido | 20 |

**Por tipo de problema**

| Tipo de problema | Cantidad |
|---|---|
| Accesibilidad | 6 |
| Datos | 3 |
| Funcional | 3 |
| Defecto de prueba | 2 |
| Proceso de pruebas | 1 |
| Validación | 1 |
| Compilación | 1 |
| SEO / consola | 1 |
| Responsive | 1 |
| Configuración | 1 |


### 3.2 Detalle de cada defecto

### DEF-01 — Las pruebas del panel QA eran simuladas

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Proceso de pruebas |
| Severidad | Crítica |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | El panel marcaba "passed" tras un temporizador con aserciones escritas a mano; no ejecutaba código real. |
| Pasos para reproducirlo | 1. Abrir el panel QA.<br>2. Ejecutar todas las pruebas.<br>3. Revisar src/components/SoftwareQualitySuite.tsx. |
| Resultado esperado | Cada resultado debe provenir de ejecutar funciones reales. |
| Resultado obtenido | Resultado fijo, independiente del código. |
| Cómo se detectó | Revisión de código |
| Evidencia | src/qa/testSuite.ts (casos reales) y suite.test.tsx (mutation testing) |
| Casos de prueba que lo cubren hoy | CP-050 (Aprobado) |

### DEF-02 — Tres beneficiarios referenciaban núcleos ejecutores inexistentes

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Datos |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Los DNIs 48901235, 23984102 y 47589214 apuntaban a códigos de núcleo que no estaban registrados. |
| Pasos para reproducirlo | 1. Ejecutar CP-DATA-01. |
| Resultado esperado | Toda referencia debe existir. |
| Resultado obtenido | Huérfanos: 48901235, 23984102, 47589214. |
| Cómo se detectó | Prueba CP-DATA-01 (suite QA) |
| Evidencia | src/data/mockData.ts (3 núcleos añadidos); prueba CP-DATA-01 |
| Casos de prueba que lo cubren hoy | CP-060 (Aprobado) |

### DEF-03 — La mesa de partes aceptaba DNI/RUC de 9 y 10 dígitos

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Validación |
| Severidad | Alta |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | La validación solo comprobaba "menos de 8 dígitos"; un número de 9 o 10 pasaba como válido. |
| Pasos para reproducirlo | 1. Abrir Mesa de partes.<br>2. Escribir 123456789 en DNI/RUC.<br>3. Enviar. |
| Resultado esperado | Rechazo: DNI de 8 o RUC de 11 con dígito verificador. |
| Resultado obtenido | Se aceptaba. |
| Cómo se detectó | Revisión de código |
| Evidencia | src/lib/validators.ts; validators.test.ts "rechaza 9 y 10 dígitos" |
| Casos de prueba que lo cubren hoy | CP-063 (Aprobado) |

### DEF-04 — El texto se escapaba dos veces (se veía "&lt;")

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Funcional |
| Severidad | Baja |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Se guardaba el texto ya escapado y React lo escapaba otra vez al mostrarlo. |
| Pasos para reproducirlo | 1. Enviar un trámite con "<b>". |
| Resultado esperado | Mostrar "<b>" como texto. |
| Resultado obtenido | Mostraba "&lt;b&gt;". |
| Cómo se detectó | Revisión de código |
| Evidencia | DigitalFilingModal.tsx; E2E "HTML malicioso" |
| Casos de prueba que lo cubren hoy | CP-064 (Aprobado) |

### DEF-05 — Imágenes con rutas /src/assets que no existen en producción

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Compilación |
| Severidad | Alta |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | Las imágenes se referenciaban con rutas de desarrollo; al compilar quedaban rotas. |
| Pasos para reproducirlo | 1. npm run build.<br>2. npm run preview.<br>3. Ver el portal. |
| Resultado esperado | Las imágenes se muestran. |
| Resultado obtenido | Imágenes rotas. |
| Cómo se detectó | Revisión del build |
| Evidencia | Hero.tsx y ProgramsShowcase.tsx importan las imágenes; peso -80 % (WebP) |
| Casos de prueba que lo cubren hoy | CP-053 (Aprobado) |

### DEF-06 — El enlace "Núcleos Ejecutores" del menú no llevaba a ningún lugar

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Funcional |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | El identificador de sección "nucleos" no existía en la página. |
| Pasos para reproducirlo | 1. Pulsar "Núcleos Ejecutores" en el menú. |
| Resultado esperado | Abrir la consulta de núcleos. |
| Resultado obtenido | No pasaba nada. |
| Cómo se detectó | Revisión manual |
| Evidencia | App.tsx: "nucleos" abre la pestaña de núcleos |
| Casos de prueba que lo cubren hoy | CP-062 (Aprobado) |

### DEF-07 — Etiquetas de formulario sin asociar a su campo

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Los <label> no tenían htmlFor/id; un lector de pantalla no anunciaba el nombre del campo. |
| Pasos para reproducirlo | 1. Revisar el formulario de la mesa de partes con ESLint jsx-a11y o Lighthouse. |
| Resultado esperado | Cada campo con su etiqueta. |
| Resultado obtenido | Campos sin nombre. |
| Cómo se detectó | ESLint jsx-a11y y Lighthouse |
| Evidencia | DigitalFilingModal.tsx; Lighthouse accesibilidad 82 → 100 |
| Casos de prueba que lo cubren hoy | CP-050 (Aprobado) |

### DEF-08 — Selects, rango y tres campos de texto sin nombre accesible

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Filtros del mapa, simulador y campos de DNI/búsqueda no tenían etiqueta. |
| Pasos para reproducirlo | 1. Ejecutar Lighthouse (select-name, label). |
| Resultado esperado | Todos con nombre. |
| Resultado obtenido | Fallaban las auditorías select-name y label. |
| Cómo se detectó | Lighthouse y prueba CP-ACC-02 |
| Evidencia | aria-label en ProjectsMapExplorer, ProgramsShowcase, Hero y CitizenConsultation |
| Casos de prueba que lo cubren hoy | CP-050 (Aprobado) |

### DEF-09 — Saltos en la jerarquía de encabezados (h2 → h4)

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Baja |
| Prioridad | Baja |
| Estado | Corregido |
| Descripción | El mapa y las ventanas modales saltaban niveles de encabezado. |
| Pasos para reproducirlo | 1. Ejecutar Lighthouse (heading-order). |
| Resultado esperado | Niveles consecutivos. |
| Resultado obtenido | Salto h2→h4. |
| Cómo se detectó | Lighthouse y prueba CP-ACC-02 |
| Evidencia | PeruMapVector.tsx y SoftwareQualitySuite.tsx |
| Casos de prueba que lo cubren hoy | CP-050 (Aprobado) |

### DEF-10 — Contraste insuficiente (3,65:1) en el pie de página y en un banner

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Texto gris sobre fondo oscuro por debajo de 4,5:1. |
| Pasos para reproducirlo | 1. Ejecutar Lighthouse (color-contrast). |
| Resultado esperado | ≥ 4,5:1. |
| Resultado obtenido | 3,65:1. |
| Cómo se detectó | Lighthouse |
| Evidencia | Footer.tsx y QualityComparisonSection.tsx |
| Casos de prueba que lo cubren hoy | CP-051 (Aprobado) |

### DEF-11 — robots.txt inválido y favicon inexistente (404)

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | SEO / consola |
| Severidad | Baja |
| Prioridad | Baja |
| Estado | Corregido |
| Descripción | El servidor devolvía index.html como robots.txt y el favicon daba 404. |
| Pasos para reproducirlo | 1. Ejecutar Lighthouse (SEO, errores de consola). |
| Resultado esperado | Archivos válidos. |
| Resultado obtenido | SEO 92 y un error en consola. |
| Cómo se detectó | Lighthouse |
| Evidencia | public/robots.txt y public/favicon.svg; SEO 92 → 100 |
| Casos de prueba que lo cubren hoy | CP-055 (Aprobado) |

### DEF-12 — Desborde horizontal en móvil por el enlace "Sistema de gestión" de la cabecera

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Responsive |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Al añadir el enlace, la franja superior superaba los 375 px. |
| Pasos para reproducirlo | 1. Abrir el portal a 375 px de ancho. |
| Resultado esperado | Sin desplazamiento horizontal. |
| Resultado obtenido | scrollWidth > innerWidth. |
| Cómo se detectó | Prueba E2E "en móvil no hay scroll horizontal" |
| Evidencia | Header.tsx (texto oculto en pantallas pequeñas) |
| Casos de prueba que lo cubren hoy | CP-053 (Aprobado) |

### DEF-13 — Una prueba de la API dependía de la fecha actual y falló el 12/11/2026

| Campo | Valor |
|---|---|
| Módulo afectado | M7 Persistencia (API y MySQL) |
| Tipo | Defecto de prueba |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Los datos demo son relativos a "hoy"; la prueba usaba fechas fijas y dejó de pasar al cambiar la fecha. |
| Pasos para reproducirlo | 1. Ejecutar npm test con la fecha del 12/11/2026. |
| Resultado esperado | Pasa cualquier día. |
| Resultado obtenido | Fallaba "crea una actividad dentro del periodo del proyecto" (422). |
| Cómo se detectó | Ejecución de la suite en la Práctica 10 |
| Evidencia | api.test.ts y apiMode.test.tsx usan una fecha fija (createSeed con 22/10/2026) |
| Casos de prueba que lo cubren hoy | CP-010 (Aprobado), CP-040 (Aprobado) |

### DEF-14 — La vista previa reenviaba /api a la API real: las pruebas E2E podían modificar la base de datos

| Campo | Valor |
|---|---|
| Módulo afectado | M7 Persistencia (API y MySQL) |
| Tipo | Configuración |
| Severidad | Alta |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | "vite preview" hereda server.proxy por defecto. Con la API encendida, las pruebas E2E, BDD y Selenium habrían escrito en MySQL. |
| Pasos para reproducirlo | 1. Compilar y ejecutar vite preview.<br>2. Pedir /api/health.<br>3. Ejecutar Lighthouse sobre el sistema de gestión. |
| Resultado esperado | /api no se reenvía (200 con HTML, modo local). |
| Resultado obtenido | 502 Bad Gateway (el reenvío al puerto 3100); Lighthouse: buenas prácticas 96. |
| Cómo se detectó | Lighthouse (error en consola) y revisión de la causa en la Práctica 10 |
| Evidencia | vite.config.ts (preview.proxy = {}); prueba viteConfig.test.ts; Lighthouse buenas prácticas 96 → 100 |
| Casos de prueba que lo cubren hoy | CP-046 (Aprobado), CP-045 (Aprobado) |

### DEF-15 — Los contadores animados de la portada mostraban números negativos

| Campo | Valor |
|---|---|
| Módulo afectado | M8 Portal público |
| Tipo | Funcional |
| Severidad | Alta |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | El progreso de la animación se calculaba con performance.now(), pero la marca de tiempo que recibe requestAnimationFrame puede ser anterior; el progreso salía negativo y la cifra también. |
| Pasos para reproducirlo | 1. Abrir el portal.<br>2. Mirar las cuatro cifras del inicio durante la animación (o en una captura de pantalla). |
| Resultado esperado | Cada cifra sube de 0 a su valor final. |
| Resultado obtenido | Se veían "-5,683", "-27", "S/ -18.5 M" y "-61". |
| Cómo se detectó | Revisión visual de las capturas de evidencia de la Práctica 6 (las pruebas automáticas no lo detectaban) |
| Evidencia | src/components/Reveal.tsx; Reveal.test.tsx: 2 de 5 pruebas fallan con el código anterior y pasan con la corrección |
| Casos de prueba que lo cubren hoy | CP-072 (Aprobado) |

### DEF-16 — Tres controles del encabezado no cumplían "Etiqueta en el nombre" (WCAG 2.5.3)

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | Los botones "A+" y "A++" y el logotipo tenían un aria-label que no contenía su texto visible; quien maneja la página por voz ("clic en A más") no podía activarlos por su nombre. |
| Pasos para reproducirlo | 1. Ejecutar axe-core (WCAG 2.0/2.1 A y AA) sobre el portal.<br>2. Revisar la regla label-content-name-mismatch. |
| Resultado esperado | 0 violaciones. |
| Resultado obtenido | 1 regla incumplida (gravedad "serious") en 3 elementos, en las 2 pantallas del portal. |
| Cómo se detectó | Auditoría con axe-core |
| Evidencia | src/components/Header.tsx; Header.accesibilidad.test.tsx (falla sin la corrección); axe-sin-correccion.json y axe-con-correccion.json |
| Casos de prueba que lo cubren hoy | CP-050 (Aprobado) |

### DEF-17 — Textos verdes y ámbar sin contraste suficiente en el modo oscuro del portal

| Campo | Valor |
|---|---|
| Módulo afectado | M9 Accesibilidad y calidad transversal |
| Tipo | Accesibilidad |
| Severidad | Media |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | En modo oscuro la escala de grises se invertía pero los textos emerald-700/800/900 y amber-700/800/900 seguían oscuros sobre fondo oscuro, con un contraste menor que 4,5:1. Lighthouse solo se había medido en modo claro. |
| Pasos para reproducirlo | 1. Abrir el portal.<br>2. Activar el modo oscuro.<br>3. Ejecutar axe-core. |
| Resultado esperado | Contraste mínimo de 4,5:1 en todo el texto (WCAG 1.4.3). |
| Resultado obtenido | Regla color-contrast incumplida en 17 elementos (gravedad "serious"), p. ej. "Programa de Inclusión Productiva Rural". |
| Cómo se detectó | Auditoría con axe-core en modo oscuro (Lighthouse solo medía el modo claro) |
| Evidencia | src/index.css; axe-sin-correccion.json (17 elementos) y axe-con-correccion.json (0 violaciones en las 6 pantallas) |
| Casos de prueba que lo cubren hoy | CP-051 (Aprobado) |

### DEF-18 — resetDemo ejecutaba el "USE foncodes_gestion" del seed y cambiaba de base de datos

| Campo | Valor |
|---|---|
| Módulo afectado | M7 Persistencia (API y MySQL) |
| Tipo | Datos |
| Severidad | Alta |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | MysqlRepo.resetDemo() ejecutaba database/seed.sql sentencia por sentencia, incluido "USE foncodes_gestion;" con el nombre escrito a mano. La conexión del pool quedaba apuntando a esa base, de modo que el reinicio de datos y las consultas posteriores de esa conexión podían escribir en una base distinta de la configurada en DB_NAME. |
| Pasos para reproducirlo | 1. Levantar MySQL con la base de la aplicación (foncodes_gestion) y la de pruebas (foncodes_gestion_test).<br>2. Ejecutar npm run test:db contra la de pruebas.<br>3. Revisar la base foncodes_gestion. |
| Resultado esperado | Las pruebas solo tocan foncodes_gestion_test. |
| Resultado obtenido | La prueba "la API completa funciona sobre MySQL" fallaba (el historial nuevo no aparecía) y la base de la aplicación quedó con un proyecto y un avance de prueba (6 proyectos en lugar de 5). |
| Cómo se detectó | Primera ejecución de las pruebas de integración con MySQL real (Docker) |
| Evidencia | server/mysqlRepo.ts; mysql.integration.test.ts (34 de 34 pasan con la corrección) |
| Casos de prueba que lo cubren hoy | CP-044 (Aprobado) |

### DEF-19 — Los datos de demostración con tildes y eñes se cargaban corruptos en MySQL dentro de Docker

| Campo | Valor |
|---|---|
| Módulo afectado | M7 Persistencia (API y MySQL) |
| Tipo | Datos |
| Severidad | Media |
| Prioridad | Alta |
| Estado | Corregido |
| Descripción | El cliente mysql del contenedor leía schema.sql y seed.sql como latin1: se guardaba "ribereÃ±as" y el estado "En ejecución" no coincidía con el de la aplicación, por lo que el tablero mostraba 0 proyectos en ejecución. |
| Pasos para reproducirlo | 1. Levantar el despliegue con Docker.<br>2. Abrir el tablero del sistema conectado a MySQL. |
| Resultado esperado | "Piscigranjas ribereñas en San Joaquín" y 3 proyectos en ejecución. |
| Resultado obtenido | Textos corruptos y 0 proyectos en ejecución. |
| Cómo se detectó | Revisión visual de la página conectada a MySQL (las pruebas automáticas cargaban los datos con su propia conexión UTF-8 y no lo detectaban) |
| Evidencia | docker/db/01-cargar-datos.sh; docker-compose.yml; db:validar compara los estados (En ejecución: 3) |
| Casos de prueba que lo cubren hoy | CP-044 (Aprobado) |

### DEF-20 — Las dos suites de integración recreaban la misma base de pruebas en paralelo

| Campo | Valor |
|---|---|
| Módulo afectado | M7 Persistencia (API y MySQL) |
| Tipo | Defecto de prueba |
| Severidad | Baja |
| Prioridad | Media |
| Estado | Corregido |
| Descripción | mysql.integration.test.ts y repoContract.test.ts borran y crean foncodes_gestion_test; Vitest las ejecutaba en paralelo y se pisaban ("Table partidas doesn't exist"). Solo se manifestaba con MySQL real, porque sin base ambas se omitían. |
| Pasos para reproducirlo | 1. Configurar TEST_DB_*.<br>2. Ejecutar ambas suites con Vitest en paralelo. |
| Resultado esperado | Todas las pruebas pasan. |
| Resultado obtenido | Falla por tablas inexistentes de forma intermitente. |
| Cómo se detectó | Primera ejecución de las pruebas de integración con MySQL real (Docker) |
| Evidencia | package.json: "test:db" usa --no-file-parallelism |
| Casos de prueba que lo cubren hoy | CP-044 (Aprobado) |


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

- Se ejecutaron 46 de 47 casos (97.9 %), y todos los ejecutados aprobaron.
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
