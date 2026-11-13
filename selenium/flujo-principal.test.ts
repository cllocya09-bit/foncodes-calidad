/**
 * CP-SEL-01 — Flujo principal con Selenium WebDriver (Microsoft Edge).
 * "Registrar un proyecto y dar seguimiento al avance de una actividad."
 *
 * Interactúa con la aplicación real (compilación de producción servida con vite preview).
 * Cada paso guarda una captura en docs/practicas/evidencias/capturas/selenium-XX.png.
 *
 * Ejecutar:  npm run selenium      (compila antes de ejecutar)
 */
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { after, before, describe, it } from 'node:test';
import { Builder, By, until, type WebDriver, type WebElement } from 'selenium-webdriver';
import edge from 'selenium-webdriver/edge.js';

const PORT = 4175;
const BASE = `http://localhost:${PORT}`;
const CAPTURAS = new URL('../docs/practicas/evidencias/capturas/', import.meta.url);
const TIMEOUT = 10_000;

// Datos de prueba (ficticios)
const DATOS = {
  codigo: 'PRY-SEL-001',
  nombre: 'Canal de riego en Yungay (prueba Selenium)',
  departamento: 'Áncash',
  distrito: 'Yungay',
  inicio: '2026-12-01',
  fin: '2027-06-30',
  presupuesto: '150000',
  actividad: 'Capacitación de regantes',
  avanceNuevo: '40',
};

let server: ChildProcess;
let driver: WebDriver;
let paso = 0;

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

async function captura(nombre: string) {
  paso++;
  const png = await driver.takeScreenshot();
  writeFileSync(new URL(`selenium-${String(paso).padStart(2, '0')}-${nombre}.png`, CAPTURAS), png, 'base64');
}

const xpath = (s: string) => By.xpath(s);
const esperar = (locator: ReturnType<typeof By.css>) => driver.wait(until.elementLocated(locator), TIMEOUT);
const visible = async (locator: ReturnType<typeof By.css>) => {
  const el = await esperar(locator);
  await driver.wait(until.elementIsVisible(el), TIMEOUT);
  return el;
};

/** Escribe en un campo reemplazando su contenido. */
async function escribir(el: WebElement, texto: string) {
  await el.click();
  await el.sendKeys('a', ''); // Ctrl+A y Suprimir
  await el.sendKeys(texto);
}

/** Los <input type="date"> dependen del idioma del navegador: se asigna el valor ISO y se notifica a React. */
async function fecha(el: WebElement, iso: string) {
  await driver.executeScript(
    `const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
     setter.call(arguments[0], arguments[1]);
     arguments[0].dispatchEvent(new Event('input', { bubbles: true }));`,
    el,
    iso,
  );
}

const boton = (nombre: string) => xpath(`//button[normalize-space(.)='${nombre}' or @aria-label='${nombre}']`);

describe('CP-SEL-01: registrar un proyecto y dar seguimiento (Selenium + Edge)', () => {
  before(async () => {
    mkdirSync(CAPTURAS, { recursive: true });
    server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { shell: true, stdio: 'ignore' });
    await esperarServidor();
    const opciones = new edge.Options();
    opciones.addArguments('--headless=new', '--window-size=1366,900', '--lang=es-PE');
    driver = await new Builder().forBrowser('MicrosoftEdge').setEdgeOptions(opciones).build();
    await driver.manage().setTimeouts({ implicit: 0, pageLoad: 30_000 });
  });

  after(async () => {
    await driver?.quit();
    if (server?.pid) {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
      else server.kill();
    }
  });

  it('1. abre el sistema de gestión y muestra el tablero', async () => {
    await driver.get(`${BASE}/#/gestion`);
    const titulo = await visible(xpath("//h1[normalize-space()='Tablero']"));
    assert.equal(await titulo.getText(), 'Tablero');
    assert.match(await driver.getTitle(), /Gestión de Proyectos Sociales/);
    await captura('tablero');
  });

  it('2. registra un proyecto válido y aparece en la lista', async () => {
    await (await visible(xpath("//nav[@aria-label='Sistema de gestión']//button[normalize-space()='Proyectos']"))).click();
    await (await visible(boton('Nuevo proyecto'))).click();
    await visible(xpath("//*[@role='dialog']"));

    await escribir(await visible(By.id('p-code')), DATOS.codigo);
    await escribir(await visible(By.id('p-name')), DATOS.nombre);
    await (await visible(xpath(`//select[@id='p-dep']/option[normalize-space()='${DATOS.departamento}']`))).click();
    await escribir(await visible(By.id('p-dis')), DATOS.distrito);
    await fecha(await visible(By.id('p-start')), DATOS.inicio);
    await fecha(await visible(By.id('p-end')), DATOS.fin);
    await escribir(await visible(By.id('p-budget')), DATOS.presupuesto);
    await (await visible(xpath("//select[@id='p-resp']/option[2]"))).click();
    await captura('formulario-proyecto');

    await (await visible(boton('Registrar proyecto'))).click();
    await driver.wait(async () => (await driver.findElements(xpath("//*[@role='dialog']"))).length === 0, TIMEOUT);
    const enLista = await visible(xpath(`//button[normalize-space()='${DATOS.nombre}']`));
    assert.ok(await enLista.isDisplayed());
    await captura('proyecto-en-lista');
  });

  it('3. agrega una actividad al proyecto', async () => {
    await (await visible(xpath(`//button[normalize-space()='${DATOS.nombre}']`))).click();
    await (await visible(boton('Nueva actividad'))).click();
    await escribir(await visible(By.id('a-name')), DATOS.actividad);
    await (await visible(boton('Registrar actividad'))).click();
    const fila = await visible(xpath(`//td[normalize-space()='${DATOS.actividad}']`));
    assert.ok(await fila.isDisplayed());
    await captura('actividad-registrada');
  });

  it('4. actualiza el avance y queda registrado en el historial', async () => {
    const campo = await visible(xpath(`//input[@aria-label='Avance de ${DATOS.actividad} (porcentaje)']`));
    await escribir(campo, DATOS.avanceNuevo);
    await campo.sendKeys(''); // Tab: confirma el cambio al perder el foco
    await driver.wait(async () => (await campo.getAttribute('value')) === DATOS.avanceNuevo, TIMEOUT);
    await (await visible(xpath("//button[@role='tab' and starts-with(normalize-space(),'Historial')]"))).click();
    const entrada = await visible(xpath(`//li[contains(., '${DATOS.actividad}: 0 % → ${DATOS.avanceNuevo} %')]`));
    assert.ok(await entrada.isDisplayed());
    await captura('historial-avance');
  });

  it('5. rechaza un proyecto con código duplicado (flujo de error)', async () => {
    await (await visible(boton('Volver a proyectos'))).click();
    await (await visible(boton('Nuevo proyecto'))).click();
    await escribir(await visible(By.id('p-code')), DATOS.codigo);
    await escribir(await visible(By.id('p-name')), 'Otro proyecto con el mismo código');
    await (await visible(boton('Registrar proyecto'))).click();
    const error = await visible(xpath("//*[@role='dialog']//p[@role='alert' and contains(., 'registro duplicado')]"));
    assert.ok(await error.isDisplayed());
    await captura('error-codigo-duplicado');
  });
});
