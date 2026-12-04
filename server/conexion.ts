import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { MysqlRepo } from './mysqlRepo';

const env = process.env;

/** Lee un secreto: de un archivo (Docker secrets, variable NOMBRE_FILE) o de la variable de entorno NOMBRE. */
export function leerSecreto(nombre: string): string | undefined {
  const archivo = env[`${nombre}_FILE`];
  return archivo ? readFileSync(archivo, 'utf8').trim() : env[nombre];
}

/** Crea el repositorio MySQL con los datos de DB_HOST, DB_PORT, DB_USER, DB_PASSWORD(_FILE) y DB_NAME. */
export function crearRepoDesdeEntorno(): MysqlRepo {
  const password = leerSecreto('DB_PASSWORD');
  if (password === undefined) {
    console.error('Falta DB_PASSWORD. Copia .env.example a .env y completa los datos de tu MySQL.');
    process.exit(1);
  }
  return new MysqlRepo({
    host: env.DB_HOST ?? '127.0.0.1',
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER ?? 'foncodes_app',
    password,
    database: env.DB_NAME ?? 'foncodes_gestion',
  });
}
