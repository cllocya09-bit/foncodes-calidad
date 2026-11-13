import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('la página carga con título, contenido principal y aviso de datos ficticios', async ({ page }) => {
  await expect(page).toHaveTitle(/FONCODES/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('ficticios');
});

test('consulta de DNI válido muestra el beneficiario', async ({ page }) => {
  await page.getByPlaceholder(/Ingresa tu DNI/i).fill('45812903');
  await page.getByRole('button', { name: /Consultar Padrón/i }).click();
  await expect(page.locator('#consulta')).toContainText('Quispe Huamán');
});

test('consulta de DNI inválido muestra error de validación', async ({ page }) => {
  const input = page.locator('#consulta input').first();
  await input.scrollIntoViewIfNeeded();
  await input.fill('1234567');
  await page.locator('#consulta').getByRole('button', { name: /Verificar Estado/i }).click();
  await expect(page.locator('#consulta')).toContainText(/8 dígitos/);
});

test('el mapa filtra los proyectos por departamento', async ({ page }) => {
  const section = page.locator('#proyectos');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('button', { name: /^Cusco/ }).first().click();
  await expect(section).toContainText('Ccatcca');
});

test('Mesa de partes valida en vivo y genera un ticket', async ({ page }) => {
  await page.getByRole('button', { name: /Presentar un trámite/i }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  const dni = dialog.getByLabel(/DNI \(8 dígitos\)/);
  await dni.fill('123');
  await dni.blur();
  await expect(dialog.getByRole('alert').first()).toBeVisible();

  await dni.fill('45812903');
  await dialog.getByLabel(/Nombre o razón social/).fill('Comunidad de Ccollana');
  await dialog.getByLabel(/Descripción/).fill('Solicitud de ampliación del sistema de riego para 40 familias.');
  await dialog.getByRole('button', { name: /Generar Expediente/i }).click();
  await expect(dialog).toContainText(/FONCODES-\d{4}-T-\d{5}/);
});

test('un texto con HTML malicioso se muestra como texto y no se ejecuta', async ({ page }) => {
  let alerted = false;
  page.on('dialog', async (d) => {
    alerted = true;
    await d.dismiss();
  });
  await page.getByRole('button', { name: /Presentar un trámite/i }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/DNI \(8 dígitos\)/).fill('45812903');
  await dialog.getByLabel(/Nombre o razón social/).fill('<img src=x onerror=alert(1)>');
  await dialog.getByLabel(/Descripción/).fill('<script>alert(1)</script> descripción de prueba larga');
  await dialog.getByRole('button', { name: /Generar Expediente/i }).click();
  await page.waitForTimeout(300);
  expect(alerted).toBe(false);
  await expect(dialog.locator('script, img[src="x"]')).toHaveCount(0);
});

test('se puede navegar con teclado: enlace de salto y Escape cierra el panel', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('#contenido');
  await page.getByRole('button', { name: /Panel de Pruebas QA/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('el panel QA ejecuta todas las pruebas y todas aprueban', async ({ page }) => {
  await page.getByRole('button', { name: /Panel de Pruebas QA/i }).click();
  await page.getByRole('button', { name: /Ejecutar Todas las Pruebas/i }).click();
  await expect(page.getByText('PASS', { exact: true })).toHaveCount(15, { timeout: 15_000 });
  await expect(page.getByText('FAIL', { exact: true })).toHaveCount(0);
});

test('el modo oscuro se activa y se recuerda al recargar', async ({ page }) => {
  await page.getByRole('button', { name: /modo oscuro/i }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('en móvil no hay scroll horizontal y el menú se abre', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await page.getByRole('button', { name: /Abrir menú/i }).click();
  await expect(page.getByRole('navigation', { name: /Menú móvil/i })).toBeVisible();
});
