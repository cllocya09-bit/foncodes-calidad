import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { traducir, type Clave, type Idioma } from '../lib/idiomas';

interface IdiomaContext {
  idioma: Idioma;
  setIdioma: (i: Idioma) => void;
  t: (clave: Clave) => string;
}

const porDefecto: IdiomaContext = { idioma: 'es', setIdioma: () => {}, t: (c) => traducir('es', c) };
const Ctx = createContext<IdiomaContext>(porDefecto);

const CLAVE = 'foncodes_idioma';

function leer(): Idioma {
  try {
    const v = localStorage.getItem(CLAVE);
    if (v === 'qu' || v === 'ay' || v === 'es') return v;
  } catch { /* sin almacenamiento: se usa español */ }
  return 'es';
}

export const IdiomaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [idioma, setIdiomaEstado] = useState<Idioma>(leer);

  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);

  const setIdioma = useCallback((i: Idioma) => {
    setIdiomaEstado(i);
    try { localStorage.setItem(CLAVE, i); } catch { /* se ignora */ }
  }, []);

  const valor = useMemo<IdiomaContext>(() => ({ idioma, setIdioma, t: (c) => traducir(idioma, c) }), [idioma, setIdioma]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
};

export const useIdioma = () => useContext(Ctx);
