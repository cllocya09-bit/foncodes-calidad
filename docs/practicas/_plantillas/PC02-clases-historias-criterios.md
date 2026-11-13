# Práctica de Campo 2 — Diagrama de clases de diseño y criterios de aceptación

> Generado el {{FECHA}}. El diagrama representa el diseño **real** del código (carpetas `src/gestion`, `server` y `database`). Los nombres de las clases son los del código (en inglés); la tabla de correspondencia con las tablas MySQL está en la Práctica 3.

## 1. Diagrama de clases de diseño

Fuente editable: [`diagramas/clases-diseno.mmd`](diagramas/clases-diseno.mmd) · Imagen: [`diagramas/clases-diseno.png`](diagramas/clases-diseno.png)

![Diagrama de clases de diseño](diagramas/clases-diseno.png)

```mermaid
{{DIAGRAMA_CLASES}}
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

{{TABLA_HISTORIAS}}

## 3. Criterios de aceptación

Cada criterio se puede comprobar con una prueba (ver trazabilidad en la Práctica 3 y los casos en la Práctica 9). Hay **{{N_CA}} criterios** para **{{N_HU}} historias**.

{{CRITERIOS_GHERKIN}}

## 4. Entregables

| Entregable | Dónde está |
|---|---|
| Diagrama de clases de diseño UML | Sección 1 y `diagramas/clases-diseno.*` |
| Descripción de las clases | Sección 1.2 |
| Historias de usuario | Sección 2 |
| Criterios de aceptación verificables | Sección 3 |
