import { expect, test, type Locator, type Page } from '@playwright/test';

/** Mapa de obras en un navegador real: lo que el usuario toca es lo que se prueba (clics sobre la imagen, teclado, enlace directo). */
/** Clic de ratón en el centro de un elemento, como lo haría una persona (no "clic al elemento", que exige que él reciba el evento). */
async function tocar(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const caja = await locator.boundingBox();
  if (!caja) throw new Error('El elemento no tiene caja visible');
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.locator('#proyectos').scrollIntoViewIfNeeded();
});

test('hacer clic sobre la FOTO de una obra abre la vista previa', async ({ page }) => {
  const imagen = page.locator('#proyectos article img').nth(2);
  await tocar(page, imagen); // el clic cae sobre la foto y debe llegar al botón que cubre la tarjeta
  const dialogo = page.getByRole('dialog');
  await expect(dialogo).toContainText('¿Quieres saber más?');
  await dialogo.getByRole('button', { name: /ficha técnica completa/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Componentes técnicos y entregables');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('todas las imágenes de las obras cargan de verdad', async ({ page }) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  // las imágenes se cargan al acercarse (carga diferida): se espera hasta que todas estén listas
  await expect
    .poll(() => page.locator('#proyectos article img').evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => !i.complete || i.naturalWidth === 0).length), { timeout: 15_000 })
    .toBe(0);
});

test('una obra concluida muestra "antes y después" y el control se mueve con el teclado', async ({ page }) => {
  await page.goto('/#obra/proj-03');
  await page.reload();
  const control = page.getByRole('slider', { name: /Comparar la obra antes y después/ });
  await expect(control).toBeVisible();
  await control.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(control).not.toHaveAttribute('aria-valuetext', 'Se ve 50 % de la imagen de antes');
});

test('la ficha trae un código QR con el enlace directo a la obra', async ({ page }) => {
  await page.goto('/#obra/proj-01');
  await page.reload();
  const qr = page.getByRole('img', { name: /Código QR/ });
  await expect(qr).toBeVisible();
  expect(await qr.evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(50);
  await expect(page.getByRole('dialog')).toContainText('#obra/proj-01');
});

test('en móvil la tarjeta se puede abrir y no hay desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await page.locator('#proyectos article').first().scrollIntoViewIfNeeded();
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(desborde).toBe(false);
  await tocar(page, page.locator('#proyectos article img').nth(1));
  await expect(page.getByRole('dialog')).toContainText('¿Quieres saber más?');
});

test('mapa dividido: pasar el ratón por un pin resalta su tarjeta y el clic abre la vista previa', async ({ page }) => {
  const pin = page.getByRole('button', { name: /^Obra: .*Ubicación referencial/ }).first();
  await pin.scrollIntoViewIfNeeded();
  const caja = await pin.boundingBox();
  if (!caja) throw new Error('El pin no tiene caja visible');
  await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await expect(page.locator('#proyectos article.ring-2')).toHaveCount(1);
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await expect(page.getByRole('dialog')).toContainText('¿Quieres saber más?');
});

test('el idioma se cambia a quechua, queda recordado y avisa que la traducción falta validarla', async ({ page }) => {
  await page.getByLabel('Idioma').selectOption('qu');
  await expect(page.getByText('Allin hamusqaykichik')).toBeVisible();
  await expect(page.getByText(/falta validarla con hablantes de quechua/)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'qu');
  await page.reload();
  await expect(page.getByText('Allin hamusqaykichik')).toBeVisible();
  await page.getByLabel('Idioma').selectOption('es');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('el modo sin conexión: la versión publicada registra el service worker y la página abre sin red', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // ya controlada por el service worker
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.setOffline(false);
});
