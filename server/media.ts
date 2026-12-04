import { randomUUID } from 'node:crypto';
import { mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { HttpError } from './service';

/*
 * Subida de imágenes. Defensas:
 *  - Se identifica el formato por los primeros bytes (JPEG, PNG o WebP), no por el nombre ni por el Content-Type.
 *  - La imagen se vuelve a codificar a WebP: se descartan los metadatos (EXIF, incluida la ubicación GPS del celular)
 *    y cualquier contenido que no sea la imagen en sí.
 *  - Se limita el tamaño del archivo, los píxeles y las dimensiones finales.
 *  - El archivo se guarda con un nombre aleatorio; nunca se usa el nombre que trae la persona.
 */

// Sin caché de archivos: así sharp no deja abiertas las imágenes y se pueden borrar al reemplazarlas (también en Windows)
sharp.cache(false);

export const MAX_BYTES = 5 * 1024 * 1024;
export const NOMBRE_VALIDO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
export const RUTA_MEDIA = '/api/media/';

export function formatoDeImagen(b: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

export async function guardarImagen(contenido: unknown, dir: string): Promise<string> {
  if (!Buffer.isBuffer(contenido) || contenido.length === 0) throw new HttpError(422, 'Envíe una imagen JPG, PNG o WebP.', { imagen: 'Envíe una imagen JPG, PNG o WebP.' });
  if (contenido.length > MAX_BYTES) throw new HttpError(413, 'La imagen pesa más de 5 MB.', { imagen: 'La imagen pesa más de 5 MB.' });
  if (!formatoDeImagen(contenido)) throw new HttpError(422, 'El archivo no es una imagen JPG, PNG o WebP.', { imagen: 'El archivo no es una imagen JPG, PNG o WebP.' });
  const nombre = `${randomUUID()}.webp`;
  try {
    await mkdir(dir, { recursive: true });
    await sharp(contenido, { limitInputPixels: 40_000_000 })
      .rotate() // aplica la orientación del celular antes de descartar los metadatos
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(join(dir, nombre));
  } catch {
    throw new HttpError(422, 'No se pudo leer la imagen. Pruebe con otra.', { imagen: 'No se pudo leer la imagen. Pruebe con otra.' });
  }
  return nombre;
}

/** Borra una imagen subida (no toca las ilustraciones del sitio, que están en /obras/). */
export async function borrarImagen(ruta: string | undefined | null, dir: string) {
  if (!ruta?.startsWith(RUTA_MEDIA)) return;
  const nombre = ruta.slice(RUTA_MEDIA.length);
  if (NOMBRE_VALIDO.test(nombre)) await rm(join(dir, nombre), { force: true });
}
