/**
 * Calcula los RESULTADOS ESPERADOS de las consultas de database/consultas_validacion.sql usando la lógica de
 * la aplicación (src/gestion/logic.ts) sobre los mismos datos demo. Son valores esperados, NO resultados de MySQL.
 *
 * Uso: npx tsx scripts/portafolio/esperados-sql.ts  >  docs/practicas/datos/esperados-sql.json
 */
import { activityDelayDays, activityStatus, budgetSummary, daysBetween, goalCompliance, parseDate, projectProgress } from '../../src/gestion/logic';
import { createSeed } from '../../src/gestion/seed';

const hoy = new Date(2026, 9, 22);
const s = createSeed(hoy);

// El SQL usa avance ponderado por (fin - inicio + 1) y redondeo; coincide con projectProgress.
const proyectos = s.projects.map((p) => {
  const acts = s.activities.filter((a) => a.projectId === p.id);
  const b = budgetSummary(s.budget.filter((x) => x.projectId === p.id));
  const conMeta = acts.filter((a) => a.goalTarget > 0);
  return {
    codigo: p.code,
    avance_proyecto: projectProgress(acts),
    asignado: p.budget,
    programado: b.planned,
    ejecutado: b.executed,
    saldo: b.balance,
    porcentaje_ejecucion: b.execPercent,
    cumplimiento_metas: conMeta.length ? goalCompliance(acts) : null,
  };
});

const vencidas = s.activities
  .filter((a) => a.progress < 100 && parseDate(a.endDate) < hoy)
  .map((a) => ({ id: a.id, avance: a.progress, dias_de_atraso: daysBetween(parseDate(a.endDate), hoy) }))
  .sort((x, y) => y.dias_de_atraso - x.dias_de_atraso);

const retrasadasAplicacion = s.activities.filter((a) => activityStatus(a, hoy) === 'Retrasada').map((a) => ({ id: a.id, dias: activityDelayDays(a, hoy) }));

console.log(
  JSON.stringify(
    {
      nota: 'Valores esperados calculados con la lógica TypeScript; fecha de referencia 22/10/2026 (los datos demo son relativos a CURDATE()).',
      conteos: { responsables: s.people.length, proyectos: s.projects.length, actividades: s.activities.length, partidas: s.budget.length, evidencias: s.evidence.length, historial: s.history.length },
      proyectos,
      actividades_vencidas_sin_completar: vencidas,
      actividades_retrasadas_segun_la_aplicacion: retrasadasAplicacion,
      proyectos_que_exceden_lo_programado: proyectos.filter((p) => p.saldo < 0).map((p) => p.codigo),
    },
    null,
    1,
  ),
);
