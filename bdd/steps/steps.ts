import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { FoncodesWorld } from '../support/world';

// ---------- Portal público ----------

Given('que abro el portal público', async function (this: FoncodesWorld) {
  await this.open('/');
  await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
});

When('consulto el DNI {string} desde el inicio', async function (this: FoncodesWorld, dni: string) {
  await this.page.getByLabel('Número de DNI (8 dígitos)').first().fill(dni);
  await this.page.getByRole('button', { name: /Consultar Padrón/i }).click();
});

Then('veo al beneficiario {string}', async function (this: FoncodesWorld, nombre: string) {
  await expect(this.page.locator('#consulta')).toContainText(nombre);
});

When('verifico el DNI {string} en la consulta ciudadana', async function (this: FoncodesWorld, dni: string) {
  const seccion = this.page.locator('#consulta');
  await seccion.scrollIntoViewIfNeeded();
  await seccion.getByLabel('Número de DNI (8 dígitos)').fill(dni);
  await seccion.getByRole('button', { name: /Verificar Estado/i }).click();
});

Then('veo el mensaje de validación {string}', async function (this: FoncodesWorld, mensaje: string) {
  await expect(this.page.locator('#consulta')).toContainText(mensaje);
});

When('selecciono el departamento {string} en el mapa', async function (this: FoncodesWorld, departamento: string) {
  const seccion = this.page.locator('#proyectos');
  await seccion.scrollIntoViewIfNeeded();
  await seccion.getByRole('button', { name: new RegExp(`^${departamento}`) }).first().click();
});

Then('veo la obra de {string} en el directorio de proyectos', async function (this: FoncodesWorld, lugar: string) {
  await expect(this.page.locator('#proyectos')).toContainText(lugar);
});

// ---------- Sistema de gestión ----------

Given('que abro el sistema de gestión', async function (this: FoncodesWorld) {
  await this.open('/#/gestion');
  await expect(this.page.getByRole('heading', { name: 'Tablero' })).toBeVisible();
});

Then('el tablero muestra la sección {string}', async function (this: FoncodesWorld, titulo: string) {
  await expect(this.page.getByRole('heading', { name: titulo })).toBeVisible();
});

Then('el tablero lista {string} entre las actividades retrasadas', async function (this: FoncodesWorld, actividad: string) {
  const seccion = this.page.getByRole('region', { name: 'Actividades retrasadas' });
  await expect(seccion).toContainText(actividad);
});

When(
  'registro el proyecto {string} llamado {string} en {string}, distrito {string}, del {string} al {string} con presupuesto {int}',
  async function (this: FoncodesWorld, codigo: string, nombre: string, depto: string, distrito: string, inicio: string, fin: string, presupuesto: number) {
    await this.page.getByRole('button', { name: 'Proyectos' }).click();
    await this.page.getByRole('button', { name: /Nuevo proyecto/i }).click();
    const d = this.page.getByRole('dialog');
    await d.getByLabel('Código').fill(codigo);
    await d.getByLabel('Nombre del proyecto').fill(nombre);
    await d.getByLabel('Departamento').selectOption(depto);
    await d.getByLabel('Distrito').fill(distrito);
    await d.getByLabel('Inicio').fill(inicio);
    await d.getByLabel('Fin').fill(fin);
    await d.getByLabel('Presupuesto (S/)').fill(String(presupuesto));
    await d.getByLabel('Responsable del proyecto').selectOption({ index: 1 });
    await d.getByRole('button', { name: /Registrar proyecto/i }).click();
  },
);

Then('veo el proyecto {string} en la lista de proyectos', async function (this: FoncodesWorld, nombre: string) {
  await expect(this.page.getByRole('dialog')).toHaveCount(0);
  await expect(this.page.getByRole('button', { name: nombre })).toBeVisible();
});

Then('veo el error {string}', async function (this: FoncodesWorld, texto: string) {
  await expect(this.page.getByRole('dialog').getByRole('alert').filter({ hasText: texto })).toBeVisible();
});

When('abro el proyecto {string}', async function (this: FoncodesWorld, nombre: string) {
  await this.page.getByRole('button', { name: 'Proyectos' }).click();
  await this.page.getByRole('button', { name: nombre }).click();
});

When('cambio el avance de la actividad {string} a {int}', async function (this: FoncodesWorld, actividad: string, avance: number) {
  const campo = this.page.getByLabel(`Avance de ${actividad} (porcentaje)`);
  await campo.fill(String(avance));
  await campo.blur();
});

Then('el historial del proyecto muestra {string}', async function (this: FoncodesWorld, texto: string) {
  await this.page.getByRole('tab', { name: 'Historial' }).click();
  await expect(this.page.getByText(texto)).toBeVisible();
});

When('elijo el reporte {string} y lo exporto a CSV', async function (this: FoncodesWorld, reporte: string) {
  await this.page.getByRole('button', { name: 'Reportes' }).click();
  await this.page.getByLabel('Tipo de reporte').selectOption(reporte);
  const [descarga] = await Promise.all([this.page.waitForEvent('download'), this.page.getByRole('button', { name: /Exportar CSV/i }).click()]);
  this.download = { filename: descarga.suggestedFilename() };
});

Then('se descarga un archivo CSV de {string}', async function (this: FoncodesWorld, reporte: string) {
  expect(this.download?.filename).toMatch(new RegExp(`^reporte-${reporte}-\\d{4}-\\d{2}-\\d{2}\\.csv$`));
});
