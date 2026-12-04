/** Un solo PowerPoint con 12 diapositivas: una por práctica de campo. */
const path = require('path');
const pptxgen = require('pptxgenjs');
const L = require('./lib');
const { R, HEX, PRACT, MX } = L;
const SKILL = process.env.PPTX_SKILL_DIR || 'C:/Users/ale2702/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/b59fd692-c40d-4706-aeac-24b419b3c123/e2e10653-b85f-4c29-94fe-c256014b54c4/skills/pptx';
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');
const CAP = (n) => path.join(PRACT, 'evidencias', 'capturas', n + '.png');
const DIA = (n) => path.join(PRACT, 'diagramas', n + '.png');
const P = R.pruebas, T = R.totales, CB = R.cobertura_total, a = R.metricas_codigo.antes, z = R.metricas_codigo.despues;
const f = (n) => String(n).replace('.', ',');

const S = [
  { t: 'Fundamentos y planificación', ic: 'FaClipboardList', pts: ['Problema: seguimiento disperso de proyectos sociales', 'Objetivo: sistema web que centralice actividades y presupuesto', 'Herramienta de pruebas: libro Excel (no TestLink)'], st: [[R.requisitos, 'requisitos'], [R.historias, 'historias'], [T.total, 'casos de prueba']], img: CAP('gestion-01-tablero') },
  { t: 'Análisis y diseño', ic: 'FaSitemap', pts: ['Diagrama de clases del dominio', `${R.historias} historias de usuario con criterios`, 'Escenarios Gherkin en español'], st: [[R.historias, 'historias'], [R.criterios, 'criterios de aceptación']], img: DIA('clases-diseno') },
  { t: 'SOLID y base de datos', ic: 'FaDatabase', pts: ['Los 5 principios SOLID con ejemplos reales', 'Modelo entidad-relación en MySQL', 'Ejecutado en MySQL 8.4 (Docker): 6 restricciones y cascada comprobadas'], st: [[R.esquema.N_TABLAS, 'tablas'], [R.esquema.N_FK, 'claves foráneas'], [R.esquema.N_CK, 'CHECK']], img: DIA('er') },
  { t: 'Arquitectura, riesgos y estrategia', ic: 'FaLayerGroup', pts: ['Paquetes por capas; el dominio no depende de la interfaz', `${R.riesgos.length} riesgos con nivel y acción`, 'Pirámide: muchas pruebas rápidas, pocas E2E'], st: [[R.riesgos.length, 'riesgos'], [P.total, 'pruebas']], img: DIA('paquetes') },
  { t: 'Caso de uso y avance', ic: 'FaUserCheck', pts: ['CU-01 Registrar actividad, flujo en 7 pasos', 'Flujos alternativos y de error', 'Aviso: el proyecto ya estaba completo (la guía pedía 50 %)'], st: [['7', 'pasos del flujo']], img: CAP('gestion-04-detalle-actividades') },
  { t: 'Flujos verificados y repositorio', ic: 'FaCodeBranch', pts: ['Portal y gestión funcionando (capturas reales)', 'Errores controlados, p. ej. DNI inválido', 'Repositorio Git; URL de GitHub por completar'], st: [[R.commits, 'commits']], img: CAP('portal-04-dni-invalido') },
  { t: 'Pruebas unitarias e integración', ic: 'FaVial', pts: ['Vitest + Testing Library + Supertest', 'DEF-13: una prueba dependía de la fecha; corregida', '34 pruebas contra MySQL real (Docker): 0 fallidas'], st: [[P.vitest, 'Vitest aprobadas'], [f(CB.statements) + ' %', 'cobertura'], [P.vitest_fallidas, 'fallidas']], img: CAP('qa-01-panel-pruebas') },
  { t: 'Automatización con Selenium', ic: 'FaRobot', pts: ['Recorrido: tablero, proyecto, actividad, historial', 'Captura en cada paso (Edge)', 'Solo Edge; falta Firefox'], st: [[`${P.selenium}/5`, 'pasos aprobados']], img: CAP('selenium-03-proyecto-en-lista') },
  { t: 'Gestión de casos de prueba', ic: 'FaTable', pts: ['Libro Excel con trazabilidad RQ, HU, CA y CP', 'Estado calculado desde los reportes reales', `${R.por_suite.length} suites, ${R.por_tipo.length} tipos de prueba`], st: [[T.total, 'casos'], [R.por_suite.length, 'suites']], img: CAP('gestion-02-proyectos') },
  { t: 'Ejecución y defectos', ic: 'FaBug', pts: ['1 caso sin ejecutar: lector de pantalla (manual)', `${R.defectos_total} defectos, todos corregidos`, 'DEF-18 (resetDemo) hallado al ejecutar MySQL real'], st: [[`${T.aprobado}/${T.total}`, 'casos aprobados'], [R.defectos_total, 'defectos'], ['100', 'Lighthouse accesib.']], img: CAP('gestion-07-reporte-retrasos') },
  { t: 'Informe de calidad', ic: 'FaClipboardCheck', pts: [`${R.rq.filter((r) => r.verificado).length} de ${R.rq.length} requisitos verificados`, 'Riesgos abiertos: producción y autenticación de la API', 'Recomendaciones priorizadas'], st: [[f(T.pct_ejec) + ' %', 'ejecutado'], [f(CB.lines) + ' %', 'cobertura de líneas']], img: CAP('gestion-01-tablero') },
  { t: 'Refactorización y pruebas', ic: 'FaWrench', pts: ['12 refactorizaciones sin cambiar el comportamiento', `Complejidad ${a.advertencias.complexity} a ${z.advertencias.complexity}; funciones largas ${a.advertencias['max-lines-per-function']} a ${z.advertencias['max-lines-per-function']}`, 'Vitest 171 a ' + P.vitest + ', sin fallidas'], st: [['12', 'refactorizaciones'], [`${a.advertencias.complexity}→${z.advertencias.complexity}`, 'complejidad']], img: DIA('clases-solid') },
];

async function main() {
  const d = L.nuevoDeck(pptxgen, '1 a 12', 'Resumen de las 12 prácticas');
  d.pres.title = 'Las 12 prácticas de campo — resumen';
  const { pres, C: SC } = d;
  for (let i = 0; i < S.length; i++) {
    const p = S[i];
    const s = pres.addSlide({ masterName: 'CONTENIDO' });
    s.addText(`Práctica ${i + 1} · ${p.t}`, { placeholder: 'title' });
    s.addShape(pres.ShapeType.ellipse, { x: MX, y: 1.6, w: 0.8, h: 0.8, fill: { color: SC.accent1 }, line: { type: 'none' }, objectName: 'Círculo del ícono' });
    s.addImage({ data: await L.icono(p.ic, HEX.blanco), x: MX + 0.2, y: 1.8, w: 0.4, h: 0.4, objectName: 'Ícono', altText: p.t });
    s.addText(p.pts.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < p.pts.length - 1, paraSpaceAfter: 10 } })), { x: MX, y: 2.6, w: 6.0, h: 2.5, fontFace: 'Calibri', fontSize: 18, color: SC.text1, valign: 'top', margin: 0, isTextBox: true });
    const n = p.st.length, gap = 0.2, cw = (6.0 - gap * (n - 1)) / n;
    p.st.forEach(([v, lab], k) => {
      const x = MX + k * (cw + gap);
      s.addShape(pres.ShapeType.roundRect, { x, y: 5.2, w: cw, h: 1.55, rectRadius: 0.1, fill: { color: SC.background2 }, line: { type: 'none' }, objectName: `Cifra ${k + 1}` });
      s.addText(String(v), { x, y: 5.25, w: cw, h: 0.85, fontFace: 'Cambria', fontSize: 34, bold: true, color: SC.accent1, align: 'center', valign: 'middle', margin: 0, isTextBox: true, fit: 'shrink' });
      s.addText(lab, { x: x + 0.1, y: 6.1, w: cw - 0.2, h: 0.55, fontFace: 'Calibri', fontSize: 14, color: SC.accent5, align: 'center', valign: 'top', margin: 0, isTextBox: true });
    });
    L.imagen(d, s, p.img, { x: 7.1, y: 1.6, w: 5.6, h: 5.15, alt: p.t });
    s.addNotes(`Práctica ${i + 1}: ${p.t}. ${p.pts.join('. ')}. Cifras tomadas de las ejecuciones reales (resumen.json).`);
  }
  const out = path.join(PRACT, 'ppt', 'Resumen-12-practicas.pptx');
  await pres.writeFile({ fileName: out });
  await applyTheme(out, L.THEME);
  console.log('OK', out);
}
main().catch((e) => { console.error(e); process.exit(1); });
