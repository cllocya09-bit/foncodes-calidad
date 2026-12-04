import { createApp } from './app';
import { AuthService } from './auth';
import { crearRepoDesdeEntorno, leerSecreto } from './conexion';

const env = process.env;
const repo = crearRepoDesdeEntorno();
const port = Number(env.API_PORT ?? 3100);
const app = createApp(repo, {
  corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:4173').split(',').map((s) => s.trim()).filter(Boolean),
  allowReset: env.ALLOW_DEMO_RESET !== 'false',
  dirImagenes: env.UPLOAD_DIR ?? './uploads',
  cookieSegura: env.COOKIE_SECURE === 'true',
});

repo
  .ping()
  .then(async () => {
    // Primera vez: si no hay cuentas, se crea la del administrador con la clave de ADMIN_PASSWORD(_FILE)
    const clave = leerSecreto('ADMIN_PASSWORD');
    const cuentas = await repo.listUsers();
    if (cuentas.length === 0 && clave) {
      await new AuthService(repo).asegurarAdministrador(env.ADMIN_USER ?? 'admin', clave);
      console.log(`Cuenta de administrador "${env.ADMIN_USER ?? 'admin'}" creada.`);
    } else if (cuentas.length === 0) {
      console.warn('No hay cuentas de acceso. Defina ADMIN_PASSWORD (o ADMIN_PASSWORD_FILE) y reinicie, o use: npm run usuario:crear -- <usuario> <rol> "<Nombre>"');
    }
    app.listen(port, () => console.log(`API de gestión lista en http://localhost:${port} (base de datos conectada)`));
  })
  .catch((e: { code?: string; message: string }) => {
    console.error(`No se pudo conectar con MySQL: ${e.code ?? ''} ${e.message}`);
    console.error('Revisa DB_HOST, DB_USER, DB_PASSWORD y que hayas ejecutado "npm run db:setup" (o "npm run db:migrar" si la base es anterior).');
    process.exit(1);
  });
