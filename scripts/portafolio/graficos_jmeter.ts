/**
 * Captura como imágenes las gráficas de los informes HTML de JMeter (se dibujan con JavaScript, por eso hace falta un navegador).
 * Uso: npx tsx scripts/portafolio/graficos_jmeter.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const RAIZ = resolve(import.meta.dirname, '..', '..');
const EV = join(RAIZ, 'docs', 'practicas', 'evidencias', 'jmeter');
const ESCENARIOS = [
  { id: 'api-normal', informe: join(EV, 'informe') },
  { id: 'api-estres', informe: join(EV, 'estres', 'informe') },
  { id: 'pagina', informe: join(EV, 'pagina', 'informe') },
];
const PAGINAS = ['index', 'content/pages/OverTime', 'content/pages/ResponseTimes', 'content/pages/Throughput'];

const slug = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2, locale: 'en-US' });
const indice: { escenario: string; pagina: string; titulo: string; archivo: string }[] = [];
for (const esc of ESCENARIOS) {
  const dir = join(EV, 'graficos', esc.id);
  mkdirSync(dir, { recursive: true });
  for (const pag of PAGINAS) {
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(join(esc.informe, `${pag}.html`)).href);
    await page.waitForTimeout(2000);
    // algunos paneles de JMeter vienen plegados: se despliegan y se pide a las gráficas que se redibujen
    await page.evaluate(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const $ = (window as any).$;
      $('[id^=body]').collapse('show'); // dispara el dibujado que JMeter hace al desplegar cada panel
      window.dispatchEvent(new Event('resize'));
    });
    await page.waitForTimeout(1500);
    const paneles = page.locator('#page-wrapper .panel');
    const n = await paneles.count();
    for (let i = 0; i < n; i++) {
      const p = paneles.nth(i);
      const titulo = ((await p.locator('.panel-heading').first().innerText().catch(() => '')) || '').trim().split('\n')[0];
      if (!titulo || !(await p.isVisible())) continue;
      const archivo = `${pag.split('/').pop()}-${String(i + 1).padStart(2, '0')}-${slug(titulo)}.png`;
      await p.screenshot({ path: join(dir, archivo) });
      indice.push({ escenario: esc.id, pagina: pag, titulo, archivo });
    }
    await page.close();
  }
}
await browser.close();
writeFileSync(join(EV, 'graficos', 'indice.json'), JSON.stringify(indice, null, 1));
console.log(indice.filter((x) => x.escenario === 'api-estres').map((x) => `${x.pagina.split('/').pop()}: ${x.titulo}`).join('\n'));
console.log('total capturas:', indice.length);
