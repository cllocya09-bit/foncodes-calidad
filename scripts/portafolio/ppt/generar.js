/**
 * Genera las 12 presentaciones (una por práctica de campo) en docs/practicas/ppt/.
 * Todas las cifras salen de docs/practicas/datos/resumen.json (python scripts/portafolio/resumen_json.py).
 * Uso: node generar.js [n]   (sin argumento genera las 12)
 */
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const L = require('./lib');
const { R, HEX, PRACT, W, MX } = L;
const SKILL = process.env.PPTX_SKILL_DIR || 'C:/Users/ale2702/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/b59fd692-c40d-4706-aeac-24b419b3c123/e2e10653-b85f-4c29-94fe-c256014b54c4/skills/pptx';
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');

const CAP = (n) => path.join(PRACT, 'evidencias', 'capturas', n + '.png');
const DIA = (n) => path.join(PRACT, 'diagramas', n + '.png');
const SALIDA = path.join(PRACT, 'ppt');
const P = R.pruebas;
const T = R.totales;
const COB = R.cobertura_total;
const fmt = (n) => String(n).replace('.', ',');
const sin = (v) => (v === undefined || v === null ? '—' : v);

const DECKS = {};

// ===================================================================== 1
DECKS[1] = { titulo: 'Fundamentos y planificación del proyecto', slug: 'fundamentos-planificacion', icon: 'FaClipboardList', sub: 'Problema, alcance y herramienta de pruebas',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 1. Presentamos el problema que resuelve el sistema, el alcance, la arquitectura y la herramienta de pruebas elegida. Todo lo que se muestra existe en el repositorio.' });
    let s = L.diapo(d, 'El problema', 'FONCODES financia proyectos de inclusión social en zonas rurales. El seguimiento de actividades, presupuesto y evidencias suele estar disperso en hojas y documentos sueltos, lo que dificulta detectar retrasos y sobrecostos a tiempo.');
    await L.tarjetas(d, s, [
      { icon: 'FaFileExcel', titulo: 'Información dispersa', texto: 'Actividades, gastos y evidencias en archivos separados.' },
      { icon: 'FaClock', titulo: 'Retrasos tardíos', texto: 'Se detectan cuando ya impactaron al proyecto.', color: HEX.ambar },
      { icon: 'FaCoins', titulo: 'Presupuesto sin control', texto: 'Gastos que superan lo programado sin alerta.', color: HEX.azul },
    ], { y: 1.8, h: 4.6 });
    s = L.diapo(d, 'Objetivos', 'El objetivo general es un sistema web que centralice el seguimiento. Los específicos son medibles y se verifican con las pruebas de las prácticas siguientes.');
    await L.tarjetas(d, s, [
      { icon: 'FaProjectDiagram', titulo: 'Registrar proyectos', texto: 'Con datos validados y código único.' },
      { icon: 'FaTasks', titulo: 'Seguir actividades', texto: 'Estados, avance y fechas coherentes.', color: HEX.verde },
      { icon: 'FaMoneyBillWave', titulo: 'Controlar presupuesto', texto: 'Programado frente a ejecutado.', color: HEX.azul },
      { icon: 'FaChartBar', titulo: 'Emitir reportes', texto: 'Seis reportes con exportación CSV.', color: HEX.teal },
    ], { cols: 4, y: 1.8, h: 3.8, tamTitulo: 17, tamTexto: 16 });
    s = L.diapo(d, 'Alcance en cifras', 'Estas cifras se calculan desde el modelo de datos del portafolio.');
    L.cifras(d, s, [
      { valor: R.requisitos, label: 'requisitos' }, { valor: R.historias, label: 'historias de usuario' },
      { valor: R.criterios, label: 'criterios de aceptación' }, { valor: T.total, label: 'casos de prueba' },
    ], { y: 2.2, h: 3.0 });
    s = L.diapo(d, 'Arquitectura', 'Capas separadas: interfaz React, pasarela de datos, API Express y MySQL. Hay un modo local con localStorage para trabajar sin API.');
    L.flujo(d, s, [
      { titulo: 'Interfaz', texto: 'React 19 + TypeScript + Tailwind' }, { titulo: 'Pasarela', texto: 'GestionGateway (API o local)' },
      { titulo: 'API REST', texto: 'Express 5' }, { titulo: 'Base de datos', texto: 'MySQL 8.4' },
    ], { y: 2.0, h: 3.6 });
    s = L.diapo(d, 'Herramientas de calidad', 'Cada herramienta cubre un nivel: unitario, API, interfaz, aceptación y rendimiento.');
    await L.tarjetas(d, s, [
      { icon: 'FaVial', titulo: 'Vitest', texto: 'Unitarias, API e interfaz.' }, { icon: 'FaTheaterMasks', titulo: 'Playwright', texto: 'Flujos completos E2E.', color: HEX.verde },
      { icon: 'FaLeaf', titulo: 'Cucumber', texto: 'Escenarios en español.', color: HEX.teal }, { icon: 'FaRobot', titulo: 'Selenium', texto: 'Recorrido con capturas.', color: HEX.azul },
      { icon: 'FaCoffee', titulo: 'JUnit 5', texto: 'Pruebas en Java.', color: HEX.ambar }, { icon: 'FaTachometerAlt', titulo: 'Lighthouse', texto: 'Rendimiento y accesibilidad.', color: HEX.gris },
    ], { y: 1.7, h: 4.9, tamTexto: 16 });
    s = L.diapo(d, 'Herramienta de gestión de pruebas', 'Se usó un libro de Excel versionado como herramienta de gestión. No se usó TestLink ni Testomat: se declara así para no afirmar algo que no se hizo.');
    L.dosColumnas(d, s, { titulo: 'Lo que ofrece el libro Excel', items: ['Casos con trazabilidad a HU y criterios', 'Estado por caso, calculado de los reportes reales', 'Fácil de versionar y revisar'], color: HEX.verde }, { titulo: 'Lo que no ofrece', items: ['Ejecución automática desde la herramienta', 'Historial de ejecuciones por corrida', 'Permisos por usuario'], color: HEX.ambar });
    await L.cierre(d, { hecho: ['Problema, objetivos y alcance definidos', 'Arquitectura en capas documentada', 'Herramientas de prueba elegidas y en uso'], pendiente: ['Integrantes, institución y docente: completar', 'Repositorio publicado: pendiente de URL'], notas: 'Cierre de la práctica 1.' });
  } };

// ===================================================================== 2
DECKS[2] = { titulo: 'Análisis y diseño: clases e historias', slug: 'analisis-diseno', icon: 'FaSitemap', sub: 'Diagrama de clases e historias de usuario',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 2. Del análisis de requisitos al diseño de clases y las historias de usuario con criterios de aceptación.' });
    let s = L.diapo(d, 'Diagrama de clases', 'El diagrama se generó con Mermaid desde docs/practicas/diagramas/clases-diseno.mmd.');
    L.imagen(d, s, DIA('clases-diseno'), { x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, alt: 'Diagrama de clases del sistema' });
    s = L.diapo(d, 'Clases clave', 'Las clases del dominio reflejan el esquema de la base de datos.');
    await L.tarjetas(d, s, [
      { icon: 'FaFolderOpen', titulo: 'Proyecto', texto: 'Código único, fechas y presupuesto.' }, { icon: 'FaTasks', titulo: 'Actividad', texto: 'Estado, avance y fechas dentro del proyecto.', color: HEX.verde },
      { icon: 'FaMoneyBillWave', titulo: 'Partida', texto: 'Presupuesto programado y ejecutado.', color: HEX.azul }, { icon: 'FaUserTie', titulo: 'Responsable', texto: 'Asignado a actividades.', color: HEX.teal },
      { icon: 'FaPaperclip', titulo: 'Evidencia', texto: 'Respaldo de cada actividad.', color: HEX.ambar }, { icon: 'FaHistory', titulo: 'Historial', texto: 'Registro de cambios.', color: HEX.gris },
    ], { y: 1.7, h: 4.9 });
    s = L.diapo(d, 'De requisito a historia', 'La trazabilidad empieza aquí: cada requisito se descompone en historias y cada historia en criterios.');
    L.flujo(d, s, [{ titulo: `${R.requisitos} requisitos` }, { titulo: `${R.historias} historias` }, { titulo: `${R.criterios} criterios` }, { titulo: `${T.total} casos` }], { y: 2.2, h: 2.6 });
    s = L.diapo(d, 'Ejemplo en Gherkin', 'Los escenarios se escriben en español y se ejecutan con Cucumber. Este es un ejemplo representativo del estilo.');
    L.codigo(d, s, [{ t: 'Escenario: Registrar un proyecto válido', c: 'FDE68A' }, { t: '  Dado que estoy en la lista de proyectos' }, { t: '  Cuando registro un proyecto con datos válidos' }, { t: '  Entonces el proyecto aparece en la lista' }], { y: 1.9, h: 2.8, fontSize: 20 });
    await L.cierre(d, { hecho: ['Diagrama de clases', `${R.historias} historias con criterios de aceptación`, 'Trazabilidad definida'], pendiente: ['Validar historias con el usuario real de FONCODES'], notas: 'Cierre práctica 2.' });
  } };

// ===================================================================== 3
DECKS[3] = { titulo: 'SOLID y base de datos', slug: 'solid-base-de-datos', icon: 'FaDatabase', sub: 'Principios de diseño, modelo y trazabilidad',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 3. Aplicación de SOLID, modelo entidad-relación y trazabilidad completa.' });
    let s = L.diapo(d, 'Trazabilidad completa', 'Cada defecto encontrado se enlaza a un caso, y cada caso a un criterio.');
    L.flujo(d, s, [{ titulo: `${R.requisitos} RQ` }, { titulo: `${R.historias} HU` }, { titulo: `${R.criterios} CA` }, { titulo: `${T.total} CP` }, { titulo: `${R.defectos_total} DEF` }], { y: 2.2, h: 2.6 });
    s = L.diapo(d, 'Los cinco principios SOLID', 'Cada principio tiene al menos un ejemplo real en el código; los detalles están en la práctica 12.');
    await L.tarjetas(d, s, [
      { icon: 'FaPuzzlePiece', titulo: 'S · Responsabilidad única', texto: 'Pestañas y lógica separadas.' }, { icon: 'FaPlusSquare', titulo: 'O · Abierto/cerrado', texto: 'Reportes como registro.', color: HEX.verde },
      { icon: 'FaExchangeAlt', titulo: 'L · Liskov', texto: 'MemoryRepo y MysqlRepo intercambiables.', color: HEX.azul }, { icon: 'FaCut', titulo: 'I · Segregación', texto: 'Interfaces por agregado.', color: HEX.teal },
      { icon: 'FaPlug', titulo: 'D · Inversión', texto: 'GestionGateway inyectable.', color: HEX.ambar },
    ], { cols: 3, y: 1.7, h: 4.9, tamTexto: 16, tamTitulo: 17 });
    s = L.diapo(d, 'Clases y SOLID', 'Diagrama de clases con las abstracciones que sostienen SOLID.');
    L.imagen(d, s, DIA('clases-solid'), { x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, alt: 'Diagrama SOLID' });
    s = L.diapo(d, 'Modelo entidad-relación', 'Seis tablas con integridad referencial en MySQL.');
    L.imagen(d, s, DIA('er'), { x: 8.2, y: 1.5, w: 4.5, h: 5.4, alt: 'Modelo entidad-relación' });
    L.cifras(d, s, [{ valor: R.esquema.N_TABLAS, label: 'tablas' }, { valor: R.esquema.N_FK, label: 'claves foráneas' }], { x: MX, y: 1.7, w: 6.8, h: 2.3 });
    L.cifras(d, s, [{ valor: R.esquema.N_UQ, label: 'únicos' }, { valor: R.esquema.N_CK, label: 'restricciones CHECK' }], { x: MX, y: 4.3, w: 6.8, h: 2.3 });
    s = L.diapo(d, 'Integridad en el motor', 'Las reglas no dependen solo del código de la aplicación: el motor también las impone.');
    L.cifras(d, s, [{ valor: R.esquema.N_PK, label: 'claves primarias' }, { valor: R.esquema.N_IX, label: 'índices' }, { valor: R.esquema.N_CK, label: 'CHECK' }], { y: 2.2, h: 3.0 });
    await L.cierre(d, { hecho: ['SOLID aplicado con ejemplos', 'Esquema ejecutado en MySQL 8.4 (Docker): 6 restricciones y la cascada comprobadas'], pendiente: ['Repetir en el servidor de producción (R-01)'], notas: 'El esquema se ejecutó en MySQL 8.4 dentro de Docker y las 34 pruebas de integración y de contrato pasaron; falta repetirlo en un servidor de producción.' });
  } };

// ===================================================================== 4
DECKS[4] = { titulo: 'Arquitectura, riesgos y estrategia', slug: 'arquitectura-riesgos', icon: 'FaLayerGroup', sub: 'Paquetes, riesgos y pirámide de pruebas',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 4. Arquitectura por paquetes, riesgos y estrategia de pruebas.' });
    let s = L.diapo(d, 'Diagrama de paquetes', 'Dependencias de arriba hacia abajo; el dominio no depende de la interfaz.');
    L.imagen(d, s, DIA('paquetes'), { x: 8.0, y: 1.4, w: 4.7, h: 5.5, alt: 'Diagrama de paquetes' });
    L.flujo(d, s, [{ titulo: 'UI' }, { titulo: 'Lógica' }], { x: MX, y: 1.9, w: 6.8, h: 2.2 });
    s = L.diapo(d, 'Riesgos principales', 'Riesgos del registro del proyecto, con nivel y acción.');
    L.tabla(d, s, ['ID', 'Tipo', 'Nivel'], R.riesgos.slice(0, 8).map((r) => [r.id, r.tipo, r.nivel]), [1.5, 5, 2.5], { fontSize: 16, filaAlto: 0.58 });
    s = L.diapo(d, 'Pirámide de pruebas', 'Muchas pruebas rápidas en la base, pocas lentas en la cima.');
    s.addChart(d.pres.charts.BAR, [{ name: 'Pruebas', labels: ['Selenium', 'Playwright', 'Cucumber JS', 'Cucumber JVM', 'JUnit 5', 'Vitest'], values: [P.selenium, P.playwright, P.cucumber_js, P.cucumber_jvm, P.junit, P.vitest] }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, barDir: 'bar', chartColors: [HEX.rojo], showValue: true, dataLabelPosition: 'outEnd', showLegend: false, catAxisOrientation: 'maxMin' }));
    await L.cierre(d, { hecho: ['Arquitectura por paquetes', 'Riesgos con acciones', 'Estrategia por niveles'], pendiente: ['Riesgos de integración y seguridad siguen abiertos'], notas: 'Cierre práctica 4.' });
  } };

// ===================================================================== 5
DECKS[5] = { titulo: 'Caso de uso y avance del proyecto', slug: 'caso-de-uso', icon: 'FaUserCheck', sub: 'CU-01 y su flujo',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 5. Caso de uso principal y estado del avance.' });
    let s = L.diapo(d, 'Aviso sobre el avance', 'El proyecto ya estaba completo al momento de esta práctica; se declara el porcentaje de la guía solo como referencia.');
    await L.aviso(d, s, { titulo: 'Avance de referencia: 50 %', texto: 'La guía pide un avance del 50 %. En este proyecto el sistema ya está terminado, así que se muestra todo y se aclara esta diferencia.' });
    s = L.diapo(d, 'CU-01 Registrar actividad: flujo', 'Flujo principal en siete pasos.');
    L.flujo(d, s, [{ titulo: 'Abrir proyecto' }, { titulo: 'Nueva actividad' }, { titulo: 'Completar datos' }, { titulo: 'Validar' }, { titulo: 'Guardar' }, { titulo: 'Historial' }, { titulo: 'Avance' }], { y: 2.2, h: 2.8 });
    s = L.diapo(d, 'Pantalla real', 'Captura de la aplicación en funcionamiento.');
    L.imagen(d, s, CAP('gestion-04-detalle-actividades'), { x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, alt: 'Detalle del proyecto con actividades' });
    await L.cierre(d, { hecho: ['Caso de uso descrito con flujos', 'Pantalla real en funcionamiento'], pendiente: ['Alinear porcentaje de avance con el cronograma del curso'], notas: 'Cierre práctica 5.' });
  } };

// ===================================================================== 6
DECKS[6] = { titulo: 'Verificación de flujos y repositorio', slug: 'flujos-repositorio', icon: 'FaCodeBranch', sub: 'Funciona, se maneja el error y está versionado',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 6. Evidencia de que los flujos funcionan.' });
    let s = L.diapo(d, 'Portal público', 'Pantallas reales del portal.');
    L.rejillaImagenes(d, s, [{ ruta: CAP('portal-01-inicio'), leyenda: 'Inicio' }, { ruta: CAP('portal-02-mapa-cusco'), leyenda: 'Mapa de Cusco' }, { ruta: CAP('portal-03-consulta-dni'), leyenda: 'Consulta de DNI' }], { cols: 3 });
    s = L.diapo(d, 'Manejo de errores', 'Un DNI inválido muestra un mensaje claro en vez de fallar.');
    L.imagen(d, s, CAP('portal-04-dni-invalido'), { x: MX, y: 1.6, w: 7.6, h: 5.2, alt: 'DNI inválido' });
    await L.tarjetas(d, s, [{ icon: 'FaExclamationCircle', titulo: 'Validación', texto: 'Mensaje junto al campo.' }, { icon: 'FaUniversalAccess', titulo: 'Accesible', texto: 'Anunciado a lectores de pantalla.', color: HEX.verde }], { x: 8.6, y: 1.7, w: 4.1, h: 4.9, cols: 1 });
    s = L.diapo(d, 'Sistema de gestión', 'Tablero, proyectos y reportes.');
    L.rejillaImagenes(d, s, [{ ruta: CAP('gestion-01-tablero'), leyenda: 'Tablero' }, { ruta: CAP('gestion-02-proyectos'), leyenda: 'Proyectos' }, { ruta: CAP('gestion-07-reporte-retrasos'), leyenda: 'Reporte de retrasos' }], { cols: 3 });
    s = L.diapo(d, 'Control de versiones', 'Repositorio Git con el historial real.');
    L.cifras(d, s, [{ valor: R.commits, label: 'commits' }], { x: 3.9, y: 2.3, w: 5.5, h: 3.0 });
    await L.cierre(d, { hecho: ['Flujos principales verificados', 'Errores controlados', 'Repositorio Git local'], pendiente: ['Publicar en GitHub: URL por completar'], notas: 'Cierre práctica 6.' });
  } };

// ===================================================================== 7
DECKS[7] = { titulo: 'Pruebas unitarias y de integración', slug: 'pruebas-unitarias', icon: 'FaVial', sub: 'Qué se probó y con qué cobertura',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 7. Pruebas unitarias e integración con cobertura medida.' });
    let s = L.diapo(d, 'Pruebas en cifras', 'Ejecución real con Vitest, incluidas las pruebas contra MySQL 8.4 en Docker.');
    L.cifras(d, s, [{ valor: P.vitest, label: 'Vitest aprobadas' }, { valor: P.vitest_fallidas, label: 'fallidas', color: HEX.verde }, { valor: P.vitest_omitidas, label: 'omitidas', color: HEX.ambar }], { y: 2.2, h: 3.0 });
    s = L.diapo(d, 'Cobertura de código', 'Umbrales exigidos: 85 / 75 / 80 / 85 %.');
    s.addChart(d.pres.charts.BAR, [{ name: 'Cobertura %', labels: ['Sentencias', 'Ramas', 'Funciones', 'Líneas'], values: [COB.statements, COB.branches, COB.functions, COB.lines] }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, barDir: 'col', chartColors: [HEX.rojo], showValue: true, dataLabelPosition: 'outEnd', showLegend: false, valAxisMaxVal: 100, valAxisMinVal: 0 }));
    s = L.diapo(d, 'Uso de IA y defecto DEF-13', 'La IA propuso pruebas; cada una se ejecutó. Se halló que una prueba dependía de la fecha actual (DEF-13) y se corrigió fijando la fecha.');
    L.dosColumnas(d, s, { titulo: 'La IA ayudó a', items: ['Proponer escenarios', 'Escribir pruebas'], color: HEX.azul }, { titulo: 'Se verificó', items: ['Todo se ejecutó', 'DEF-13 corregido'], color: HEX.verde });
    await L.cierre(d, { hecho: [`${P.vitest} pruebas Vitest aprobadas`, 'Cobertura sobre los umbrales'], pendiente: ['Repetir las pruebas de MySQL en producción'], notas: 'Cierre práctica 7.' });
  } };

// ===================================================================== 8
DECKS[8] = { titulo: 'Automatización con Selenium', slug: 'selenium', icon: 'FaRobot', sub: 'Un recorrido real con capturas',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 8. Selenium WebDriver con Edge.' });
    let s = L.diapo(d, 'Flujo automatizado', 'Cinco pasos con captura en cada uno.');
    L.flujo(d, s, [{ titulo: 'Tablero' }, { titulo: 'Crear proyecto' }, { titulo: 'Ver en lista' }, { titulo: 'Registrar actividad' }, { titulo: 'Historial' }], { y: 2.2, h: 2.8 });
    s = L.diapo(d, 'Capturas del recorrido', 'Imágenes reales generadas por la prueba.');
    L.rejillaImagenes(d, s, [{ ruta: CAP('selenium-01-tablero'), leyenda: 'Tablero' }, { ruta: CAP('selenium-02-formulario-proyecto'), leyenda: 'Formulario' }, { ruta: CAP('selenium-03-proyecto-en-lista'), leyenda: 'En la lista' }, { ruta: CAP('selenium-04-actividad-registrada'), leyenda: 'Actividad' }, { ruta: CAP('selenium-05-historial-avance'), leyenda: 'Historial' }, { ruta: CAP('selenium-06-error-codigo-duplicado'), leyenda: 'Error: código duplicado' }], { cols: 3 });
    s = L.diapo(d, 'Resultado', 'Cinco de cinco pasos aprobados.');
    L.cifras(d, s, [{ valor: `${P.selenium}/5`, label: 'pasos aprobados' }], { x: 3.9, y: 2.3, w: 5.5, h: 3.0 });
    await L.cierre(d, { hecho: ['Recorrido completo', 'Capturas como evidencia'], pendiente: ['Solo Edge; falta Firefox'], notas: 'Cierre práctica 8.' });
  } };

// ===================================================================== 9
DECKS[9] = { titulo: 'Gestión de casos de prueba', slug: 'gestion-casos', icon: 'FaTable', sub: 'Libro de casos y trazabilidad',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 9. Libro Excel de casos.' });
    let s = L.diapo(d, 'Casos por suite', 'Distribución real de los casos.');
    s.addChart(d.pres.charts.BAR, [{ name: 'Casos', labels: R.por_suite.map((x) => x.nombre), values: R.por_suite.map((x) => x.casos) }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, barDir: 'bar', chartColors: [HEX.rojo], showValue: true, dataLabelPosition: 'outEnd', showLegend: false, catAxisOrientation: 'maxMin' }));
    s = L.diapo(d, 'Casos por tipo', 'Funcionales, valores límite, seguridad, accesibilidad…');
    s.addChart(d.pres.charts.DOUGHNUT, [{ name: 'Tipos', labels: R.por_tipo.map((x) => x.nombre), values: R.por_tipo.map((x) => x.casos) }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, showPercent: false, showValue: true, showLegend: true, legendPos: 'r', chartColors: [HEX.rojo, HEX.ambar, HEX.verde, HEX.azul, HEX.teal, HEX.gris, '7F1D1D', 'A16207'] }));
    s = L.diapo(d, 'Regla de estado', 'El estado de cada caso se calcula desde los reportes reales de ejecución, no se escribe a mano.');
    L.flujo(d, s, [{ titulo: 'Se ejecuta la prueba' }, { titulo: 'Se lee el reporte' }, { titulo: 'Se asigna estado' }], { y: 2.2, h: 2.6 });
    await L.cierre(d, { hecho: [`${T.total} casos con trazabilidad`, 'Estado calculado'], pendiente: ['Sin TestLink/Testomat: se usó Excel'], notas: 'Cierre práctica 9.' });
  } };

// ===================================================================== 10
DECKS[10] = { titulo: 'Ejecución y defectos', slug: 'ejecucion-defectos', icon: 'FaBug', sub: 'Resultados reales y defectos hallados',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 10. Resultados de ejecución y registro de defectos.' });
    let s = L.diapo(d, 'Resultado de la ejecución', `${T.aprobado} de ${T.total} casos aprobados; ${T.no_ejecutado} no se pudieron ejecutar y se declaran.`);
    L.cifras(d, s, [{ valor: T.aprobado, label: 'aprobados', color: HEX.verde }, { valor: T.fallido, label: 'fallidos' }, { valor: T.no_ejecutado, label: 'no ejecutados', color: HEX.ambar }, { valor: fmt(T.pct_ejec) + ' %', label: 'ejecutado' }], { y: 2.2, h: 3.0 });
    s = L.diapo(d, 'Resultados por suite', 'Aprobados frente a no ejecutados por suite.');
    s.addChart(d.pres.charts.BAR, [{ name: 'Aprobados', labels: R.por_suite.map((x) => x.nombre), values: R.por_suite.map((x) => x.aprobados) }, { name: 'No ejecutados', labels: R.por_suite.map((x) => x.nombre), values: R.por_suite.map((x) => x.no_ejecutados) }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, barDir: 'bar', barGrouping: 'stacked', chartColors: [HEX.verde, HEX.ambar], showLegend: true, legendPos: 'b', catAxisOrientation: 'maxMin' }));
    s = L.diapo(d, 'Lighthouse', 'Auditorías reales sobre portal y gestión.');
    L.tabla(d, s, ['Página', 'Rendimiento', 'Accesibilidad', 'Buenas prácticas', 'SEO'], R.lighthouse.map((l) => [l.pagina, l.rendimiento, l.accesibilidad, l.buenas_practicas, l.seo]), [3.6, 2.2, 2.2, 2.4, 1.7], { fontSize: 16, filaAlto: 0.6 });
    s = L.diapo(d, 'Defectos por severidad', `${R.defectos_total} defectos, todos corregidos.`);
    s.addChart(d.pres.charts.DOUGHNUT, [{ name: 'Severidad', labels: Object.keys(R.severidad), values: Object.values(R.severidad) }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, showValue: true, showLegend: true, legendPos: 'r', chartColors: ['7F1D1D', HEX.rojo, HEX.ambar, HEX.gris] }));
    s = L.diapo(d, 'Defectos destacados', 'DEF-14, DEF-15 y DEF-19 se hallaron al revisar la propia evidencia.');
    L.tabla(d, s, ['ID', 'Título', 'Severidad'], R.defectos.filter((x) => ['DEF-01', 'DEF-03', 'DEF-15', 'DEF-18'].includes(x.id)).map((x) => [x.id, x.titulo, x.severidad]), [1.4, 8.6, 2.2], { fontSize: 16, filaAlto: 0.75 });
    await L.cierre(d, { hecho: [`${T.aprobado}/${T.total} casos aprobados`, 'Lighthouse alto en accesibilidad, buenas prácticas y SEO'], pendiente: [`${T.no_ejecutado} caso sin ejecutar: lector de pantalla (manual)`], notas: 'Cierre práctica 10.' });
  } };

// ===================================================================== 11
DECKS[11] = { titulo: 'Informe de calidad', slug: 'informe-calidad', icon: 'FaClipboardCheck', sub: 'Estado, cobertura y recomendaciones',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 11. Informe final de calidad.' });
    let s = L.diapo(d, 'Estado por módulo', 'Casos aprobados frente a total en cada módulo.');
    L.tabla(d, s, ['Módulo', 'Casos', 'Aprobados', 'No ejecutados'], R.por_modulo.map((m) => [m.nombre, m.casos, m.aprobados, m.no_ejecutados]), [6.0, 1.8, 2.2, 2.2], { fontSize: 16, filaAlto: 0.58 });
    s = L.diapo(d, 'Cumplimiento de requisitos', 'Un requisito está verificado si todos sus casos aprobaron.');
    L.cifras(d, s, [{ valor: R.rq.filter((r) => r.verificado).length, label: 'requisitos verificados', color: HEX.verde }, { valor: R.rq.filter((r) => !r.verificado).length, label: 'con casos sin ejecutar', color: HEX.ambar }], { y: 2.2, h: 3.0 });
    s = L.diapo(d, 'Riesgos abiertos', 'Lo que sigue pendiente.');
    L.tabla(d, s, ['ID', 'Tipo', 'Nivel'], R.riesgos.map((r) => [r.id, r.tipo, r.nivel]), [1.5, 5, 2.5], { fontSize: 16, filaAlto: 0.58 });
    await L.cierre(d, { titulo: 'Evaluación y recomendaciones', hecho: ['Cobertura y pruebas sobre umbrales', 'Defectos corregidos'], pendiente: ['Repetir MySQL y la carga en producción', 'Agregar autenticación a la API', 'Prueba manual con lector de pantalla'], notas: 'Recomendaciones.' });
  } };

// ===================================================================== 12
DECKS[12] = { titulo: 'Refactorización y pruebas', slug: 'refactorizacion', icon: 'FaWrench', sub: 'Mejorar el código sin cambiar su comportamiento',
  async build(d) {
    await L.portada(d, { subtitulo: this.sub, icon: this.icon, notas: 'Práctica 12. Refactorización con la suite en verde antes y después.' });
    const a = R.metricas_codigo.antes, z = R.metricas_codigo.despues;
    let s = L.diapo(d, 'Hallazgos iniciales', 'Medición con ESLint y jscpd antes de refactorizar.');
    L.cifras(d, s, [{ valor: a.advertencias.complexity, label: 'funciones complejas' }, { valor: a.advertencias['max-lines-per-function'], label: 'funciones largas' }, { valor: a.advertencias['max-lines'], label: 'archivos largos' }, { valor: fmt(a.dup.porcentaje.toFixed(2)) + ' %', label: 'duplicación' }], { y: 2.2, h: 3.0 });
    s = L.diapo(d, 'Doce refactorizaciones', 'Agrupadas por principio.');
    await L.tarjetas(d, s, [{ icon: 'FaClone', titulo: 'DRY · R1–R3', texto: 'Duplicidad de patrones.' }, { icon: 'FaCut', titulo: 'ISP · R4', texto: 'Interfaces por agregado.', color: HEX.teal }, { icon: 'FaExchangeAlt', titulo: 'LSP · R5', texto: 'Contrato común.', color: HEX.azul }, { icon: 'FaPlug', titulo: 'DIP · R6', texto: 'Pasarela inyectable.', color: HEX.ambar }, { icon: 'FaPlusSquare', titulo: 'OCP · R7, R10', texto: 'Reportes y manejadores.', color: HEX.verde }, { icon: 'FaPuzzlePiece', titulo: 'SRP · R8, R9, R11', texto: 'Pestañas y validaciones.', color: HEX.gris }], { y: 1.7, h: 4.9 });
    s = L.diapo(d, 'Complejidad antes y después', 'Advertencias de las mismas herramientas.');
    s.addChart(d.pres.charts.BAR, [{ name: 'Antes', labels: ['Complejidad', 'Funciones largas', 'Archivos largos'], values: [a.advertencias.complexity, a.advertencias['max-lines-per-function'], a.advertencias['max-lines']] }, { name: 'Después', labels: ['Complejidad', 'Funciones largas', 'Archivos largos'], values: [z.advertencias.complexity, z.advertencias['max-lines-per-function'], z.advertencias['max-lines']] }], L.estiloGrafico({ x: MX, y: 1.6, w: W - 2 * MX, h: 5.2, barDir: 'col', chartColors: [HEX.gris, HEX.rojo], showValue: true, dataLabelPosition: 'outEnd', showLegend: true, legendPos: 'b' }));
    s = L.diapo(d, 'Lo que NO bajó', 'Se informa tal cual: las funciones largas siguen siendo componentes de React con mucho marcado.');
    await L.aviso(d, s, { titulo: 'Funciones largas: 21 → 20', texto: 'Casi sin cambio. El logro real fue bajar la complejidad del reducer y del cliente de la API, y dividir dos archivos de más de 450 líneas.' });
    s = L.diapo(d, 'Pruebas antes y después', 'No se cambió ninguna aserción para que pasara.');
    L.cifras(d, s, [{ valor: '171', label: 'Vitest antes' }, { valor: P.vitest, label: 'Vitest después', color: HEX.verde }, { valor: '0', label: 'fallidas', color: HEX.verde }], { y: 2.2, h: 3.0 });
    await L.cierre(d, { hecho: ['12 refactorizaciones con la suite en verde', 'Comportamiento intacto'], pendiente: ['PeruMapVector y otros sin pruebas finas: no se tocaron'], notas: 'Cierre práctica 12.' });
  } };

// ===================================================================== main
async function main() {
  fs.mkdirSync(SALIDA, { recursive: true });
  const solo = process.argv[2] ? [Number(process.argv[2])] : Object.keys(DECKS).map(Number);
  for (const n of solo) {
    const def = DECKS[n];
    const d = L.nuevoDeck(pptxgen, n, def.titulo);
    d.titulo = def.titulo;
    await def.build.call(def, d);
    const nombre = path.join(SALIDA, `Practica-${String(n).padStart(2, '0')}-${def.slug}.pptx`);
    await d.pres.writeFile({ fileName: nombre });
    await applyTheme(nombre, L.THEME);
    console.log('OK', nombre);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
