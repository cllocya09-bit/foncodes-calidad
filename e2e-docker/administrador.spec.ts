import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

/** El administrador trabaja solo con pantallas: entra, crea una obra, sube su foto, la publica, la ve en el portal, la retira y la restaura. */
const CLAVE = readFileSync('secrets/admin_password.txt', 'utf8').trim();
const NOMBRE = `Obra de prueba E2E ${Date.now().toString(36)}`;
const CODIGO = `PRY-E2E-${Date.now().toString(36).toUpperCase()}`;

async function entrar(page: Page) {
  await page.goto('/#/gestion');
  await page.getByLabel('Usuario').fill('admin');
  await page.getByLabel('Clave').fill(CLAVE);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByText('Conectado a la base de datos MySQL')).toBeVisible();
}

test.describe.configure({ mode: 'serial' });

test('sin iniciar sesión no se ve ningún dato, y una clave incorrecta se explica', async ({ page }) => {
  await page.goto('/#/gestion');
  await expect(page.getByRole('heading', { name: 'Ingresar al sistema' })).toBeVisible();
  await expect(page.getByText('Biohuertos y riego tecnificado')).toHaveCount(0);
  await page.getByLabel('Usuario').fill('no-existe-e2e');
  await page.getByLabel('Clave').fill('una-clave-incorrecta-1');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('alert')).toContainText('Usuario o clave incorrectos.');
});

test('flujo completo del administrador: crear, publicar con foto, ver en el portal, retirar y restaurar', async ({ page }) => {
  page.on('dialog', (d) => void d.accept()); // confirmaciones de "mover a la papelera" y "eliminar para siempre"
  await entrar(page);
  await expect(page.getByText('Administrador', { exact: true }).first()).toBeVisible();

  // 1) crear la obra desde el formulario
  await page.getByRole('button', { name: 'Proyectos' }).click();
  await page.getByRole('button', { name: /Nuevo proyecto/ }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Código').fill(CODIGO);
  await form.getByLabel('Nombre del proyecto').fill(NOMBRE);
  await form.getByLabel('Departamento').selectOption('Puno');
  await form.getByLabel('Distrito').fill('Juli');
  await form.getByLabel('Inicio').fill('2026-11-01');
  await form.getByLabel('Fin').fill('2027-06-01');
  await form.getByLabel('Presupuesto (S/)').fill('120000');
  await form.getByLabel('Responsable del proyecto').selectOption({ index: 1 });
  await form.getByRole('button', { name: /Registrar proyecto/ }).click();
  await page.getByRole('button', { name: NOMBRE }).click();

  // 2) pestaña "Portal público": no deja publicar sin portada
  await page.getByRole('tab', { name: 'Portal público' }).click();
  await page.getByLabel('Comunidad').fill('Comunidad de prueba');
  await page.getByLabel('Resumen para el público').fill('Obra creada por la prueba automática para comprobar la publicación en el portal.');
  await page.getByLabel('Publicar esta obra en el portal público').check();
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Suba una imagen de portada antes de publicar.')).toBeVisible();

  // 3) subir la foto (se valida y se reduce en el servidor) y publicar
  const foto = await sharp({ create: { width: 1800, height: 1000, channels: 3, background: '#2f7a8c' } }).jpeg().toBuffer();
  await page.locator('input[type=file]').first().setInputFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: foto });
  await expect(page.getByText('La portada se actualizó.')).toBeVisible();
  await page.getByLabel('Descripción de la portada (para lectores de pantalla)').fill('Vista de la obra terminada en la comunidad');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Guardado. La obra se ve en el portal público.')).toBeVisible();

  // 4) el portal público la muestra, con la foto que vino del servidor
  await page.goto('/');
  const tarjeta = page.getByRole('button', { name: `Vista previa de la obra: ${NOMBRE}` });
  await tarjeta.scrollIntoViewIfNeeded();
  await expect(tarjeta).toBeVisible();
  const imagen = page.locator('article', { hasText: NOMBRE }).locator('img');
  await expect(imagen).toHaveAttribute('src', /^\/api\/media\/[0-9a-f-]{36}\.webp$/);
  await expect.poll(() => imagen.evaluate((i) => (i as HTMLImageElement).naturalWidth), { timeout: 10_000 }).toBeGreaterThan(100);

  // 5) a la papelera: deja de verse en el portal
  await page.goto('/#/gestion');
  await page.getByRole('button', { name: 'Proyectos' }).click();
  await page.getByRole('button', { name: NOMBRE }).click();
  await page.getByRole('button', { name: /Mover a la papelera/ }).click();
  await expect(page.getByRole('button', { name: NOMBRE })).toHaveCount(0); // el cambio se envía al servidor en segundo plano: se espera a que la lista se actualice
  await page.goto('/');
  await page.locator('#proyectos').scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: `Vista previa de la obra: ${NOMBRE}` })).toHaveCount(0);

  // 6) restaurar desde la papelera: vuelve a verse
  await page.goto('/#/gestion');
  await page.getByRole('button', { name: 'Papelera' }).click();
  await page.locator('li', { hasText: NOMBRE }).getByRole('button', { name: /Restaurar/ }).click();
  await expect(page.getByText(/Se restauró/)).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('button', { name: `Vista previa de la obra: ${NOMBRE}` })).toBeVisible();

  // 7) limpieza: se elimina para siempre (borra también la imagen subida)
  await page.goto('/#/gestion');
  await page.getByRole('button', { name: 'Proyectos' }).click();
  await page.getByRole('button', { name: NOMBRE }).click();
  await page.getByRole('button', { name: /Mover a la papelera/ }).click();
  await page.getByRole('button', { name: 'Papelera' }).click();
  await page.locator('li', { hasText: NOMBRE }).getByRole('button', { name: /Eliminar para siempre/ }).click();
  await expect(page.getByText(/Se eliminó definitivamente/)).toBeVisible();
  await expect(page.locator('li', { hasText: NOMBRE })).toHaveCount(0);

  // 8) cerrar sesión deja la pantalla de entrada
  await page.getByRole('button', { name: 'Cerrar sesión' }).first().click();
  await expect(page.getByRole('heading', { name: 'Ingresar al sistema' })).toBeVisible();
});
