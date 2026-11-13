/**
 * Crea la base de datos, un usuario de aplicación con permisos mínimos y carga los datos de demostración.
 *
 * Uso:  npm run db:setup
 * Lee .env: DB_HOST, DB_PORT, DB_ADMIN_USER (por defecto root), DB_ADMIN_PASSWORD, DB_USER, DB_PASSWORD, DB_NAME.
 * Con "--sin-datos" crea las tablas vacías (sin datos de demostración).
 */
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { splitStatements } from '../server/mysqlRepo';

const env = process.env;
const host = env.DB_HOST ?? '127.0.0.1';
const port = Number(env.DB_PORT ?? 3306);
const adminUser = env.DB_ADMIN_USER ?? 'root';
const adminPassword = env.DB_ADMIN_PASSWORD;
const appUser = env.DB_USER ?? 'foncodes_app';
const appPassword = env.DB_PASSWORD;
const dbName = env.DB_NAME ?? 'foncodes_gestion';
const withData = !process.argv.includes('--sin-datos');

if (adminPassword === undefined || appPassword === undefined || appPassword === '') {
  console.error('Faltan DB_ADMIN_PASSWORD y/o DB_PASSWORD en .env (copia .env.example a .env y complétalo).');
  process.exit(1);
}
if (!/^[A-Za-z0-9_]+$/.test(dbName) || !/^[A-Za-z0-9_]+$/.test(appUser)) {
  console.error('DB_NAME y DB_USER solo pueden contener letras, números y guion bajo.');
  process.exit(1);
}

const run = async () => {
  const conn = await mysql.createConnection({ host, port, user: adminUser, password: adminPassword, charset: 'utf8mb4' });
  try {
    const [v] = await conn.query<mysql.RowDataPacket[]>('SELECT VERSION() AS v');
    console.log(`Conectado a MySQL ${v[0].v}`);

    // 1) Esquema (el nombre de la base solo puede venir de .env y se validó arriba)
    const schema = readFileSync(new URL('../database/schema.sql', import.meta.url), 'utf8').replaceAll('foncodes_gestion', dbName);
    for (const stmt of splitStatements(schema)) await conn.query(stmt);
    console.log(`Esquema creado en la base "${dbName}"`);

    // 2) Usuario de aplicación con permisos solo sobre esta base
    for (const h of ['localhost', '127.0.0.1']) {
      await conn.query(`CREATE USER IF NOT EXISTS ?@? IDENTIFIED BY ?`, [appUser, h, appPassword]);
      await conn.query(`ALTER USER ?@? IDENTIFIED BY ?`, [appUser, h, appPassword]);
      await conn.query(`GRANT SELECT, INSERT, UPDATE, DELETE, DROP ON \`${dbName}\`.* TO ?@?`, [appUser, h]);
    }
    await conn.query('FLUSH PRIVILEGES');
    console.log(`Usuario "${appUser}" con permisos solo sobre "${dbName}"`);

    // 3) Datos de demostración
    if (withData) {
      const seed = readFileSync(new URL('../database/seed.sql', import.meta.url), 'utf8').replaceAll('foncodes_gestion', dbName);
      for (const stmt of splitStatements(seed)) await conn.query(stmt);
      const [c] = await conn.query<mysql.RowDataPacket[]>('SELECT COUNT(*) AS n FROM proyectos');
      console.log(`Datos de demostración cargados (${c[0].n} proyectos)`);
    }
    console.log('Listo. Ahora ejecuta: npm run dev:full');
  } finally {
    await conn.end();
  }
};

run().catch((e: { code?: string; message: string }) => {
  console.error(`Error: ${e.code ?? ''} ${e.message}`);
  if (e.code === 'ER_ACCESS_DENIED_ERROR') console.error('Revisa DB_ADMIN_USER y DB_ADMIN_PASSWORD en .env.');
  if (e.code === 'ECONNREFUSED') console.error('MySQL no está en ejecución o el puerto es distinto.');
  process.exit(1);
});
