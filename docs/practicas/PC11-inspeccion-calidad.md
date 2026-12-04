# Práctica de Campo 11 — Inspección del software y análisis de calidad de las pruebas

> Generado el 03/12/2026. Las métricas provienen de las pruebas reales de las prácticas anteriores. Se distingue lo **comprobado** (ejecutado) de lo **potencial** (riesgo, no probado).

## 1. Inspección del software

### 1.1 Estado de los módulos

| Módulo | Casos | Aprobados | Fallidos | No ejecutados |
|---|---|---|---|---|
| M1 Proyectos | 7 | 7 | 0 | 0 |
| M2 Actividades y metas | 9 | 9 | 0 | 0 |
| M3 Presupuesto | 3 | 3 | 0 | 0 |
| M4 Responsables | 2 | 2 | 0 | 0 |
| M5 Evidencias e historial | 2 | 2 | 0 | 0 |
| M6 Reportes e indicadores | 3 | 3 | 0 | 0 |
| M7 Persistencia (API y MySQL) | 7 | 7 | 0 | 0 |
| M8 Portal público | 6 | 6 | 0 | 0 |
| M9 Accesibilidad y calidad transversal | 8 | 7 | 0 | 1 |

### 1.2 Cumplimiento de requisitos

Veredicto: **Verificado** = todos sus casos aprobaron · **Verificado parcialmente** = hay casos sin ejecutar · **Incumplido** = algún caso falló.

| Requisito | Módulo | Casos | Aprobados | Fallidos | Sin ejecutar | Veredicto |
|---|---|---|---|---|---|---|
| RQ-01 | Proyectos | 4 | 4 | 0 | 0 | Verificado |
| RQ-02 | Proyectos | 3 | 3 | 0 | 0 | Verificado |
| RQ-03 | Actividades y metas | 3 | 3 | 0 | 0 | Verificado |
| RQ-04 | Actividades y metas | 6 | 6 | 0 | 0 | Verificado |
| RQ-05 | Presupuesto | 3 | 3 | 0 | 0 | Verificado |
| RQ-06 | Responsables | 2 | 2 | 0 | 0 | Verificado |
| RQ-07 | Evidencias e historial | 2 | 2 | 0 | 0 | Verificado |
| RQ-08 | Reportes e indicadores | 3 | 3 | 0 | 0 | Verificado |
| RQ-09 | Persistencia (API y MySQL) | 8 | 8 | 0 | 0 | Verificado |
| RQ-10 | Accesibilidad y calidad transversal | 6 | 5 | 0 | 1 | Verificado parcialmente |
| RQ-11 | Portal público | 5 | 5 | 0 | 0 | Verificado |
| RQ-12 | Portal público | 2 | 2 | 0 | 0 | Verificado |

### 1.3 Funcionalidades principales

| Funcionalidad | Estado | Fundamento |
|---|---|---|
| Registro y validación de proyectos | Funciona | CP-001 a CP-006 aprobados; Selenium CP-065 aprobado |
| Actividades, avance y retrasos | Funciona | CP-010 a CP-018 aprobados |
| Presupuesto programado vs ejecutado | Funciona | CP-020 a CP-022 aprobados |
| Responsables, evidencias e historial | Funciona (evidencias: solo el nombre del archivo) | CP-025 a CP-031 aprobados |
| Reportes e indicadores | Funciona | CP-035 a CP-037 aprobados |
| Persistencia con API | Funciona con repositorio en memoria y con **MySQL 8.4 real (Docker)** | CP-040 a CP-046 aprobados |
| Portal público | Funciona | CP-060 a CP-064 y CP-072 aprobados |
| Accesibilidad | Estructura y contraste verificados; lector de pantalla sin probar | CP-050 a CP-053 y CP-055 aprobados; CP-054 sin ejecutar |

### 1.4 Problemas pendientes

No hay defectos abiertos. Los pendientes son riesgos (sección 6).

## 2. Análisis de cobertura

### 2.1 Cobertura de pruebas unitarias (V8)

Totales: **92.26 % de sentencias**, 82.55 % de ramas, 92.18 % de funciones y 94.49 % de líneas.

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

### 2.2 Funcionalidades cubiertas y sin cobertura

| Elemento | Cobertura |
|---|---|
| Lógica de negocio (`logic.ts`, `reportes.ts`, `validators.ts`) | Alta (ver tabla) |
| API y servicios (`app.ts`, `service.ts`) | Alta |
| Repositorio MySQL (`mysqlRepo.ts`) | Alta (87 % de sentencias) al ejecutar las pruebas contra MySQL real en Docker |
| Pantallas del portal público (`src/components`) | No medidas con cobertura; se verifican con E2E, Cucumber y Selenium |
| Archivos con menos del 70 % de sentencias | Ver la tabla siguiente |

| Archivo | % Sentencias | % Ramas | % Funciones |
|---|---|---|---|
| server/repo.ts | 0 | 0 | 0 |

### 2.3 Cobertura de historias de usuario

| Historia | Criterios | Casos de prueba | Casos ejecutados | Cubierta por pruebas |
|---|---|---|---|---|
| HU-01 | 3 | 4 | 4 | Sí |
| HU-02 | 3 | 3 | 3 | Sí |
| HU-03 | 2 | 3 | 3 | Sí |
| HU-04 | 3 | 3 | 3 | Sí |
| HU-05 | 3 | 3 | 3 | Sí |
| HU-06 | 3 | 3 | 3 | Sí |
| HU-07 | 2 | 2 | 2 | Sí |
| HU-08 | 1 | 1 | 1 | Sí |
| HU-09 | 1 | 1 | 1 | Sí |
| HU-10 | 3 | 3 | 3 | Sí |
| HU-11 | 4 | 8 | 8 | Sí |
| HU-12 | 4 | 6 | 5 | Sí |
| HU-13 | 4 | 5 | 5 | Sí |
| HU-14 | 2 | 2 | 2 | Sí |

## 3. Análisis de defectos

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


| Observación | Detalle |
|---|---|
| Estado | Los 20 defectos están corregidos y tienen un caso de prueba asociado que hoy aprueba (prevención de regresión). |
| Concentración | La mayoría está en accesibilidad (M9) y en el portal público (M8): se encontraron por herramientas (ESLint, Lighthouse) más que por pruebas funcionales. |
| Tipo | Hay problemas de accesibilidad, validación, configuración, datos y del propio proceso de pruebas. |

## 4. Análisis de casos fallidos

**Casos fallidos hoy: 0.** Para evitar un análisis vacío, se analizan también los fallos de prueba ocurridos durante la práctica y los casos no ejecutados.

| Caso o prueba | Qué pasó | Causa | ¿Software, datos, ambiente o prueba? | Acción correctiva |
|---|---|---|---|---|
| Prueba de la API "crea una actividad dentro del periodo del proyecto" (12/11/2026) | Falló con 422 al repetir la ejecución semanas después | Los datos demo son relativos a la fecha actual; la prueba usaba fechas fijas | **Prueba** (y datos) | Fijar la fecha de referencia en las pruebas (DEF-13); corregido |
| Prueba de integración "la API completa funciona sobre MySQL" (03/12/2026) | Falló: el historial nuevo no aparecía | `resetDemo` ejecutaba el `USE foncodes_gestion` del seed y cambiaba la base de la conexión (DEF-18) | **Software** | Omitir `USE` en `resetDemo`; la prueba pasa |
| Suites `mysql.integration` y `repoContract` (03/12/2026) | Fallaban con "Table doesn't exist" | Ambas recreaban la misma base de pruebas en paralelo (DEF-20) | **Prueba** | `npm run test:db` las ejecuta en serie |
| CP-054 (lector de pantalla) | No se ejecutó | Es una revisión manual no realizada | **Prueba** (pendiente) | Ejecutarla con Narrador o NVDA (R-04) |

## 5. Trazabilidad actualizada

| RQ | HU | CA | CP (estado) | Def |
|---|---|---|---|---|
| RQ-01 | HU-01 | CA-01.1 | CP-001 (Aprobado), CP-065 (Aprobado) | — |
| RQ-01 | HU-01 | CA-01.2 | CP-005 (Aprobado) | — |
| RQ-01 | HU-01 | CA-01.3 | CP-006 (Aprobado) | — |
| RQ-02 | HU-02 | CA-02.1 | CP-003 (Aprobado) | — |
| RQ-02 | HU-02 | CA-02.2 | CP-002 (Aprobado) | — |
| RQ-02 | HU-02 | CA-02.3 | CP-004 (Aprobado) | — |
| RQ-03 | HU-03 | CA-03.1 | CP-010 (Aprobado), CP-018 (Aprobado) | DEF-13 |
| RQ-03 | HU-03 | CA-03.2 | CP-011 (Aprobado) | — |
| RQ-04 | HU-04 | CA-04.1 | CP-012 (Aprobado) | — |
| RQ-04 | HU-04 | CA-04.2 | CP-013 (Aprobado) | — |
| RQ-04 | HU-04 | CA-04.3 | CP-016 (Aprobado) | — |
| RQ-04 | HU-05 | CA-05.1 | CP-014 (Aprobado) | — |
| RQ-04 | HU-05 | CA-05.2 | CP-015 (Aprobado) | — |
| RQ-04 | HU-05 | CA-05.3 | CP-017 (Aprobado) | — |
| RQ-05 | HU-06 | CA-06.1 | CP-020 (Aprobado) | — |
| RQ-05 | HU-06 | CA-06.2 | CP-021 (Aprobado) | — |
| RQ-05 | HU-06 | CA-06.3 | CP-022 (Aprobado) | — |
| RQ-06 | HU-07 | CA-07.1 | CP-025 (Aprobado) | — |
| RQ-06 | HU-07 | CA-07.2 | CP-026 (Aprobado) | — |
| RQ-07 | HU-08 | CA-08.1 | CP-030 (Aprobado) | — |
| RQ-07 | HU-09 | CA-09.1 | CP-031 (Aprobado) | — |
| RQ-08 | HU-10 | CA-10.1 | CP-035 (Aprobado) | — |
| RQ-08 | HU-10 | CA-10.2 | CP-036 (Aprobado) | — |
| RQ-08 | HU-10 | CA-10.3 | CP-037 (Aprobado) | — |
| RQ-09 | HU-11 | CA-11.1 | CP-040 (Aprobado), CP-042 (Aprobado) | DEF-13 |
| RQ-09 | HU-11 | CA-11.2 | CP-041 (Aprobado), CP-045 (Aprobado), CP-046 (Aprobado), CP-071 (Aprobado) | DEF-14 |
| RQ-09 | HU-11 | CA-11.3 | CP-043 (Aprobado) | — |
| RQ-09 | HU-11 | CA-11.4 | CP-044 (Aprobado) | DEF-18, DEF-19, DEF-20 |
| RQ-10 | HU-12 | CA-12.1 | CP-050 (Aprobado), CP-054 (No ejecutado), CP-055 (Aprobado) | DEF-01, DEF-07, DEF-08, DEF-09, DEF-11, DEF-16 |
| RQ-10 | HU-12 | CA-12.2 | CP-051 (Aprobado) | DEF-10, DEF-17 |
| RQ-10 | HU-12 | CA-12.3 | CP-052 (Aprobado) | — |
| RQ-10 | HU-12 | CA-12.4 | CP-053 (Aprobado) | DEF-05, DEF-12 |
| RQ-11 | HU-13 | CA-13.1 | CP-060 (Aprobado), CP-070 (Aprobado) | DEF-02 |
| RQ-11 | HU-13 | CA-13.2 | CP-061 (Aprobado) | — |
| RQ-11 | HU-13 | CA-13.3 | CP-062 (Aprobado) | DEF-06 |
| RQ-11 | HU-13 | CA-13.4 | CP-072 (Aprobado) | DEF-15 |
| RQ-12 | HU-14 | CA-14.1 | CP-063 (Aprobado) | DEF-03 |
| RQ-12 | HU-14 | CA-14.2 | CP-064 (Aprobado) | DEF-04 |

## 6. Riesgos pendientes

**Comprobados** (hechos verificados) frente a **potenciales** (podrían ocurrir; no se probaron):

| ID | Tipo | Riesgo | Nivel | Acción recomendada |
|---|---|---|---|---|
| R-01 | Persistencia | MySQL se probó solo en un contenedor local (Docker, mysql:8.4) y con datos de demostración; no hay copias de seguridad automáticas ni pruebas contra el servidor de producción. | Media | Repetir db:validar y test:db en el servidor real y programar copias de seguridad. |
| R-02 | Seguridad | La API no tiene autenticación ni autorización: cualquiera que llegue al puerto lee y modifica los datos. | Alta | Agregar inicio de sesión, roles y HTTPS antes de publicarla. |
| R-03 | Funcional | Las evidencias solo guardan el nombre del archivo, no su contenido. | Media | Implementar la subida de archivos con límites de tipo y tamaño. |
| R-04 | Accesibilidad | No se probó con un lector de pantalla real ni con personas usuarias (CP-054 manual sin ejecutar). | Media | Ejecutar CP-054 con Narrador/NVDA y registrar el resultado. |
| R-05 | Rendimiento | La prueba de carga (JMeter, hasta 200 usuarios) se hizo contra la API con datos en memoria y en la misma computadora; no se midió con MySQL real ni se buscó el punto de ruptura. | Media | Repetir JMeter contra la API con MySQL, desde otro equipo y con más usuarios. |
| R-06 | Regresión | El flujo de integración continua (GitHub Actions) está escrito pero no se ha ejecutado en un repositorio remoto. | Media | Subir el repositorio y verificar los checks. |
| R-07 | Compatibilidad | Las pruebas de navegador se ejecutaron solo en Microsoft Edge (Chromium). | Baja | Repetir en Firefox y Safari/WebKit con Playwright. |
| R-08 | Datos | Todos los datos son ficticios; no se verificó con información real de FONCODES. | Baja | Validar los datos reales con la institución antes de usarlo. |

| Tipo | Riesgos |
|---|---|
| Comprobado | R-01 (MySQL solo probado en Docker local), R-02 (API sin autenticación: es una característica conocida del código), R-03 (evidencias sin contenido) |
| Potencial | R-04 (accesibilidad con lector de pantalla), R-05 (rendimiento bajo carga real), R-06 (CI sin ejecutar), R-07 (otros navegadores), R-08 (datos reales) |

Riesgos de **regresión**: mitigados por una suite automatizada de 321 pruebas que se ejecuta en cada cambio (el CI está definido, pero aún no se ejecutó en un repositorio remoto).

## 7. Evaluación final

### 7.1 Estado de calidad

| Dimensión | Evaluación basada en datos |
|---|---|
| Funcionalidad | 46 de 46 casos ejecutados aprobados; 0 fallidos |
| Cobertura de código | 92.26 % de sentencias en la lógica y el servidor (mínimo exigido: 85 %) |
| Trazabilidad | 12 requisitos, 14 historias, 38 criterios y 47 casos enlazados |
| Accesibilidad | Lighthouse 100 en las cuatro páginas medidas; sin prueba con lector de pantalla |
| Defectos | 20 encontrados y corregidos; 0 abiertos |
| Mantenibilidad | Ver Práctica 12 (métricas antes y después) |

### 7.2 Mejoras necesarias (en orden de prioridad)

1. Repetir las pruebas de MySQL y de carga en el servidor de producción y programar copias de seguridad (R-01 y R-05).
2. Agregar autenticación y roles a la API (R-02).
3. Guardar el contenido de las evidencias (R-03).
4. Probar la accesibilidad con un lector de pantalla (R-04).
5. Ejecutar el CI en un repositorio remoto y repetir las pruebas en otros navegadores (R-06, R-07).

### 7.3 Conclusión

El sistema cumple los requisitos **verificados por pruebas ejecutadas**. La calidad no se declara "total": quedan pendientes la verificación en el servidor de producción, la autenticación de la API y las pruebas con personas usuarias. Cualquier porcentaje mostrado aquí proviene de herramientas que se ejecutaron, no de estimaciones.

## Entregables

| Entregable | Dónde está |
|---|---|
| Informe de inspección | Secciones 1 y 7 |
| Análisis de cobertura | Sección 2 |
| Matriz de defectos | Sección 3 y Práctica 10 |
| Análisis de casos fallidos | Sección 4 |
| Matriz de trazabilidad actualizada | Sección 5 |
| Registro de riesgos pendientes | Sección 6 |
| Conclusiones y recomendaciones | Sección 7 |
