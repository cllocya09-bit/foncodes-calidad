import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import type { Rol, Usuario } from '../src/gestion/types';
import type { Repo, UserRecord } from './repo';
import { HttpError } from './service';

/*
 * Acceso al sistema: cuentas con rol, claves guardadas con scrypt y sesiones por cookie.
 *  - La clave nunca se guarda ni se registra; se compara en tiempo constante.
 *  - La cookie (HttpOnly, SameSite=Strict) lleva un código aleatorio; en la base solo se guarda su hash SHA-256.
 *  - Tras 5 intentos fallidos la cuenta se bloquea 15 minutos. El mensaje es el mismo si el usuario no existe.
 */

export const COOKIE = 'foncodes_sid';
export const MAX_FALLOS = 5;
export const BLOQUEO_MINUTOS = 15;
export const SESION_HORAS = 8;
export const CLAVE_MINIMA = 12;

const N = 16384;
const R = 8;
const P = 1;
const LARGO = 64;

const derivar = (clave: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> =>
  new Promise((ok, fallo) => scrypt(clave, sal, LARGO, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? fallo(e) : ok(k))));

export async function hashClave(clave: string): Promise<string> {
  const sal = randomBytes(16);
  const k = await derivar(clave, sal, N, R, P);
  return `scrypt$${N}$${R}$${P}$${sal.toString('base64')}$${k.toString('base64')}`;
}

export async function verificarClave(clave: string, guardado: string): Promise<boolean> {
  const [alg, n, r, p, sal, hash] = guardado.split('$');
  if (alg !== 'scrypt' || !sal || !hash) return false;
  try {
    const esperado = Buffer.from(hash, 'base64');
    const k = await derivar(clave, Buffer.from(sal, 'base64'), Number(n), Number(r), Number(p));
    return k.length === esperado.length && timingSafeEqual(k, esperado);
  } catch {
    return false;
  }
}

export const sha256 = (t: string) => createHash('sha256').update(t).digest('hex');

export function validarPoliticaDeClave(clave: string): string | null {
  if (clave.length < CLAVE_MINIMA) return `La clave debe tener al menos ${CLAVE_MINIMA} caracteres.`;
  if (new Set(clave).size < 5) return 'La clave es demasiado repetitiva.';
  return null;
}

const publico = (u: UserRecord): Usuario => ({ id: u.id, usuario: u.usuario, nombre: u.nombre, rol: u.rol });

// Hash de una clave que nadie conoce: se verifica contra él cuando el usuario no existe, para que tarde lo mismo
let falso: Promise<string> | null = null;
const hashFalso = () => (falso ??= hashClave(randomUUID()));

export class AuthService {
  constructor(private readonly repo: Repo) {}

  async crearUsuario(usuario: string, nombre: string, rol: Rol, clave: string): Promise<Usuario> {
    const politica = validarPoliticaDeClave(clave);
    if (politica) throw new HttpError(422, politica, { clave: politica });
    const u: UserRecord = { id: `usr-${randomUUID().slice(0, 8)}`, usuario, nombre, rol, claveHash: await hashClave(clave), intentosFallidos: 0, creadoEn: new Date().toISOString() };
    await this.repo.insertUser(u);
    return publico(u);
  }

  /** Crea la cuenta del administrador la primera vez (si todavía no hay ninguna cuenta). */
  async asegurarAdministrador(usuario: string, clave: string): Promise<boolean> {
    if ((await this.repo.listUsers()).length > 0) return false;
    await this.crearUsuario(usuario, 'Administrador', 'administrador', clave);
    return true;
  }

  async iniciarSesion(usuario: string, clave: string, ahora = new Date()): Promise<{ token: string; usuario: Usuario; expiraEn: string }> {
    const generico = new HttpError(401, 'Usuario o clave incorrectos.');
    const u = await this.repo.findUserByName(usuario);
    if (!u) {
      await verificarClave(clave, await hashFalso());
      throw generico;
    }
    if (u.bloqueadoHasta && new Date(u.bloqueadoHasta) > ahora) {
      const min = Math.ceil((new Date(u.bloqueadoHasta).getTime() - ahora.getTime()) / 60000);
      throw new HttpError(429, `Demasiados intentos fallidos. Intente de nuevo en ${min} minuto${min === 1 ? '' : 's'}.`);
    }
    if (!(await verificarClave(clave, u.claveHash))) {
      const fallos = u.intentosFallidos + 1;
      await this.repo.setLoginState(u.id, fallos >= MAX_FALLOS ? 0 : fallos, fallos >= MAX_FALLOS ? new Date(ahora.getTime() + BLOQUEO_MINUTOS * 60000).toISOString() : null);
      throw generico;
    }
    await this.repo.setLoginState(u.id, 0, null);
    const token = randomBytes(32).toString('base64url');
    const expiraEn = new Date(ahora.getTime() + SESION_HORAS * 3600000).toISOString();
    await this.repo.deleteExpiredSessions(ahora.toISOString());
    await this.repo.createSession(sha256(token), u.id, ahora.toISOString(), expiraEn);
    return { token, usuario: publico(u), expiraEn };
  }

  async autenticar(token: string | undefined, ahora = new Date()): Promise<Usuario | null> {
    if (!token || token.length > 100) return null;
    const hash = sha256(token);
    const s = await this.repo.getSession(hash);
    if (!s) return null;
    if (new Date(s.expiraEn) <= ahora) {
      await this.repo.deleteSession(hash);
      return null;
    }
    return publico(s.user);
  }

  async cerrarSesion(token: string | undefined) {
    if (token) await this.repo.deleteSession(sha256(token));
  }
}

// ---------- Cookies (sin dependencias) ----------

export function leerCookie(req: Request, nombre: string): string | undefined {
  for (const par of (req.headers.cookie ?? '').split(';')) {
    const i = par.indexOf('=');
    if (i > 0 && par.slice(0, i).trim() === nombre) return decodeURIComponent(par.slice(i + 1).trim());
  }
  return undefined;
}

export function ponerCookie(res: Response, token: string, segundos: number, seguro: boolean) {
  res.append('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${segundos}; HttpOnly; SameSite=Strict${seguro ? '; Secure' : ''}`);
}

export function borrarCookie(res: Response, seguro: boolean) {
  res.append('Set-Cookie', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict${seguro ? '; Secure' : ''}`);
}
