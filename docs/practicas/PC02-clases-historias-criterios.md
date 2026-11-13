# Práctica de Campo 2 — Diagrama de clases de diseño y criterios de aceptación

> Generado el 12/11/2026. El diagrama representa el diseño **real** del código (carpetas `src/gestion`, `server` y `database`). Los nombres de las clases son los del código (en inglés); la tabla de correspondencia con las tablas MySQL está en la Práctica 3.

## 1. Diagrama de clases de diseño

Fuente editable: [`diagramas/clases-diseno.mmd`](diagramas/clases-diseno.mmd) · Imagen: [`diagramas/clases-diseno.png`](diagramas/clases-diseno.png)

![Diagrama de clases de diseño](diagramas/clases-diseno.png)

```mermaid
classDiagram
  direction LR

  class Person {
    +string id
    +string name
    +string role
    +string email
  }
  class Project {
    +string id
    +string code
    +string name
    +string department
    +string province
    +string district
    +string description
    +ProjectStatus status
    +Date startDate
    +Date endDate
    +number budget
    +string responsibleId
  }
  class Activity {
    +string id
    +string projectId
    +string name
    +string responsibleId
    +Date startDate
    +Date endDate
    +number progress
    +number goalTarget
    +number goalAchieved
    +string goalUnit
  }
  class BudgetEntry {
    +string id
    +string projectId
    +string concept
    +number planned
    +number executed
  }
  class Evidence {
    +string id
    +string projectId
    +string activityId
    +string description
    +Date date
    +string fileName
    +string authorId
  }
  class HistoryEntry {
    +string id
    +string projectId
    +DateTime at
    +string action
    +string detail
  }
  class ProjectStatus {
    <<enumeration>>
    Planificado
    EnEjecucion
    Culminado
    Paralizado
  }
  class ActivityStatus {
    <<enumeration>>
    Pendiente
    EnCurso
    Retrasada
    Completada
  }
  class Health {
    <<enumeration>>
    Normal
    EnRiesgo
    Critico
  }

  class GestionLogic {
    <<module>>
    +activityStatus(a, hoy) ActivityStatus
    +expectedProgress(a, hoy) number
    +activityDelayDays(a, hoy) number
    +projectProgress(acts) number
    +goalCompliance(acts) number
    +budgetSummary(entries) BudgetSummary
    +projectHealth(p, acts, entries, hoy) Health
    +computeIndicators(state, hoy) Indicators
    +validateProject(input, existentes) Errors
    +validateActivity(input, project) Errors
    +validateBudgetEntry(input) Errors
    +findDuplicateProjects(projects) Pair[]
    +toCsv(rows) string
  }

  class GestionService {
    -Repo repo
    +getState() GestionState
    +createProject(body) Project
    +updateProject(id, body) Project
    +deleteProject(id) void
    +createActivity(body) Activity
    +updateActivity(id, body) Activity
    +setProgress(id, body) Activity
    +deleteActivity(id) void
    +createBudgetEntry(body) BudgetEntry
    +createEvidence(body) Evidence
    +createPerson(body) Person
    +deletePerson(id) void
    -log(projectId, action, detail) void
  }
  class Repo {
    <<interface>>
    +getState() GestionState
    +listProjects() Project[]
    +insertProject(p) void
    +updateProject(p) void
    +deleteProject(id) void
    +insertActivity(a) void
    +insertBudgetEntry(b) void
    +insertEvidence(e) void
    +insertPerson(p) void
    +addHistory(h) void
    +resetDemo() void
    +ping() void
  }
  class MysqlRepo {
    -Pool pool
    +close() void
  }
  class MemoryRepo {
    -GestionState s
  }
  class HttpError {
    +number status
    +string message
    +Errors errors
  }
  class ExpressApp {
    <<createApp>>
    +GET api/gestion
    +POST api/proyectos
    +PUT api/proyectos/:id
    +PATCH api/actividades/:id/avance
    +DELETE api/responsables/:id
  }

  class GestionStore {
    <<reducer>>
    +reducer(state, action) GestionState
    +dispatch(action) void
    +mode Mode
  }
  class ApiClient {
    <<module>>
    +health() void
    +getState() GestionState
    +apply(action) void
  }

  Person "1" <-- "0..*" Project : responsable
  Person "1" <-- "0..*" Activity : responsable
  Person "1" <-- "0..*" Evidence : autor
  Project "1" *-- "0..*" Activity : tiene
  Project "1" *-- "0..*" BudgetEntry : presupuesta
  Project "1" *-- "0..*" Evidence : sustenta
  Project "1" *-- "0..*" HistoryEntry : registra
  Activity "0..1" <-- "0..*" Evidence : respalda
  Project --> ProjectStatus
  GestionLogic ..> ActivityStatus
  GestionLogic ..> Health
  GestionLogic ..> Project
  GestionLogic ..> Activity
  GestionLogic ..> BudgetEntry
  GestionService ..> GestionLogic : valida con
  GestionService --> Repo : usa
  MysqlRepo ..|> Repo
  MemoryRepo ..|> Repo
  GestionService ..> HttpError : lanza
  ExpressApp --> GestionService : delega
  GestionStore ..> ApiClient : en modo API
  GestionStore ..> GestionLogic : calcula en la interfaz
  ApiClient ..> ExpressApp : HTTP/JSON
```

### 1.1 Notación usada

| Símbolo | Significado |
|---|---|
| `*--` (rombo relleno) | Composición: si se elimina el proyecto, se eliminan sus actividades, partidas, evidencias e historial (`ON DELETE CASCADE`). |
| `<--` / `-->` | Asociación dirigida (clave foránea o dependencia de uso). |
| `..>` | Dependencia. |
| `..\|>` | Realización (una clase implementa una interfaz). |
| `"1"`, `"0..*"`, `"0..1"` | Multiplicidades. |

En TypeScript las entidades del dominio son tipos de datos (sin métodos); su comportamiento vive en el módulo `GestionLogic` (funciones puras) y en `GestionService`. Por eso `GestionLogic` se muestra con estereotipo `<<module>>`: es el lugar real donde están las reglas.

### 1.2 Descripción de las clases

| Clase | Responsabilidad | Atributos clave | Relaciones |
|---|---|---|---|
| `Person` | Responsable de un proyecto, actividad o evidencia. | `id`, `name` (único), `role`, `email` | 1 persona dirige 0..* proyectos, ejecuta 0..* actividades y registra 0..* evidencias. |
| `Project` | Proyecto social: unidad central del sistema. | `code` (único), `name`, `department`, `district`, `status`, `startDate`, `endDate`, `budget`, `responsibleId` | Compone 0..* `Activity`, `BudgetEntry`, `Evidence` e `HistoryEntry`. |
| `Activity` | Tarea con plazo, avance y meta dentro de un proyecto. | `progress` (0–100), `goalTarget`, `goalAchieved`, fechas | Pertenece a 1 proyecto; 0..* evidencias la respaldan. |
| `BudgetEntry` | Partida presupuestal (programado y ejecutado). | `planned`, `executed` | Pertenece a 1 proyecto. |
| `Evidence` | Sustento de un avance (descripción y nombre de archivo). | `description`, `date`, `fileName`, `authorId`, `activityId` opcional | Pertenece a 1 proyecto; opcionalmente a 1 actividad. |
| `HistoryEntry` | Registro de un cambio (acción, detalle, fecha y hora). | `action`, `detail`, `at` | Pertenece a 1 proyecto. |
| `ProjectStatus`, `ActivityStatus`, `Health` | Enumeraciones del estado de proyecto, actividad y situación de riesgo. | — | Usadas por `Project` y `GestionLogic`. |
| `GestionLogic` | Reglas de negocio: estado y retraso de actividades, avance ponderado, cumplimiento de metas, resumen presupuestal, situación del proyecto, validaciones, duplicados, indicadores y CSV. | — | Usada por la interfaz y por el servidor (misma lógica en ambos). |
| `GestionService` | Casos de uso del servidor: valida, guarda y deja historial. | `repo: Repo` | Depende de la interfaz `Repo` y de `GestionLogic`; lanza `HttpError`. |
| `Repo` (interfaz) | Puerto de acceso a datos. | — | Implementado por `MysqlRepo` y `MemoryRepo`. |
| `MysqlRepo` | Implementación con MySQL (consultas parametrizadas). | `pool` | Realiza `Repo`. |
| `MemoryRepo` | Implementación en memoria para pruebas. | `s` (estado) | Realiza `Repo`. |
| `HttpError` | Error con código HTTP y mensajes por campo. | `status`, `message`, `errors` | Lanzado por `GestionService`; traducido por `ExpressApp`. |
| `ExpressApp` | Rutas REST, CORS, límite de tamaño y manejo central de errores. | — | Delega en `GestionService`. |
| `GestionStore` | Estado de la interfaz (reducer) y modo de datos (`api` o `local`). | `mode` | Usa `ApiClient` en modo API. |
| `ApiClient` | Traduce acciones a peticiones HTTP. | — | Se comunica con `ExpressApp`. |

### 1.3 Reglas de diseño reflejadas

- **Integridad referencial:** los atributos `projectId`, `responsibleId`, `activityId` y `authorId` son las claves foráneas de las tablas MySQL.
- **Evidencia sin actividad:** `activityId` es opcional (`0..1`): al borrar una actividad la evidencia se conserva (`ON DELETE SET NULL`).
- **Sin clases innecesarias:** no se modelaron `Usuario` ni `Rol` porque el sistema aún no los implementa (riesgo R-02); se agregarán cuando exista autenticación.

## 2. Historias de usuario

Formato: *Como [tipo de usuario], quiero [funcionalidad], para [beneficio].*

| ID | Requisito | Historia de usuario | Prioridad |
|---|---|---|---|
| HU-01 | RQ-01 | Como jefe de proyecto, quiero registrar un proyecto con sus datos de identificación, ubicación, periodo, presupuesto y responsable, para centralizar la información del proyecto. | Alta |
| HU-02 | RQ-02 | Como administrador, quiero que el sistema rechace códigos duplicados y datos inconsistentes, para evitar registros duplicados y errores de captura. | Alta |
| HU-03 | RQ-03 | Como jefe de proyecto, quiero registrar actividades con meta y plazo dentro del periodo del proyecto, para planificar el trabajo y medir su cumplimiento. | Alta |
| HU-04 | RQ-04 | Como monitor, quiero actualizar el avance de una actividad, para reflejar el progreso real y obtener el avance del proyecto. | Alta |
| HU-05 | RQ-04 | Como jefe de proyecto, quiero ver las actividades retrasadas y los proyectos que requieren atención, para actuar a tiempo ante los retrasos. | Alta |
| HU-06 | RQ-05 | Como administrador, quiero registrar partidas programadas y ejecutadas, para controlar los recursos y detectar sobre-ejecuciones. | Alta |
| HU-07 | RQ-06 | Como administrador, quiero gestionar los responsables, para asignarles proyectos y actividades sin perder la trazabilidad. | Media |
| HU-08 | RQ-07 | Como monitor, quiero registrar evidencias de lo ejecutado, para sustentar los avances reportados. | Media |
| HU-09 | RQ-07 | Como jefe de proyecto, quiero consultar el historial de cambios de un proyecto, para verificar qué se modificó y cuándo. | Media |
| HU-10 | RQ-08 | Como gerente, quiero ver indicadores y exportar reportes, para tomar decisiones con información actualizada. | Alta |
| HU-11 | RQ-09 | Como usuario del sistema, quiero que mis datos se guarden en una base de datos, para no perderlos y compartirlos con el equipo. | Alta |
| HU-12 | RQ-10 | Como usuario que navega con teclado o lector de pantalla, quiero usar el sistema con etiquetas claras y sin ratón, para trabajar con autonomía. | Media |
| HU-13 | RQ-11 | Como ciudadano, quiero consultar con mi DNI si soy beneficiario y ver las obras de mi departamento, para conocer mi estado y el avance de las obras. | Media |
| HU-14 | RQ-12 | Como ciudadano, quiero presentar un trámite con validaciones, para recibir un código de seguimiento confiable. | Media |

## 3. Criterios de aceptación

Cada criterio se puede comprobar con una prueba (ver trazabilidad en la Práctica 3 y los casos en la Práctica 9). Hay **38 criterios** para **14 historias**.

### HU-01 — Como jefe de proyecto, quiero registrar un proyecto con sus datos de identificación, ubicación, periodo, presupuesto y responsable, para centralizar la información del proyecto.

**CA-01.1 — Registro de un proyecto válido**

- *Condiciones previas:* Existe al menos un responsable registrado.
- *Resultado esperado:* El proyecto queda guardado con sus datos.
- *Regla de negocio:* RN-01 Todos los campos obligatorios deben estar completos.

```gherkin
Dado que estoy en la lista de proyectos
Cuando registro un proyecto con código, nombre, departamento, distrito, fechas válidas, presupuesto mayor que cero y responsable
Entonces el proyecto aparece en la lista y queda en el historial como "Proyecto creado"
```

**CA-01.2 — Edición de un proyecto**

- *Condiciones previas:* Existe un proyecto registrado.
- *Resultado esperado:* Los cambios se guardan sin chocar con el propio código del proyecto.
- *Regla de negocio:* RN-02 Al editar, el proyecto no se compara consigo mismo.

```gherkin
Dado un proyecto registrado
Cuando cambio su nombre y guardo
Entonces el encabezado muestra el nombre nuevo y el historial registra "Proyecto actualizado"
```

**CA-01.3 — Eliminación con confirmación**

- *Condiciones previas:* Existe un proyecto con actividades y partidas.
- *Resultado esperado:* Sin confirmación no se elimina nada.
- *Regla de negocio:* RN-03 La eliminación es en cascada.

```gherkin
Dado un proyecto con datos asociados
Cuando pido eliminarlo y confirmo
Entonces desaparecen el proyecto, sus actividades, partidas, evidencias e historial
```

### HU-02 — Como administrador, quiero que el sistema rechace códigos duplicados y datos inconsistentes, para evitar registros duplicados y errores de captura.

**CA-02.1 — Código de proyecto duplicado**

- *Condiciones previas:* Existe el proyecto PRY-2026-001.
- *Resultado esperado:* No se crean dos proyectos con el mismo código (sin distinguir mayúsculas ni espacios).
- *Regla de negocio:* RN-04 El código es único.

```gherkin
Dado que existe el proyecto "PRY-2026-001"
Cuando registro otro proyecto con el código "pry-2026-001"
Entonces veo el mensaje "Ya existe un proyecto con ese código (registro duplicado)." y el proyecto no se guarda
```

**CA-02.2 — Datos inconsistentes**

- *Condiciones previas:* Formulario de proyecto abierto.
- *Resultado esperado:* Cada regla muestra su propio mensaje.
- *Regla de negocio:* RN-05 Fin ≥ inicio; presupuesto > 0; responsable obligatorio.

```gherkin
Dado el formulario de nuevo proyecto
Cuando la fecha de fin es anterior al inicio, o el presupuesto es cero, o falta el responsable
Entonces veo el mensaje de error junto al campo y no se guarda
```

**CA-02.3 — Alerta de posibles duplicados**

- *Condiciones previas:* Hay dos proyectos con el mismo nombre y distrito.
- *Resultado esperado:* La alerta nombra los códigos involucrados.
- *Regla de negocio:* RN-06 Mismo nombre + distrito = posible duplicado.

```gherkin
Dado dos proyectos con el mismo nombre y distrito
Cuando abro el tablero
Entonces veo una alerta de posible registro duplicado
```

### HU-03 — Como jefe de proyecto, quiero registrar actividades con meta y plazo dentro del periodo del proyecto, para planificar el trabajo y medir su cumplimiento.

**CA-03.1 — Registro de una actividad**

- *Condiciones previas:* Existe un proyecto.
- *Resultado esperado:* La actividad queda asociada al proyecto.
- *Regla de negocio:* RN-07 Una actividad pertenece a un solo proyecto.

```gherkin
Dado un proyecto abierto
Cuando registro una actividad con nombre, responsable, fechas dentro del proyecto y meta
Entonces aparece en la tabla de actividades con su estado
```

**CA-03.2 — Actividad fuera del periodo del proyecto**

- *Condiciones previas:* Proyecto con periodo definido.
- *Resultado esperado:* La actividad se rechaza.
- *Regla de negocio:* RN-08 La actividad debe caber en el periodo del proyecto.

```gherkin
Dado un proyecto del 01/01/2026 al 31/12/2026
Cuando registro una actividad que termina el 01/02/2027
Entonces veo "La actividad no puede terminar después del proyecto."
```

### HU-04 — Como monitor, quiero actualizar el avance de una actividad, para reflejar el progreso real y obtener el avance del proyecto.

**CA-04.1 — Avance dentro del rango**

- *Condiciones previas:* Existe una actividad.
- *Resultado esperado:* El avance siempre está entre 0 y 100.
- *Regla de negocio:* RN-09 Avance entre 0 y 100.

```gherkin
Dado una actividad con avance 18 %
Cuando registro un avance de 250 %
Entonces el avance queda en 100 %; y con -30 % queda en 0 %
```

**CA-04.2 — El avance queda en el historial**

- *Condiciones previas:* Existe una actividad con avance 18 %.
- *Resultado esperado:* Cada cambio de avance se registra.
- *Regla de negocio:* RN-10 Todo cambio de avance deja historial.

```gherkin
Dado una actividad con avance 18 %
Cuando cambio el avance a 55 %
Entonces el historial muestra "18 % → 55 %"
```

**CA-04.3 — Avance ponderado del proyecto**

- *Condiciones previas:* Proyecto con dos actividades.
- *Resultado esperado:* El avance pondera por duración.
- *Regla de negocio:* RN-11 Avance del proyecto = promedio ponderado por días.

```gherkin
Dado una actividad de 30 días al 100 % y otra de 10 días al 0 %
Cuando consulto el avance del proyecto
Entonces es 75 %
```

### HU-05 — Como jefe de proyecto, quiero ver las actividades retrasadas y los proyectos que requieren atención, para actuar a tiempo ante los retrasos.

**CA-05.1 — Estado de una actividad**

- *Condiciones previas:* Fecha de referencia fijada.
- *Resultado esperado:* El estado se calcula por fechas y avance.
- *Regla de negocio:* RN-12 Retrasada si venció sin completarse o si va más de 20 puntos bajo lo esperado.

```gherkin
Dado hoy 22/10/2026
Cuando consulto una actividad vencida sin completar
Entonces su estado es "Retrasada"; si está al 100 % es "Completada"; si aún no empieza es "Pendiente"
```

**CA-05.2 — Días de atraso**

- *Condiciones previas:* Actividad vencida.
- *Resultado esperado:* Se informa la cantidad exacta de días.
- *Regla de negocio:* RN-13 Días de atraso = hoy − fecha de fin, si no está completada.

```gherkin
Dado una actividad que terminó el 01/10/2026 con 80 % de avance
Cuando consulto con fecha 22/10/2026
Entonces tiene 21 días de atraso
```

**CA-05.3 — Situación y prioridad del proyecto**

- *Condiciones previas:* Proyectos con distintas condiciones.
- *Resultado esperado:* Los proyectos prioritarios se ordenan por gravedad.
- *Regla de negocio:* RN-14 Crítico: plazo vencido, ≥ 2 retrasadas o presupuesto excedido.

```gherkin
Dado proyectos con 0, 1 y 2 actividades retrasadas, plazo vencido o presupuesto excedido
Cuando abro el tablero
Entonces la situación es Normal, En riesgo o Crítico y los críticos aparecen como prioritarios
```

### HU-06 — Como administrador, quiero registrar partidas programadas y ejecutadas, para controlar los recursos y detectar sobre-ejecuciones.

**CA-06.1 — Resumen presupuestal**

- *Condiciones previas:* Partidas registradas.
- *Resultado esperado:* Saldo = programado − ejecutado.
- *Regla de negocio:* RN-15 Sin partidas el porcentaje es 0 (sin división por cero).

```gherkin
Dado partidas con programado y ejecutado
Cuando consulto el presupuesto del proyecto
Entonces veo programado, ejecutado, saldo y porcentaje de ejecución, y una alerta si se excede
```

**CA-06.2 — Gestión de partidas**

- *Condiciones previas:* Proyecto abierto.
- *Resultado esperado:* Cada operación queda en el historial.
- *Regla de negocio:* RN-16 Las partidas pertenecen a un proyecto.

```gherkin
Dado el presupuesto de un proyecto
Cuando registro, edito y elimino una partida
Entonces la tabla y los totales se actualizan
```

**CA-06.3 — Montos negativos**

- *Condiciones previas:* Formulario de partida abierto.
- *Resultado esperado:* No se aceptan montos negativos.
- *Regla de negocio:* RN-17 Montos ≥ 0.

```gherkin
Dado el formulario de partida
Cuando ingreso un monto negativo
Entonces se rechaza con un mensaje
```

### HU-07 — Como administrador, quiero gestionar los responsables, para asignarles proyectos y actividades sin perder la trazabilidad.

**CA-07.1 — Alta de responsable**

- *Condiciones previas:* Pantalla de responsables.
- *Resultado esperado:* El responsable queda disponible para asignar.
- *Regla de negocio:* RN-18 Nombre único; correo válido.

```gherkin
Dado la pantalla de responsables
Cuando registro nombre, cargo y correo válidos
Entonces el responsable aparece en la lista; con nombre repetido o correo inválido se rechaza
```

**CA-07.2 — Baja bloqueada con asignaciones**

- *Condiciones previas:* Responsable con proyectos asignados.
- *Resultado esperado:* Solo se elimina un responsable libre.
- *Regla de negocio:* RN-19 No se elimina un responsable con asignaciones.

```gherkin
Dado un responsable con proyectos o actividades asignadas
Cuando intento eliminarlo
Entonces la acción está bloqueada
```

### HU-08 — Como monitor, quiero registrar evidencias de lo ejecutado, para sustentar los avances reportados.

**CA-08.1 — Registro de evidencia**

- *Condiciones previas:* Proyecto abierto.
- *Resultado esperado:* Descripciones muy cortas se rechazan.
- *Regla de negocio:* RN-20 Descripción mínima de 5 caracteres; la actividad debe ser del mismo proyecto.

```gherkin
Dado el formulario de evidencias
Cuando describo la evidencia con al menos 5 caracteres, elijo la actividad y registro
Entonces aparece en la lista y puedo filtrarla por actividad
```

### HU-09 — Como jefe de proyecto, quiero consultar el historial de cambios de un proyecto, para verificar qué se modificó y cuándo.

**CA-09.1 — Consulta del historial**

- *Condiciones previas:* Proyecto con cambios.
- *Resultado esperado:* El historial va del más reciente al más antiguo.
- *Regla de negocio:* RN-21 Cada operación relevante registra un historial.

```gherkin
Dado un proyecto con cambios
Cuando abro la pestaña Historial
Entonces veo cada cambio con su acción, detalle, fecha y hora; sin cambios veo "Aún no hay cambios registrados."
```

### HU-10 — Como gerente, quiero ver indicadores y exportar reportes, para tomar decisiones con información actualizada.

**CA-10.1 — Indicadores del tablero**

- *Condiciones previas:* Datos demo cargados.
- *Resultado esperado:* Los indicadores coinciden con los datos.
- *Regla de negocio:* RN-22 Los indicadores se calculan sobre los datos vigentes.

```gherkin
Dado el tablero
Cuando lo abro
Entonces veo proyectos, avance promedio, ejecución presupuestal, cumplimiento de metas y actividades retrasadas
```

**CA-10.2 — Seis tipos de reporte**

- *Condiciones previas:* Pantalla de reportes.
- *Resultado esperado:* Hay seis reportes disponibles.
- *Regla de negocio:* RN-23 Reportes: en ejecución, culminados, pendientes, retrasadas, presupuesto y metas.

```gherkin
Dado la pantalla de reportes
Cuando elijo cada tipo de reporte
Entonces veo su título y una tabla con datos
```

**CA-10.3 — Exportación a CSV**

- *Condiciones previas:* Reporte visible.
- *Resultado esperado:* El archivo se abre en una hoja de cálculo.
- *Regla de negocio:* RN-24 El CSV escapa comas, comillas y saltos de línea.

```gherkin
Dado un reporte
Cuando pulso "Exportar CSV"
Entonces se descarga un archivo reporte-<tipo>-<fecha>.csv con las comas y comillas correctamente escapadas
```

### HU-11 — Como usuario del sistema, quiero que mis datos se guarden en una base de datos, para no perderlos y compartirlos con el equipo.

**CA-11.1 — API REST**

- *Condiciones previas:* API en ejecución.
- *Resultado esperado:* Los códigos HTTP son coherentes.
- *Regla de negocio:* RN-25 Las validaciones de la API repiten las del sistema.

```gherkin
Dado la API
Cuando consulto /api/gestion y creo, actualizo y elimino recursos
Entonces responde 200/201/204 o el código de error correspondiente (404, 409, 422)
```

**CA-11.2 — Interfaz conectada a la API**

- *Condiciones previas:* API disponible.
- *Resultado esperado:* Si el servidor falla se muestra el error y se conservan los datos.
- *Regla de negocio:* RN-26 Sin API, el sistema funciona en modo local.

```gherkin
Dado que la API responde
Cuando abro el sistema
Entonces la cabecera dice "Conectado a la base de datos MySQL" y los cambios se guardan en el servidor
```

**CA-11.3 — Seguridad de la API**

- *Condiciones previas:* API en ejecución.
- *Resultado esperado:* Sin inyección SQL ni fuga de información.
- *Regla de negocio:* RN-27 Consultas parametrizadas y errores genéricos.

```gherkin
Dado la API
Cuando recibe un texto con SQL o HTML, un cuerpo muy grande o provoca un error interno
Entonces guarda el texto sin ejecutarlo, rechaza lo excesivo y no revela detalles internos
```

**CA-11.4 — Integridad en la base MySQL**

- *Condiciones previas:* Base de datos creada con database/schema.sql.
- *Resultado esperado:* La base protege la integridad aunque falle la aplicación.
- *Regla de negocio:* RN-28 UNIQUE, FOREIGN KEY y CHECK en el esquema.

```gherkin
Dado la base MySQL
Cuando se intenta duplicar un código, violar una clave foránea o una restricción CHECK
Entonces MySQL rechaza la operación; al eliminar un proyecto se eliminan sus datos asociados
```

### HU-12 — Como usuario que navega con teclado o lector de pantalla, quiero usar el sistema con etiquetas claras y sin ratón, para trabajar con autonomía.

**CA-12.1 — Nombres accesibles**

- *Condiciones previas:* Aplicación cargada.
- *Resultado esperado:* Cumple WCAG 2.1 (1.1.1, 1.3.1, 4.1.2).
- *Regla de negocio:* RN-29 Todo control tiene nombre accesible.

```gherkin
Dado la aplicación
Cuando reviso sus botones, enlaces, imágenes y campos
Entonces todos tienen nombre accesible, etiqueta o texto alternativo y no hay saltos en los encabezados
```

**CA-12.2 — Contraste de color**

- *Condiciones previas:* Paleta de colores definida.
- *Resultado esperado:* Cumple WCAG 2.1 (1.4.3).
- *Regla de negocio:* RN-30 Contraste mínimo 4.5:1.

```gherkin
Dado los pares de color de texto y fondo
Cuando calculo su contraste
Entonces cada par es de al menos 4.5:1
```

**CA-12.3 — Uso con teclado**

- *Condiciones previas:* Aplicación cargada.
- *Resultado esperado:* Cumple WCAG 2.1 (2.1.1, 2.4.1).
- *Regla de negocio:* RN-31 Todo es operable con teclado.

```gherkin
Dado la aplicación
Cuando uso solo el teclado
Entonces el primer Tab lleva a "Saltar al contenido" y Escape cierra las ventanas
```

**CA-12.4 — Adaptación a móvil**

- *Condiciones previas:* Pantalla de 375 px.
- *Resultado esperado:* Diseño adaptable.
- *Regla de negocio:* RN-32 Sin desbordes en móvil.

```gherkin
Dado una pantalla de 375 px de ancho
Cuando abro el portal
Entonces no hay desplazamiento horizontal y el menú móvil se abre
```

### HU-13 — Como ciudadano, quiero consultar con mi DNI si soy beneficiario y ver las obras de mi departamento, para conocer mi estado y el avance de las obras.

**CA-13.1 — Consulta con DNI válido**

- *Condiciones previas:* DNI de prueba 45812903 en el padrón de muestra.
- *Resultado esperado:* Se muestra el registro encontrado.
- *Regla de negocio:* RN-33 El DNI tiene exactamente 8 dígitos.

```gherkin
Dado el portal público
Cuando consulto el DNI "45812903"
Entonces veo al beneficiario "Quispe Huamán"
```

**CA-13.2 — DNI inválido**

- *Condiciones previas:* Portal público abierto.
- *Resultado esperado:* Se explica el error.
- *Regla de negocio:* RN-33 El DNI tiene exactamente 8 dígitos.

```gherkin
Dado el portal público
Cuando ingreso un DNI de 7 o 9 dígitos, o con letras
Entonces veo un mensaje de validación y no se consulta
```

**CA-13.3 — Filtro de obras por departamento**

- *Condiciones previas:* Mapa de obras visible.
- *Resultado esperado:* El filtro combina criterios con AND.
- *Regla de negocio:* RN-34 Filtros combinados por intersección.

```gherkin
Dado el mapa de obras
Cuando selecciono el departamento "Cusco"
Entonces el directorio muestra solo las obras de Cusco
```

**CA-13.4 — Cifras animadas del inicio**

- *Condiciones previas:* Portal público abierto.
- *Resultado esperado:* Las cifras se ven correctas durante y después de la animación.
- *Regla de negocio:* RN-37 Los contadores nunca son negativos y terminan en el valor exacto.

```gherkin
Dado el portal público
Cuando se animan las cifras del inicio (familias, núcleos, inversión, yachachiqs)
Entonces suben desde 0 hasta su valor final y nunca muestran valores negativos
```

### HU-14 — Como ciudadano, quiero presentar un trámite con validaciones, para recibir un código de seguimiento confiable.

**CA-14.1 — Validación y ticket**

- *Condiciones previas:* Mesa de partes abierta.
- *Resultado esperado:* El ticket es único.
- *Regla de negocio:* RN-35 RUC con dígito verificador; celular de 9 dígitos que empieza con 9.

```gherkin
Dado la mesa de partes
Cuando ingreso DNI/RUC, correo y celular válidos y una descripción de al menos 15 caracteres
Entonces recibo un ticket con formato FONCODES-AAAA-T-NNNNN
```

**CA-14.2 — Texto malicioso**

- *Condiciones previas:* Mesa de partes abierta.
- *Resultado esperado:* No hay ejecución de código del usuario.
- *Regla de negocio:* RN-36 Todo texto se escapa al mostrarse.

```gherkin
Dado la mesa de partes
Cuando ingreso texto con etiquetas HTML o scripts
Entonces se muestra como texto y no se ejecuta
```


## 4. Entregables

| Entregable | Dónde está |
|---|---|
| Diagrama de clases de diseño UML | Sección 1 y `diagramas/clases-diseno.*` |
| Descripción de las clases | Sección 1.2 |
| Historias de usuario | Sección 2 |
| Criterios de aceptación verificables | Sección 3 |
