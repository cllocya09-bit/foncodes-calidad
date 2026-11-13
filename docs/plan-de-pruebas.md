# Plan de pruebas y calidad — Portal FONCODES

Proyecto académico del curso Pruebas y Calidad de Software. Los datos son ficticios.

El proyecto tiene dos partes: el **portal público** y el **Sistema web de gestión y seguimiento de proyectos sociales** (`#/gestion`), que responde al caso problemático planteado para FONCODES.

## 1. Alcance

| Dentro del alcance | Fuera del alcance |
|---|---|
| Validaciones (DNI, RUC, correo, celular), filtros, cálculos, tickets | Servidor, base de datos y red (el portal es solo frontend) |
| Accesibilidad estructural (WCAG 2.1), contraste, teclado | Pruebas con lectores de pantalla reales |
| Flujos de usuario en navegador real (Edge/Chromium) | Dispositivos físicos; solo se emula móvil |
| Rendimiento medido con Lighthouse | Pruebas de carga contra un servidor |

## 2. Estrategia (pirámide de pruebas)

| Nivel | Herramienta | Qué verifica | Dónde |
|---|---|---|---|
| Unitarias | Vitest | Lógica pura de `src/lib` | `src/lib/__tests__` |
| Componentes / integración | Vitest + Testing Library + jsdom | App montada, panel QA, accesibilidad del DOM | `src/qa/__tests__`, `src/components/__tests__` |
| Extremo a extremo | Playwright (Edge/Chromium) | Flujos completos del ciudadano | `e2e/portal.spec.ts` |
| Unitarias en Java | JUnit 5 (`@Nested`, `@ParameterizedTest`) | Reglas de gestión portadas a Java: estado de actividades, avance, presupuesto, situación del proyecto, validaciones | `java-tests/src/test/java/.../ServicioGestionTest.java`, `RegistroProyectosTest.java` |
| BDD (Java) | Cucumber-JVM sobre JUnit Platform | Escenarios de negocio en Gherkin en español | `java-tests/src/test/resources/features/gestion.feature` |
| BDD (web) | Cucumber (JavaScript) + Playwright | Escenarios de aceptación sobre la interfaz real | `bdd/features/*.feature` |
| API y base de datos | Vitest + Supertest; MySQL real en integración | Rutas REST, validaciones, códigos HTTP, restricciones UNIQUE / FOREIGN KEY / CHECK, cascadas, seguridad | `server/__tests__/` y `src/gestion/__tests__/apiMode.test.tsx` |
| Análisis estático | ESLint + `jsx-a11y`, TypeScript | Errores de código y de accesibilidad en JSX | `npm run lint`, `npm run typecheck` |
| Auditoría | Lighthouse | Rendimiento, accesibilidad, buenas prácticas y SEO | `docs/lighthouse/` |
| Mutation testing | Panel QA | Que las pruebas detectan un validador defectuoso | CP-VAL-01 con mutante |

Las mismas 15 pruebas de `src/qa/testSuite.ts` las ejecutan Vitest y el panel "Pruebas QA" de la página.

## 3. Matriz de trazabilidad (requisito → prueba)

| ID | Requisito | Casos de prueba | Característica ISO/IEC 25010 |
|---|---|---|---|
| RF-01 | El ciudadano consulta su estado con un DNI de 8 dígitos | CP-VAL-01, CP-FUNC-02, E2E "DNI válido / inválido" | Adecuación funcional |
| RF-02 | Mesa de partes valida DNI/RUC, correo y celular y genera un ticket único | CP-VAL-02, CP-FORM-01, E2E "Mesa de partes" | Adecuación funcional |
| RF-03 | El mapa filtra obras por departamento, programa, estado y texto | CP-FUNC-01, E2E "el mapa filtra" | Adecuación funcional |
| RF-04 | El balance presupuestal de los núcleos es coherente | CP-CALC-01, CP-DATA-01 | Adecuación funcional, Fiabilidad |
| RNF-01 | El texto de usuario no ejecuta código | CP-SEC-01, E2E "HTML malicioso" | Seguridad |
| RNF-02 | Contraste mínimo 4.5:1 y estructura accesible | CP-ACC-01, CP-ACC-02, ESLint `jsx-a11y`, Lighthouse | Usabilidad y accesibilidad |
| RNF-03 | Navegación por teclado y cierre con Escape | E2E "teclado", prueba de componente "Escape" | Usabilidad y accesibilidad |
| RNF-04 | Respuesta rápida de la consulta | CP-PERF-01, panel "prueba de carga", Lighthouse | Eficiencia de desempeño |
| RNF-05 | Aviso al perder conexión | CP-RECOV-01 | Fiabilidad |
| RNF-06 | Diseño responsive y modo oscuro persistente | E2E "móvil", E2E "modo oscuro" | Usabilidad |

## 3.1 Sistema de gestión: del problema del caso a la prueba

| Problema del caso | Módulo del sistema | Reglas verificadas | Pruebas |
|---|---|---|---|
| Información dispersa, duplicada o inconsistente | Proyectos (registro centralizado) | Código único, nombre único por distrito, fechas coherentes, presupuesto > 0, responsable obligatorio; detección de duplicados | CP-GES-03, `logic.test.ts` (validaciones y duplicados), prueba de componente "valida el formulario", E2E "se registra un proyecto" |
| Seguimiento del avance y de actividades retrasadas | Actividades y metas | Estado Pendiente / En curso / Retrasada / Completada, días de atraso, avance ponderado del proyecto, prioridad por situación | CP-GES-01, `logic.test.ts` (estado de actividades, avance, salud), prueba de componente "avance en el historial" |
| Recursos y presupuesto programado vs ejecutado | Presupuesto por partidas | Saldo, porcentaje, sobre-ejecución, división por cero | CP-GES-02, `logic.test.ts` (presupuesto), E2E "partida" |
| Responsables y evidencias | Responsables, Evidencias, Historial | No se elimina un responsable con asignaciones; cada cambio queda en el historial | `logic.test.ts` (reducer), prueba de componente "responsable", E2E "persistencia", E2E "historial" |
| Reportes e indicadores lentos de armar | Tablero y Reportes | 6 reportes (en ejecución, culminados, pendientes, retrasadas, presupuesto, metas) y exportación a CSV con escape correcto | `logic.test.ts` (indicadores y CSV), prueba de componente "reportes", E2E "exportar CSV" |

Los mismos requisitos se expresan como escenarios Gherkin en `java-tests/.../gestion.feature` (reglas de negocio) y en `bdd/features/gestion.feature` (interfaz), de modo que el requisito, la prueba y el resultado se leen en lenguaje natural.

Alcance del prototipo: los datos se guardan en el navegador (`localStorage`); no hay inicio de sesión, roles ni servidor. De las evidencias solo se guarda el nombre del archivo.

## 4. Resultados (22 de octubre de 2026)

| Verificación | Resultado |
|---|---|
| Pruebas unitarias y de componentes (Vitest) | 89 de 89 aprobadas |
| Pruebas E2E (Playwright, Edge) | 15 de 15 aprobadas |
| Cucumber sobre la web (`npm run bdd`) | 9 escenarios, 46 pasos aprobados |
| JUnit 5 (Maven) | 35 pruebas aprobadas |
| Cucumber-JVM (Maven) | 22 escenarios, 120 pasos aprobados |
| Cobertura Java (JaCoCo) | `ServicioGestion` 93 % de instrucciones, `RegistroProyectos` 99 % |
| ESLint | 0 errores |
| TypeScript (`tsc --noEmit`) | 0 errores |

### Lighthouse (build de producción, local)

| Categoría | Móvil | Escritorio |
|---|---|---|
| Rendimiento | 76 | 96 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 100 | 100 |
| LCP / FCP | 4,4 s / 3,2 s | 1,1 s / 1,0 s |
| CLS | 0 | 0,03 |

Sistema de gestión (`#/gestion`): rendimiento 78 móvil / 97 escritorio; accesibilidad, buenas prácticas y SEO en 100 en ambos.

Informes completos en `docs/lighthouse/` (`mobile`, `desktop`, `gestion-mobile`, `gestion-desktop`).
La nota móvil usa la red lenta simulada por defecto de Lighthouse.

## 5. Defectos encontrados y corregidos

| Defecto | Cómo se detectó | Corrección |
|---|---|---|
| 3 beneficiarios apuntaban a núcleos inexistentes | CP-DATA-01 | Se añadieron los 3 núcleos |
| DNI/RUC de 9 y 10 dígitos aceptados | Revisión de código y CP-VAL-02 | Validación estricta de 8 u 11 dígitos con verificador |
| Texto escapado dos veces (`&lt;` visible) | Revisión de código | Se guarda el texto tal cual; React lo escapa |
| Imágenes con rutas rotas en producción | Revisión del build | Importación desde `src/assets` y conversión a WebP (−80 % de peso) |
| Enlace "Núcleos Ejecutores" sin destino | Revisión manual | Abre la pestaña de núcleos de la consulta |
| Etiquetas de formulario sin asociar | `jsx-a11y` y Lighthouse | `htmlFor`/`id` y `aria-label` |
| Selects, rango y 3 campos sin nombre accesible | Lighthouse y CP-ACC-02 | `aria-label` |
| Saltos en el orden de encabezados | Lighthouse y CP-ACC-02 | Niveles corregidos |
| Contraste insuficiente en el pie de página | Lighthouse | Color más claro sobre fondo oscuro |
| `robots.txt` inválido y favicon inexistente | Lighthouse | Archivos en `public/` |

## 6. Limitaciones y riesgos

- El rendimiento móvil no llega a 90: pesan el CSS/JS inicial y las fuentes de Google. Mejoras posibles: autoalojar fuentes y dividir más el código.
- No se pudo auditar gob.pe/foncodes (bloquea el acceso automatizado). La comparación con el sitio original debe hacerse con Lighthouse sobre ese sitio.
- Las pruebas automáticas no sustituyen una prueba con personas usuarias ni con lectores de pantalla.
