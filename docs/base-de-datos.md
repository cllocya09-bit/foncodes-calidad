# Base de datos MySQL del sistema de gestión

Motor: **MySQL 8.0 o superior** (probado en el diseño con 8.4), InnoDB, `utf8mb4`.
Archivos: [`database/schema.sql`](../database/schema.sql) (tablas, restricciones y vista) y [`database/seed.sql`](../database/seed.sql) (datos de demostración, generado desde `src/gestion/seed.ts`).

## Arquitectura

```
Web (React)  ──/api──▶  API (Express, server/)  ──▶  MySQL (foncodes_gestion)
   │                          │
   └─ sin API: modo local     └─ reglas de negocio compartidas con la web (src/gestion/logic.ts)
      (localStorage)
```

La web nunca habla con MySQL directamente. Si la API no responde, el sistema funciona en **modo local** (datos en el navegador), y la cabecera indica en qué modo está.

## Modelo entidad-relación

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

  RESPONSABLES { varchar id PK
    varchar nombre UK
    varchar cargo
    varchar correo }
  PROYECTOS { varchar id PK
    varchar codigo UK
    varchar nombre
    varchar departamento
    varchar distrito
    enum estado
    date fecha_inicio
    date fecha_fin
    decimal presupuesto
    varchar responsable_id FK }
  ACTIVIDADES { varchar id PK
    varchar proyecto_id FK
    varchar nombre
    varchar responsable_id FK
    date fecha_inicio
    date fecha_fin
    tinyint avance
    decimal meta_programada
    decimal meta_lograda }
  PARTIDAS { varchar id PK
    varchar proyecto_id FK
    varchar concepto
    decimal programado
    decimal ejecutado }
  EVIDENCIAS { varchar id PK
    varchar proyecto_id FK
    varchar actividad_id FK
    varchar descripcion
    date fecha
    varchar archivo
    varchar autor_id FK }
  HISTORIAL { varchar id PK
    varchar proyecto_id FK
    datetime fecha_hora
    varchar accion
    varchar detalle }
```

## Reglas de integridad en la base

| Regla | Mecanismo |
|---|---|
| El código de proyecto no se repite | `UNIQUE` en `proyectos.codigo` |
| El nombre de un responsable no se repite | `UNIQUE` en `responsables.nombre` |
| Fecha de fin ≥ fecha de inicio (proyecto y actividad) | `CHECK` |
| Presupuesto del proyecto > 0; montos de partidas y metas ≥ 0 | `CHECK` |
| Avance entre 0 y 100 | `CHECK` |
| No se elimina un responsable con proyectos, actividades o evidencias | `FOREIGN KEY ... ON DELETE RESTRICT` |
| Al eliminar un proyecto se eliminan sus actividades, partidas, evidencias e historial | `ON DELETE CASCADE` |
| Al eliminar una actividad sus evidencias se conservan sin actividad | `ON DELETE SET NULL` |
| Consultas frecuentes rápidas | Índices por estado, departamento, responsable, proyecto y fecha de fin |

Las mismas reglas se validan también en la API y en la web (por eso el usuario ve mensajes claros antes de llegar a un error de la base).

La vista `v_resumen_presupuesto` entrega por proyecto el presupuesto asignado, programado, ejecutado, saldo y porcentaje de ejecución.

## Puesta en marcha

1. Copia `.env.example` a `.env` y completa:
   - `DB_ADMIN_USER` / `DB_ADMIN_PASSWORD`: una cuenta de MySQL que pueda crear bases de datos y usuarios (por ejemplo `root`). Solo la usa `db:setup`.
   - `DB_PASSWORD`: la contraseña que quieras para el usuario de la aplicación `foncodes_app`.
2. Crea la base, el usuario y los datos de demostración:

```bash
npm run db:setup
```

3. Inicia la API y la web juntas:

```bash
npm run dev:full      # API en http://localhost:3100, web en http://localhost:3000
```

Abre `http://localhost:3000/#/gestion`: arriba debe decir **"Conectado a la base de datos MySQL"**.

El usuario `foncodes_app` solo tiene permisos `SELECT, INSERT, UPDATE, DELETE, DROP` (este último para restablecer los datos de demostración) sobre `foncodes_gestion`; no puede crear usuarios ni tocar otras bases.

## API REST

| Método y ruta | Acción |
|---|---|
| `GET /api/health` | Comprueba la conexión con la base |
| `GET /api/gestion` | Devuelve proyectos, actividades, partidas, evidencias, responsables e historial |
| `POST` `PUT` `DELETE /api/proyectos[/:id]` | Gestión de proyectos |
| `POST` `PUT` `DELETE /api/actividades[/:id]`, `PATCH /api/actividades/:id/avance` | Actividades y avance |
| `POST` `PUT` `DELETE /api/partidas[/:id]` | Partidas presupuestales |
| `POST` `DELETE /api/evidencias[/:id]` | Evidencias |
| `POST` `DELETE /api/responsables[/:id]` | Responsables |
| `POST /api/demo/reset` | Restaura los datos de demostración (se desactiva con `ALLOW_DEMO_RESET=false`) |

Códigos: `201` creado, `204` eliminado, `400` JSON inválido, `404` no existe, `409` conflicto de integridad, `413` petición muy grande, `422` datos no válidos (con el mensaje por campo), `500` error interno sin detalles.

## Seguridad aplicada

- Todas las consultas usan parámetros (`?`); ningún dato del usuario se concatena en el SQL.
- Se valida el tipo y el largo de cada campo antes de llegar a la base; el cuerpo de las peticiones tiene un máximo de 100 KB.
- Los errores internos no revelan consultas ni credenciales.
- La contraseña vive en `.env`, que está en `.gitignore`.
- **Pendiente:** la API no tiene autenticación; cualquiera que llegue al puerto puede leer y modificar. Es aceptable para un prototipo local. Antes de publicarla hacen falta inicio de sesión, roles y HTTPS.

## Pruebas de la base de datos

| Prueba | Qué verifica | Cómo ejecutarla |
|---|---|---|
| `server/__tests__/api.test.ts` | Rutas, validaciones, códigos HTTP, cascadas y seguridad de la API con un repositorio en memoria | `npm test` |
| `src/gestion/__tests__/apiMode.test.tsx` | La interfaz real contra la API: crear, actualizar avance, error del servidor, caída al modo local | `npm test` |
| `server/__tests__/mysql.integration.test.ts` | MySQL real: UNIQUE, claves foráneas, CHECK, cascadas, SET NULL, caracteres especiales, vista, API completa | `npm run test:db` (necesita `TEST_DB_PASSWORD`) |

Las pruebas de MySQL usan una base propia, `foncodes_gestion_test`, y no tocan la de la aplicación.
