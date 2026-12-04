/**
 * Aplica las migraciones de database/migraciones/ a una base creada antes de esa versión (son idempotentes).
 * Requiere una cuenta con permisos de administración (DB_ADMIN_USER / DB_ADMIN_PASSWORD en .env).
 * Uso: npm run db:migrar
 */
import 'dotenv/config';
import { readdirSync, readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { splitStatements } from '../server/mysqlRepo';

const env = process.env;
const dbName = env.DB_NAME ?? 'foncodes_gestion';
if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
  console.error('DB_NAME solo puede contener letras, números y guion bajo.');
  process.exit(1);
}
const conn = await mysql.createConnection({
  host: env.DB_HOST ?? '127.0.0.1',
  port: Number(env.DB_PORT ?? 3306),
  user: env.DB_ADMIN_USER ?? 'root',
  password: env.DB_ADMIN_PASSWORD ?? '',
  charset: 'utf8mb4',
});
try {
  const dir = new URL('../database/migraciones/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(f, dir), 'utf8').replaceAll('foncodes_gestion', dbName);
    for (const stmt of splitStatements(sql)) await conn.query(stmt);
    console.log(`Migración aplicada: ${f}`);
  }
  console.log('Listo. Los permisos del usuario de la aplicación no cambian (solo lee y escribe datos).');
} finally {
  await conn.end();
}
