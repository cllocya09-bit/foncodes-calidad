# Práctica de Campo 11 — Inspección del software y análisis de calidad de las pruebas

> Generado el {{FECHA}}. Las métricas provienen de las pruebas reales de las prácticas anteriores. Se distingue lo **comprobado** (ejecutado) de lo **potencial** (riesgo, no probado).

## 1. Inspección del software

### 1.1 Estado de los módulos

{{INSPECCION_MODULOS}}

### 1.2 Cumplimiento de requisitos

Veredicto: **Verificado** = todos sus casos aprobaron · **Verificado parcialmente** = hay casos sin ejecutar · **Incumplido** = algún caso falló.

{{CUMPLIMIENTO_RQ}}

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

Totales: **{{COB_SENT}} % de sentencias**, {{COB_RAMAS}} % de ramas, {{COB_FUNC}} % de funciones y {{COB_LINEAS}} % de líneas.

{{COBERTURA}}

### 2.2 Funcionalidades cubiertas y sin cobertura

| Elemento | Cobertura |
|---|---|
| Lógica de negocio (`logic.ts`, `reportes.ts`, `validators.ts`) | Alta (ver tabla) |
| API y servicios (`app.ts`, `service.ts`) | Alta |
| Repositorio MySQL (`mysqlRepo.ts`) | Alta (87 % de sentencias) al ejecutar las pruebas contra MySQL real en Docker |
| Pantallas del portal público (`src/components`) | No medidas con cobertura; se verifican con E2E, Cucumber y Selenium |
| Archivos con menos del 70 % de sentencias | Ver la tabla siguiente |

{{COBERTURA_BAJA}}

### 2.3 Cobertura de historias de usuario

{{COBERTURA_HU}}

## 3. Análisis de defectos

{{METRICAS_DEFECTOS}}

| Observación | Detalle |
|---|---|
| Estado | Los {{N_DEFECTOS}} defectos están corregidos y tienen un caso de prueba asociado que hoy aprueba (prevención de regresión). |
| Concentración | La mayoría está en accesibilidad (M9) y en el portal público (M8): se encontraron por herramientas (ESLint, Lighthouse) más que por pruebas funcionales. |
| Tipo | Hay problemas de accesibilidad, validación, configuración, datos y del propio proceso de pruebas. |

## 4. Análisis de casos fallidos

**Casos fallidos hoy: {{N_FALLIDOS}}.** Para evitar un análisis vacío, se analizan también los fallos de prueba ocurridos durante la práctica y los casos no ejecutados.

| Caso o prueba | Qué pasó | Causa | ¿Software, datos, ambiente o prueba? | Acción correctiva |
|---|---|---|---|---|
| Prueba de la API "crea una actividad dentro del periodo del proyecto" (12/11/2026) | Falló con 422 al repetir la ejecución semanas después | Los datos demo son relativos a la fecha actual; la prueba usaba fechas fijas | **Prueba** (y datos) | Fijar la fecha de referencia en las pruebas (DEF-13); corregido |
| Prueba de integración "la API completa funciona sobre MySQL" (03/12/2026) | Falló: el historial nuevo no aparecía | `resetDemo` ejecutaba el `USE foncodes_gestion` del seed y cambiaba la base de la conexión (DEF-18) | **Software** | Omitir `USE` en `resetDemo`; la prueba pasa |
| Suites `mysql.integration` y `repoContract` (03/12/2026) | Fallaban con "Table doesn't exist" | Ambas recreaban la misma base de pruebas en paralelo (DEF-20) | **Prueba** | `npm run test:db` las ejecuta en serie |
| CP-054 (lector de pantalla) | No se ejecutó | Es una revisión manual no realizada | **Prueba** (pendiente) | Ejecutarla con Narrador o NVDA (R-04) |

## 5. Trazabilidad actualizada

{{TABLA_TRAZABILIDAD}}

## 6. Riesgos pendientes

**Comprobados** (hechos verificados) frente a **potenciales** (podrían ocurrir; no se probaron):

{{TABLA_RIESGOS}}

| Tipo | Riesgos |
|---|---|
| Comprobado | R-01 (MySQL solo probado en Docker local), R-02 (API sin autenticación: es una característica conocida del código), R-03 (evidencias sin contenido) |
| Potencial | R-04 (accesibilidad con lector de pantalla), R-05 (rendimiento bajo carga real), R-06 (CI sin ejecutar), R-07 (otros navegadores), R-08 (datos reales) |

Riesgos de **regresión**: mitigados por una suite automatizada de {{N_PRUEBAS_AUTO}} pruebas que se ejecuta en cada cambio (el CI está definido, pero aún no se ejecutó en un repositorio remoto).

## 7. Evaluación final

### 7.1 Estado de calidad

| Dimensión | Evaluación basada en datos |
|---|---|
| Funcionalidad | {{N_APROBADOS}} de {{N_EJECUTADOS}} casos ejecutados aprobados; 0 fallidos |
| Cobertura de código | {{COB_SENT}} % de sentencias en la lógica y el servidor (mínimo exigido: 85 %) |
| Trazabilidad | {{N_REQ}} requisitos, {{N_HU}} historias, {{N_CA}} criterios y {{N_CASOS}} casos enlazados |
| Accesibilidad | Lighthouse 100 en las cuatro páginas medidas; sin prueba con lector de pantalla |
| Defectos | {{N_DEFECTOS}} encontrados y corregidos; 0 abiertos |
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
