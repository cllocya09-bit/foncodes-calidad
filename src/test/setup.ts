import '@testing-library/jest-dom/vitest';

// Los tests del servidor corren en entorno Node (sin DOM)
if (typeof window !== 'undefined') {
  // jsdom no implementa scrollIntoView ni scrollTo
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = () => {};
}
