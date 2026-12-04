# Práctica de Campo 9 — Registro de casos de prueba en una herramienta QA

> Generado el 03/12/2026. **Herramienta utilizada: plantilla estructurada equivalente a TestLink**, implementada como libro de Excel ([`casos-de-prueba.xlsx`](casos-de-prueba.xlsx)). **No se registró nada en TestLink ni en Testomat.io**: no se crearon cuentas ni se simularon capturas de esas herramientas.

## 1. La herramienta y por qué cumple lo pedido

La práctica permite "una plantilla estructurada equivalente" siempre que contenga todos los campos y permita identificar cada prueba. El libro `casos-de-prueba.xlsx` incluye:

| Hoja | Contenido |
|---|---|
| Resumen | Totales: casos, ejecutados, aprobados, fallidos, no ejecutados, % de ejecución, defectos |
| Casos de prueba | **47 casos** con todos los campos solicitados y su estado |
| Pruebas automatizadas | Cada prueba automatizada asociada a su caso, con su estado real |
| Trazabilidad | RQ → HU → CA → CP → Defectos |
| Historias y criterios | 14 historias y 38 criterios en formato Gherkin |
| Defectos | 20 defectos con todos sus campos |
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

**Por tipo de prueba**

| Tipo | Casos |
|---|---|
| Funcional | 21 |
| Valores límite | 7 |
| Accesibilidad | 6 |
| Aceptación | 5 |
| Integración | 3 |
| Seguridad | 3 |
| Unitaria | 1 |
| Rendimiento | 1 |

**Por prioridad**

| Prioridad | Casos |
|---|---|
| Alta | 24 |
| Media | 21 |
| Baja | 2 |

**Por módulo**

| Módulo | Casos |
|---|---|
| M1 Proyectos | 7 |
| M2 Actividades y metas | 9 |
| M3 Presupuesto | 3 |
| M4 Responsables | 2 |
| M5 Evidencias e historial | 2 |
| M6 Reportes e indicadores | 3 |
| M7 Persistencia (API y MySQL) | 7 |
| M8 Portal público | 6 |
| M9 Accesibilidad y calidad transversal | 8 |

**Por suite**

| Suite | Casos |
|---|---|
| S01 Proyectos | 6 |
| S02 Actividades | 9 |
| S03 Presupuesto | 3 |
| S04 Responsables | 2 |
| S05 Evidencias | 2 |
| S06 Reportes | 3 |
| S07 API y base de datos | 7 |
| S08 Portal público | 6 |
| S09 Accesibilidad | 8 |
| S10 Flujo principal (Selenium) | 1 |

## 3. Casos de prueba registrados

Resumen (la tabla completa con todos los campos está en el libro de Excel):

| ID | Suite | Nombre | HU | CA | Tipo | Prioridad |
|---|---|---|---|---|---|---|
| CP-001 | S01 Proyectos | Registrar un proyecto válido | HU-01 | CA-01.1 | Funcional | Alta |
| CP-002 | S01 Proyectos | Validar los campos del proyecto (fechas, presupuesto, responsable, nombre) | HU-02 | CA-02.2 | Valores límite | Alta |
| CP-003 | S01 Proyectos | Rechazar un código de proyecto duplicado | HU-02 | CA-02.1 | Funcional | Alta |
| CP-004 | S01 Proyectos | Detectar posibles registros duplicados | HU-02 | CA-02.3 | Funcional | Media |
| CP-005 | S01 Proyectos | Editar un proyecto sin chocar con su propio código | HU-01 | CA-01.2 | Funcional | Media |
| CP-006 | S01 Proyectos | Eliminar un proyecto con confirmación y borrado de sus datos | HU-01 | CA-01.3 | Funcional | Media |
| CP-010 | S02 Actividades | Registrar una actividad válida | HU-03 | CA-03.1 | Funcional | Alta |
| CP-011 | S02 Actividades | Rechazar una actividad fuera del periodo del proyecto | HU-03 | CA-03.2 | Valores límite | Alta |
| CP-012 | S02 Actividades | Limitar el avance entre 0 y 100 | HU-04 | CA-04.1 | Valores límite | Alta |
| CP-013 | S02 Actividades | Registrar en el historial cada cambio de avance | HU-04 | CA-04.2 | Aceptación | Alta |
| CP-014 | S02 Actividades | Calcular el estado de una actividad según plazo y avance | HU-05 | CA-05.1 | Valores límite | Alta |
| CP-015 | S02 Actividades | Informar los días de atraso | HU-05 | CA-05.2 | Funcional | Media |
| CP-016 | S02 Actividades | Calcular el avance ponderado del proyecto | HU-04 | CA-04.3 | Funcional | Media |
| CP-017 | S02 Actividades | Determinar la situación del proyecto y priorizar | HU-05 | CA-05.3 | Aceptación | Alta |
| CP-018 | S02 Actividades | Calcular el cumplimiento de metas con tope en 100 % | HU-03 | CA-03.1 | Valores límite | Media |
| CP-020 | S03 Presupuesto | Resumen presupuestal: saldo, porcentaje y sobre-ejecución | HU-06 | CA-06.1 | Funcional | Alta |
| CP-021 | S03 Presupuesto | Registrar, editar y eliminar una partida | HU-06 | CA-06.2 | Funcional | Alta |
| CP-022 | S03 Presupuesto | Rechazar montos negativos en una partida | HU-06 | CA-06.3 | Valores límite | Media |
| CP-025 | S04 Responsables | Registrar un responsable válido y rechazar duplicados o correo inválido | HU-07 | CA-07.1 | Funcional | Media |
| CP-026 | S04 Responsables | Bloquear la eliminación de un responsable con asignaciones | HU-07 | CA-07.2 | Funcional | Media |
| CP-030 | S05 Evidencias | Registrar una evidencia con validación | HU-08 | CA-08.1 | Funcional | Media |
| CP-031 | S05 Evidencias | Consultar el historial de cambios de un proyecto | HU-09 | CA-09.1 | Funcional | Media |
| CP-035 | S06 Reportes | Mostrar los indicadores del tablero | HU-10 | CA-10.1 | Aceptación | Alta |
| CP-036 | S06 Reportes | Seis tipos de reporte con datos | HU-10 | CA-10.2 | Funcional | Media |
| CP-037 | S06 Reportes | Exportar un reporte a CSV | HU-10 | CA-10.3 | Aceptación | Media |
| CP-040 | S07 API y base de datos | API REST: rutas, validaciones y códigos HTTP (repositorio en memoria) | HU-11 | CA-11.1 | Integración | Alta |
| CP-041 | S07 API y base de datos | La interfaz guarda y lee a través de la API | HU-11 | CA-11.2 | Integración | Alta |
| CP-042 | S07 API y base de datos | Cliente de la API: cada acción genera la petición HTTP correcta | HU-11 | CA-11.1 | Unitaria | Media |
| CP-043 | S07 API y base de datos | Seguridad de la API: SQL, HTML, tamaño y errores internos | HU-11 | CA-11.3 | Seguridad | Alta |
| CP-044 | S07 API y base de datos | Integridad en MySQL real: UNIQUE, FOREIGN KEY, CHECK, cascadas y vista | HU-11 | CA-11.4 | Integración | Alta |
| CP-045 | S07 API y base de datos | Modo local cuando no hay API | HU-11 | CA-11.2 | Funcional | Media |
| CP-046 | S07 API y base de datos | La vista previa no reenvía /api (las pruebas no tocan la base real) | HU-11 | CA-11.2 | Seguridad | Alta |
| CP-050 | S09 Accesibilidad | Nombres accesibles, etiquetas y jerarquía de encabezados | HU-12 | CA-12.1 | Accesibilidad | Alta |
| CP-051 | S09 Accesibilidad | Contraste de color WCAG 2.1 (≥ 4.5:1) | HU-12 | CA-12.2 | Accesibilidad | Alta |
| CP-052 | S09 Accesibilidad | Operar con teclado: salto al contenido y cierre con Escape | HU-12 | CA-12.3 | Accesibilidad | Alta |
| CP-053 | S09 Accesibilidad | Adaptación a móvil (375 px) sin desplazamiento horizontal | HU-12 | CA-12.4 | Accesibilidad | Media |
| CP-054 | S09 Accesibilidad | Lector de pantalla y zoom al 200 % (revisión manual) | HU-12 | CA-12.1 | Accesibilidad | Media |
| CP-055 | S09 Accesibilidad | Auditoría Lighthouse de accesibilidad = 100 | HU-12 | CA-12.1 | Accesibilidad | Media |
| CP-060 | S08 Portal público | Consultar un beneficiario con DNI válido | HU-13 | CA-13.1 | Aceptación | Alta |
| CP-061 | S08 Portal público | Validar el DNI (7, 8 y 9 dígitos, letras, vacío) | HU-13 | CA-13.2 | Valores límite | Alta |
| CP-062 | S08 Portal público | Filtrar las obras por departamento y criterios combinados | HU-13 | CA-13.3 | Funcional | Media |
| CP-072 | S08 Portal público | Los contadores animados del inicio nunca muestran números negativos | HU-13 | CA-13.4 | Funcional | Media |
| CP-063 | S08 Portal público | Mesa de partes: validación en vivo y ticket único | HU-14 | CA-14.1 | Funcional | Media |
| CP-064 | S08 Portal público | El texto con HTML malicioso se muestra como texto | HU-14 | CA-14.2 | Seguridad | Alta |
| CP-065 | S10 Flujo principal (Selenium) | Flujo principal completo con Selenium WebDriver (registrar y dar seguimiento) | HU-01 | CA-01.1 | Funcional | Alta |
| CP-070 | S09 Accesibilidad | Rendimiento de la consulta (2 000 consultas, promedio < 5 ms) | HU-13 | CA-13.1 | Rendimiento | Baja |
| CP-071 | S09 Accesibilidad | Aviso al perder la conexión | HU-11 | CA-11.2 | Funcional | Baja |

### Detalle de cada caso

### Suite S01 Proyectos

**CP-001 — Registrar un proyecto válido**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-01 |
| Criterio de aceptación | CA-01.1 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Existe al menos un responsable. |
| Datos de prueba | Código PRY-2026-100; nombre "Canal de riego en Yungay"; Áncash; Yungay; 01/11/2026 al 01/03/2027; S/ 150 000; responsable per-1 |
| Pasos de ejecución | 1. Abrir Proyectos.<br>2. Pulsar "Nuevo proyecto".<br>3. Completar los campos.<br>4. Pulsar "Registrar proyecto". |
| Resultado esperado | El proyecto aparece en la lista y en el historial como "Proyecto creado". |

**CP-002 — Validar los campos del proyecto (fechas, presupuesto, responsable, nombre)**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-02 |
| Criterio de aceptación | CA-02.2 |
| Tipo de prueba | Valores límite |
| Prioridad | Alta |
| Precondiciones | Formulario de proyecto abierto. |
| Datos de prueba | Fin anterior al inicio; presupuesto 0 y -5; sin responsable; nombre "Rio" |
| Pasos de ejecución | 1. Abrir el formulario.<br>2. Ingresar datos inválidos.<br>3. Pulsar "Registrar proyecto". |
| Resultado esperado | Se muestra un mensaje por campo y el proyecto no se guarda. |

**CP-003 — Rechazar un código de proyecto duplicado**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-02 |
| Criterio de aceptación | CA-02.1 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Existe el proyecto PRY-2026-001. |
| Datos de prueba | Código "pry-2026-001" (en minúsculas) |
| Pasos de ejecución | 1. Abrir "Nuevo proyecto".<br>2. Escribir el código repetido y un nombre.<br>3. Pulsar "Registrar proyecto". |
| Resultado esperado | Mensaje "Ya existe un proyecto con ese código (registro duplicado)." y no se guarda. |

**CP-004 — Detectar posibles registros duplicados**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-02 |
| Criterio de aceptación | CA-02.3 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Dos proyectos con el mismo nombre y distrito. |
| Datos de prueba | Pares con mismo código o mismo nombre+distrito |
| Pasos de ejecución | 1. Cargar los proyectos.<br>2. Ejecutar la detección de duplicados. |
| Resultado esperado | Se devuelve un par por cada posible duplicado. |

**CP-005 — Editar un proyecto sin chocar con su propio código**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-01 |
| Criterio de aceptación | CA-01.2 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Existe un proyecto. |
| Datos de prueba | Cambiar el nombre a "Agua clorada Cangalli (ampliación)" |
| Pasos de ejecución | 1. Abrir el proyecto.<br>2. Pulsar "Editar".<br>3. Cambiar el nombre.<br>4. Guardar. |
| Resultado esperado | El encabezado muestra el nombre nuevo. |

**CP-006 — Eliminar un proyecto con confirmación y borrado de sus datos**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-01 |
| Criterio de aceptación | CA-01.3 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Proyecto con actividades y partidas. |
| Datos de prueba | Proyecto pro-1 |
| Pasos de ejecución | 1. Abrir el proyecto.<br>2. Pulsar "Eliminar" y cancelar.<br>3. Pulsar "Eliminar" y confirmar. |
| Resultado esperado | Con "Cancelar" no pasa nada; al confirmar desaparece el proyecto con sus actividades y partidas. |

### Suite S02 Actividades

**CP-010 — Registrar una actividad válida**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-03 |
| Criterio de aceptación | CA-03.1 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Existe un proyecto. |
| Datos de prueba | Actividad "Capacitación de regantes", fechas del proyecto, meta 50 |
| Pasos de ejecución | 1. Abrir el proyecto.<br>2. Pulsar "Nueva actividad".<br>3. Completar y registrar. |
| Resultado esperado | La actividad aparece en la tabla con su estado. |

**CP-011 — Rechazar una actividad fuera del periodo del proyecto**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-03 |
| Criterio de aceptación | CA-03.2 |
| Tipo de prueba | Valores límite |
| Prioridad | Alta |
| Precondiciones | Proyecto del 01/01/2026 al 31/12/2026. |
| Datos de prueba | Actividad que termina el 01/02/2027 o 2099 |
| Pasos de ejecución | 1. Abrir "Nueva actividad".<br>2. Poner una fecha de fin posterior al proyecto.<br>3. Registrar. |
| Resultado esperado | Mensaje "La actividad no puede terminar después del proyecto." |

**CP-012 — Limitar el avance entre 0 y 100**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-04 |
| Criterio de aceptación | CA-04.1 |
| Tipo de prueba | Valores límite |
| Prioridad | Alta |
| Precondiciones | Actividad con avance 18 %. |
| Datos de prueba | 250; -30; 55,6; "mucho" |
| Pasos de ejecución | 1. Cambiar el avance a cada valor.<br>2. Confirmar. |
| Resultado esperado | 250 queda en 100; -30 queda en 0; 55,6 se redondea a 56; un texto se rechaza. |

**CP-013 — Registrar en el historial cada cambio de avance**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-04 |
| Criterio de aceptación | CA-04.2 |
| Tipo de prueba | Aceptación |
| Prioridad | Alta |
| Precondiciones | Actividad "Módulos de crianza de cuyes" con 18 %. |
| Datos de prueba | Nuevo avance 55 |
| Pasos de ejecución | 1. Abrir el proyecto.<br>2. Cambiar el avance a 55.<br>3. Abrir Historial. |
| Resultado esperado | El historial muestra "18 % → 55 %". |

**CP-014 — Calcular el estado de una actividad según plazo y avance**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-05 |
| Criterio de aceptación | CA-05.1 |
| Tipo de prueba | Valores límite |
| Prioridad | Alta |
| Precondiciones | Fecha de referencia 22/10/2026. |
| Datos de prueba | Avance 45, 30, 29, 10 y 100 con distintos plazos |
| Pasos de ejecución | 1. Evaluar el estado de cada actividad. |
| Resultado esperado | Completada, Pendiente, En curso o Retrasada según la regla (límite: 20 puntos). |

**CP-015 — Informar los días de atraso**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-05 |
| Criterio de aceptación | CA-05.2 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Actividad que terminó el 01/10/2026 con 80 %. |
| Datos de prueba | Fecha 22/10/2026 |
| Pasos de ejecución | 1. Consultar los días de atraso. |
| Resultado esperado | 21 días. |

**CP-016 — Calcular el avance ponderado del proyecto**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-04 |
| Criterio de aceptación | CA-04.3 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Proyecto con dos actividades. |
| Datos de prueba | 30 días al 100 % y 10 días al 0 % |
| Pasos de ejecución | 1. Calcular el avance del proyecto. |
| Resultado esperado | 75 %. |

**CP-017 — Determinar la situación del proyecto y priorizar**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-05 |
| Criterio de aceptación | CA-05.3 |
| Tipo de prueba | Aceptación |
| Prioridad | Alta |
| Precondiciones | Datos demo con retrasos. |
| Datos de prueba | 0, 1 y 2 actividades retrasadas; plazo vencido; presupuesto excedido |
| Pasos de ejecución | 1. Abrir el tablero.<br>2. Revisar proyectos prioritarios y retrasos. |
| Resultado esperado | Situación Normal, En riesgo o Crítico; los críticos aparecen como prioritarios. |

**CP-018 — Calcular el cumplimiento de metas con tope en 100 %**

| Campo | Valor |
|---|---|
| Módulo | M2 Actividades y metas |
| Historia de usuario | HU-03 |
| Criterio de aceptación | CA-03.1 |
| Tipo de prueba | Valores límite |
| Prioridad | Media |
| Precondiciones | Actividades con meta. |
| Datos de prueba | Meta 10 con logro 20 y meta 10 con logro 0 |
| Pasos de ejecución | 1. Calcular el cumplimiento. |
| Resultado esperado | 50 %; sin metas devuelve 0. |

### Suite S03 Presupuesto

**CP-020 — Resumen presupuestal: saldo, porcentaje y sobre-ejecución**

| Campo | Valor |
|---|---|
| Módulo | M3 Presupuesto |
| Historia de usuario | HU-06 |
| Criterio de aceptación | CA-06.1 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Partidas registradas. |
| Datos de prueba | 100/40, 100/60; 100/120; sin partidas |
| Pasos de ejecución | 1. Calcular el resumen. |
| Resultado esperado | Saldo = programado − ejecutado; se detecta el exceso; sin partidas el porcentaje es 0. |

**CP-021 — Registrar, editar y eliminar una partida**

| Campo | Valor |
|---|---|
| Módulo | M3 Presupuesto |
| Historia de usuario | HU-06 |
| Criterio de aceptación | CA-06.2 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Proyecto abierto. |
| Datos de prueba | Concepto "Imprevistos", programado 5 000, ejecutado 1 200 |
| Pasos de ejecución | 1. Abrir Presupuesto.<br>2. Registrar, editar y eliminar una partida. |
| Resultado esperado | La tabla y los totales se actualizan. |

**CP-022 — Rechazar montos negativos en una partida**

| Campo | Valor |
|---|---|
| Módulo | M3 Presupuesto |
| Historia de usuario | HU-06 |
| Criterio de aceptación | CA-06.3 |
| Tipo de prueba | Valores límite |
| Prioridad | Media |
| Precondiciones | Formulario de partida. |
| Datos de prueba | Programado -1 |
| Pasos de ejecución | 1. Registrar una partida con monto negativo. |
| Resultado esperado | Se rechaza con un mensaje. |

### Suite S04 Responsables

**CP-025 — Registrar un responsable válido y rechazar duplicados o correo inválido**

| Campo | Valor |
|---|---|
| Módulo | M4 Responsables |
| Historia de usuario | HU-07 |
| Criterio de aceptación | CA-07.1 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Pantalla de responsables. |
| Datos de prueba | Ana Lucía Paredes Rojas, Monitora, aparedes@ejemplo.pe |
| Pasos de ejecución | 1. Registrar el responsable.<br>2. Repetirlo.<br>3. Probar un correo inválido. |
| Resultado esperado | El primero se guarda; los otros se rechazan. |

**CP-026 — Bloquear la eliminación de un responsable con asignaciones**

| Campo | Valor |
|---|---|
| Módulo | M4 Responsables |
| Historia de usuario | HU-07 |
| Criterio de aceptación | CA-07.2 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Responsable con proyectos. |
| Datos de prueba | Ing. Braulio Condori Quispe |
| Pasos de ejecución | 1. Intentar eliminar al responsable. |
| Resultado esperado | La acción está bloqueada. |

### Suite S05 Evidencias

**CP-030 — Registrar una evidencia con validación**

| Campo | Valor |
|---|---|
| Módulo | M5 Evidencias e historial |
| Historia de usuario | HU-08 |
| Criterio de aceptación | CA-08.1 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Proyecto con actividades. |
| Datos de prueba | "Acta" (corta) y "Acta de conformidad de la cloración" |
| Pasos de ejecución | 1. Abrir Evidencias.<br>2. Probar la descripción corta.<br>3. Registrar la válida y filtrar. |
| Resultado esperado | La corta se rechaza; la válida aparece y se filtra por actividad. |

**CP-031 — Consultar el historial de cambios de un proyecto**

| Campo | Valor |
|---|---|
| Módulo | M5 Evidencias e historial |
| Historia de usuario | HU-09 |
| Criterio de aceptación | CA-09.1 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Proyecto con cambios. |
| Datos de prueba | Proyecto pro-2 y proyecto sin cambios |
| Pasos de ejecución | 1. Abrir Historial. |
| Resultado esperado | Lista de cambios o el mensaje de que no hay. |

### Suite S06 Reportes

**CP-035 — Mostrar los indicadores del tablero**

| Campo | Valor |
|---|---|
| Módulo | M6 Reportes e indicadores |
| Historia de usuario | HU-10 |
| Criterio de aceptación | CA-10.1 |
| Tipo de prueba | Aceptación |
| Prioridad | Alta |
| Precondiciones | Datos demo. |
| Datos de prueba | - |
| Pasos de ejecución | 1. Abrir el tablero. |
| Resultado esperado | Se ven proyectos, avance, ejecución, metas y retrasos. |

**CP-036 — Seis tipos de reporte con datos**

| Campo | Valor |
|---|---|
| Módulo | M6 Reportes e indicadores |
| Historia de usuario | HU-10 |
| Criterio de aceptación | CA-10.2 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Pantalla de reportes. |
| Datos de prueba | ejecución, culminados, pendientes, retrasadas, presupuesto y metas |
| Pasos de ejecución | 1. Elegir cada reporte. |
| Resultado esperado | Título correcto y tabla con filas. |

**CP-037 — Exportar un reporte a CSV**

| Campo | Valor |
|---|---|
| Módulo | M6 Reportes e indicadores |
| Historia de usuario | HU-10 |
| Criterio de aceptación | CA-10.3 |
| Tipo de prueba | Aceptación |
| Prioridad | Media |
| Precondiciones | Reporte visible. |
| Datos de prueba | Reporte "presupuesto" |
| Pasos de ejecución | 1. Pulsar "Exportar CSV". |
| Resultado esperado | Se descarga reporte-presupuesto-AAAA-MM-DD.csv; comas y comillas escapadas. |

### Suite S07 API y base de datos

**CP-040 — API REST: rutas, validaciones y códigos HTTP (repositorio en memoria)**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.1 |
| Tipo de prueba | Integración |
| Prioridad | Alta |
| Precondiciones | API con repositorio en memoria. |
| Datos de prueba | Peticiones válidas e inválidas a /api/* |
| Pasos de ejecución | 1. Enviar peticiones con Supertest. |
| Resultado esperado | 200/201/204/400/404/409/413/422/500 según el caso. |

**CP-041 — La interfaz guarda y lee a través de la API**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.2 |
| Tipo de prueba | Integración |
| Prioridad | Alta |
| Precondiciones | API simulada con el repositorio en memoria. |
| Datos de prueba | Crear proyecto, cambiar avance, forzar error 500 |
| Pasos de ejecución | 1. Abrir el sistema.<br>2. Operar. |
| Resultado esperado | Cabecera "Conectado"; datos guardados; error visible sin perder datos. |

**CP-042 — Cliente de la API: cada acción genera la petición HTTP correcta**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.1 |
| Tipo de prueba | Unitaria |
| Prioridad | Media |
| Precondiciones | fetch simulado. |
| Datos de prueba | 15 acciones del almacén y 5 errores |
| Pasos de ejecución | 1. Aplicar cada acción. |
| Resultado esperado | Método y ruta correctos; errores convertidos en ApiError. |

**CP-043 — Seguridad de la API: SQL, HTML, tamaño y errores internos**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.3 |
| Tipo de prueba | Seguridad |
| Prioridad | Alta |
| Precondiciones | API en ejecución. |
| Datos de prueba | "Robert'); DROP TABLE proyectos;--"; cuerpo de 200 KB; error interno simulado |
| Pasos de ejecución | 1. Enviar cada entrada. |
| Resultado esperado | Texto guardado sin ejecutarse; 413; 500 sin detalles. |

**CP-044 — Integridad en MySQL real: UNIQUE, FOREIGN KEY, CHECK, cascadas y vista**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.4 |
| Tipo de prueba | Integración |
| Prioridad | Alta |
| Precondiciones | MySQL en ejecución y TEST_DB_PASSWORD configurada. |
| Datos de prueba | Base de pruebas foncodes_gestion_test |
| Pasos de ejecución | 1. Ejecutar npm run test:db. |
| Resultado esperado | MySQL rechaza lo inválido y aplica las cascadas. |

**CP-045 — Modo local cuando no hay API**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.2 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Sin API. |
| Datos de prueba | - |
| Pasos de ejecución | 1. Abrir el sistema sin API.<br>2. Registrar datos y recargar. |
| Resultado esperado | Se indica "Modo local" y los datos persisten en el navegador. |

**CP-046 — La vista previa no reenvía /api (las pruebas no tocan la base real)**

| Campo | Valor |
|---|---|
| Módulo | M7 Persistencia (API y MySQL) |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.2 |
| Tipo de prueba | Seguridad |
| Prioridad | Alta |
| Precondiciones | Configuración de Vite. |
| Datos de prueba | vite.config.ts |
| Pasos de ejecución | 1. Leer la configuración de preview y de server. |
| Resultado esperado | preview.proxy vacío; server.proxy con /api. |

### Suite S09 Accesibilidad

**CP-050 — Nombres accesibles, etiquetas y jerarquía de encabezados**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.1 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Alta |
| Precondiciones | Aplicación montada. |
| Datos de prueba | DOM completo |
| Pasos de ejecución | 1. Revisar botones, enlaces, imágenes, campos y encabezados. |
| Resultado esperado | 0 elementos sin nombre; 0 saltos de encabezado. |

**CP-051 — Contraste de color WCAG 2.1 (≥ 4.5:1)**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.2 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Alta |
| Precondiciones | Paleta definida. |
| Datos de prueba | 6 pares de colores |
| Pasos de ejecución | 1. Calcular el contraste de cada par. |
| Resultado esperado | Todos ≥ 4.5:1. |

**CP-052 — Operar con teclado: salto al contenido y cierre con Escape**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.3 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Alta |
| Precondiciones | Aplicación cargada. |
| Datos de prueba | Teclas Tab y Escape |
| Pasos de ejecución | 1. Pulsar Tab.<br>2. Abrir el panel QA.<br>3. Pulsar Escape. |
| Resultado esperado | Foco en "Saltar al contenido"; el panel se cierra. |

**CP-053 — Adaptación a móvil (375 px) sin desplazamiento horizontal**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.4 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Media |
| Precondiciones | Pantalla de 375 px. |
| Datos de prueba | - |
| Pasos de ejecución | 1. Recargar a 375 px.<br>2. Abrir el menú. |
| Resultado esperado | Sin desbordes; el menú se abre. |

**CP-054 — Lector de pantalla y zoom al 200 % (revisión manual)**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.1 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Media |
| Precondiciones | Narrador de Windows o NVDA. |
| Datos de prueba | - |
| Pasos de ejecución | 1. Navegar el sistema con el lector.<br>2. Ampliar al 200 %. |
| Resultado esperado | Todo se anuncia y no se pierde contenido. |

**CP-055 — Auditoría Lighthouse de accesibilidad = 100**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-12 |
| Criterio de aceptación | CA-12.1 |
| Tipo de prueba | Accesibilidad |
| Prioridad | Media |
| Precondiciones | Compilación de producción. |
| Datos de prueba | Portal y sistema de gestión, móvil y escritorio |
| Pasos de ejecución | 1. Ejecutar Lighthouse. |
| Resultado esperado | Accesibilidad 100 en las cuatro corridas. |

**CP-070 — Rendimiento de la consulta (2 000 consultas, promedio < 5 ms)**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-13 |
| Criterio de aceptación | CA-13.1 |
| Tipo de prueba | Rendimiento |
| Prioridad | Baja |
| Precondiciones | - |
| Datos de prueba | 2 000 consultas |
| Pasos de ejecución | 1. Medir. |
| Resultado esperado | Promedio menor a 5 ms; 0 errores. |

**CP-071 — Aviso al perder la conexión**

| Campo | Valor |
|---|---|
| Módulo | M9 Accesibilidad y calidad transversal |
| Historia de usuario | HU-11 |
| Criterio de aceptación | CA-11.2 |
| Tipo de prueba | Funcional |
| Prioridad | Baja |
| Precondiciones | Aplicación montada. |
| Datos de prueba | Eventos offline y online |
| Pasos de ejecución | 1. Simular la pérdida y la vuelta de la conexión. |
| Resultado esperado | El aviso aparece y desaparece. |

### Suite S08 Portal público

**CP-060 — Consultar un beneficiario con DNI válido**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-13 |
| Criterio de aceptación | CA-13.1 |
| Tipo de prueba | Aceptación |
| Prioridad | Alta |
| Precondiciones | Portal abierto. |
| Datos de prueba | DNI 45812903 |
| Pasos de ejecución | 1. Escribir el DNI.<br>2. Pulsar "Consultar Padrón". |
| Resultado esperado | Aparece "Quispe Huamán". |

**CP-061 — Validar el DNI (7, 8 y 9 dígitos, letras, vacío)**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-13 |
| Criterio de aceptación | CA-13.2 |
| Tipo de prueba | Valores límite |
| Prioridad | Alta |
| Precondiciones | Portal abierto. |
| Datos de prueba | "1234567", "123456789", "4581A903", "" |
| Pasos de ejecución | 1. Probar cada DNI. |
| Resultado esperado | Solo 8 dígitos es válido; los demás muestran un mensaje. |

**CP-062 — Filtrar las obras por departamento y criterios combinados**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-13 |
| Criterio de aceptación | CA-13.3 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Mapa visible. |
| Datos de prueba | Departamento Cusco; programa Haku Wiñay |
| Pasos de ejecución | 1. Elegir Cusco. |
| Resultado esperado | Solo obras de Cusco; AND entre criterios. |

**CP-072 — Los contadores animados del inicio nunca muestran números negativos**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-13 |
| Criterio de aceptación | CA-13.4 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Portal abierto. |
| Datos de prueba | Marcas de tiempo anteriores o decrecientes durante la animación; valores 382450, 1845 y 1245,8 con prefijo y sufijo |
| Pasos de ejecución | 1. Abrir el inicio.<br>2. Observar las cuatro cifras mientras se animan. |
| Resultado esperado | Suben de 0 al valor final con el formato del idioma; nunca son negativas. |

**CP-063 — Mesa de partes: validación en vivo y ticket único**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-14 |
| Criterio de aceptación | CA-14.1 |
| Tipo de prueba | Funcional |
| Prioridad | Media |
| Precondiciones | Mesa de partes abierta. |
| Datos de prueba | DNI 45812903; RUC 20100070970; correo; celular 984512301 |
| Pasos de ejecución | 1. Completar el formulario.<br>2. Generar el expediente. |
| Resultado esperado | Ticket FONCODES-AAAA-T-NNNNN único. |

**CP-064 — El texto con HTML malicioso se muestra como texto**

| Campo | Valor |
|---|---|
| Módulo | M8 Portal público |
| Historia de usuario | HU-14 |
| Criterio de aceptación | CA-14.2 |
| Tipo de prueba | Seguridad |
| Prioridad | Alta |
| Precondiciones | Mesa de partes abierta. |
| Datos de prueba | <img src=x onerror=alert(1)>; <script>alert(1)</script> |
| Pasos de ejecución | 1. Enviar el formulario con ese texto. |
| Resultado esperado | No se ejecuta código ni se crean elementos. |

### Suite S10 Flujo principal (Selenium)

**CP-065 — Flujo principal completo con Selenium WebDriver (registrar y dar seguimiento)**

| Campo | Valor |
|---|---|
| Módulo | M1 Proyectos |
| Historia de usuario | HU-01 |
| Criterio de aceptación | CA-01.1 |
| Tipo de prueba | Funcional |
| Prioridad | Alta |
| Precondiciones | Compilación servida en http://localhost:4175; Microsoft Edge. |
| Datos de prueba | Ver selenium/flujo-principal.test.ts |
| Pasos de ejecución | 1. Abrir el tablero.<br>2. Registrar proyecto.<br>3. Agregar actividad.<br>4. Actualizar avance.<br>5. Probar código duplicado. |
| Resultado esperado | Los cinco pasos se cumplen y se guardan capturas. |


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
