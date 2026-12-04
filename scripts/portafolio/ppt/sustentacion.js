// Presentación de sustentación: desarrollo y pruebas de FONCODES (10 diapositivas).
// Cifras tomadas de las ejecuciones reales guardadas en docs/practicas/evidencias.
const path = require('path');
const pptxgen = require('pptxgenjs');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const EV = path.join(ROOT, 'docs', 'practicas', 'evidencias');
const FOTO = process.env.FOTO_PORTADA;
const OUT = path.join(ROOT, 'docs', 'Sustentacion-FONCODES-Calidad-y-Pruebas.pptx');

const C = { rojo: '9E1B1F', tinta: '1F2430', gris: '5B6270', claro: 'F7F4EF', linea: 'D9D3C7', oro: 'C98A1B', verde: '1F7A57', blanco: 'FFFFFF', codigo: '171B24' };
const H = 'Cambria', B = 'Calibri';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.title = 'Desarrollo y Pruebas de Calidad de Software - Página Web FONCODES';
pres.author = 'Equipo FONCODES';

let n = 0;
function base(titulo, subtitulo, nota) {
  const s = pres.addSlide();
  n += 1;
  s.background = { color: C.claro };
  s.addText(titulo, { x: 0.5, y: 0.28, w: 9, h: 0.55, fontFace: H, fontSize: 26, bold: true, color: C.tinta, margin: 0, isTextBox: true });
  if (subtitulo) s.addText(subtitulo, { x: 0.5, y: 0.83, w: 9, h: 0.3, fontFace: B, fontSize: 13, color: C.gris, margin: 0, isTextBox: true });
  s.addText(`FONCODES · Calidad y Pruebas de Software   ${n}`, { x: 0.5, y: 5.3, w: 9, h: 0.22, fontFace: B, fontSize: 9, color: C.gris, align: 'right', margin: 0, isTextBox: true });
  if (nota) s.addNotes(nota);
  return s;
}
const puntos = (arr) => arr.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6 } }));
function caja(s, x, y, w, h, fill, line) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: line || fill, width: 0.75 } });
}
function cifra(s, x, y, w, valor, etiqueta, color) {
  s.addText(valor, { x, y, w, h: 0.6, fontFace: H, fontSize: 34, bold: true, color: color || C.rojo, margin: 0, isTextBox: true });
  s.addText(etiqueta, { x, y: y + 0.6, w, h: 0.4, fontFace: B, fontSize: 11, color: C.gris, margin: 0, isTextBox: true, valign: 'top' });
}
function codigo(s, x, y, w, h, texto, size) {
  caja(s, x, y, w, h, C.codigo);
  s.addText(texto, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: h - 0.2, fontFace: 'Courier New', fontSize: size || 10, color: 'E8E6E1', margin: 0, valign: 'top', isTextBox: true });
}

// 1. Portada
{
  const s = pres.addSlide();
  n += 1;
  s.background = { color: C.rojo };
  if (FOTO) s.addImage({ path: FOTO, x: 5.7, y: 0, w: 4.3, h: 5.625, sizing: { type: 'cover', w: 4.3, h: 5.625 } });
  s.addText('Imagen referencial', { x: 7.9, y: 5.25, w: 2, h: 0.25, fontFace: B, fontSize: 9, color: C.blanco, align: 'right', margin: 0, isTextBox: true });
  s.addText('Desarrollo y Pruebas de Calidad de Software', { x: 0.5, y: 0.6, w: 5, h: 1.6, fontFace: H, fontSize: 30, bold: true, color: C.blanco, margin: 0, valign: 'top', isTextBox: true });
  s.addText('Página web FONCODES', { x: 0.5, y: 2.2, w: 5, h: 0.5, fontFace: H, fontSize: 20, color: 'F3D9A6', margin: 0, isTextBox: true });
  s.addText([
    { text: 'Curso: ', options: { bold: true } }, { text: 'Calidad y Pruebas de Software', options: { breakLine: true } },
    { text: 'Docente: ', options: { bold: true } }, { text: 'Ing. Roberth Roy Saavedra Jiménez', options: { breakLine: true } },
    { text: 'Entorno: ', options: { bold: true } }, { text: 'Visual Studio Code', options: { breakLine: true } },
    { text: 'Integrantes: ', options: { bold: true } }, { text: '[Completar con los nombres del grupo]', options: { breakLine: true } },
    { text: 'Fecha: ', options: { bold: true } }, { text: '[Completar]' },
  ], { x: 0.5, y: 3.0, w: 5, h: 1.9, fontFace: B, fontSize: 13, color: C.blanco, margin: 0, valign: 'top', paraSpaceAfter: 5, isTextBox: true });
  s.addNotes('Presentar al grupo y el objetivo: explicar cómo se planificaron, ejecutaron y documentaron las cinco pruebas.');
}

// 2. Proyecto y arquitectura
{
  const s = base('El proyecto: portal y sistema de gestión', 'Qué se construyó y cómo se organiza', 'Mencionar que el portal es público y que el sistema de gestión exige iniciar sesión con roles.');
  s.addText('Propósito', { x: 0.5, y: 1.3, w: 4.2, h: 0.3, fontFace: H, fontSize: 15, bold: true, color: C.rojo, margin: 0, isTextBox: true });
  s.addText(puntos([
    'Difundir los programas Haku Wiñay, Agua Más y Mi Abrigo.',
    'Mostrar las obras en un mapa con vista previa y ficha.',
    'Consulta ciudadana por DNI, núcleos ejecutores, mesa de partes y preguntas.',
    'Sistema de gestión: proyectos, actividades, presupuesto y evidencias.',
  ]), { x: 0.5, y: 1.65, w: 4.2, h: 2.4, fontFace: B, fontSize: 13, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  // diagrama
  const cajas = [['Navegador', 'React 19 · TypeScript · Vite'], ['Nginx (Docker)', 'Proxy, CSP y límite de peticiones'], ['API Express 5', 'Roles, validación, auditoría'], ['MySQL 8.4', 'Datos y papelera']];
  cajas.forEach((c, i) => {
    const y = 1.3 + i * 0.95;
    caja(s, 5.2, y, 4.3, 0.7, C.blanco, C.linea);
    s.addText(c[0], { x: 5.35, y: y + 0.06, w: 4.0, h: 0.28, fontFace: B, fontSize: 13, bold: true, color: C.tinta, margin: 0, isTextBox: true });
    s.addText(c[1], { x: 5.35, y: y + 0.36, w: 4.0, h: 0.26, fontFace: B, fontSize: 11, color: C.gris, margin: 0, isTextBox: true });
    if (i < 3) s.addText('▼', { x: 7.2, y: y + 0.7, w: 0.3, h: 0.25, fontFace: B, fontSize: 10, color: C.rojo, align: 'center', margin: 0, isTextBox: true });
  });
  s.addText('Flujo de trabajo en Visual Studio Code: código, pruebas y Docker desde el mismo proyecto (carpetas src, server, bdd, selenium, java-tests y jmeter).', { x: 0.5, y: 4.1, w: 4.4, h: 0.9, fontFace: B, fontSize: 12, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 3. Estrategia QA
{
  const s = base('Estrategia de calidad: cinco pruebas, cinco capas', 'Cada herramienta responde a una pregunta distinta', 'Insistir en que las herramientas se complementan: ninguna reemplaza a otra.');
  const enc = (t) => ({ text: t, options: { bold: true, color: C.blanco, fill: { color: C.rojo }, fontFace: B, fontSize: 12 } });
  const f = (a, b, c, d) => [a, b, c, d].map((t, i) => ({ text: t, options: { fontFace: B, fontSize: 11, color: C.tinta, bold: i === 0, fill: { color: C.blanco } } }));
  s.addTable([
    [enc('Herramienta'), enc('Capa'), enc('Qué valida'), enc('Resultado real')],
    f('JUnit', 'Unitaria', 'Reglas de negocio de la gestión (avance, presupuesto, estados)', '35 pruebas, 0 fallos'),
    f('Cucumber', 'Aceptación (BDD)', 'Comportamiento descrito en Gherkin en español', '9 escenarios (JS), 22 (JVM), 0 fallos'),
    f('Selenium', 'Funcional E2E', 'Flujo completo en un navegador real (Edge)', '5 de 5 pasos aprobados'),
    f('TestLink', 'Gestión de pruebas', 'Plan, casos y trazabilidad', '47 casos en XML; sin importar aún'),
    f('JMeter', 'Rendimiento', 'Carga y estrés con usuarios simultáneos', '0 % de errores hasta 200 usuarios'),
  ], { x: 0.5, y: 1.3, w: 9, colW: [1.4, 1.8, 3.4, 2.4], rowH: 0.52, border: { type: 'solid', color: C.linea, pt: 0.75 }, valign: 'middle' });
  s.addText('Además: Vitest (305 pruebas, con MySQL real), Playwright (22), axe y Lighthouse para accesibilidad y rendimiento.', { x: 0.5, y: 4.6, w: 9, h: 0.5, fontFace: B, fontSize: 12, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 4. JUnit
{
  const s = base('Prueba 1 · JUnit', 'Pruebas unitarias de la lógica de gestión (Java)', 'Mostrar que cada método prueba una sola regla, con un nombre que se lee como una frase.');
  s.addText(puntos([
    'Objetivo: comprobar cada regla de negocio por separado y en milisegundos.',
    'Qué se valida: estado de actividades, avance, presupuesto, situación del proyecto y validación de datos.',
    'Beneficio: un cambio que rompa una regla se detecta antes de llegar al navegador.',
  ]), { x: 0.5, y: 1.3, w: 4.4, h: 2.3, fontFace: B, fontSize: 13, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  cifra(s, 0.5, 3.75, 2.0, '35', 'pruebas unitarias aprobadas');
  cifra(s, 2.7, 3.75, 2.2, '0', 'fallos ni errores', C.verde);
  codigo(s, 5.2, 1.3, 4.3, 3.2,
    '@Test\n@DisplayName("una actividad vencida sin\n  completar está retrasada")\nvoid vencida() {\n  Actividad a = actividad(\n    "2026-08-01", "2026-10-01", 80);\n  assertEquals(RETRASADA,\n    ServicioGestion.estadoActividad(a, HOY));\n}', 11);
  s.addText('Ejecución: ./mvnw test dentro de java-tests', { x: 5.2, y: 4.6, w: 4.3, h: 0.3, fontFace: B, fontSize: 11, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 5. Cucumber
{
  const s = base('Prueba 2 · Cucumber (BDD)', 'Requisitos escritos como escenarios Dado, Cuando, Entonces', 'Los escenarios están en español y los entiende quien no programa. Cada paso se conecta con código.');
  s.addText(puntos([
    'Gherkin describe lo que ve y hace el usuario, sin detalles técnicos.',
    'Cada escenario se vuelve una prueba automática y un criterio de aceptación.',
    'Se ejecuta de dos formas: sobre el sistema real (JS) y sobre la lógica (JVM).',
  ]), { x: 0.5, y: 1.3, w: 4.2, h: 2.4, fontFace: B, fontSize: 13, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  cifra(s, 0.5, 3.75, 1.4, '9', 'escenarios JS');
  cifra(s, 2.0, 3.75, 1.4, '22', 'escenarios JVM');
  cifra(s, 3.5, 3.75, 1.4, '0', 'fallos', C.verde);
  codigo(s, 5.0, 1.3, 4.5, 3.4,
    'Escenario: Consultar un beneficiario\n  con DNI válido\n  Dado que abro el portal público\n  Cuando consulto el DNI "45812903"\n    desde el inicio\n  Entonces veo al beneficiario\n    "Quispe Huamán"\n\nEscenario: DNI inválido\n  Cuando verifico el DNI "1234567"\n  Entonces veo "Longitud inválida"', 11);
  s.addText('Ejecución: npm run bdd', { x: 5.0, y: 4.75, w: 4.5, h: 0.3, fontFace: B, fontSize: 11, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 6. Selenium
{
  const s = base('Prueba 3 · Selenium', 'Flujo principal de punta a punta en Microsoft Edge', 'Se usa Selenium WebDriver 4.51 con esperas explícitas. Los datos de prueba son ficticios.');
  const pasos = ['Abrir el tablero', 'Registrar proyecto', 'Registrar actividad', 'Cambiar avance a 40 %', 'Rechazar código duplicado'];
  pasos.forEach((p, i) => {
    const x = 0.5 + i * 1.82;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 1.7, h: 0.85, fill: { color: C.blanco }, line: { color: C.rojo, width: 1.25 } });
    s.addText(`${i + 1}. ${p}`, { x: x + 0.08, y: 1.3, w: 1.54, h: 0.85, fontFace: B, fontSize: 12, bold: true, color: C.tinta, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
  });
  s.addText(puntos([
    'Selectores por id y por nombre accesible; sin pausas fijas.',
    'Valida navegación, formularios, botones y el mensaje de error.',
    'Resultado: 5 de 5 pasos aprobados, con captura de cada uno.',
  ]), { x: 0.5, y: 2.45, w: 4.3, h: 2.2, fontFace: B, fontSize: 13, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  s.addImage({ path: path.join(EV, 'capturas', 'selenium-06-error-codigo-duplicado.png'), x: 5.1, y: 2.4, w: 4.4, h: 2.55, sizing: { type: 'contain', w: 4.4, h: 2.55 } });
  s.addText('Ejecución: npm run selenium', { x: 0.5, y: 4.7, w: 4.3, h: 0.3, fontFace: B, fontSize: 11, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 7. TestLink
{
  const s = base('Prueba 4 · TestLink', 'Gestión de plan, casos y trazabilidad', 'Ser claros: el archivo está listo para importar, pero no se importó ni se ejecutó dentro de TestLink.');
  s.addText(puntos([
    'Plan de pruebas con 47 casos preparados en un XML de importación.',
    'Cada caso enlaza con una historia de usuario y su criterio de aceptación.',
    'Estados de ejecución: Pasado, Fallado, Bloqueado y No ejecutado.',
    'Métricas: avance por suite y porcentaje aprobado.',
  ]), { x: 0.5, y: 1.3, w: 4.5, h: 2.6, fontFace: B, fontSize: 13, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  caja(s, 5.3, 1.3, 4.2, 1.9, 'FBF1DC', C.oro);
  s.addText([
    { text: 'Estado real', options: { bold: true, breakLine: true, fontFace: H, fontSize: 15, color: C.tinta } },
    { text: 'El XML (docs/practicas/testlink) está listo para importar. No se instaló TestLink ni se registró ninguna ejecución en él; los resultados de cada caso se guardaron en el libro de Excel.', options: { fontFace: B, fontSize: 12, color: C.tinta } },
  ], { x: 5.45, y: 1.4, w: 3.9, h: 2.0, margin: 0, valign: 'top', paraSpaceAfter: 6, isTextBox: true });
  const est = [['Pasado', C.verde], ['Fallado', C.rojo], ['Bloqueado', C.oro], ['No ejecutado', C.gris]];
  est.forEach((e, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.3 + i * 1.07, y: 3.8, w: 1.0, h: 0.4, rectRadius: 0.08, fill: { color: e[1] }, line: { color: e[1] } });
    s.addText(e[0], { x: 5.3 + i * 1.07, y: 3.8, w: 1.0, h: 0.4, fontFace: B, fontSize: 10, bold: true, color: C.blanco, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
  });
  s.addText('Siguiente paso: importar el XML en una instancia de TestLink y ejecutar el plan.', { x: 0.5, y: 4.4, w: 9, h: 0.4, fontFace: B, fontSize: 12, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 8. JMeter
{
  const s = base('Prueba 5 · JMeter', 'Carga y estrés sobre la API y la página', 'Aclarar los límites: API en memoria, JMeter y servidor en la misma computadora, sin medir MySQL.');
  const enc = (t) => ({ text: t, options: { bold: true, color: C.blanco, fill: { color: C.rojo }, fontFace: B, fontSize: 11 } });
  const f = (arr) => arr.map((t, i) => ({ text: t, options: { fontFace: B, fontSize: 11, color: C.tinta, bold: i === 0, fill: { color: C.blanco } } }));
  s.addTable([
    [enc('Escenario'), enc('Usuarios'), enc('Peticiones'), enc('Errores'), enc('Promedio'), enc('p95')],
    f(['API normal', '50', '6.000', '0 %', '9,4 ms', '14 ms']),
    f(['API estrés', '200', '18.000', '0 %', '14,1 ms', '40 ms']),
    f(['Página web', '100', '6.000', '0 %', '165 ms*', '391 ms*']),
  ], { x: 0.5, y: 1.3, w: 5.2, colW: [1.1, 0.8, 0.9, 0.7, 0.9, 0.8], rowH: 0.4, border: { type: 'solid', color: C.linea, pt: 0.75 }, valign: 'middle' });
  s.addText('* tiempo de una visita completa (HTML y 5 recursos)', { x: 0.5, y: 3.0, w: 5.2, h: 0.25, fontFace: B, fontSize: 9, color: C.gris, margin: 0, isTextBox: true });
  s.addText(puntos([
    'Hasta 464 peticiones por segundo sin errores.',
    'No se halló el punto de ruptura.',
    'Límite: la API usó datos en memoria y todo corrió en una sola computadora; MySQL no se midió.',
  ]), { x: 0.5, y: 3.3, w: 5.2, h: 1.8, fontFace: B, fontSize: 12, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  s.addImage({ path: path.join(EV, 'jmeter', 'grafico-resumen.png'), x: 5.95, y: 1.3, w: 3.55, h: 3.5, sizing: { type: 'contain', w: 3.55, h: 3.5 } });
}

// 9. VS Code y flujo
{
  const s = base('Flujo de trabajo en Visual Studio Code', 'Un solo proyecto, un comando por prueba', 'Mostrar el explorador de VS Code y ejecutar un comando de cada fila.');
  codigo(s, 0.5, 1.3, 3.6, 3.4,
    'foncodes-pro/\n├─ src/        interfaz React\n├─ server/     API Express\n├─ database/   esquema y datos\n├─ bdd/        Cucumber JS\n├─ selenium/   prueba E2E\n├─ java-tests/ JUnit y Cucumber\n├─ jmeter/     planes de carga\n├─ docs/       evidencias\n└─ docker/     contenedores', 11);
  const enc = (t) => ({ text: t, options: { bold: true, color: C.blanco, fill: { color: C.rojo }, fontFace: B, fontSize: 11 } });
  const f = (a, b) => [a, b].map((t, i) => ({ text: t, options: { fontFace: i ? 'Courier New' : B, fontSize: 10.5, color: C.tinta, bold: i === 0, fill: { color: C.blanco } } }));
  s.addTable([
    [enc('Prueba'), enc('Comando')],
    f('Unitarias (Vitest)', 'npm test'),
    f('JUnit', './mvnw test'),
    f('Cucumber', 'npm run bdd'),
    f('Selenium', 'npm run selenium'),
    f('Navegador (Playwright)', 'npm run e2e'),
    f('MySQL real', 'npm run test:db'),
    f('JMeter', 'jmeter -n -t plan-carga.jmx'),
  ], { x: 4.4, y: 1.3, w: 5.1, colW: [2.0, 3.1], rowH: 0.38, border: { type: 'solid', color: C.linea, pt: 0.75 }, valign: 'middle' });
  s.addText('Trazabilidad: historia → criterio → caso → evidencia guardada en docs/practicas/evidencias.', { x: 4.4, y: 4.4, w: 5.1, h: 0.5, fontFace: B, fontSize: 11, italic: true, color: C.gris, margin: 0, isTextBox: true });
}

// 10. Conclusiones
{
  const s = base('Conclusiones y recomendaciones', 'Lo logrado y lo que sigue', 'Cerrar con honestidad: qué se demostró y qué falta.');
  s.addText('Logrado', { x: 0.5, y: 1.3, w: 4.3, h: 0.3, fontFace: H, fontSize: 15, bold: true, color: C.verde, margin: 0, isTextBox: true });
  s.addText(puntos([
    'Cada capa tiene su prueba y todas aprobaron: 35 JUnit, 9 y 22 escenarios Cucumber, 5 pasos Selenium.',
    'Las reglas críticas se detectan en milisegundos antes de llegar al usuario.',
    'La API y la página resistieron 200 y 100 usuarios sin errores.',
    'Se encontraron y corrigieron defectos reales, entre ellos de accesibilidad.',
  ]), { x: 0.5, y: 1.65, w: 4.3, h: 3.2, fontFace: B, fontSize: 12, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
  s.addText('Pendiente y recomendado', { x: 5.2, y: 1.3, w: 4.3, h: 0.3, fontFace: H, fontSize: 15, bold: true, color: C.rojo, margin: 0, isTextBox: true });
  s.addText(puntos([
    'Importar el XML en TestLink y ejecutar el plan.',
    'Repetir JMeter con MySQL real y en un servidor separado.',
    'Probar con un lector de pantalla (prueba manual).',
    'Integrar todas las pruebas en un flujo de integración continua.',
  ]), { x: 5.2, y: 1.65, w: 4.3, h: 3.2, fontFace: B, fontSize: 12, color: C.tinta, margin: 0, valign: 'top', isTextBox: true });
}

pres.writeFile({ fileName: OUT }).then((f) => console.log('OK', f));
