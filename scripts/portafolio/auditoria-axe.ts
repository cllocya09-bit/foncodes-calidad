/**
 * Auditoría de accesibilidad con axe-core (WCAG 2.0/2.1 A y AA + la regla "etiqueta en el nombre") sobre las pantallas del sistema.
 * Requiere el servidor de desarrollo o de vista previa. Uso: AXE_BASE=http://localhost:3000 npx tsx scripts/portafolio/auditoria-axe.ts [etiqueta]
 * Guarda docs/practicas/evidencias/ejecucion/axe-<etiqueta>.json
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, type Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const BASE = process.env.AXE_BASE ?? 'http://localhost:3000';
const etiqueta = process.argv[2] ?? 'actual';
const axePath = require.resolve('axe-core/axe.min.js');

interface Pantalla { nombre: string; abrir: (p: Page) => Promise<void> }
const pantallas: Pantalla[] = [
  { nombre: 'Portal · inicio (claro)', abrir: async (p) => { await p.goto(BASE); await p.waitForTimeout(2500); } },
  { nombre: 'Portal · inicio (oscuro)', abrir: async (p) => { await p.goto(BASE); await p.getByRole('button', { name: /modo oscuro/i }).click(); await p.waitForTimeout(800); } },
  { nombre: 'Portal · vista previa de obra', abrir: async (p) => { await p.goto(BASE); await p.waitForTimeout(1500); await p.getByRole('button', { name: /^Vista previa de la obra/ }).first().click(); await p.getByRole('dialog').waitFor(); } },
  { nombre: 'Portal · ficha técnica de obra', abrir: async (p) => { await p.goto(BASE); await p.waitForTimeout(1500); await p.getByRole('button', { name: /^Vista previa de la obra/ }).first().click(); await p.getByRole('button', { name: /ficha técnica completa/ }).click(); await p.getByRole('dialog').waitFor(); } },
  { nombre: 'Portal · ficha con antes y después', abrir: async (p) => { await p.goto(`${BASE}/#obra/proj-03`); await p.reload(); await p.getByRole('dialog').waitFor(); await p.waitForTimeout(600); } },
  { nombre: 'Gestión · tablero', abrir: async (p) => { await p.goto(`${BASE}/#/gestion`); await p.getByRole('heading', { name: 'Tablero' }).waitFor(); } },
  { nombre: 'Gestión · proyectos', abrir: async (p) => { await p.goto(`${BASE}/#/gestion`); await p.getByRole('button', { name: 'Proyectos' }).click(); await p.waitForTimeout(500); } },
  { nombre: 'Gestión · detalle del proyecto', abrir: async (p) => { await p.goto(`${BASE}/#/gestion`); await p.getByRole('button', { name: 'Proyectos' }).click(); await p.getByRole('button', { name: /Sistema de agua clorada/ }).click(); await p.waitForTimeout(500); } },
  { nombre: 'Gestión · reportes', abrir: async (p) => { await p.goto(`${BASE}/#/gestion`); await p.getByRole('button', { name: 'Reportes' }).click(); await p.waitForTimeout(500); } },
];

// Con servidor (Docker) las pantallas de gestión piden sesión: AXE_CLAVE es la clave del administrador
const clave = process.env.AXE_CLAVE;
const entrar = async (p: Page) => {
  await p.goto(`${BASE}/#/gestion`);
  // la sesión se comparte entre pantallas: si ya hay una iniciada, no aparece el formulario
  const pideClave = await p.getByLabel('Usuario').waitFor({ timeout: 4000 }).then(() => true, () => false);
  if (pideClave) {
    await p.getByLabel('Usuario').fill('admin');
    await p.getByLabel('Clave').fill(clave ?? '');
    await p.getByRole('button', { name: 'Ingresar' }).click();
  }
  await p.getByText('Conectado a la base de datos MySQL').waitFor();
};
if (clave) {
  pantallas.length = 0;
  pantallas.push(
    { nombre: 'Gestión · entrada (inicio de sesión)', abrir: async (p) => { await p.goto(`${BASE}/#/gestion`); await p.getByRole('heading', { name: 'Ingresar al sistema' }).waitFor(); } },
    { nombre: 'Gestión · tablero (con sesión)', abrir: async (p) => { await entrar(p); await p.getByRole('heading', { name: 'Tablero' }).waitFor(); } },
    { nombre: 'Gestión · pestaña Portal público', abrir: async (p) => { await entrar(p); await p.getByRole('button', { name: 'Proyectos' }).click(); await p.getByRole('button', { name: /Biohuertos/ }).click(); await p.getByRole('tab', { name: 'Portal público' }).click(); await p.getByLabel('Comunidad').waitFor(); } },
    { nombre: 'Gestión · papelera', abrir: async (p) => { await entrar(p); await p.getByRole('button', { name: 'Papelera' }).click(); await p.getByText(/papelera está vacía|Eliminado el/).first().waitFor(); } },
    { nombre: 'Portal · mapa con obras del servidor', abrir: async (p) => { await p.goto(BASE); await p.locator('#proyectos article').first().waitFor(); await p.waitForTimeout(800); } },
    { nombre: 'Portal · ficha con gasto y línea de tiempo', abrir: async (p) => { await p.goto(`${BASE}/#obra/pro-1`); await p.reload(); await p.getByText('Cómo se gasta cada sol').waitFor(); await p.waitForTimeout(1500); } },
  );
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const ctx = await browser.newContext({ locale: 'es-PE', viewport: { width: 1366, height: 860 }, bypassCSP: true }); // solo para inyectar axe-core; la CSP del sitio se verifica aparte
const salida: { pantalla: string; violaciones: { regla: string; impacto: string | null | undefined; elementos: number; ejemplo: string }[] }[] = [];
for (const s of pantallas) {
  const page = await ctx.newPage();
  await s.abrir(page);
  await page.addScriptTag({ path: axePath });
  const r = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const axe = (window as any).axe;
    return axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, rules: { 'label-content-name-mismatch': { enabled: true } } });
  });
  salida.push({
    pantalla: s.nombre,
    violaciones: r.violations.map((v: { id: string; impact: string; nodes: { html: string }[] }) => ({ regla: v.id, impacto: v.impact, elementos: v.nodes.length, ejemplo: v.nodes[0]?.html.slice(0, 120) ?? '' })),
  });
  await page.close();
}
await browser.close();
mkdirSync(new URL('../../docs/practicas/evidencias/ejecucion/', import.meta.url), { recursive: true });
writeFileSync(new URL(`../../docs/practicas/evidencias/ejecucion/axe-${etiqueta}.json`, import.meta.url), JSON.stringify({ fecha: new Date().toISOString(), herramienta: 'axe-core', pantallas: salida }, null, 1));
for (const s of salida) console.log(`${s.pantalla}: ${s.violaciones.length} regla(s) incumplida(s)`, s.violaciones.map((v) => `${v.regla}×${v.elementos}`).join(', '));
