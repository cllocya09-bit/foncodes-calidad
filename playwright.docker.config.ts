import { defineConfig } from '@playwright/test';

/**
 * Pruebas de navegador contra el despliegue con Docker (Nginx + API + MySQL real). Requieren `npm run docker:up`.
 * Usan la cuenta "admin" cuya clave está en secrets/admin_password.txt. Uso: npm run e2e:docker
 */
export default defineConfig({
  testDir: 'e2e-docker',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  timeout: 90_000,
  use: { baseURL: process.env.DOCKER_BASE ?? 'http://localhost:9080', channel: process.env.PW_CHANNEL ?? 'msedge', locale: 'es-PE', trace: 'retain-on-failure' },
});
