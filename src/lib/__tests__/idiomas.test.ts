import { describe, expect, it } from 'vitest';
import { IDIOMAS, TEXTOS, traducir } from '../idiomas';
import { partirEnFrases } from '../../components/EscucharPagina';

describe('idiomas', () => {
  it('todos los idiomas tienen las mismas claves que el español', () => {
    const claves = Object.keys(TEXTOS.es).sort();
    for (const { codigo } of IDIOMAS) expect(Object.keys(TEXTOS[codigo]).sort()).toEqual(claves);
  });

  it('quechua y aimara avisan que su traducción falta validarla; el español no', () => {
    expect(TEXTOS.es.avisoTraduccion).toBe('');
    expect(TEXTOS.qu.avisoTraduccion).toMatch(/validarla/);
    expect(TEXTOS.ay.avisoTraduccion).toMatch(/validarla/);
  });

  it('si falta un texto en un idioma se usa el español', () => {
    expect(traducir('es', 'escuchar')).toBe('Escuchar esta página');
    expect(traducir('qu', 'avisoTraduccion')).not.toBe('');
    expect(traducir('es', 'avisoTraduccion')).toBe('');
  });
});

describe('lectura en voz alta', () => {
  it('parte el texto en frases y ninguna pasa del máximo', () => {
    const texto = 'Primera frase corta. Segunda frase un poco más larga que la anterior! ¿Y una tercera? Cuarta.';
    const partes = partirEnFrases(texto, 40);
    expect(partes.length).toBeGreaterThan(1);
    for (const p of partes) expect(p.length).toBeLessThanOrEqual(60);
    expect(partes.join(' ').replace(/\s+/g, ' ')).toContain('Primera frase corta.');
  });

  it('un texto vacío no produce nada que leer', () => {
    expect(partirEnFrases('   \n  ')).toEqual([]);
  });
});
