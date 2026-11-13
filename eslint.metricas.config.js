// Configuración SOLO para medir mantenibilidad (Práctica 11 y 12): añade reglas de tamaño y complejidad como advertencias.
import base from './eslint.config.js';

export default [
  ...base,
  {
    files: ['src/**/*.{ts,tsx}', 'server/**/*.ts', 'scripts/**/*.ts'],
    ignores: ['**/__tests__/**', '**/*.test.*'],
    rules: {
      complexity: ['warn', 12],
      'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
      'max-lines': ['warn', { max: 400, skipBlankLines: true, skipComments: true }],
    },
  },
];
