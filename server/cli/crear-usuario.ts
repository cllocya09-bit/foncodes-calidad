/**
 * Crea una cuenta de acceso. La clave se genera al azar y se muestra una sola vez (no se guarda en ningún archivo).
 * Uso: npm run usuario:crear -- <usuario> <administrador|jefe_proyecto|monitor|gerente> "<Nombre completo>"
 */
import { randomBytes } from 'node:crypto';
import { ROLES, type Rol } from '../../src/gestion/types';
import { AuthService } from '../auth';
import { crearRepoDesdeEntorno } from '../conexion';

const [usuario, rol, ...nombre] = process.argv.slice(2);
if (!usuario || !ROLES.includes(rol as Rol) || nombre.length === 0) {
  console.error(`Uso: npm run usuario:crear -- <usuario> <${ROLES.join('|')}> "<Nombre completo>"`);
  process.exit(1);
}
const repo = crearRepoDesdeEntorno();
const clave = randomBytes(18).toString('base64url');
try {
  await new AuthService(repo).crearUsuario(usuario, nombre.join(' '), rol as Rol, clave);
  console.log(`Cuenta creada.\n  usuario: ${usuario}\n  rol:     ${rol}\n  clave:   ${clave}\nGuarde la clave ahora: no se vuelve a mostrar.`);
} catch (e) {
  console.error(`No se pudo crear la cuenta: ${(e as { code?: string; message: string }).code === 'ER_DUP_ENTRY' ? 'ese usuario ya existe' : (e as Error).message}`);
  process.exitCode = 1;
} finally {
  await repo.close();
}
