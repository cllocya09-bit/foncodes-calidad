# Práctica de Campo 3 — Diseño e implementación de la base de datos

> Generado el 03/12/2026. **Gestor único: MySQL 8.4.** Se mantuvo el gestor ya implementado en el proyecto (coherencia con las prácticas anteriores) en lugar de SQL Server u Oracle. Este documento distingue **resultados esperados** (calculados con la lógica de la aplicación) de **resultados comprobados** (ejecutados en MySQL).

**Comprobado en MySQL 8.4.13 el 2026-12-03** (ver `datos/mysql-ejecucion.json`).

---

## PARTE A — Semana 02: análisis y diseño

### A.1 Requisitos

| ID | Módulo | Requisito |
|---|---|---|
| RQ-01 | M1 Proyectos | El sistema debe registrar proyectos con código, nombre, ubicación, periodo, estado, presupuesto y responsable. |
| RQ-02 | M1 Proyectos | El sistema no debe permitir registros duplicados ni datos inconsistentes (código repetido, fechas invertidas, presupuesto menor o igual a cero). |
| RQ-03 | M2 Actividades y metas | El sistema debe registrar actividades con responsable, plazo y meta dentro del periodo del proyecto. |
| RQ-04 | M2 Actividades y metas | El sistema debe controlar el avance (0 a 100 %), calcular el avance del proyecto y detectar actividades retrasadas. |
| RQ-05 | M3 Presupuesto | El sistema debe comparar el presupuesto programado con el ejecutado por partidas, mostrando saldo y sobre-ejecución. |
| RQ-06 | M4 Responsables | El sistema debe gestionar responsables y no permitir eliminar uno que tenga asignaciones. |
| RQ-07 | M5 Evidencias e historial | El sistema debe registrar evidencias de ejecución y mantener el historial de cambios de cada proyecto. |
| RQ-08 | M6 Reportes e indicadores | El sistema debe generar indicadores y reportes (seis tipos) exportables a CSV. |
| RQ-09 | M7 Persistencia (API y MySQL) | El sistema debe persistir la información en una base de datos MySQL con restricciones de integridad, a través de una API. |
| RQ-10 | M9 Accesibilidad y calidad transversal | El sistema debe ser accesible y usable (WCAG 2.1 AA): uso con teclado, etiquetas, contraste y diseño adaptable. |
| RQ-11 | M8 Portal público | El portal público debe permitir consultar un beneficiario por DNI válido (8 dígitos) y filtrar obras por departamento. |
| RQ-12 | M8 Portal público | La mesa de partes debe validar DNI/RUC, correo y celular, escapar el texto ingresado y generar un ticket único. |

### A.2 Matriz de trazabilidad RQ → HU → CA → CP → Def

Cómo leerla: cada fila une un requisito con su historia de usuario, su criterio de aceptación, los casos de prueba que lo verifican (con su estado real de ejecución) y los defectos encontrados relacionados. El detalle de los casos está en la Práctica 9 y la ejecución en la Práctica 10.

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

**Verificación de la matriz:**

| Control | Resultado |
|---|---|
| Requisitos | 12 |
| Historias de usuario (todas enlazadas a un requisito) | 14 |
| Criterios de aceptación (todos enlazados a una historia) | 38 |
| Casos de prueba (todos enlazados a un criterio) | 47 |
| Defectos registrados (todos enlazados a casos de prueba) | 20 |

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
classDiagram
  direction TB

  %% ---------- SRP: cada clase/módulo con una sola razón de cambio ----------
  class ProjectDetail {
    <<page>>
    +projectId string
    +onBack() void
  }
  class ActivitiesTab { <<component>> }
  class BudgetTab { <<component>> }
  class EvidenceTab { <<component>> }
  class HistoryTab { <<component>> }
  ProjectDetail *-- ActivitiesTab
  ProjectDetail *-- BudgetTab
  ProjectDetail *-- EvidenceTab
  ProjectDetail *-- HistoryTab

  %% ---------- OCP: nuevos reportes sin modificar el código existente ----------
  class ReportDefinition {
    <<interface>>
    +id string
    +titulo string
    +construir(state, hoy) ReportTable
  }
  class ReportRegistry {
    <<module>>
    +REPORTES ReportDefinition[]
    +buildReport(id, state, hoy) ReportTable
  }
  class ReportsPage {
    <<page>>
    +usa ReportRegistry
    +exportarCsv() void
  }
  ReportRegistry o-- "6" ReportDefinition
  ReportsPage --> ReportRegistry

  %% ---------- ISP: interfaces pequeñas por agregado ----------
  class ProjectRepo {
    <<interface>>
    +listProjects()
    +getProject(id)
    +insertProject(p)
    +updateProject(p)
    +deleteProject(id)
  }
  class ActivityRepo {
    <<interface>>
    +getActivity(id)
    +insertActivity(a)
    +updateActivity(a)
    +deleteActivity(id)
  }
  class BudgetRepo {
    <<interface>>
    +getBudgetEntry(id)
    +insertBudgetEntry(b)
    +updateBudgetEntry(b)
    +deleteBudgetEntry(id)
  }
  class EvidenceRepo {
    <<interface>>
    +getEvidence(id)
    +insertEvidence(e)
    +deleteEvidence(id)
  }
  class PersonRepo {
    <<interface>>
    +listPeople()
    +getPerson(id)
    +insertPerson(p)
    +deletePerson(id)
    +countAssignments(id)
  }
  class HistoryRepo {
    <<interface>>
    +addHistory(h)
  }
  class MaintenanceRepo {
    <<interface>>
    +getState()
    +resetDemo()
    +ping()
  }
  class Repo {
    <<interface>>
  }
  Repo --|> ProjectRepo
  Repo --|> ActivityRepo
  Repo --|> BudgetRepo
  Repo --|> EvidenceRepo
  Repo --|> PersonRepo
  Repo --|> HistoryRepo
  Repo --|> MaintenanceRepo

  %% ---------- LSP: toda implementación respeta el mismo contrato ----------
  class MysqlRepo
  class MemoryRepo
  class RepoContractTest {
    <<test>>
    +se ejecuta sobre MemoryRepo
    +se ejecuta sobre MysqlRepo si hay credenciales
  }
  MysqlRepo ..|> Repo
  MemoryRepo ..|> Repo
  RepoContractTest ..> Repo : mismas expectativas

  %% ---------- DIP: la interfaz de usuario depende de abstracciones ----------
  class GestionGateway {
    <<interface>>
    +health() void
    +getState() GestionState
    +apply(action) void
  }
  class ApiClient {
    <<module>>
  }
  class GestionProvider {
    <<component>>
    +gateway GestionGateway
  }
  class GestionService {
    -repo Repo
  }
  ApiClient ..|> GestionGateway
  GestionProvider --> GestionGateway
  GestionService --> Repo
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
erDiagram
  RESPONSABLES ||--o{ PROYECTOS : "dirige"
  RESPONSABLES ||--o{ ACTIVIDADES : "ejecuta"
  RESPONSABLES ||--o{ EVIDENCIAS : "registra"
  PROYECTOS ||--o{ ACTIVIDADES : "tiene"
  PROYECTOS ||--o{ PARTIDAS : "presupuesta"
  PROYECTOS ||--o{ EVIDENCIAS : "sustenta"
  PROYECTOS ||--o{ HISTORIAL : "registra cambios"
  ACTIVIDADES |o--o{ EVIDENCIAS : "se respalda con"

  RESPONSABLES {
    varchar_40 id PK
    varchar_120 nombre UK
    varchar_80 cargo
    varchar_120 correo
  }
  PROYECTOS {
    varchar_40 id PK
    varchar_30 codigo UK
    varchar_200 nombre
    varchar_40 departamento
    varchar_60 provincia
    varchar_60 distrito
    text descripcion
    enum estado
    date fecha_inicio
    date fecha_fin
    decimal_14_2 presupuesto
    varchar_40 responsable_id FK
  }
  ACTIVIDADES {
    varchar_40 id PK
    varchar_40 proyecto_id FK
    varchar_200 nombre
    varchar_40 responsable_id FK
    date fecha_inicio
    date fecha_fin
    tinyint avance
    decimal_12_2 meta_programada
    decimal_12_2 meta_lograda
    varchar_40 meta_unidad
  }
  PARTIDAS {
    varchar_40 id PK
    varchar_40 proyecto_id FK
    varchar_160 concepto
    decimal_14_2 programado
    decimal_14_2 ejecutado
  }
  EVIDENCIAS {
    varchar_40 id PK
    varchar_40 proyecto_id FK
    varchar_40 actividad_id FK
    varchar_500 descripcion
    date fecha
    varchar_255 archivo
    varchar_40 autor_id FK
  }
  HISTORIAL {
    varchar_40 id PK
    varchar_40 proyecto_id FK
    datetime_3 fecha_hora
    varchar_80 accion
    varchar_500 detalle
  }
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

Reglas incluidas (contadas en `schema.sql`): 6 tablas y 1 vista; 6 claves primarias, 8 claves foráneas, 2 restricciones UNIQUE, 6 restricciones CHECK, 10 índices adicionales y NOT NULL en todos los campos obligatorios.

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

**Consulta 1 — conteo de registros**

| Tabla | Filas esperadas |
|---|---|
| responsables | 5 |
| proyectos | 5 |
| actividades | 12 |
| partidas | 10 |
| evidencias | 4 |
| historial | 3 |

**Consultas 3.1, 3.3 y 3.5 — avance, presupuesto y metas por proyecto**

| Código | Avance ponderado % | Asignado (S/) | Programado (S/) | Ejecutado (S/) | Saldo (S/) | Ejecución % | Cumplimiento de metas % |
|---|---|---|---|---|---|---|---|
| PRY-2026-001 | 60 | 2400000 | 2400000 | 1350000 | 1050000 | 56 | 59 |
| PRY-2026-002 | 77 | 480000 | 480000 | 490000 | -10000 | 102 | 47 |
| PRY-2026-003 | 100 | 1850000 | 1850000 | 1838000 | 12000 | 99 | 100 |
| PRY-2026-004 | 26 | 1200000 | 1200000 | 510000 | 690000 | 43 | 38 |
| PRY-2026-005 | 0 | 750000 | 750000 | 0 | 750000 | 0 | 0 |

**Consulta 3.2 — actividades vencidas y sin completar**

| Actividad | Avance % | Días de atraso |
|---|---|---|
| act-5 | 70 | 20 |
| act-9 | 90 | 20 |
| act-6 | 40 | 10 |

**Consulta 3.4 — proyectos que exceden lo programado:** PRY-2026-002

**Consultas de la sección 2 — registros huérfanos:** 0 filas en cada una.

**Comparación con la ejecución real en MySQL (avance ponderado)**

| Proyecto | Esperado | Obtenido en MySQL | Resultado |
|---|---|---|---|
| PRY-2026-001 | 60 | 60 | Coincide |
| PRY-2026-002 | 77 | 77 | Coincide |
| PRY-2026-003 | 100 | 100 | Coincide |
| PRY-2026-004 | 26 | 26 | Coincide |
| PRY-2026-005 | 0 | 0 | Coincide |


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
| Ejecución real del script y de las consultas en MySQL | **Comprobado en MySQL 8.4.13 el 2026-12-03** (ver `datos/mysql-ejecucion.json`). |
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
