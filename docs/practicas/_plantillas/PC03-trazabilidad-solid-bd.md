# Práctica de Campo 3 — Diseño e implementación de la base de datos

> Generado el {{FECHA}}. **Gestor único: MySQL 8.4.** Se mantuvo el gestor ya implementado en el proyecto (coherencia con las prácticas anteriores) en lugar de SQL Server u Oracle. Este documento distingue **resultados esperados** (calculados con la lógica de la aplicación) de **resultados comprobados** (ejecutados en MySQL).

{{ESTADO_MYSQL}}

---

## PARTE A — Semana 02: análisis y diseño

### A.1 Requisitos

{{TABLA_REQUISITOS}}

### A.2 Matriz de trazabilidad RQ → HU → CA → CP → Def

Cómo leerla: cada fila une un requisito con su historia de usuario, su criterio de aceptación, los casos de prueba que lo verifican (con su estado real de ejecución) y los defectos encontrados relacionados. El detalle de los casos está en la Práctica 9 y la ejecución en la Práctica 10.

{{TABLA_TRAZABILIDAD}}

**Verificación de la matriz:**

| Control | Resultado |
|---|---|
| Requisitos | {{N_REQ}} |
| Historias de usuario (todas enlazadas a un requisito) | {{N_HU}} |
| Criterios de aceptación (todos enlazados a una historia) | {{N_CA}} |
| Casos de prueba (todos enlazados a un criterio) | {{N_CASOS}} |
| Defectos registrados (todos enlazados a casos de prueba) | {{N_DEFECTOS}} |

### A.3 Principios SOLID aplicados

Se revisó el código real antes de decidir los cambios. La columna "Estado" indica si el cambio **ya está implementado** (se hizo en la Práctica 12 y se verificó con pruebas).

| Principio | Situación encontrada (evidencia en el código) | Problema de diseño | Cambio aplicado | Qué resuelve | Estado |
|---|---|---|---|---|---|
| **SRP** Responsabilidad única | `ProjectDetail.tsx` tenía 459 líneas: mostraba el encabezado y, además, la lógica y los formularios de actividades, presupuesto, evidencias e historial. `Reports.tsx` mezclaba cálculo de datos, presentación y descarga. | Una clase con varias razones de cambio: tocar las evidencias obligaba a editar el archivo de las actividades. | `ProjectDetail` se dividió en `ActivitiesTab`, `BudgetTab`, `EvidenceTab` y `HistoryTab`. El cálculo de los reportes pasó a `reportes.ts` (módulo puro). El panel QA se dividió en cuatro paneles y `informe.ts`. | Cada módulo tiene una sola razón para cambiar; el cálculo de reportes e informes ahora se prueba sin interfaz. | Implementado |
| **OCP** Abierto/cerrado | `Reports.tsx` usaba un `switch` por tipo de reporte; el `reducer` y el cliente de la API usaban un `switch` gigante (complejidad 24 y 17). | Agregar un reporte o una acción obligaba a modificar código que ya funciona. | Los reportes son una lista de definiciones (`REPORTES`); el `reducer` y el cliente de la API usan una tabla de manejadores por acción. | Agregar un reporte o una acción es añadir un elemento. Hay una prueba que agrega un reporte sin tocar el resto. | Implementado |
| **LSP** Sustitución de Liskov | `MemoryRepo` (pruebas) no se comportaba igual que `MysqlRepo`: no validaba claves foráneas y permitía borrar responsables asignados; sus errores no tenían los mismos códigos. | Una prueba en memoria podía pasar y fallar en MySQL: no eran intercambiables. | `MemoryRepo` respeta UNIQUE, claves foráneas y RESTRICT con los mismos códigos de error que MySQL. Se escribió un **contrato** (`repoContract.test.ts`) que ejecuta las mismas 12 comprobaciones sobre ambas implementaciones. | Cualquier `Repo` es sustituible por otro sin cambiar el comportamiento observable. | Implementado (la parte MySQL del contrato espera credenciales) |
| **ISP** Segregación de interfaces | La interfaz `Repo` tenía 25 métodos en un solo bloque. | Quien solo necesita proyectos depende también de evidencias, historial y mantenimiento. | `Repo` se segregó en `ProjectRepo`, `ActivityRepo`, `BudgetRepo`, `EvidenceRepo`, `PersonRepo`, `HistoryRepo` y `MaintenanceRepo`; `Repo` es su unión. | Los clientes pueden depender solo del puerto que usan; las dobles de prueba son más pequeñas. | Implementado |
| **DIP** Inversión de dependencias | `GestionService` ya dependía de la abstracción `Repo` (correcto). Pero `GestionProvider` (interfaz) importaba el módulo concreto `api`, así que solo se podía probar simulando `fetch`. | La capa de aplicación dependía de un detalle (HTTP). | Se creó la interfaz `GestionGateway`; `GestionProvider` la recibe por propiedad (por defecto, el cliente HTTP). | Se puede probar y reemplazar la fuente de datos sin tocar el almacén (4 pruebas con una pasarela falsa). | Implementado |

### A.4 Diagrama de clases mejorado con SOLID

Fuente: [`diagramas/clases-solid.mmd`](diagramas/clases-solid.mmd)

![Diagrama de clases con SOLID](diagramas/clases-solid.png)

```mermaid
{{DIAGRAMA_CLASES_SOLID}}
```

### A.5 Qué cambió respecto al diagrama de la Práctica 2

| Cambio | Principio | Problema que resuelve |
|---|---|---|
| `ProjectDetail` compuesto por cuatro pestañas | SRP | Archivos de 459 líneas con varias responsabilidades. |
| `ReportDefinition` + `ReportRegistry` | OCP | Modificar un `switch` para agregar reportes. |
| `RepoContractTest` y `MemoryRepo` fiel a MySQL | LSP | Pruebas que pasaban con una implementación y fallaban con otra. |
| Siete interfaces pequeñas unidas en `Repo` | ISP | Dependencia de métodos que no se usan. |
| `GestionGateway` inyectable | DIP | La interfaz atada al módulo HTTP concreto. |

---

## PARTE B — Semana 03: modelado de la base de datos

### B.1 Modelo lógico

| Entidad | Atributos | Clave primaria | Claves foráneas | Cardinalidades |
|---|---|---|---|---|
| RESPONSABLES | id, nombre, cargo, correo | id | — | 1 responsable : 0..* proyectos, actividades y evidencias |
| PROYECTOS | id, codigo, nombre, departamento, provincia, distrito, descripcion, estado, fecha_inicio, fecha_fin, presupuesto | id | responsable_id → RESPONSABLES | 1 proyecto : 0..* actividades, partidas, evidencias, historial |
| ACTIVIDADES | id, nombre, fecha_inicio, fecha_fin, avance, meta_programada, meta_lograda, meta_unidad | id | proyecto_id → PROYECTOS; responsable_id → RESPONSABLES | 1 actividad : 0..* evidencias |
| PARTIDAS | id, concepto, programado, ejecutado | id | proyecto_id → PROYECTOS | — |
| EVIDENCIAS | id, descripcion, fecha, archivo | id | proyecto_id → PROYECTOS; actividad_id → ACTIVIDADES (opcional); autor_id → RESPONSABLES | — |
| HISTORIAL | id, fecha_hora, accion, detalle | id | proyecto_id → PROYECTOS | — |

**Correspondencia con las clases:** `Person` → RESPONSABLES, `Project` → PROYECTOS, `Activity` → ACTIVIDADES, `BudgetEntry` → PARTIDAS, `Evidence` → EVIDENCIAS, `HistoryEntry` → HISTORIAL.

### B.2 Normalización

| Forma normal | Análisis | Resultado |
|---|---|---|
| **1FN** | Todos los atributos son atómicos (no hay listas ni grupos repetidos); cada tabla tiene clave primaria. | Cumple |
| **2FN** | Todas las claves primarias son simples (`id`), por lo que no puede haber dependencias parciales. | Cumple |
| **3FN** | No hay dependencias entre atributos no clave dentro de las tablas, salvo una decisión deliberada: `departamento`, `provincia` y `distrito` se guardan como texto en `PROYECTOS`. Normalizarlos del todo exigiría una tabla de ubicaciones (UBIGEO) con la cadena departamento → provincia → distrito. | Cumple, con una **denormalización consciente** documentada |
| Cálculos | `avance del proyecto`, `saldo`, `% de ejecución`, `estado de la actividad` y `situación` **no se almacenan**: se calculan (vista `v_resumen_presupuesto` y lógica de la aplicación) para no duplicar datos que podrían quedar inconsistentes. | Sin redundancia |

**Mejora futura:** crear la tabla `ubicaciones` (UBIGEO oficial) y referenciarla desde `PROYECTOS`.

### B.3 Modelo físico

| Tabla | Tipos y restricciones principales | Índices |
|---|---|---|
| `responsables` | `id VARCHAR(40) PK`, `nombre VARCHAR(120) NOT NULL UNIQUE`, `cargo VARCHAR(80) NOT NULL`, `correo VARCHAR(120) NOT NULL` | PK, `uq_responsables_nombre` |
| `proyectos` | `id VARCHAR(40) PK`, `codigo VARCHAR(30) NOT NULL UNIQUE`, `estado ENUM('Planificado','En ejecución','Culminado','Paralizado') NOT NULL`, `fecha_inicio/fecha_fin DATE NOT NULL`, `presupuesto DECIMAL(14,2) NOT NULL`, `responsable_id FK`; **CHECK** `fecha_fin >= fecha_inicio` y `presupuesto > 0` | `uq_proyectos_codigo`, `ix_proyectos_estado`, `ix_proyectos_departamento`, `ix_proyectos_responsable` |
| `actividades` | `avance TINYINT UNSIGNED NOT NULL` con **CHECK** 0–100; `meta_programada/meta_lograda DECIMAL(12,2)` con **CHECK** ≥ 0; **CHECK** de fechas; FK a proyecto (`CASCADE`) y responsable (`RESTRICT`) | `ix_actividades_proyecto`, `ix_actividades_responsable`, `ix_actividades_fin` |
| `partidas` | `programado/ejecutado DECIMAL(14,2) NOT NULL` con **CHECK** ≥ 0; FK a proyecto (`CASCADE`) | `ix_partidas_proyecto` |
| `evidencias` | `descripcion VARCHAR(500) NOT NULL`, `archivo VARCHAR(255) NULL`; FK a proyecto (`CASCADE`), actividad (`SET NULL`) y autor (`RESTRICT`) | `ix_evidencias_proyecto`, `ix_evidencias_actividad` |
| `historial` | `fecha_hora DATETIME(3) NOT NULL`; FK a proyecto (`CASCADE`) | `ix_historial_proyecto_fecha (proyecto_id, fecha_hora)` |
| Vista `v_resumen_presupuesto` | Asignado, programado, ejecutado, saldo y porcentaje por proyecto | — |

Juego de caracteres `utf8mb4`, motor InnoDB. Las restricciones CHECK requieren MySQL 8.0.16 o superior.

### B.4 Diagrama entidad-relación

Fuente: [`diagramas/er.mmd`](diagramas/er.mmd)

![Diagrama entidad-relación](diagramas/er.png)

```mermaid
{{DIAGRAMA_ER}}
```

---

## PARTE C — Implementación SQL

### C.1 Archivos

| Archivo | Contenido |
|---|---|
| [`../../database/schema.sql`](../../database/schema.sql) | Crea la base `foncodes_gestion`, las 6 tablas, claves, restricciones NOT NULL / UNIQUE / CHECK, relaciones, índices y la vista. |
| [`../../database/seed.sql`](../../database/seed.sql) | Datos de prueba mínimos: 5 responsables, 5 proyectos, 12 actividades, 10 partidas, 4 evidencias y 3 registros de historial (fechas relativas a `CURDATE()`). Se genera con `scripts/gen-seed-sql.ts`. |
| [`../../database/consultas_validacion.sql`](../../database/consultas_validacion.sql) | Consultas que validan el flujo principal y la integridad (secciones 1 a 6). |
| `scripts/db-setup.ts` | `npm run db:setup`: crea la base, el usuario de la aplicación con permisos mínimos y carga los datos. |

Reglas incluidas (contadas en `schema.sql`): {{N_TABLAS}} tablas y 1 vista; {{N_PK}} claves primarias, {{N_FK}} claves foráneas, {{N_UQ}} restricciones UNIQUE, {{N_CK}} restricciones CHECK, {{N_IX}} índices adicionales y NOT NULL en todos los campos obligatorios.

### C.2 Cómo ejecutarlo

```bash
# Opción A (recomendada): Docker. Crea MySQL, carga el esquema y los datos y levanta la API y la web (docs/DOCKER.md)
npm run docker:secretos && npm run docker:up

# Opción B: MySQL instalado en el equipo
cp .env.example .env          # completar DB_ADMIN_PASSWORD y DB_PASSWORD
npm run db:setup              # crea esquema, usuario y datos
mysql -u foncodes_app -p --force foncodes_gestion < database/consultas_validacion.sql
npm run db:validar            # ejecuta las consultas y guarda lo que devolvió MySQL en docs/practicas/datos/mysql-ejecucion.json
```

### C.3 Resultados esperados de las consultas de validación

Estos valores **no provienen de MySQL**: se calcularon con la lógica de la aplicación (`src/gestion/logic.ts`) sobre los mismos datos, con fecha de referencia 22/10/2026 (los datos demo son relativos a `CURDATE()`, así que los valores no cambian con el día).

{{ESPERADOS_SQL}}

**Restricciones: errores esperados (sección 5 del script)**

| Sentencia | Error esperado de MySQL |
|---|---|
| 5.1 Insertar proyecto con código repetido | 1062 `ER_DUP_ENTRY` |
| 5.2 Insertar proyecto con responsable inexistente | 1452 `ER_NO_REFERENCED_ROW_2` |
| 5.3 Insertar proyecto con fechas invertidas | 3819 `ER_CHECK_CONSTRAINT_VIOLATED` |
| 5.4 Insertar proyecto con presupuesto 0 | 3819 `ER_CHECK_CONSTRAINT_VIOLATED` |
| 5.5 Actualizar un avance a 101 | 3819 `ER_CHECK_CONSTRAINT_VIOLATED` |
| 5.6 Eliminar un responsable con proyectos | 1451 `ER_ROW_IS_REFERENCED_2` |
| 6. Eliminar el proyecto `pro-1` | 0 actividades, 0 partidas, 0 evidencias y 0 historial asociados (cascada) |

### C.4 Qué está verificado y qué no

| Verificación | Estado |
|---|---|
| Sintaxis de todo el SQL (60 sentencias y 29 consultas del repositorio) con un analizador de MySQL | **Comprobado:** 0 errores |
| Resultados esperados calculados con la lógica de la aplicación | **Calculados** (esta sección) |
| Mismas reglas de integridad en el repositorio en memoria (contrato LSP) | **Comprobado** con pruebas ejecutadas |
| Ejecución real del script y de las consultas en MySQL | {{ESTADO_MYSQL_CORTO}} |
| Pruebas de integración contra MySQL real (`npm run test:db`, 10 pruebas + 12 del contrato) | **Comprobado:** 34 de 34 aprobadas en MySQL 8.4 (Docker) el 03/12/2026; hallaron DEF-18 y DEF-20 |

> La ejecución real se hizo en un MySQL 8.4 dentro de Docker, con datos de demostración. Falta repetirla en el servidor de producción (riesgo R-01).

## Entregables

| Entregable | Dónde está |
|---|---|
| Matriz de trazabilidad | A.2 y hoja "Trazabilidad" de `casos-de-prueba.xlsx` |
| Diagrama de clases mejorado con SOLID | A.3, A.4, A.5 |
| Modelo lógico | B.1 y B.2 |
| Modelo físico | B.3 |
| Diagrama entidad-relación | B.4 |
| Script SQL completo y datos de prueba | `database/schema.sql`, `database/seed.sql` |
| Consultas de validación | `database/consultas_validacion.sql` y C.3 |
