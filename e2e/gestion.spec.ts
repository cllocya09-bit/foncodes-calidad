import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#/gestion');
});

test('el tablero muestra indicadores, alertas y proyectos prioritarios', async ({ page }) => {
  await expect(page).toHaveTitle(/Gestión de Proyectos Sociales/);
  await expect(page.getByRole('heading', { name: 'Tablero' })).toBeVisible();
  await expect(page.getByText('Ejecución presupuestal').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: /atención prioritaria/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Actividades retrasadas' })).toBeVisible();
});

test('se registra un proyecto, una actividad y una partida, y todo queda en el historial', async ({ page }) => {
  await page.getByRole('button', { name: 'Proyectos' }).click();
  await page.getByRole('button', { name: /Nuevo proyecto/i }).click();
  const dlg = page.getByRole('dialog');

  // la validación impide guardar un formulario vacío
  await dlg.getByRole('button', { name: /Registrar proyecto/i }).click();
  await expect(dlg.getByRole('alert').first()).toBeVisible();

  await dlg.getByLabel('Código').fill('PRY-E2E-001');
  await dlg.getByLabel('Nombre del proyecto').fill('Proyecto de prueba E2E');
  await dlg.getByLabel('Departamento').selectOption('Puno');
  await dlg.getByLabel('Distrito').fill('Juli');
  await dlg.getByLabel('Inicio').fill('2026-11-01');
  await dlg.getByLabel('Fin').fill('2027-03-01');
  await dlg.getByLabel('Presupuesto (S/)').fill('100000');
  await dlg.getByLabel('Responsable del proyecto').selectOption({ index: 1 });
  await dlg.getByRole('button', { name: /Registrar proyecto/i }).click();
  await expect(dlg).toHaveCount(0);

  await page.getByRole('button', { name: 'Proyecto de prueba E2E' }).click();

  // actividad
  await page.getByRole('button', { name: /Nueva actividad/i }).click();
  await page.getByLabel('Nombre de la actividad').fill('Capacitación inicial');
  await page.getByLabel('Meta programada').fill('50');
  await page.getByRole('button', { name: /Registrar actividad/i }).click();
  const avance = page.getByLabel('Avance de Capacitación inicial (porcentaje)');
  await avance.fill('40');
  await avance.blur();

  // partida
  await page.getByRole('tab', { name: 'Presupuesto' }).click();
  await page.getByRole('button', { name: /Nueva partida/i }).click();
  await page.getByLabel('Concepto').fill('Materiales');
  await page.getByLabel('Programado (S/)').fill('60000');
  await page.getByLabel('Ejecutado (S/)').fill('20000');
  await page.getByRole('button', { name: /Guardar partida/i }).click();
  await expect(page.getByRole('cell', { name: 'Materiales', exact: true })).toBeVisible();

  await page.getByRole('tab', { name: 'Historial' }).click();
  await expect(page.getByText('Proyecto creado')).toBeVisible();
  await expect(page.getByText('Actividad registrada')).toBeVisible();
  await expect(page.getByText(/0 % → 40 %/)).toBeVisible();
  await expect(page.getByText('Partida registrada')).toBeVisible();
});

test('los datos persisten al recargar la página', async ({ page }) => {
  await page.getByRole('button', { name: 'Responsables' }).click();
  await page.getByLabel('Nombres y apellidos').fill('Ana Lucía Paredes Rojas');
  await page.getByLabel('Cargo').fill('Monitora de campo');
  await page.getByLabel('Correo electrónico').fill('aparedes@ejemplo.pe');
  await page.getByRole('button', { name: /Registrar responsable/i }).click();
  await expect(page.getByText('Ana Lucía Paredes Rojas')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Responsables' }).click();
  await expect(page.getByText('Ana Lucía Paredes Rojas')).toBeVisible();
});

test('el reporte se exporta a CSV con los datos de la tabla', async ({ page }) => {
  await page.getByRole('button', { name: 'Reportes' }).click();
  await page.getByLabel('Tipo de reporte').selectOption('presupuesto');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Exportar CSV/i }).click()]);
  expect(download.suggestedFilename()).toMatch(/^reporte-presupuesto-\d{4}-\d{2}-\d{2}\.csv$/);
});

test('se puede volver al portal público y entrar de nuevo al sistema', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('link', { name: /Portal público/ }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Inclusión económica');
  await page.getByRole('link', { name: /Sistema de gestión/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Tablero' })).toBeVisible();
});
