/**
 * Ejecuta las consultas de validación contra el MySQL REAL y guarda lo que devolvió en
 * docs/practicas/datos/mysql-ejecucion.json, para comparar con los resultados esperados (esperados-sql.json).
 *
 * Requiere haber ejecutado `npm run db:setup` y tener DB_USER / DB_PASSWORD en .env.
 * Uso: npm run db:validar
 */
import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import mysql, { type RowDataPacket } from 'mysql2/promise';

const env = process.env;
const cfg = {
  host: env.DB_HOST ?? '127.0.0.1',
  port: Number(env.DB_PORT ?? 3306),
  user: env.DB_USER ?? 'foncodes_app',
  password: env.DB_PASSWORD ?? '',
  database: env.DB_NAME ?? 'foncodes_gestion',
  dateStrings: true,
  decimalNumbers: true,
};

type Fila = Record<string, unknown>;

async function main() {
  const conn = await mysql.createConnection(cfg);
  const q = async (sql: string): Promise<Fila[]> => (await conn.query<RowDataPacket[]>(sql))[0] as Fila[];
  const salida: Record<string, unknown> = {};
  try {
    salida.fecha_ejecucion = new Date().toISOString();
    salida.version_mysql = (await q('SELECT VERSION() AS v'))[0].v;
    salida.base_de_datos = cfg.database;

    salida.conteos = Object.fromEntries(
      await Promise.all(['responsables', 'proyectos', 'actividades', 'partidas', 'evidencias', 'historial'].map(async (t) => [t, Number((await q(`SELECT COUNT(*) AS n FROM ${t}`))[0].n)])),
    );

    // Los textos con tilde deben guardarse bien (DEF-19): si el estado llegara corrupto, "En ejecución" no existiría
    salida.estados = Object.fromEntries((await q('SELECT estado, COUNT(*) AS n FROM proyectos GROUP BY estado')).map((r) => [String(r.estado), Number(r.n)]));

    salida.huerfanos = {
      actividades: (await q('SELECT a.id FROM actividades a LEFT JOIN proyectos p ON p.id = a.proyecto_id WHERE p.id IS NULL')).length,
      partidas: (await q('SELECT b.id FROM partidas b LEFT JOIN proyectos p ON p.id = b.proyecto_id WHERE p.id IS NULL')).length,
      evidencias: (await q('SELECT e.id FROM evidencias e LEFT JOIN proyectos p ON p.id = e.proyecto_id WHERE p.id IS NULL')).length,
      proyectos_sin_responsable: (await q('SELECT p.id FROM proyectos p LEFT JOIN responsables r ON r.id = p.responsable_id WHERE r.id IS NULL')).length,
    };

    salida.avance_ponderado = await q(`SELECT p.codigo, ROUND(SUM(a.avance * (DATEDIFF(a.fecha_fin, a.fecha_inicio) + 1)) / SUM(DATEDIFF(a.fecha_fin, a.fecha_inicio) + 1)) AS avance_proyecto
      FROM proyectos p JOIN actividades a ON a.proyecto_id = p.id GROUP BY p.id, p.codigo ORDER BY p.codigo`);
    salida.actividades_vencidas = await q('SELECT a.id, a.avance, DATEDIFF(CURDATE(), a.fecha_fin) AS dias_de_atraso FROM actividades a WHERE a.avance < 100 AND a.fecha_fin < CURDATE() ORDER BY dias_de_atraso DESC, a.id');
    salida.resumen_presupuesto = await q('SELECT codigo, asignado, programado, ejecutado, saldo, porcentaje_ejecucion FROM v_resumen_presupuesto ORDER BY codigo');
    salida.proyectos_que_exceden = (await q('SELECT codigo FROM v_resumen_presupuesto WHERE saldo < 0')).map((r) => r.codigo);
    salida.cumplimiento_metas = await q(`SELECT p.codigo, ROUND(AVG(LEAST(1, a.meta_lograda / a.meta_programada)) * 100) AS cumplimiento_metas
      FROM proyectos p JOIN actividades a ON a.proyecto_id = p.id WHERE a.meta_programada > 0 GROUP BY p.id, p.codigo ORDER BY p.codigo`);

    // Restricciones: cada sentencia debe fallar; se anota el código de error que devolvió MySQL.
    const intentos: Record<string, string> = {
      codigo_duplicado: `INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id) VALUES ('pro-t1', 'PRY-2026-001', 'Proyecto duplicado', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 1000, 'per-1')`,
      responsable_inexistente: `INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id) VALUES ('pro-t2', 'PRY-T-002', 'Proyecto sin responsable', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 1000, 'per-999')`,
      fechas_invertidas: `INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id) VALUES ('pro-t3', 'PRY-T-003', 'Proyecto fechas invertidas', 'Cusco', 'Ccatcca', 'Planificado', '2026-12-31', '2026-01-01', 1000, 'per-1')`,
      presupuesto_cero: `INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id) VALUES ('pro-t4', 'PRY-T-004', 'Proyecto sin presupuesto', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 0, 'per-1')`,
      avance_fuera_de_rango: `UPDATE actividades SET avance = 101 WHERE id = 'act-1'`,
      eliminar_responsable_asignado: `DELETE FROM responsables WHERE id = 'per-1'`,
    };
    const errores: Record<string, { codigo: string; errno: number } | 'NO FALLÓ'> = {};
    for (const [nombre, sql] of Object.entries(intentos)) {
      await conn.query('START TRANSACTION');
      try {
        await conn.query(sql);
        errores[nombre] = 'NO FALLÓ';
      } catch (e) {
        const err = e as { code?: string; errno?: number };
        errores[nombre] = { codigo: err.code ?? '?', errno: err.errno ?? 0 };
      } finally {
        await conn.query('ROLLBACK');
      }
    }
    salida.restricciones = errores;

    await conn.query('START TRANSACTION');
    await conn.query("DELETE FROM proyectos WHERE id = 'pro-1'");
    salida.cascada_pro_1 = (
      await q(`SELECT (SELECT COUNT(*) FROM actividades WHERE proyecto_id = 'pro-1') AS actividades, (SELECT COUNT(*) FROM partidas WHERE proyecto_id = 'pro-1') AS partidas,
        (SELECT COUNT(*) FROM evidencias WHERE proyecto_id = 'pro-1') AS evidencias, (SELECT COUNT(*) FROM historial WHERE proyecto_id = 'pro-1') AS historial`)
    )[0];
    await conn.query('ROLLBACK');
  } finally {
    await conn.end();
  }
  mkdirSync(new URL('../../docs/practicas/datos/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../../docs/practicas/datos/mysql-ejecucion.json', import.meta.url), JSON.stringify(salida, null, 1), 'utf8');
  console.log('Resultados guardados en docs/practicas/datos/mysql-ejecucion.json');
}

main().catch((e: { code?: string; message: string }) => {
  console.error(`No se pudo ejecutar la validación: ${e.code ?? ''} ${e.message}`);
  process.exit(1);
});
