/**
 * Genera database/seed.sql a partir de los datos demo de src/gestion/seed.ts,
 * para que el sistema con MySQL y el modo local muestren exactamente lo mismo.
 * Las fechas se expresan relativas a CURDATE() para que siempre haya retrasos visibles.
 *
 * Uso: npx tsx scripts/gen-seed-sql.ts
 */
import { writeFileSync } from 'node:fs';
import { createSeed, createSeedPublicaciones } from '../src/gestion/seed';
import { daysBetween, parseDate } from '../src/gestion/logic';

const today = new Date(2026, 9, 22);
const s = createSeed(today);

const q = (v: string | null | undefined) => (v == null ? 'NULL' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "''")}'`);
const date = (iso: string) => {
  const n = daysBetween(today, parseDate(iso));
  return n === 0 ? 'CURDATE()' : `DATE_ADD(CURDATE(), INTERVAL ${n} DAY)`;
};
const dateTime = (iso: string) => {
  const n = daysBetween(today, parseDate(iso.slice(0, 10)));
  return `TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL ${n} DAY), '${iso.slice(11, 19)}')`;
};

const lines: string[] = [
  '-- Datos de demostración (ficticios). Generado por scripts/gen-seed-sql.ts; no editar a mano.',
  'USE foncodes_gestion;',
  '',
  'SET FOREIGN_KEY_CHECKS = 0;',
  'TRUNCATE TABLE publicaciones;',
  'TRUNCATE TABLE historial;',
  'TRUNCATE TABLE evidencias;',
  'TRUNCATE TABLE partidas;',
  'TRUNCATE TABLE actividades;',
  'TRUNCATE TABLE proyectos;',
  'TRUNCATE TABLE responsables;',
  'SET FOREIGN_KEY_CHECKS = 1;',
  '',
];

const insert = (table: string, cols: string[], rows: string[][]) => {
  lines.push(`INSERT INTO ${table} (${cols.join(', ')}) VALUES`);
  lines.push(rows.map((r) => `  (${r.join(', ')})`).join(',\n') + ';', '');
};

insert('responsables', ['id', 'nombre', 'cargo', 'correo'], s.people.map((p) => [q(p.id), q(p.name), q(p.role), q(p.email)]));

insert(
  'proyectos',
  ['id', 'codigo', 'nombre', 'departamento', 'provincia', 'distrito', 'descripcion', 'estado', 'fecha_inicio', 'fecha_fin', 'presupuesto', 'responsable_id'],
  s.projects.map((p) => [q(p.id), q(p.code), q(p.name), q(p.department), q(p.province), q(p.district), q(p.description), q(p.status), date(p.startDate), date(p.endDate), String(p.budget), q(p.responsibleId)]),
);

insert(
  'actividades',
  ['id', 'proyecto_id', 'nombre', 'responsable_id', 'fecha_inicio', 'fecha_fin', 'avance', 'meta_programada', 'meta_lograda', 'meta_unidad'],
  s.activities.map((a) => [q(a.id), q(a.projectId), q(a.name), q(a.responsibleId), date(a.startDate), date(a.endDate), String(a.progress), String(a.goalTarget), String(a.goalAchieved), q(a.goalUnit)]),
);

insert('partidas', ['id', 'proyecto_id', 'concepto', 'programado', 'ejecutado'], s.budget.map((b) => [q(b.id), q(b.projectId), q(b.concept), String(b.planned), String(b.executed)]));

insert(
  'evidencias',
  ['id', 'proyecto_id', 'actividad_id', 'descripcion', 'fecha', 'archivo', 'autor_id'],
  s.evidence.map((e) => [q(e.id), q(e.projectId), q(e.activityId), q(e.description), date(e.date), q(e.fileName), q(e.authorId)]),
);

insert('historial', ['id', 'proyecto_id', 'fecha_hora', 'accion', 'detalle'], s.history.map((h) => [q(h.id), q(h.projectId), dateTime(h.at), q(h.action), q(h.detail)]));

const pubs = createSeedPublicaciones();
insert(
  'publicaciones',
  ['proyecto_id', 'publicado', 'programa', 'comunidad', 'familias', 'nucleo', 'yachachiq', 'resumen', 'componentes', 'portada', 'portada_alt', 'portada_antes', 'actualizado_en'],
  Object.entries(pubs).map(([id, p]) => [q(id), p.publicado ? '1' : '0', q(p.programa), q(p.comunidad), String(p.familias), q(p.nucleoEjecutor), q(p.yachachiq), q(p.resumen), q(JSON.stringify(p.componentes)), q(p.portada), q(p.portadaAlt), q(p.portadaAntes), 'NOW(3)']),
);

writeFileSync(new URL('../database/seed.sql', import.meta.url), lines.join('\n'), 'utf8');
console.log('database/seed.sql generado');
