export type Idioma = 'es' | 'qu' | 'ay';

export const IDIOMAS: Array<{ codigo: Idioma; nombre: string }> = [
  { codigo: 'es', nombre: 'Español' },
  { codigo: 'qu', nombre: 'Quechua' },
  { codigo: 'ay', nombre: 'Aimara' },
];

type Clave = 'bienvenida' | 'explorarMapa' | 'escuchar' | 'detener' | 'avisoTraduccion';

// Traducciones de referencia para los textos más visibles. Falta validarlas con hablantes nativos antes de publicarlas.
export const TEXTOS: Record<Idioma, Record<Clave, string>> = {
  es: {
    bienvenida: 'Bienvenidos',
    explorarMapa: 'Explorar el mapa de obras',
    escuchar: 'Escuchar esta página',
    detener: 'Detener la lectura',
    avisoTraduccion: '',
  },
  qu: {
    bienvenida: 'Allin hamusqaykichik',
    explorarMapa: "Llamk'aykunata mapapi qhaway",
    escuchar: "Kay p'anqata uyariy",
    detener: 'Uyariyta tukuy',
    avisoTraduccion: 'Traducción de referencia: falta validarla con hablantes de quechua.',
  },
  ay: {
    bienvenida: 'Walikiw jutapxtaxa',
    explorarMapa: 'Lurawinaka mapana uñjaña',
    escuchar: "Aka panka ist'aña",
    detener: "Ist'aña tukuyaña",
    avisoTraduccion: 'Traducción de referencia: falta validarla con hablantes de aimara.',
  },
};

export function traducir(idioma: Idioma, clave: Clave): string {
  return TEXTOS[idioma][clave] || TEXTOS.es[clave];
}

export type { Clave };
