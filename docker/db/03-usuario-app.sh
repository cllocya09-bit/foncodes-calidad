#!/bin/sh
# Crea el usuario de la aplicación con permisos mínimos (solo lectura y escritura de datos en foncodes_gestion).
# Las contraseñas llegan por archivos secretos de Docker; nunca por variables de entorno ni en el código.
set -eu
APP_PASS="$(cat /run/secrets/db_app_password)"
ROOT_PASS="$(cat /run/secrets/db_root_password)"
mysql -uroot -p"$ROOT_PASS" <<SQL
CREATE USER IF NOT EXISTS 'foncodes_app'@'%' IDENTIFIED BY '$APP_PASS';
GRANT SELECT, INSERT, UPDATE, DELETE ON foncodes_gestion.* TO 'foncodes_app'@'%';
FLUSH PRIVILEGES;
SQL
echo "Usuario foncodes_app creado con permisos mínimos sobre foncodes_gestion."
