/**
 * Biblioteca de diseño para las presentaciones de las prácticas de campo (pptxgenjs).
 * Tema: rojo institucional dominante, grises cálidos de apoyo, ámbar como acento. Títulos en Cambria, texto en Calibri.
 */
const path = require('path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa');

const RAIZ = path.resolve(__dirname, '..', '..', '..');
const PRACT = path.join(RAIZ, 'docs', 'practicas');
const R = require(path.join(PRACT, 'datos', 'resumen.json'));

const THEME = {
  name: 'FONCODES Calidad',
  headFontFace: 'Cambria',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1C1917', lt1: 'FFFFFF', dk2: '991B1B', lt2: 'F5F5F4',
    accent1: '991B1B', accent2: 'D97706', accent3: '15803D', accent4: '1D4ED8', accent5: '78716C', accent6: '0F766E',
    hlink: '1D4ED8', folHlink: '78716C',
  },
};
const HEX = { rojo: '991B1B', oscuro: '1C1917', claro: 'F5F5F4', ambar: 'D97706', verde: '15803D', azul: '1D4ED8', gris: '78716C', teal: '0F766E', blanco: 'FFFFFF', borde: 'E7E5E4' };

const PROYECTO = 'Sistema de gestión y seguimiento de proyectos sociales de FONCODES';
const CURSO = 'Pruebas y Calidad de Software';
const W = 13.333;
const H = 7.5;
const MX = 0.6;

// ---------------------------------------------------------------- íconos
const cacheIconos = new Map();
async function icono(nombre, color = HEX.blanco) {
  const clave = nombre + color;
  if (cacheIconos.has(clave)) return cacheIconos.get(clave);
  const Comp = fa[nombre];
  if (!Comp) throw new Error(`Ícono inexistente: ${nombre}`);
  const svg = renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  const png = await sharp(Buffer.from(svg)).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const datos = 'image/png;base64,' + png.toString('base64');
  cacheIconos.set(clave, datos);
  return datos;
}

// ---------------------------------------------------------------- plantilla de deck
function nuevoDeck(pptxgen, numero, titulo) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = `Práctica de Campo ${numero} — ${titulo}`;
  pres.subject = CURSO;
  pres.author = 'Equipo del proyecto';
  pres.company = 'FONCODES';
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: 'PORTADA',
    background: { color: HEX.rojo },
    objects: [],
  });
  pres.defineSlideMaster({
    title: 'CONTENIDO',
    background: { color: HEX.blanco },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.4, w: W - 2 * MX, h: 0.95, fontFace: 'Cambria', fontSize: 34, bold: true, color: C.text1, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
      { text: { text: `FONCODES · Práctica de Campo ${numero} · ${CURSO}`, options: { x: MX, y: 7.05, w: 8, h: 0.3, fontSize: 11, color: C.accent5, fontFace: 'Calibri', margin: 0 } } },
    ],
    slideNumber: { x: W - MX - 0.8, y: 7.05, w: 0.8, h: 0.3, fontSize: 11, color: C.accent5, fontFace: 'Calibri', align: 'right' },
  });
  pres.defineSlideMaster({
    title: 'OSCURA',
    background: { color: HEX.oscuro },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.4, w: W - 2 * MX, h: 0.95, fontFace: 'Cambria', fontSize: 34, bold: true, color: C.background1, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
      { text: { text: `FONCODES · Práctica de Campo ${numero} · ${CURSO}`, options: { x: MX, y: 7.05, w: 8, h: 0.3, fontSize: 11, color: C.accent5, fontFace: 'Calibri', margin: 0 } } },
    ],
    slideNumber: { x: W - MX - 0.8, y: 7.05, w: 0.8, h: 0.3, fontSize: 11, color: C.accent5, fontFace: 'Calibri', align: 'right' },
  });
  pres.addSection({ title: `Práctica ${numero}` });
  return { pres, C, numero };
}

function diapo(d, titulo, notas, oscura = false) {
  const s = d.pres.addSlide({ masterName: oscura ? 'OSCURA' : 'CONTENIDO', sectionTitle: `Práctica ${d.numero}` });
  s.addText(titulo, { placeholder: 'title' });
  if (notas) s.addNotes(notas);
  return s;
}

// ---------------------------------------------------------------- portada
async function portada(d, { subtitulo, notas, icon = 'FaClipboardCheck' }) {
  const { pres, C, numero } = d;
  const s = pres.addSlide({ masterName: 'PORTADA', sectionTitle: `Práctica ${numero}` });
  // número grande a la derecha dentro de un círculo translúcido (motivo repetido en todas las portadas)
  s.addShape(pres.ShapeType.ellipse, { x: 8.6, y: 0.9, w: 4.9, h: 4.9, fill: { color: C.background1, transparency: 88 }, line: { type: 'none' }, objectName: 'Círculo grande' });
  s.addShape(pres.ShapeType.ellipse, { x: 9.2, y: 1.5, w: 3.7, h: 3.7, fill: { color: C.background1, transparency: 84 }, line: { type: 'none' }, objectName: 'Círculo interior' });
  s.addText(String(numero), { x: 9.2, y: 1.5, w: 3.7, h: 3.7, fontFace: 'Cambria', fontSize: 150, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Número de práctica' });
  s.addImage({ data: await icono(icon, HEX.blanco), x: 11.9, y: 0.7, w: 0.9, h: 0.9, objectName: 'Ícono de la práctica' });
  s.addText('PRÁCTICA DE CAMPO ' + numero, { x: MX + 0.2, y: 1.2, w: 7.6, h: 0.4, fontFace: 'Calibri', fontSize: 16, bold: true, charSpacing: 4, color: C.background1, margin: 0, isTextBox: true });
  s.addText(d.titulo, { x: MX + 0.2, y: 1.75, w: 7.7, h: 2.4, fontFace: 'Cambria', fontSize: 44, bold: true, color: C.background1, valign: 'top', margin: 0, isTextBox: true, objectName: 'Título' });
  s.addText(subtitulo, { x: MX + 0.2, y: 4.2, w: 7.6, h: 0.9, fontFace: 'Calibri', fontSize: 20, color: C.background1, valign: 'top', margin: 0, isTextBox: true });
  s.addText([
    { text: PROYECTO, options: { breakLine: true } },
    { text: `${CURSO}`, options: { breakLine: true } },
    { text: 'Integrantes: [completar]', options: { highlight: 'FDE047', color: C.text1 } },
  ], { x: MX + 0.2, y: 5.7, w: 9, h: 1.0, fontFace: 'Calibri', fontSize: 14, color: C.background1, valign: 'top', margin: 0, isTextBox: true, paraSpaceAfter: 2 });
  if (notas) s.addNotes(notas);
  return s;
}

// ---------------------------------------------------------------- componentes
/** Tarjetas con ícono en círculo, título y una línea. items: [{icon, titulo, texto, color}] */
async function tarjetas(d, s, items, { x = MX, y = 1.7, w = W - 2 * MX, h = 4.9, cols = 3, gap = 0.3, tamTexto = 18, tamTitulo = 18 } = {}) {
  const { pres, C } = d;
  const filas = Math.ceil(items.length / cols);
  const cw = (w - gap * (cols - 1)) / cols;
  const ch = Math.min((h - gap * (filas - 1)) / filas, 3.1);
  y += (h - (ch * filas + gap * (filas - 1))) / 2;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const cx = x + (i % cols) * (cw + gap);
    const cy = y + Math.floor(i / cols) * (ch + gap);
    s.addShape(pres.ShapeType.roundRect, { x: cx, y: cy, w: cw, h: ch, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `Tarjeta ${i + 1}` });
    const col = it.color || HEX.rojo;
    s.addShape(pres.ShapeType.ellipse, { x: cx + 0.25, y: cy + 0.25, w: 0.7, h: 0.7, fill: { color: col }, line: { type: 'none' }, objectName: `Círculo ${i + 1}` });
    if (it.icon) s.addImage({ data: await icono(it.icon, HEX.blanco), x: cx + 0.4, y: cy + 0.4, w: 0.4, h: 0.4, objectName: `Ícono ${i + 1}`, altText: it.titulo });
    s.addText(it.titulo, { x: cx + 1.1, y: cy + 0.2, w: cw - 1.3, h: 0.8, fontFace: 'Calibri', fontSize: tamTitulo, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
    if (it.texto) s.addText(it.texto, { x: cx + 0.25, y: cy + 1.1, w: cw - 0.5, h: ch - 1.25, fontFace: 'Calibri', fontSize: tamTexto, color: C.accent5, valign: 'top', margin: 0, isTextBox: true });
  }
}

/** Cifras grandes. stats: [{valor, label, color}] */
function cifras(d, s, stats, { x = MX, y = 2.2, w = W - 2 * MX, h = 2.6, oscura = false, tamValor = 58 } = {}) {
  const { pres, C } = d;
  const gap = 0.3;
  const cw = (w - gap * (stats.length - 1)) / stats.length;
  stats.forEach((st, i) => {
    const cx = x + i * (cw + gap);
    s.addShape(pres.ShapeType.roundRect, { x: cx, y, w: cw, h, rectRadius: 0.12, fill: { color: oscura ? C.text2 : C.background2, transparency: oscura ? 0 : 0 }, line: { type: 'none' }, objectName: `Cifra ${i + 1}` });
    s.addText(String(st.valor), { x: cx, y: y + 0.25, w: cw, h: h * 0.55, fontFace: 'Cambria', fontSize: tamValor, bold: true, color: st.color || (oscura ? C.background1 : C.accent1), align: 'center', valign: 'middle', margin: 0, isTextBox: true, fit: 'shrink' });
    s.addText(st.label, { x: cx + 0.15, y: y + h * 0.6, w: cw - 0.3, h: h * 0.35, fontFace: 'Calibri', fontSize: 18, color: oscura ? C.background2 : C.accent5, align: 'center', valign: 'top', margin: 0, isTextBox: true });
  });
}

/** Proceso numerado en fila. pasos: [{titulo, texto}] */
function flujo(d, s, pasos, { x = MX, y = 2.0, w = W - 2 * MX, h = 3.6, tamTexto = 16 } = {}) {
  const { pres, C } = d;
  const n = pasos.length;
  const gap = 0.32;
  const cw = (w - gap * (n - 1)) / n;
  pasos.forEach((p, i) => {
    const cx = x + i * (cw + gap);
    s.addShape(pres.ShapeType.roundRect, { x: cx, y: y + 0.45, w: cw, h: h - 0.45, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `Paso ${i + 1}` });
    s.addShape(pres.ShapeType.ellipse, { x: cx + cw / 2 - 0.4, y, w: 0.8, h: 0.8, fill: { color: C.accent1 }, line: { color: C.background1, width: 3 }, objectName: `Número ${i + 1}` });
    s.addText(String(i + 1), { x: cx + cw / 2 - 0.4, y, w: 0.8, h: 0.8, fontFace: 'Cambria', fontSize: 24, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText(p.titulo, { x: cx + 0.12, y: y + 0.95, w: cw - 0.24, h: 0.9, fontFace: 'Calibri', fontSize: 18, bold: true, color: C.text1, align: 'center', valign: 'top', margin: 0, isTextBox: true });
    if (p.texto) s.addText(p.texto, { x: cx + 0.15, y: y + 1.85, w: cw - 0.3, h: h - 2.1, fontFace: 'Calibri', fontSize: tamTexto, color: C.accent5, align: 'center', valign: 'top', margin: 0, isTextBox: true });
    if (i < n - 1) s.addShape(pres.ShapeType.rightArrow, { x: cx + cw + 0.03, y: y + 0.28, w: gap - 0.06, h: 0.24, fill: { color: C.accent5 }, line: { type: 'none' }, objectName: `Flecha ${i + 1}` });
  });
}

/** Dos columnas comparativas. izq/der: {titulo, items[], color} */
function dosColumnas(d, s, izq, der, { y = 1.7, h = 4.9, tam = 16 } = {}) {
  const { pres, C } = d;
  const cw = (W - 2 * MX - 0.4) / 2;
  [izq, der].forEach((col, i) => {
    const cx = MX + i * (cw + 0.4);
    s.addShape(pres.ShapeType.roundRect, { x: cx, y, w: cw, h, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `Columna ${i + 1}` });
    s.addShape(pres.ShapeType.roundRect, { x: cx + 0.25, y: y + 0.25, w: cw - 0.5, h: 0.6, rectRadius: 0.1, fill: { color: col.color || HEX.rojo }, line: { type: 'none' }, objectName: `Cabecera ${i + 1}` });
    s.addText(col.titulo, { x: cx + 0.25, y: y + 0.25, w: cw - 0.5, h: 0.6, fontFace: 'Calibri', fontSize: 18, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    s.addText(col.items.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < col.items.length - 1, paraSpaceAfter: 8 } })), {
      x: cx + 0.35, y: y + 1.05, w: cw - 0.7, h: h - 1.25, fontFace: 'Calibri', fontSize: tam, color: C.text1, valign: 'top', margin: 0, isTextBox: true,
    });
  });
}

/** Tabla con encabezado rojo. cols: anchos en pulgadas. */
function tabla(d, s, cabecera, filas, cols, { x = MX, y = 1.7, fontSize = 13, filaAlto = 0.42, colores = null } = {}) {
  const { C } = d;
  const head = cabecera.map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.accent1 }, fontFace: 'Calibri', fontSize, valign: 'middle' } }));
  const body = filas.map((f, i) => f.map((c, j) => {
    const celda = typeof c === 'object' && c !== null ? c : { text: String(c) };
    const op = { fontFace: 'Calibri', fontSize, color: C.text1, valign: 'middle', fill: { color: i % 2 ? C.background1 : C.background2 }, ...(celda.options || {}) };
    if (colores && colores[j]) {
      const k = colores[j](String(celda.text));
      if (k) { op.color = k; op.bold = true; }
    }
    return { text: celda.text, options: op };
  }));
  s.addTable([head, ...body], { x, y, w: cols.reduce((a, b) => a + b, 0), colW: cols, rowH: filaAlto, border: { type: 'solid', pt: 0.5, color: HEX.borde }, margin: [0.04, 0.1, 0.04, 0.1], objectName: 'Tabla' });
}

/** Imagen ajustada dentro de un recuadro con borde suave. */
function imagen(d, s, ruta, { x, y, w, h, alt = '' }) {
  const { pres, C } = d;
  s.addShape(pres.ShapeType.roundRect, { x: x - 0.06, y: y - 0.06, w: w + 0.12, h: h + 0.12, rectRadius: 0.06, fill: { color: C.background1 }, line: { color: HEX.borde, width: 1 }, objectName: 'Marco de imagen' });
  s.addImage({ path: ruta, x, y, w, h, sizing: { type: 'contain', w, h }, altText: alt, objectName: 'Imagen' });
}

/** Rejilla de imágenes con leyenda. items: [{ruta, leyenda}] */
function rejillaImagenes(d, s, items, { cols = 3, y = 1.7, h = 4.9, gap = 0.3 } = {}) {
  const { C } = d;
  const filas = Math.ceil(items.length / cols);
  const cw = (W - 2 * MX - gap * (cols - 1)) / cols;
  const ch = (h - gap * (filas - 1)) / filas;
  items.forEach((it, i) => {
    const cx = MX + (i % cols) * (cw + gap);
    const cy = y + Math.floor(i / cols) * (ch + gap);
    imagen(d, s, it.ruta, { x: cx, y: cy, w: cw, h: ch - 0.5, alt: it.leyenda });
    s.addText(it.leyenda, { x: cx, y: cy + ch - 0.42, w: cw, h: 0.38, fontFace: 'Calibri', fontSize: 13, color: C.accent5, align: 'center', margin: 0, isTextBox: true });
  });
}

/** Bloque de código sobre fondo oscuro. */
function codigo(d, s, lineas, { x = MX, y = 1.7, w = W - 2 * MX, h = 3.4, fontSize = 16 } = {}) {
  const { pres, C } = d;
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: C.text1 }, line: { type: 'none' }, objectName: 'Bloque de código' });
  s.addText(lineas.map((l, i) => ({ text: l.t, options: { color: l.c || 'E7E5E4', breakLine: i < lineas.length - 1 } })), {
    x: x + 0.35, y: y + 0.25, w: w - 0.7, h: h - 0.5, fontFace: 'Courier New', fontSize, valign: 'top', margin: 0, isTextBox: true, paraSpaceAfter: 4,
  });
}

/** Mensaje destacado sobre fondo de color. */
function aviso(d, s, { titulo, texto, y = 1.7, h = 2.2, color = HEX.ambar, icon = 'FaExclamationTriangle' } = {}) {
  const { pres, C } = d;
  s.addShape(pres.ShapeType.roundRect, { x: MX, y, w: W - 2 * MX, h, rectRadius: 0.12, fill: { color: 'FEF3C7' }, line: { color, width: 1.5 }, objectName: 'Aviso' });
  return icono(icon, color).then((data) => {
    s.addImage({ data, x: MX + 0.35, y: y + 0.35, w: 0.7, h: 0.7, objectName: 'Ícono de aviso', altText: 'Aviso' });
    s.addText(titulo, { x: MX + 1.3, y: y + 0.25, w: W - 2 * MX - 1.6, h: 0.7, fontFace: 'Calibri', fontSize: 22, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
    s.addText(texto, { x: MX + 1.3, y: y + 1.0, w: W - 2 * MX - 1.6, h: h - 1.2, fontFace: 'Calibri', fontSize: 16, color: C.text1, valign: 'top', margin: 0, isTextBox: true });
  });
}

/** Estilo común de los gráficos. */
function estiloGrafico(extra = {}) {
  return {
    catAxisLabelColor: '57534E', valAxisLabelColor: '57534E', catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt',
    catAxisLabelFontSize: 13, valAxisLabelFontSize: 12, dataLabelFontFace: '+mn-lt', dataLabelFontSize: 13, dataLabelColor: '1C1917',
    valGridLine: { color: 'E7E5E4', size: 0.5 }, catGridLine: { style: 'none' }, legendFontFace: '+mn-lt', legendFontSize: 13, legendColor: '57534E',
    ...extra,
  };
}

/** Cierre: qué se entregó y qué sigue. */
async function cierre(d, { hecho, pendiente, notas, titulo = 'Resultado y pendientes' }) {
  const s = diapo(d, titulo, notas);
  dosColumnas(d, s, { titulo: 'Entregado y verificado', items: hecho, color: HEX.verde }, { titulo: 'Pendiente (con su motivo)', items: pendiente, color: HEX.ambar }, { y: 1.65, h: 5.0, tam: 16 });
  return s;
}

const colorEstado = (t) => (/aprob|verif|cumpl|corregid|cubiert|sí|si$/i.test(t) ? HEX.verde : /fall|incump|no cubiert/i.test(t) ? HEX.rojo : /no ejec|parcial|pendiente/i.test(t) ? HEX.ambar : null);

module.exports = { THEME, HEX, R, W, H, MX, PROYECTO, CURSO, PRACT, RAIZ, icono, nuevoDeck, diapo, portada, tarjetas, cifras, flujo, dosColumnas, tabla, imagen, rejillaImagenes, codigo, aviso, estiloGrafico, cierre, colorEstado };
