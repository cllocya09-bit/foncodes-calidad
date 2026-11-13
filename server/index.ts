import 'dotenv/config';
import { createApp } from './app';
import { MysqlRepo } from './mysqlRepo';

const env = process.env;

const password = env.DB_PASSWORD;
if (password === undefined) {
  console.error('Falta DB_PASSWORD. Copia .env.example a .env y completa los datos de tu MySQL.');
  process.exit(1);
}

const repo = new MysqlRepo({
  host: env.DB_HOST ?? '127.0.0.1',
  port: Number(env.DB_PORT ?? 3306),
  user: env.DB_USER ?? 'foncodes_app',
  password,
  database: env.DB_NAME ?? 'foncodes_gestion',
});

const port = Number(env.API_PORT ?? 3100);
const app = createApp(repo, {
  corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:4173').split(',').map((s) => s.trim()),
  allowReset: env.ALLOW_DEMO_RESET !== 'false',
});

repo
  .ping()
  .then(() => {
    app.listen(port, () => console.log(`API de gestión lista en http://localhost:${port} (base de datos conectada)`));
  })
  .catch((e: { code?: string; message: string }) => {
    console.error(`No se pudo conectar a MySQL: ${e.code ?? ''} ${e.message}`);
    console.error('Revisa DB_HOST, DB_USER, DB_PASSWORD y que hayas ejecutado "npm run db:setup".');
    process.exit(1);
  });
