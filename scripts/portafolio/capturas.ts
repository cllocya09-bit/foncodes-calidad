/**
 * Captura pantallas REALES de la aplicación (compilación de producción) como evidencia de funcionamiento.
 * Uso: npm run build && npx tsx scripts/portafolio/capturas.ts
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';

const PORT = 4176;
const BASE = `http://localhost:${PORT}`;
const SALIDA = new URL('../../docs/practicas/evidencias/capturas/', import.meta.url);

async function esperarServidor() {
  const fin = Date.now() + 60_000;
  while (Date.now() < fin) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {
      /* aún no responde */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('El servidor no respondió');
}

const ruta = (nombre: string) => new URL(`${nombre}.png`, SALIDA).pathname.replace(/^\/([A-Za-z]:)/, '$1');

async function foto(page: Page, nombre: string, completa = false) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: decodeURIComponent(ruta(nombre)), fullPage: completa });
  console.log('captura', nombre);
}

async function main() {
  mkdirSync(SALIDA, { recursive: true });
  const servidor = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { shell: true, stdio: 'ignore' });
  try {
    await esperarServidor();
    const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
    const ctx = await browser.newContext({ locale: 'es-PE', viewport: { width: 1366, height: 860 } });
    const page = await ctx.newPage();

    // ---------- Portal público ----------
    await page.goto(BASE);
    await page.waitForTimeout(2500); // deja terminar la animación de las cifras del inicio
    await foto(page, 'portal-01-inicio');
    await page.locator('#proyectos').scrollIntoViewIfNeeded();
    await page.locator('#proyectos').getByRole('button', { name: /^Cusco/ }).first().click();
    await foto(page, 'portal-02-mapa-cusco');
    await page.getByLabel('Número de DNI (8 dígitos)').first().fill('45812903');
    await page.getByRole('button', { name: /Consultar Padrón/i }).click();
    await foto(page, 'portal-03-consulta-dni');
    await page.reload();
    await page.locator('#consulta').scrollIntoViewIfNeeded();
    await page.locator('#consulta').getByLabel('Número de DNI (8 dígitos)').fill('1234567');
    await page.locator('#consulta').getByRole('button', { name: /Verificar Estado/i }).click();
    await foto(page, 'portal-04-dni-invalido');

    // ---------- Sistema de gestión ----------
    await page.goto(`${BASE}/#/gestion`);
    await page.getByRole('heading', { name: 'Tablero' }).waitFor();
    await foto(page, 'gestion-01-tablero', true);
    await page.getByRole('button', { name: 'Proyectos' }).click();
    await foto(page, 'gestion-02-proyectos');
    await page.getByRole('button', { name: /Nuevo proyecto/i }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Registrar proyecto/i }).click();
    await foto(page, 'gestion-03-validacion-formulario');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Sistema de agua clorada en Cangalli' }).click();
    await foto(page, 'gestion-04-detalle-actividades');
    await page.getByRole('tab', { name: 'Presupuesto' }).click();
    await foto(page, 'gestion-05-presupuesto');
    await page.getByRole('tab', { name: 'Historial' }).click();
    await foto(page, 'gestion-06-historial');
    await page.getByRole('button', { name: 'Reportes' }).click();
    await page.getByLabel('Tipo de reporte').selectOption('retrasos');
    await foto(page, 'gestion-07-reporte-retrasos');

    // ---------- Panel de pruebas QA ----------
    await page.goto(BASE);
    await page.getByRole('button', { name: /Panel de Pruebas QA/i }).click();
    await page.getByRole('button', { name: /Ejecutar Todas las Pruebas/i }).click();
    await page.getByText('PASS', { exact: true }).first().waitFor();
    await page.waitForTimeout(4000);
    await foto(page, 'qa-01-panel-pruebas');

    await browser.close();
  } finally {
    if (servidor.pid) {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(servidor.pid), '/T', '/F'], { stdio: 'ignore' });
      else servidor.kill();
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
