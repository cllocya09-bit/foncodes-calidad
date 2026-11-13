import { contrastRatio } from '../lib/contrast';
import { findHeadingSkips, findImagesWithoutAlt, findUnlabeledFields, findUnnamedControls } from '../lib/a11y';
import { filterProjects, findBeneficiary, findNucleo, nucleoBalance } from '../lib/projects';
import { generateTicketCode, isValidTicketCode } from '../lib/ticket';
import {
  sanitizeInput,
  validateDni,
  validateDniOrRuc,
  validateEmail,
  validatePhone,
  validateRuc,
} from '../lib/validators';
import { MOCK_BENEFICIARIES, MOCK_NUCLEOS, MOCK_PROJECTS } from '../data/mockData';
import type { TestCategory } from '../types/foncodes';
import { activityStatus, budgetSummary, findDuplicateProjects, projectHealth, projectProgress, validateActivity, validateProject } from '../gestion/logic';
import { createSeed } from '../gestion/seed';

export interface Check {
  name: string;
  passed: boolean;
  detail: string;
}

/** Implementaciones inyectables: permiten probar mutaciones (mutation testing). */
export interface Impl {
  validateDni: typeof validateDni;
}
export const realImpl: Impl = { validateDni };

/** Mutante: acepta DNIs de 7 dígitos (error clásico de valor límite). */
export const mutantImpl: Impl = {
  validateDni: (input) => (/^\d{7,8}$/.test(input.trim()) ? { valid: true } : validateDni(input)),
};

export interface QaCase {
  code: string;
  name: string;
  category: TestCategory;
  priority: 'Alta' | 'Media' | 'Baja';
  characteristic: string; // característica ISO/IEC 25010
  objective: string;
  inputData: string;
  expectedResult: string;
  /** Si es true la prueba necesita la app montada en el DOM. */
  needsDom?: boolean;
  run: (impl: Impl) => Check[] | Promise<Check[]>;
}

const check = (name: string, passed: boolean, detail: string): Check => ({ name, passed, detail });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const SEARCH_BENCH_RUNS = 2000;

export function benchSearch(runs = SEARCH_BENCH_RUNS) {
  const dni = MOCK_BENEFICIARIES[0]?.dni ?? '45812903';
  const start = performance.now();
  let errors = 0;
  for (let i = 0; i < runs; i++) {
    const r = validateDni(dni);
    if (!r.valid || !findBeneficiary(MOCK_BENEFICIARIES, dni)) errors++;
  }
  const totalMs = performance.now() - start;
  return {
    runs,
    totalMs,
    avgMs: totalMs / runs,
    opsPerSec: Math.round(runs / (totalMs / 1000 || 1)),
    errors,
  };
}

export const QA_CASES: QaCase[] = [
  {
    code: 'CP-VAL-01',
    name: 'Validación de DNI (longitud exacta y solo dígitos)',
    category: 'Valores Límite',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'El DNI se acepta solo con 8 dígitos numéricos; se prueban los límites 7, 8 y 9.',
    inputData: '"45812903", "1234567", "123456789", "4581A903", "", " 45812903 "',
    expectedResult: 'Solo 8 dígitos son válidos; el resto devuelve un mensaje de error.',
    run: (impl) => [
      check('8 dígitos es válido', impl.validateDni('45812903').valid === true, 'DNI "45812903"'),
      check('7 dígitos es inválido (límite inferior)', impl.validateDni('1234567').valid === false, 'DNI "1234567"'),
      check('9 dígitos es inválido (límite superior)', impl.validateDni('123456789').valid === false, 'DNI "123456789"'),
      check('alfanumérico es inválido', impl.validateDni('4581A903').valid === false, 'DNI "4581A903"'),
      check('vacío es inválido', impl.validateDni('').valid === false, 'DNI ""'),
      check('espacios exteriores se ignoran', impl.validateDni(' 45812903 ').valid === true, 'DNI " 45812903 "'),
    ],
  },
  {
    code: 'CP-VAL-02',
    name: 'Validación de RUC, correo y celular (Mesa de Partes)',
    category: 'Valores Límite',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'El RUC verifica longitud, prefijo y dígito verificador (módulo 11); correo y celular cumplen el formato peruano.',
    inputData: 'RUC 20100070970 (válido), 20100070971 (dígito erróneo), 30100070970 (prefijo), celular 984512301',
    expectedResult: 'Se rechazan los valores mal formados.',
    run: () => [
      check('RUC con dígito verificador correcto', validateRuc('20100070970').valid, '20100070970'),
      check('RUC con dígito verificador incorrecto', !validateRuc('20100070971').valid, '20100070971'),
      check('RUC con prefijo inexistente', !validateRuc('30100070970').valid, '30100070970'),
      check(
        '9 o 10 dígitos no se aceptan como DNI/RUC',
        !validateDniOrRuc('123456789').valid && !validateDniOrRuc('1234567890').valid,
        '123456789 / 1234567890',
      ),
      check('correo válido / inválido', validateEmail('a@b.pe').valid && !validateEmail('a@b').valid, 'a@b.pe / a@b'),
      check('celular válido / inválido', validatePhone('984512301').valid && !validatePhone('84512301').valid, '984512301 / 84512301'),
    ],
  },
  {
    code: 'CP-SEC-01',
    name: 'Escape de HTML en entradas de usuario (anti-XSS)',
    category: 'Seguridad & Sanitización',
    priority: 'Alta',
    characteristic: 'Seguridad',
    objective: 'Los caracteres especiales HTML se neutralizan.',
    inputData: '<script>alert(1)</script>, <img src=x onerror=alert(1)>',
    expectedResult: 'La salida no contiene "<" ni ">" y, insertada como HTML, no crea elementos.',
    run: () => {
      const payloads = ['<script>alert("XSS")</script>', '<img src=x onerror=alert(1)>', '"\'&'];
      const outs = payloads.map(sanitizeInput);
      const div = document.createElement('div');
      div.innerHTML = outs[0] + outs[1];
      return [
        check('no queda "<" ni ">" en la salida', outs.every((o) => !/[<>]/.test(o)), outs.join(' | ')),
        check('al insertarse como HTML no crea elementos', div.children.length === 0, 'innerHTML → 0 elementos'),
        check('"&" se escapa como &amp;', sanitizeInput('&') === '&amp;', '& → &amp;'),
      ];
    },
  },
  {
    code: 'CP-FUNC-01',
    name: 'Filtro multicriterio de proyectos (departamento + programa)',
    category: 'Funcional',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'El filtro devuelve la intersección lógica AND de los criterios.',
    inputData: 'department="Cusco", program="haku_winay"',
    expectedResult: 'Todos los resultados cumplen ambos criterios; combinaciones sin datos devuelven lista vacía.',
    run: () => {
      const r = filterProjects(MOCK_PROJECTS, { department: 'Cusco', program: 'haku_winay' });
      const none = filterProjects(MOCK_PROJECTS, { department: 'Cusco', search: 'zzz-no-existe' });
      const all = filterProjects(MOCK_PROJECTS, {});
      return [
        check('al menos un resultado', r.length > 0, `${r.length} proyecto(s)`),
        check('todos son de Cusco', r.every((p) => p.department === 'Cusco'), 'department'),
        check('todos son Haku Wiñay', r.every((p) => p.program === 'haku_winay'), 'program'),
        check('búsqueda sin coincidencias devuelve vacío', none.length === 0, 'search="zzz-no-existe"'),
        check('sin filtros devuelve todos', all.length === MOCK_PROJECTS.length, `${all.length}/${MOCK_PROJECTS.length}`),
        check('búsqueda no distingue mayúsculas', filterProjects(MOCK_PROJECTS, { search: 'CCATCCA' }).length > 0, 'CCATCCA'),
      ];
    },
  },
  {
    code: 'CP-FUNC-02',
    name: 'Consulta de beneficiario y núcleo ejecutor',
    category: 'Funcional',
    priority: 'Media',
    characteristic: 'Adecuación Funcional',
    objective: 'Las búsquedas devuelven el registro correcto o null.',
    inputData: 'DNI 45812903, DNI 00000000, código NE-CUS-2025-042, texto vacío',
    expectedResult: 'Coincidencia exacta de DNI; null si no existe; búsqueda vacía de núcleo no devuelve nada.',
    run: () => [
      check('DNI existente se encuentra', findBeneficiary(MOCK_BENEFICIARIES, '45812903')?.dni === '45812903', '45812903'),
      check('DNI inexistente devuelve null', findBeneficiary(MOCK_BENEFICIARIES, '00000000') === null, '00000000'),
      check('núcleo por código', findNucleo(MOCK_NUCLEOS, 'NE-CUS-2025-042') !== null, 'NE-CUS-2025-042'),
      check('búsqueda vacía de núcleo devuelve null', findNucleo(MOCK_NUCLEOS, '  ') === null, '""'),
    ],
  },
  {
    code: 'CP-CALC-01',
    name: 'Balance presupuestal de núcleos ejecutores',
    category: 'Funcional',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'Ejecutado ≤ Asignado y saldo = asignado − ejecutado para todos los núcleos.',
    inputData: 'Todos los registros de MOCK_NUCLEOS',
    expectedResult: 'Sin núcleos con gasto superior a su asignación.',
    run: () => {
      const bad = MOCK_NUCLEOS.filter((n) => !nucleoBalance(n).isConsistent).map((n) => n.code);
      const ex = nucleoBalance({ assignedBudgetSol: 2_400_000, executedBudgetSol: 1_872_000 });
      return [
        check(
          'ningún núcleo excede su asignación',
          bad.length === 0,
          bad.length ? `Inconsistentes: ${bad.join(', ')}` : `${MOCK_NUCLEOS.length} núcleos revisados`,
        ),
        check('saldo = asignado − ejecutado', ex.balance === 528_000, 'S/ 2 400 000 − S/ 1 872 000'),
        check(
          'un gasto mayor que la asignación se detecta',
          !nucleoBalance({ assignedBudgetSol: 100, executedBudgetSol: 101 }).isConsistent,
          '101 > 100',
        ),
      ];
    },
  },
  {
    code: 'CP-DATA-01',
    name: 'Integridad de los datos de muestra',
    category: 'Funcional',
    priority: 'Media',
    characteristic: 'Fiabilidad',
    objective: 'Códigos únicos, avances entre 0 y 100, DNIs válidos y núcleos referenciados existentes.',
    inputData: 'MOCK_PROJECTS, MOCK_BENEFICIARIES, MOCK_NUCLEOS',
    expectedResult: 'Sin duplicados ni referencias rotas.',
    run: () => {
      const dup = (xs: string[]) => xs.length !== new Set(xs).size;
      const nucleoCodes = new Set(MOCK_NUCLEOS.map((n) => n.code));
      const orphan = MOCK_BENEFICIARIES.filter((b) => !nucleoCodes.has(b.nucleoEjecutorCode)).map((b) => b.dni);
      return [
        check('códigos de proyecto únicos', !dup(MOCK_PROJECTS.map((p) => p.code)), `${MOCK_PROJECTS.length} proyectos`),
        check('DNIs de beneficiarios únicos', !dup(MOCK_BENEFICIARIES.map((b) => b.dni)), `${MOCK_BENEFICIARIES.length} registros`),
        check('avance físico entre 0 y 100', MOCK_PROJECTS.every((p) => p.progressPercent >= 0 && p.progressPercent <= 100), 'progressPercent'),
        check('todos los DNIs de muestra son válidos', MOCK_BENEFICIARIES.every((b) => validateDni(b.dni).valid), 'validateDni'),
        check(
          'cada beneficiario referencia un núcleo existente',
          orphan.length === 0,
          orphan.length ? `Huérfanos: ${orphan.join(', ')}` : 'sin referencias rotas',
        ),
      ];
    },
  },
  {
    code: 'CP-ACC-01',
    name: 'Contraste de color WCAG 2.1 (cálculo real)',
    category: 'Accesibilidad WCAG',
    priority: 'Alta',
    characteristic: 'Usabilidad y Accesibilidad',
    objective: 'Los pares texto/fondo de la paleta cumplen 4.5:1 (AA, texto normal).',
    inputData: 'Pares de la paleta Tailwind usada en la interfaz',
    expectedResult: 'Todos los pares ≥ 4.5:1.',
    run: () => {
      const pairs: [string, string, string][] = [
        ['Texto principal', '#1c1917', '#fafaf9'],
        ['Texto secundario (stone-600)', '#57534e', '#ffffff'],
        ['Texto terciario (stone-500)', '#78716c', '#ffffff'],
        ['Rojo institucional (red-800)', '#991b1b', '#ffffff'],
        ['Texto blanco sobre rojo', '#ffffff', '#991b1b'],
        ['Ámbar sobre fondo oscuro', '#fcd34d', '#1c1917'],
      ];
      return pairs.map(([n, fg, bg]) => {
        const r = contrastRatio(fg, bg);
        return check(`${n}: ${fg} / ${bg}`, r >= 4.5, `${r.toFixed(2)}:1 (mínimo 4.5:1)`);
      });
    },
  },
  {
    code: 'CP-ACC-02',
    name: 'Controles con nombre accesible e imágenes con alt (DOM real)',
    category: 'Accesibilidad WCAG',
    priority: 'Alta',
    characteristic: 'Usabilidad y Accesibilidad',
    objective: 'Todo botón/enlace tiene nombre accesible y toda imagen tiene alt.',
    inputData: 'document.body de la aplicación montada',
    expectedResult: '0 controles sin nombre y 0 imágenes sin alt.',
    needsDom: true,
    run: () => {
      const unnamed = findUnnamedControls(document.body);
      const noAlt = findImagesWithoutAlt(document.body);
      const describe = (els: Element[]) => els.slice(0, 3).map((e) => e.outerHTML.slice(0, 70)).join(' ');
      return [
        check('botones/enlaces sin nombre accesible', unnamed.length === 0, unnamed.length ? `${unnamed.length}: ${describe(unnamed)}` : '0 encontrados'),
        check('imágenes sin atributo alt', noAlt.length === 0, noAlt.length ? `${noAlt.length}: ${describe(noAlt)}` : '0 encontradas'),
        check(
          'campos de formulario sin etiqueta',
          findUnlabeledFields(document.body).length === 0,
          `${findUnlabeledFields(document.body).length} encontrados`,
        ),
        check(
          'saltos en el orden de encabezados',
          findHeadingSkips(document.body).length === 0,
          `${findHeadingSkips(document.body).length} encontrados`,
        ),
        check('existe enlace "saltar al contenido"', !!document.querySelector('a[href="#contenido"]'), 'a[href="#contenido"]'),
        check('existe un único <main>', document.querySelectorAll('main').length === 1, 'landmark main'),
      ];
    },
  },
  {
    code: 'CP-PERF-01',
    name: 'Rendimiento de la consulta (micro-benchmark medido)',
    category: 'Rendimiento & Carga',
    priority: 'Media',
    characteristic: 'Eficiencia de Desempeño',
    objective: `Medir ${SEARCH_BENCH_RUNS} consultas consecutivas (validación + búsqueda) en el navegador actual.`,
    inputData: `${SEARCH_BENCH_RUNS} consultas de DNI`,
    expectedResult: 'Latencia media < 5 ms por consulta (la lógica es local, sin red).',
    run: () => {
      const b = benchSearch();
      return [
        check('latencia media < 5 ms', b.avgMs < 5, `${b.avgMs.toFixed(4)} ms por consulta (${b.opsPerSec.toLocaleString('es-PE')} ops/s)`),
        check('sin errores durante la carga', b.errors === 0, `${b.errors} errores en ${b.runs} consultas`),
      ];
    },
  },
  {
    code: 'CP-RECOV-01',
    name: 'Aviso de pérdida de conexión',
    category: 'Tolerancia a Fallos',
    priority: 'Media',
    characteristic: 'Fiabilidad',
    objective: 'Al perder la conexión aparece un aviso con role="status" y desaparece al recuperarla.',
    inputData: 'Eventos "offline" y "online" de window',
    expectedResult: 'El aviso aparece y desaparece; la aplicación sigue funcionando.',
    needsDom: true,
    run: async () => {
      window.dispatchEvent(new Event('offline'));
      await wait(60);
      const shown = !!document.querySelector('[data-testid="offline-banner"][role="status"]');
      window.dispatchEvent(new Event('online'));
      await wait(60);
      const hidden = !document.querySelector('[data-testid="offline-banner"]');
      return [
        check('el aviso aparece al perder conexión', shown, 'evento offline'),
        check('el aviso desaparece al recuperarla', hidden, 'evento online'),
      ];
    },
  },
  {
    code: 'CP-FORM-01',
    name: 'Ticket único con formato reglamentario',
    category: 'Funcional',
    priority: 'Media',
    characteristic: 'Adecuación Funcional',
    objective: 'Los tickets cumplen FONCODES-AAAA-T-NNNNN y nunca repiten uno existente.',
    inputData: '500 tickets generados con un generador que fuerza colisiones',
    expectedResult: 'Todos válidos y sin duplicados.',
    run: () => {
      const codes: string[] = [];
      let n = 0;
      // generador con valores repetidos a propósito para forzar el reintento
      const colliding = () => Math.floor(n++ / 2) / 1000;
      for (let i = 0; i < 500; i++) codes.push(generateTicketCode(codes, new Date('2026-10-22'), colliding));
      return [
        check('formato válido', codes.every(isValidTicketCode), codes[0]),
        check('sin duplicados', new Set(codes).size === codes.length, `${codes.length} únicos`),
        check('incluye el año actual', codes[0].startsWith('FONCODES-2026-T-'), codes[0]),
        check('rechaza formato inválido', !isValidTicketCode('FONCODES-26-T-1'), 'FONCODES-26-T-1'),
      ];
    },
  },
  {
    code: 'CP-GES-01',
    name: 'Gestión: estado de actividades, retrasos y avance del proyecto',
    category: 'Funcional',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'Una actividad vencida sin completar es "Retrasada"; el avance del proyecto se pondera por duración.',
    inputData: 'Datos demo de gestión con fecha fija 22/10/2026',
    expectedResult: 'Se detectan retrasos y el proyecto con dos actividades retrasadas queda en estado crítico.',
    run: () => {
      const today = new Date(2026, 9, 22);
      const g = createSeed(today);
      const act = (id: string) => g.activities.find((a) => a.id === id)!;
      const p2 = g.projects.find((p) => p.id === 'pro-2')!;
      const acts2 = g.activities.filter((a) => a.projectId === 'pro-2');
      return [
        check('actividad vencida sin completar es Retrasada', activityStatus(act('act-5'), today) === 'Retrasada', 'act-5'),
        check('actividad al 100 % es Completada', activityStatus(act('act-1'), today) === 'Completada', 'act-1'),
        check('actividad futura es Pendiente', activityStatus(act('act-11'), today) === 'Pendiente', 'act-11'),
        check('avance del proyecto entre 0 y 100', acts2.length > 0 && projectProgress(acts2) > 0 && projectProgress(acts2) < 100, `${projectProgress(acts2)} %`),
        check('proyecto con retrasos y plazo vencido es Crítico', projectHealth(p2, acts2, g.budget.filter((b) => b.projectId === 'pro-2'), today) === 'Crítico', p2.code),
      ];
    },
  },
  {
    code: 'CP-GES-02',
    name: 'Gestión: presupuesto programado vs ejecutado',
    category: 'Funcional',
    priority: 'Alta',
    characteristic: 'Adecuación Funcional',
    objective: 'El resumen presupuestal suma partidas, calcula saldo, porcentaje y detecta sobre-ejecución.',
    inputData: 'Partidas de los proyectos demo',
    expectedResult: 'El saldo es programado − ejecutado; el proyecto PRY-2026-002 excede lo programado.',
    run: () => {
      const g = createSeed(new Date(2026, 9, 22));
      const total = budgetSummary(g.budget);
      const p2 = budgetSummary(g.budget.filter((b) => b.projectId === 'pro-2'));
      return [
        check('saldo = programado − ejecutado', total.balance === total.planned - total.executed, `${total.planned} − ${total.executed}`),
        check('porcentaje de ejecución coherente', total.execPercent === Math.round((total.executed / total.planned) * 100), `${total.execPercent} %`),
        check('detecta sobre-ejecución en PRY-2026-002', p2.overrun === true, `ejecutado ${p2.executed} > programado ${p2.planned}`),
        check('sin partidas no hay división por cero', budgetSummary([]).execPercent === 0, '0 %'),
      ];
    },
  },
  {
    code: 'CP-GES-03',
    name: 'Gestión: validaciones y detección de duplicados',
    category: 'Valores Límite',
    priority: 'Alta',
    characteristic: 'Fiabilidad',
    objective: 'No se aceptan códigos duplicados, fechas invertidas, presupuesto cero ni actividades fuera del periodo del proyecto.',
    inputData: 'Proyecto con código repetido; actividad que termina después del proyecto',
    expectedResult: 'Cada regla devuelve un mensaje de error.',
    run: () => {
      const g = createSeed(new Date(2026, 9, 22));
      const base = g.projects[0];
      const { id: _id, ...draft } = base;
      const dupCode = validateProject({ ...draft, name: 'Otro proyecto distinto' }, g.projects);
      const badDates = validateProject({ ...draft, code: 'X-1', name: 'Nombre válido', endDate: '2000-01-01', budget: 0 }, g.projects);
      const outside = validateActivity(
        { projectId: base.id, name: 'Fuera de plazo', responsibleId: 'per-1', startDate: base.startDate, endDate: '2099-01-01', progress: 0, goalTarget: 0, goalAchieved: 0, goalUnit: '' },
        base,
      );
      const dupes = findDuplicateProjects([...g.projects, { ...base, id: 'copia' }]);
      return [
        check('rechaza código duplicado', !!dupCode.code, dupCode.code ?? ''),
        check('rechaza fecha de fin anterior al inicio', !!badDates.endDate, badDates.endDate ?? ''),
        check('rechaza presupuesto cero', !!badDates.budget, badDates.budget ?? ''),
        check('rechaza actividad fuera del periodo del proyecto', !!outside.endDate, outside.endDate ?? ''),
        check('detecta el registro duplicado', dupes.length === 1, `${dupes.length} par(es)`),
      ];
    },
  },
];

export interface CaseResult {
  code: string;
  status: 'passed' | 'failed';
  checks: Check[];
  durationMs: number;
  error?: string;
}

export async function runCase(c: QaCase, impl: Impl = realImpl): Promise<CaseResult> {
  const start = performance.now();
  try {
    const checks = await c.run(impl);
    return {
      code: c.code,
      status: checks.every((k) => k.passed) ? 'passed' : 'failed',
      checks,
      durationMs: performance.now() - start,
    };
  } catch (e) {
    return {
      code: c.code,
      status: 'failed',
      checks: [],
      durationMs: performance.now() - start,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}
