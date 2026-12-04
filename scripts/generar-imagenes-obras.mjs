/**
 * Genera una ilustración propia por obra (paisaje del departamento + motivo del programa + cinta de tejido andino).
 * Son imágenes REFERENCIALES: no son fotos de las obras reales y la interfaz las rotula así.
 * Uso: node scripts/generar-imagenes-obras.mjs   ->  public/obras/<id>.webp (y -antes.webp para obras concluidas)
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 1200;
const H = 675;
const SALIDA = new URL('../public/obras/', import.meta.url);
mkdirSync(SALIDA, { recursive: true });

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Departamento -> paleta (cielo arriba/abajo, montañas de atrás hacia adelante, tierra, acento) */
const PALETAS = {
  Cusco: { cielo: ['#f6c27a', '#fbe7c6'], montes: ['#b9855a', '#9a5f3c', '#7a4429'], tierra: '#6b7a3a', sol: '#fff1c9' },
  Puno: { cielo: ['#8fb9d8', '#dbeaf3'], montes: ['#8296a8', '#5f7488', '#40566b'], tierra: '#8a8f5a', sol: '#ffffff' },
  Huancavelica: { cielo: ['#9d8fc0', '#f1d9d2'], montes: ['#7c6f98', '#5d5278', '#40375a'], tierra: '#7d8a6a', sol: '#fff0e0' },
  Loreto: { cielo: ['#9fd3c0', '#eaf6d9'], montes: ['#4f9a6a', '#357a52', '#235c3b'], tierra: '#2f6f46', sol: '#fffbd0' },
  Lima: { cielo: ['#f2b99a', '#fdeede'], montes: ['#cdb08a', '#b39368', '#8f7449'], tierra: '#b8a06f', sol: '#fff5dc' },
  Cajamarca: { cielo: ['#a6d0e0', '#f3f0d4'], montes: ['#7ea05e', '#5d8444', '#416a30'], tierra: '#6f9a46', sol: '#fffbe0' },
  Ayacucho: { cielo: ['#f0b88a', '#fbe3c8'], montes: ['#b87a52', '#935a38', '#6e3f26'], tierra: '#8a7d3a', sol: '#fff0d0' },
};

function cordillera(r, base, amp, color, picos = 7) {
  const pts = [];
  const n = picos * 2 + 1;
  for (let i = 0; i <= n; i++) {
    const x = (W / n) * i;
    const y = base - amp * (i % 2 === 0 ? 0.25 + r() * 0.35 : 0.75 + r() * 0.5);
    pts.push([x, y]);
  }
  let d = `M0 ${H} L0 ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += ` Q${(x0 + x1) / 2} ${Math.min(y0, y1) - 18 * r()} ${x1} ${y1}`;
  }
  return `<path d="${d} L${W} ${H} Z" fill="${color}"/>`;
}

function casa(x, y, s, techo, muro, antes = false) {
  const alto = 46 * s;
  const ancho = 70 * s;
  return `<g>
    <rect x="${x}" y="${y - alto}" width="${ancho}" height="${alto}" fill="${muro}"/>
    <polygon points="${x - 6 * s},${y - alto} ${x + ancho / 2},${y - alto - 30 * s} ${x + ancho + 6 * s},${y - alto}" fill="${antes ? '#7a6a55' : techo}"/>
    <rect x="${x + ancho * 0.18}" y="${y - alto * 0.62}" width="${12 * s}" height="${18 * s}" fill="#2b2118"/>
    <rect x="${x + ancho * 0.58}" y="${y - alto * 0.5}" width="${12 * s}" height="${12 * s}" fill="${antes ? '#2b2118' : '#f7d98a'}"/>
  </g>`;
}

function andenes(r, y0, color, claro, filas = 5) {
  let s = '';
  for (let i = 0; i < filas; i++) {
    const y = y0 + i * 34;
    const dx = (r() - 0.5) * 60;
    s += `<path d="M${-40 + dx} ${y} Q${W / 2} ${y - 26 - r() * 16} ${W + 40 + dx} ${y} L${W + 40} ${y + 34} L-40 ${y + 34} Z" fill="${i % 2 ? color : claro}"/>`;
    s += `<path d="M${-40 + dx} ${y} Q${W / 2} ${y - 26} ${W + 40 + dx} ${y}" stroke="rgba(0,0,0,.18)" stroke-width="3" fill="none"/>`;
  }
  return s;
}

function cultivos(r, y0, filas, color) {
  let s = '';
  for (let i = 0; i < filas; i++) {
    const y = y0 + i * 34 + 14;
    for (let x = 30 + r() * 20; x < W - 20; x += 22 + r() * 10) {
      const h = 8 + r() * 8;
      s += `<path d="M${x} ${y} l-3 -${h} M${x} ${y} l0 -${h + 3} M${x} ${y} l3 -${h}" stroke="${color}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    }
  }
  return s;
}

function tanque(x, y) {
  return `<g>
    <rect x="${x - 38}" y="${y - 90}" width="76" height="90" rx="8" fill="#cfd8dc"/>
    <rect x="${x - 38}" y="${y - 90}" width="76" height="14" rx="6" fill="#90a4ae"/>
    <rect x="${x - 22}" y="${y - 66}" width="44" height="22" rx="4" fill="#4aa3df"/>
    <path d="M${x + 38} ${y - 40} H${x + 190} V${y} " stroke="#78909c" stroke-width="9" fill="none"/>
    <path d="M${x + 190} ${y} q-9 14 0 20 q9 -6 0 -20" fill="#4aa3df"/>
    <path d="M${x + 168} ${y + 6} q-7 12 0 17 q7 -5 0 -17" fill="#7cc4f0"/>
  </g>`;
}

function rio(_r, y0) {
  return `<path d="M-20 ${y0} C 300 ${y0 - 40} 520 ${y0 + 60} ${W + 20} ${y0 - 10} L${W + 20} ${H} L-20 ${H} Z" fill="#5fb3c6"/>
    <path d="M-20 ${y0 + 30} C 300 ${y0} 520 ${y0 + 90} ${W + 20} ${y0 + 20}" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none"/>
    <path d="M430 ${y0 + 80} q70 -26 150 0 q-70 16 -150 0" fill="#7a5230"/>`;
}

function palmeras(r, x0, y0, n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 70 + r() * 20;
    const h = 90 + r() * 50;
    s += `<path d="M${x} ${y0} q6 -${h / 2} -4 -${h}" stroke="#5b3f23" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI - Math.PI;
      s += `<path d="M${x - 4} ${y0 - h} q${Math.cos(a) * 40} ${Math.sin(a) * 30 - 10} ${Math.cos(a) * 62} ${Math.sin(a) * 14 + 18}" stroke="#2d7a45" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    }
  }
  return s;
}

function tallerTextil(x, y) {
  let s = `<rect x="${x}" y="${y - 120}" width="360" height="120" fill="#e8e0d4"/>`;
  for (let i = 0; i < 4; i++) s += `<polygon points="${x + i * 90},${y - 120} ${x + i * 90 + 90},${y - 120} ${x + i * 90},${y - 168}" fill="#8e6b4a"/>`;
  s += `<rect x="${x + 28}" y="${y - 74}" width="64" height="74" fill="#6b4f36"/>`;
  const hilos = ['#c0392b', '#e0a526', '#2f7a8c', '#7d3c98'];
  hilos.forEach((c, i) => {
    s += `<circle cx="${x + 140 + i * 52}" cy="${y - 46}" r="20" fill="${c}"/><circle cx="${x + 140 + i * 52}" cy="${y - 46}" r="7" fill="#fff" opacity=".7"/>`;
  });
  return s;
}

function humo(x, y) {
  return `<path d="M${x} ${y} q-14 -22 0 -40 q16 -18 0 -42" stroke="rgba(255,255,255,.7)" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}

/** Cinta de tejido andino: rombos escalonados repetidos */
function cinta() {
  const colores = ['#991b1b', '#e0a526', '#2f7a8c', '#f5ebd8'];
  let s = `<rect x="0" y="${H - 54}" width="${W}" height="54" fill="#2a1a14"/>`;
  for (let x = 0; x < W; x += 54) {
    s += `<polygon points="${x + 27},${H - 48} ${x + 48},${H - 27} ${x + 27},${H - 6} ${x + 6},${H - 27}" fill="${colores[(x / 54) % 4 | 0]}"/>`;
    s += `<polygon points="${x + 27},${H - 36} ${x + 38},${H - 27} ${x + 27},${H - 18} ${x + 16},${H - 27}" fill="${colores[((x / 54) + 2) % 4 | 0]}"/>`;
  }
  return s;
}

function escena({ depto, programa, semilla, antes = false }) {
  const r = rng(semilla);
  const p = PALETAS[depto];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${antes ? '#c9c2b8' : p.cielo[0]}"/><stop offset="1" stop-color="${antes ? '#ebe6dd' : p.cielo[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#c)"/>
  <circle cx="${180 + r() * 760}" cy="${120 + r() * 60}" r="${54 + r() * 18}" fill="${p.sol}" opacity=".92"/>`;
  svg += cordillera(r, 330, 170, antes ? '#a79d92' : p.montes[0], 6);
  svg += cordillera(r, 400, 130, antes ? '#8b8176' : p.montes[1], 8);
  svg += cordillera(r, 470, 90, antes ? '#6f665c' : p.montes[2], 9);

  if (programa === 'haku_winay' && depto === 'Loreto') {
    svg += `<rect y="470" width="${W}" height="${H - 470}" fill="${p.tierra}"/>` + rio(r, 500) + palmeras(r, 60, 520, 4) + palmeras(r, 860, 540, 4);
    svg += casa(740, 520, 1.3, '#a94438', '#e8d3a8') + casa(900, 540, 1, '#a94438', '#e8d3a8');
  } else if (programa === 'haku_winay') {
    svg += andenes(r, 470, antes ? '#9a8f66' : p.tierra, antes ? '#b3a87d' : '#8fb05a', 5);
    if (!antes) svg += cultivos(r, 470, 5, '#2d5a1f');
    svg += casa(90, 478, 1.4, '#a94438', '#e8d3a8') + casa(1020, 520, 1.1, '#a94438', '#e8d3a8');
  } else if (programa === 'agua_mas') {
    svg += `<rect y="480" width="${W}" height="${H - 480}" fill="${antes ? '#a39a7e' : p.tierra}"/>`;
    svg += casa(80, 520, 1.3, '#a94438', '#e3cfa6') + casa(200, 540, 1, '#a94438', '#e3cfa6') + casa(960, 530, 1.2, '#a94438', '#e3cfa6');
    svg += antes ? `<ellipse cx="640" cy="560" rx="70" ry="14" fill="#6e6252"/>` : tanque(560, 560);
  } else if (programa === 'mi_abrigo') {
    svg += `<rect y="480" width="${W}" height="${H - 480}" fill="${antes ? '#c2b8a6' : '#e8eef2'}"/>`;
    const xs = [90, 330, 570, 810, 1010];
    xs.forEach((x, i) => {
      svg += casa(x, 540 + (i % 2) * 14, 1.5, antes ? '#8b7d68' : '#2f7a8c', antes ? '#b59f7c' : '#f2e6cf', antes);
      if (!antes) svg += humo(x + 52, 440 + (i % 2) * 14);
    });
  } else {
    svg += `<rect y="480" width="${W}" height="${H - 480}" fill="${p.tierra}"/>` + tallerTextil(380, 560) + casa(80, 540, 1.2, '#a94438', '#e3cfa6') + casa(960, 540, 1.2, '#a94438', '#e3cfa6');
  }
  svg += cinta() + '</svg>';
  return svg;
}

const OBRAS = [
  { id: 'proj-01', depto: 'Cusco', programa: 'haku_winay', semilla: 11 },
  { id: 'proj-02', depto: 'Puno', programa: 'agua_mas', semilla: 22 },
  { id: 'proj-03', depto: 'Huancavelica', programa: 'mi_abrigo', semilla: 33, conAntes: true },
  { id: 'proj-04', depto: 'Loreto', programa: 'haku_winay', semilla: 44 },
  { id: 'proj-05', depto: 'Lima', programa: 'compras_myperu', semilla: 55 },
  { id: 'proj-06', depto: 'Cajamarca', programa: 'haku_winay', semilla: 66 },
  { id: 'proj-07', depto: 'Ayacucho', programa: 'agua_mas', semilla: 77, conAntes: true },
];

for (const o of OBRAS) {
  await sharp(Buffer.from(escena(o))).webp({ quality: 82 }).toFile(new URL(`${o.id}.webp`, SALIDA).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  if (o.conAntes) await sharp(Buffer.from(escena({ ...o, antes: true }))).webp({ quality: 82 }).toFile(new URL(`${o.id}-antes.webp`, SALIDA).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  console.log('imagen', o.id);
}
