/** Captura la aplicación servida por Docker (Nginx + API + MySQL) como evidencia. Requiere `npm run docker:up`. */
import { chromium } from '@playwright/test';

const BASE = process.env.DOCKER_BASE ?? 'http://localhost:9080';
const salida = (n: string) => new URL(`../../docs/practicas/evidencias/capturas/${n}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const page = await (await browser.newContext({ locale: 'es-PE', viewport: { width: 1366, height: 860 } })).newPage();
await page.goto(`${BASE}/#/gestion`);
await page.getByText('Conectado a la base de datos MySQL').waitFor();
await page.getByRole('heading', { name: 'Tablero' }).waitFor();
await page.waitForTimeout(600);
await page.screenshot({ path: decodeURIComponent(salida('docker-01-tablero-mysql')) });
await page.getByRole('button', { name: 'Proyectos' }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: decodeURIComponent(salida('docker-02-proyectos-mysql')) });
await browser.close();
console.log('capturas docker-01 y docker-02');
