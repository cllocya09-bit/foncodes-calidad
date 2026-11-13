import { spawn, type ChildProcess } from 'node:child_process';
import { setDefaultTimeout, setWorldConstructor, World, BeforeAll, AfterAll, Before, After, type IWorldOptions } from '@cucumber/cucumber';
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';

export const BASE_URL = 'http://localhost:4174';

setDefaultTimeout(30_000);

let server: ChildProcess | undefined;
let browser: Browser;

async function waitForServer(url: string, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* el servidor aún no responde */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`El servidor no respondió en ${url}`);
}

/** Se levanta la compilación de producción (npm run build) con vite preview. */
BeforeAll({ timeout: 90_000 }, async () => {
  server = spawn('npx', ['vite', 'preview', '--port', '4174', '--strictPort'], { shell: true, stdio: 'ignore' });
  await waitForServer(BASE_URL);
  browser = await chromium.launch({ channel: process.env.CI ? undefined : (process.env.PW_CHANNEL ?? 'msedge') });
});

AfterAll(async () => {
  await browser?.close();
  if (server?.pid) {
    // en Windows `shell: true` crea un proceso intermedio: se cierra todo el árbol
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    else server.kill();
  }
});

export class FoncodesWorld extends World {
  context!: BrowserContext;
  page!: Page;
  download?: { filename: string };

  constructor(options: IWorldOptions) {
    super(options);
  }

  async open(path = '/') {
    await this.page.goto(`${BASE_URL}${path}`);
  }
}

setWorldConstructor(FoncodesWorld);

// Cada escenario usa un contexto nuevo: sin datos guardados de escenarios anteriores.
Before(async function (this: FoncodesWorld) {
  this.context = await browser.newContext({ locale: 'es-PE', acceptDownloads: true });
  this.page = await this.context.newPage();
});

After(async function (this: FoncodesWorld) {
  await this.context.close();
});
