// @vitest-environment node
import { describe, expect, it } from 'vitest';
import config from '../../vite.config';

/**
 * Las pruebas E2E, BDD y Selenium usan `vite preview`. Si ese servidor reenviara /api a la API real,
 * una prueba podría modificar la base de datos MySQL del usuario (DEF-14).
 */
describe('configuración de Vite', () => {
  it('el servidor de vista previa NO reenvía /api (las pruebas no tocan la base real)', () => {
    expect(config.preview?.proxy).toEqual({});
  });

  it('el servidor de desarrollo sí reenvía /api a la API local', () => {
    expect(Object.keys(config.server?.proxy ?? {})).toContain('/api');
  });
});
