import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages publica en /<repositorio>/: el flujo de publicación pasa VITE_BASE. En local y en Docker es '/'.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  // En desarrollo, /api se reenvía a la API (npm run api). El servidor de vista previa no la reenvía,
  // así las pruebas E2E y BDD usan el modo local y nunca modifican tu base de datos.
  server: { proxy: { '/api': `http://localhost:${process.env.API_PORT ?? 3100}` } },
  preview: { proxy: {} }, // por defecto 'preview' hereda server.proxy: se desactiva a propósito
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 20000,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/qa/**', 'src/gestion/**', 'server/**'],
      exclude: ['**/__tests__/**', '**/*.test.{ts,tsx}', 'server/index.ts'],
      reporter: ['text', 'html', 'json-summary'],
      // Si la cobertura baja de estos mínimos, `npm run coverage` falla (también en el CI).
      thresholds: { statements: 85, branches: 75, functions: 80, lines: 85 },
    },
  },
});
