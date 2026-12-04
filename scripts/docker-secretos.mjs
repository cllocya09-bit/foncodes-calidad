// Crea las contraseñas de Docker en ./secrets (aleatorias, de 24 bytes). No sobrescribe las que ya existen.
// Uso: npm run docker:secretos
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('secrets', { recursive: true });
for (const nombre of ['db_root_password', 'db_app_password', 'admin_password']) {
  const ruta = `secrets/${nombre}.txt`;
  if (existsSync(ruta)) {
    console.log(`ya existe ${ruta} (no se modifica)`);
    continue;
  }
  writeFileSync(ruta, randomBytes(24).toString('base64url'), { mode: 0o600 });
  console.log(`creado ${ruta}`);
}
console.log('Listo. Estas contraseñas no se suben a Git (carpeta secrets/ en .gitignore).');
console.log('Para entrar al sistema: usuario "admin" y la clave que está en secrets/admin_password.txt.');
