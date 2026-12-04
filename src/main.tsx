import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { IdiomaProvider } from './hooks/useIdioma';

const GestionApp = lazy(() => import('./gestion/GestionApp').then((m) => ({ default: m.GestionApp })));

const isGestion = () => window.location.hash.startsWith('#/gestion');

function Router() {
  const [gestion, setGestion] = useState(isGestion);

  useEffect(() => {
    const onHash = () => {
      const next = isGestion();
      setGestion(next);
      if (next !== gestion) window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [gestion]);

  return gestion ? (
    <Suspense fallback={<p className="p-8 text-stone-600">Cargando el sistema de gestión...</p>}>
      <GestionApp />
    </Suspense>
  ) : (
    <App />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IdiomaProvider>
      <Router />
    </IdiomaProvider>
  </StrictMode>,
);

// Modo sin conexión: solo en la versión publicada (en desarrollo estorbaría al recargar).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* sin modo sin conexión; la página funciona igual */ });
  });
}
