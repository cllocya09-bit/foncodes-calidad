# Práctica de Campo 5 — Caso de uso principal (avance del 50 %)

> Generado el 03/12/2026.

> **Aclaración importante sobre el porcentaje.** Esta práctica pide implementar "aproximadamente la mitad" del caso de uso. El proyecto ya está **más avanzado**: el caso de uso principal está implementado por completo (ver Práctica 6). No se retrocedió el código para aparentar un 50 %. Por eso este documento (a) define el caso de uso, (b) divide su alcance en las dos mitades que corresponden a este hito y a la Práctica 6, y (c) indica **qué está implementado y verificado hoy**. Si el docente exige una entrega con solo la primera mitad, basta con presentar la parte "Hito 1" de la tabla 2.2.

## 1. Caso de uso principal

### 1.1 Identificación

| Campo | Contenido |
|---|---|
| **Identificador** | CU-01 |
| **Nombre** | Registrar un proyecto social y dar seguimiento a su avance |
| **Actor principal** | Jefe de proyecto (con la colaboración del monitor para el avance) |
| **Objetivo** | Centralizar un proyecto con sus actividades y controlar su avance y retrasos. |
| **Por qué es el principal** | Es el flujo que resuelve el problema central del caso (información dispersa y seguimiento sin centralizar) y del que dependen presupuesto, evidencias y reportes. |
| **Requisitos** | RQ-01, RQ-02, RQ-03, RQ-04, RQ-07 |
| **Historias** | HU-01, HU-02, HU-03, HU-04, HU-05, HU-09 |

### 1.2 Condiciones previas

1. El sistema de gestión está abierto (`/#/gestion`).
2. Existe al menos un responsable registrado.
3. Los datos del proyecto están disponibles (código, nombre, ubicación, fechas, presupuesto).

### 1.3 Flujo principal

| Paso | Actor | Sistema |
|---|---|---|
| 1 | Abre "Proyectos" y pulsa "Nuevo proyecto". | Muestra el formulario. |
| 2 | Completa código, nombre, departamento, distrito, fechas, presupuesto y responsable. | Valida los datos mientras se escriben. |
| 3 | Pulsa "Registrar proyecto". | Valida las reglas (código único, fechas, presupuesto), guarda el proyecto y registra "Proyecto creado" en el historial. |
| 4 | Abre el proyecto y pulsa "Nueva actividad". | Muestra el formulario con las fechas del proyecto como valores iniciales. |
| 5 | Registra la actividad con nombre, responsable, plazo y meta. | Valida que quede dentro del periodo del proyecto y la guarda. |
| 6 | Actualiza el avance de la actividad (por ejemplo, 40 %). | Limita el avance a 0–100 %, recalcula el avance del proyecto y registra el cambio en el historial. |
| 7 | Consulta el tablero. | Muestra el avance, las actividades retrasadas y la situación del proyecto (Normal, En riesgo o Crítico). |

### 1.4 Flujos alternativos y excepciones

| Código | Situación | Comportamiento |
|---|---|---|
| A1 | Faltan datos obligatorios en el paso 3. | Mensaje por campo; no se guarda. |
| A2 | Código de proyecto repetido. | "Ya existe un proyecto con ese código (registro duplicado)."; no se guarda. |
| A3 | Fecha de fin anterior al inicio, o presupuesto ≤ 0. | Mensaje de error; no se guarda. |
| A4 | La actividad termina después del proyecto o empieza antes. | "La actividad no puede terminar después del proyecto."; no se guarda. |
| A5 | Avance fuera de rango (250 o -30). | Se ajusta a 100 o 0. |
| A6 | Una actividad vence sin completarse. | Se marca "Retrasada" con sus días de atraso; el proyecto sube a "En riesgo" o "Crítico". |
| E1 | El servidor no responde. | La interfaz usa el modo local o muestra el error sin perder lo mostrado. |
| E2 | El servidor rechaza los datos (422). | Se muestra el mensaje del servidor. |

## 2. Implementación parcial (hito de 50 %)

### 2.1 Qué incluye cada mitad

| Componente del caso de uso | Mitad | Archivo(s) principal(es) | Estado hoy |
|---|---|---|---|
| Modelo de datos (tipos) | Hito 1 | `src/gestion/types.ts` | Implementado |
| Reglas de validación de proyecto | Hito 1 | `src/gestion/logic.ts` (`validateProject`) | Implementado y probado |
| Formulario de proyecto y lista | Hito 1 | `src/gestion/pages/Projects.tsx` | Implementado y probado |
| Estado de la interfaz (reducer) con historial | Hito 1 | `src/gestion/store.tsx` | Implementado y probado |
| Datos de demostración | Hito 1 | `src/gestion/seed.ts` | Implementado |
| Actividades con meta y plazo | Hito 2 | `pages/proyecto/ActivitiesTab.tsx`, `validateActivity` | Implementado y probado |
| Avance ponderado y estado de retraso | Hito 2 | `logic.ts` (`activityStatus`, `projectProgress`, `projectHealth`) | Implementado y probado |
| Tablero con alertas | Hito 2 | `pages/Dashboard.tsx` | Implementado y probado |
| Persistencia en MySQL y API | Hito 2 | `server/`, `database/` | Implementado; **ejecución real en MySQL pendiente** |
| Duplicados y tablero de prioridad | Hito 2 | `findDuplicateProjects` | Implementado y probado |

### 2.2 Funcionalidades pendientes del caso de uso

| Pendiente | Motivo |
|---|---|
| Verificar el guardado contra un servidor MySQL de producción | Se verificó con MySQL 8.4 en Docker (pruebas de integración y `db:validar`); falta repetirlo en el servidor real (riesgo R-01). |
| Control de permisos por rol (jefe de proyecto, monitor) | Fuera del alcance actual (riesgo R-02). |

## 3. Historias de usuario del caso de uso

| ID | Historia de usuario | Prioridad |
|---|---|---|
| HU-01 | Como jefe de proyecto, quiero registrar un proyecto con sus datos de identificación, ubicación, periodo, presupuesto y responsable, para centralizar la información del proyecto. | Alta |
| HU-02 | Como administrador, quiero que el sistema rechace códigos duplicados y datos inconsistentes, para evitar registros duplicados y errores de captura. | Alta |
| HU-03 | Como jefe de proyecto, quiero registrar actividades con meta y plazo dentro del periodo del proyecto, para planificar el trabajo y medir su cumplimiento. | Alta |
| HU-04 | Como monitor, quiero actualizar el avance de una actividad, para reflejar el progreso real y obtener el avance del proyecto. | Alta |
| HU-05 | Como jefe de proyecto, quiero ver las actividades retrasadas y los proyectos que requieren atención, para actuar a tiempo ante los retrasos. | Alta |
| HU-09 | Como jefe de proyecto, quiero consultar el historial de cambios de un proyecto, para verificar qué se modificó y cuándo. | Media |

## 4. Criterios de aceptación

Los criterios de las historias HU-01 a HU-05 y HU-09 están en la Práctica 2 (`CA-01.1` a `CA-05.3`, `CA-09.1`). Resumen:

| Criterio | Historia | Título | Resultado esperado |
|---|---|---|---|
| CA-01.1 | HU-01 | Registro de un proyecto válido | El proyecto queda guardado con sus datos. |
| CA-01.2 | HU-01 | Edición de un proyecto | Los cambios se guardan sin chocar con el propio código del proyecto. |
| CA-01.3 | HU-01 | Eliminación con confirmación | Sin confirmación no se elimina nada. |
| CA-02.1 | HU-02 | Código de proyecto duplicado | No se crean dos proyectos con el mismo código (sin distinguir mayúsculas ni espacios). |
| CA-02.2 | HU-02 | Datos inconsistentes | Cada regla muestra su propio mensaje. |
| CA-02.3 | HU-02 | Alerta de posibles duplicados | La alerta nombra los códigos involucrados. |
| CA-03.1 | HU-03 | Registro de una actividad | La actividad queda asociada al proyecto. |
| CA-03.2 | HU-03 | Actividad fuera del periodo del proyecto | La actividad se rechaza. |
| CA-04.1 | HU-04 | Avance dentro del rango | El avance siempre está entre 0 y 100. |
| CA-04.2 | HU-04 | El avance queda en el historial | Cada cambio de avance se registra. |
| CA-04.3 | HU-04 | Avance ponderado del proyecto | El avance pondera por duración. |
| CA-05.1 | HU-05 | Estado de una actividad | El estado se calcula por fechas y avance. |
| CA-05.2 | HU-05 | Días de atraso | Se informa la cantidad exacta de días. |
| CA-05.3 | HU-05 | Situación y prioridad del proyecto | Los proyectos prioritarios se ordenan por gravedad. |
| CA-09.1 | HU-09 | Consulta del historial | El historial va del más reciente al más antiguo. |

## 5. Casos de prueba iniciales

| ID | Historia | Descripción | Precondiciones | Datos de prueba | Pasos | Resultado esperado | Criterio | Prioridad |
|---|---|---|---|---|---|---|---|---|
| CP-001 | HU-01 | Registrar un proyecto válido | Existe al menos un responsable. | Código PRY-2026-100; nombre "Canal de riego en Yungay"; Áncash; Yungay; 01/11/2026 al 01/03/2027; S/ 150 000; responsable per-1 | 1. Abrir Proyectos.<br>2. Pulsar "Nuevo proyecto".<br>3. Completar los campos.<br>4. Pulsar "Registrar proyecto". | El proyecto aparece en la lista y en el historial como "Proyecto creado". | CA-01.1 | Alta |
| CP-002 | HU-02 | Validar los campos del proyecto (fechas, presupuesto, responsable, nombre) | Formulario de proyecto abierto. | Fin anterior al inicio; presupuesto 0 y -5; sin responsable; nombre "Rio" | 1. Abrir el formulario.<br>2. Ingresar datos inválidos.<br>3. Pulsar "Registrar proyecto". | Se muestra un mensaje por campo y el proyecto no se guarda. | CA-02.2 | Alta |
| CP-003 | HU-02 | Rechazar un código de proyecto duplicado | Existe el proyecto PRY-2026-001. | Código "pry-2026-001" (en minúsculas) | 1. Abrir "Nuevo proyecto".<br>2. Escribir el código repetido y un nombre.<br>3. Pulsar "Registrar proyecto". | Mensaje "Ya existe un proyecto con ese código (registro duplicado)." y no se guarda. | CA-02.1 | Alta |
| CP-004 | HU-02 | Detectar posibles registros duplicados | Dos proyectos con el mismo nombre y distrito. | Pares con mismo código o mismo nombre+distrito | 1. Cargar los proyectos.<br>2. Ejecutar la detección de duplicados. | Se devuelve un par por cada posible duplicado. | CA-02.3 | Media |
| CP-005 | HU-01 | Editar un proyecto sin chocar con su propio código | Existe un proyecto. | Cambiar el nombre a "Agua clorada Cangalli (ampliación)" | 1. Abrir el proyecto.<br>2. Pulsar "Editar".<br>3. Cambiar el nombre.<br>4. Guardar. | El encabezado muestra el nombre nuevo. | CA-01.2 | Media |
| CP-006 | HU-01 | Eliminar un proyecto con confirmación y borrado de sus datos | Proyecto con actividades y partidas. | Proyecto pro-1 | 1. Abrir el proyecto.<br>2. Pulsar "Eliminar" y cancelar.<br>3. Pulsar "Eliminar" y confirmar. | Con "Cancelar" no pasa nada; al confirmar desaparece el proyecto con sus actividades y partidas. | CA-01.3 | Media |
| CP-010 | HU-03 | Registrar una actividad válida | Existe un proyecto. | Actividad "Capacitación de regantes", fechas del proyecto, meta 50 | 1. Abrir el proyecto.<br>2. Pulsar "Nueva actividad".<br>3. Completar y registrar. | La actividad aparece en la tabla con su estado. | CA-03.1 | Alta |
| CP-011 | HU-03 | Rechazar una actividad fuera del periodo del proyecto | Proyecto del 01/01/2026 al 31/12/2026. | Actividad que termina el 01/02/2027 o 2099 | 1. Abrir "Nueva actividad".<br>2. Poner una fecha de fin posterior al proyecto.<br>3. Registrar. | Mensaje "La actividad no puede terminar después del proyecto." | CA-03.2 | Alta |
| CP-012 | HU-04 | Limitar el avance entre 0 y 100 | Actividad con avance 18 %. | 250; -30; 55,6; "mucho" | 1. Cambiar el avance a cada valor.<br>2. Confirmar. | 250 queda en 100; -30 queda en 0; 55,6 se redondea a 56; un texto se rechaza. | CA-04.1 | Alta |
| CP-013 | HU-04 | Registrar en el historial cada cambio de avance | Actividad "Módulos de crianza de cuyes" con 18 %. | Nuevo avance 55 | 1. Abrir el proyecto.<br>2. Cambiar el avance a 55.<br>3. Abrir Historial. | El historial muestra "18 % → 55 %". | CA-04.2 | Alta |
| CP-014 | HU-05 | Calcular el estado de una actividad según plazo y avance | Fecha de referencia 22/10/2026. | Avance 45, 30, 29, 10 y 100 con distintos plazos | 1. Evaluar el estado de cada actividad. | Completada, Pendiente, En curso o Retrasada según la regla (límite: 20 puntos). | CA-05.1 | Alta |
| CP-015 | HU-05 | Informar los días de atraso | Actividad que terminó el 01/10/2026 con 80 %. | Fecha 22/10/2026 | 1. Consultar los días de atraso. | 21 días. | CA-05.2 | Media |
| CP-016 | HU-04 | Calcular el avance ponderado del proyecto | Proyecto con dos actividades. | 30 días al 100 % y 10 días al 0 % | 1. Calcular el avance del proyecto. | 75 %. | CA-04.3 | Media |
| CP-017 | HU-05 | Determinar la situación del proyecto y priorizar | Datos demo con retrasos. | 0, 1 y 2 actividades retrasadas; plazo vencido; presupuesto excedido | 1. Abrir el tablero.<br>2. Revisar proyectos prioritarios y retrasos. | Situación Normal, En riesgo o Crítico; los críticos aparecen como prioritarios. | CA-05.3 | Alta |
| CP-018 | HU-03 | Calcular el cumplimiento de metas con tope en 100 % | Actividades con meta. | Meta 10 con logro 20 y meta 10 con logro 0 | 1. Calcular el cumplimiento. | 50 %; sin metas devuelve 0. | CA-03.1 | Media |
| CP-031 | HU-09 | Consultar el historial de cambios de un proyecto | Proyecto con cambios. | Proyecto pro-2 y proyecto sin cambios | 1. Abrir Historial. | Lista de cambios o el mensaje de que no hay. | CA-09.1 | Media |
| CP-065 | HU-01 | Flujo principal completo con Selenium WebDriver (registrar y dar seguimiento) | Compilación servida en http://localhost:4175; Microsoft Edge. | Ver selenium/flujo-principal.test.ts | 1. Abrir el tablero.<br>2. Registrar proyecto.<br>3. Agregar actividad.<br>4. Actualizar avance.<br>5. Probar código duplicado. | Los cinco pasos se cumplen y se guardan capturas. | CA-01.1 | Alta |

## 6. Evidencias del avance

| Evidencia | Archivo |
|---|---|
| Flujo principal ejecutado con Selenium (6 capturas) | `evidencias/capturas/selenium-*.png` y `evidencias/ejecucion/selenium.txt` |
| Resultado de las pruebas automatizadas | `evidencias/ejecucion/` (Vitest, Playwright, Cucumber, JUnit) |
| Resultados por caso | `casos-de-prueba.xlsx` |

## Entregables

| Entregable | Dónde está |
|---|---|
| Caso de uso documentado | Secciones 1.1 a 1.4 |
| Implementación parcial | Sección 2 (código en `src/gestion`, `server`, `database`) |
| Historias de usuario | Sección 3 |
| Criterios de aceptación | Sección 4 |
| Casos de prueba iniciales | Sección 5 |
| Evidencias del avance | Sección 6 |
