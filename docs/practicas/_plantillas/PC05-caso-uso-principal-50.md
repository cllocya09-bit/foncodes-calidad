# Práctica de Campo 5 — Caso de uso principal (avance del 50 %)

> Generado el {{FECHA}}.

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

{{TABLA_HISTORIAS_CU01}}

## 4. Criterios de aceptación

Los criterios de las historias HU-01 a HU-05 y HU-09 están en la Práctica 2 (`CA-01.1` a `CA-05.3`, `CA-09.1`). Resumen:

{{CRITERIOS_CU01}}

## 5. Casos de prueba iniciales

{{TABLA_CASOS_CU01}}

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
