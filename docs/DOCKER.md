# Ejecutar FONCODES con Docker

Tres contenedores: **web** (Nginx con la interfaz), **api** (Express) y **db** (MySQL 8.4).

```bash
npm run docker:secretos   # crea las contraseñas aleatorias en ./secrets (no se suben a Git)
npm run docker:up         # construye y levanta todo
# abrir http://localhost:9080
npm run docker:down       # apagar
```

**Entrar al sistema de gestión** (`http://localhost:9080/#/gestion`): usuario `admin` y la clave que está en `secrets/admin_password.txt` (se crea sola con `docker:secretos`). La cuenta se genera la primera vez que arranca la API.

La primera vez, MySQL ejecuta solos `database/schema.sql` y `database/seed.sql` y crea el usuario `foncodes_app`.

## Medidas de seguridad incluidas

| Medida | Dónde |
|---|---|
| La base de datos no se publica al exterior; vive en una red interna sin internet | `docker-compose.yml` (red `backend`) |
| Solo la web se publica, y solo en 127.0.0.1:9080 (cambiable con WEB_PORT) | `docker-compose.yml` |
| Contraseñas como archivos secretos, no en variables ni en el código | `secrets/`, `DB_PASSWORD_FILE` |
| Usuario de la aplicación con permisos mínimos (sin DROP, sin CREATE) | `docker/db/03-usuario-app.sh` |
| Contenedores sin permisos de administrador, sistema de archivos de solo lectura, sin capacidades extra, con límites de memoria y procesos | `docker-compose.yml`, Dockerfiles |
| Cabeceras de seguridad (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS) | `docker/nginx.conf`, `helmet` en la API |
| Límite de peticiones (20 por segundo por IP, ráfaga de 40) y de conexiones, tamaño máximo de cuerpo | `docker/nginx.conf` |
| El botón "Restablecer datos demo" queda desactivado por defecto | `DOCKER_ALLOW_DEMO_RESET=false` (variable propia de Docker) |

## Cuentas, roles y publicación

| Rol | Qué puede hacer |
|---|---|
| Administrador | Todo: proyectos, presupuesto, responsables, publicar obras en el portal, subir imágenes, papelera y auditoría |
| Jefe de proyecto | Crear y editar proyectos, actividades y evidencias; registrar avances |
| Monitor | Registrar avances y evidencias (con foto) |
| Gerente | Solo consultar |

- Crear otra cuenta (la clave se genera y se muestra una sola vez): `docker compose exec api node --import tsx server/cli/crear-usuario.ts <usuario> <rol> "<Nombre>"`.
- Una obra solo aparece en el portal si el administrador la **publica** (pestaña "Portal público" de cada proyecto). Eliminar un proyecto lo manda a la **papelera**; desde allí se restaura o se borra para siempre.
- Las imágenes subidas se guardan en el volumen `uploads` (se validan, se reducen y se les quitan los datos ocultos).
- Si la base ya existía antes de esta versión: `npm run db:migrar` (o aplicar `database/migraciones/001_publicacion_y_acceso.sql` como administrador de MySQL).

## Seguridad del acceso

| Medida | Dónde |
|---|---|
| Claves con scrypt; sesión por cookie `HttpOnly` + `SameSite=Strict` (y `Secure` con `COOKIE_SECURE=true` bajo HTTPS); en la base solo se guarda el hash de la sesión | `server/auth.ts` |
| Bloqueo de la cuenta 15 minutos tras 5 intentos fallidos; mismo mensaje si el usuario no existe | `server/auth.ts` |
| Límite de 10 intentos de entrada por minuto por dirección | `docker/nginx.conf` |
| Permisos por rol en cada ruta (el servidor decide; la pantalla solo oculta botones) | `server/app.ts` |
| Comprobación del encabezado `Origin` en los cambios (contra peticiones desde otros sitios) | `server/app.ts` |
| Subida de imágenes: formato por contenido, tope de 5 MB, re-codificación sin metadatos, nombre aleatorio | `server/media.ts` |
| Auditoría de quién hizo qué (publicar, retirar, eliminar, restaurar, entradas fallidas) | tabla `auditoria` |

## Lo que todavía NO está (siguientes fases)
- Cambio de clave desde la pantalla, doble factor y restablecimiento por correo.
- HTTPS real (certificado TLS) para publicar fuera de esta computadora; el encabezado HSTS solo tiene efecto con HTTPS.
- Copias de seguridad automáticas y monitoreo.

## Pruebas contra esta base MySQL
```bash
docker compose -f docker-compose.yml -f docker-compose.test.yml up -d db   # publica MySQL en 127.0.0.1:3317
# TEST_DB_USER=root, TEST_DB_PASSWORD=<contenido de secrets/db_root_password.txt>, TEST_DB_PORT=3317
npm run test:db
```
Para JMeter con muchos usuarios desde esta computadora, el límite de 20 peticiones por segundo del proxy se alcanzaría: ajusta `rate` en `docker/nginx.conf` o apunta JMeter directamente a la API.
