#!/bin/sh
# Carga el esquema y los datos de demostración forzando UTF-8: sin esto el cliente de MySQL del contenedor
# interpreta los archivos como latin1 y las tildes y eñes se guardan corruptas ("ribereÃ±as").
set -eu
ROOT_PASS="$(cat /run/secrets/db_root_password)"
for f in schema seed; do
  mysql -uroot -p"$ROOT_PASS" --default-character-set=utf8mb4 < "/sql/$f.sql"
  echo "Cargado $f.sql (UTF-8)"
done
