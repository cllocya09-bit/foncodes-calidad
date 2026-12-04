// @vitest-environment node
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createSeed } from '../../src/gestion/seed';
import { createApp } from '../app';
import { AuthService, BLOQUEO_MINUTOS, MAX_FALLOS, hashClave, verificarClave } from '../auth';
import { MemoryRepo } from '../memoryRepo';
import { CLAVE_PRUEBA, agenteCon } from './acceso';

let repo: MemoryRepo;
let app: ReturnType<typeof createApp>;
let dir: string;
const creadas: string[] = [];

beforeEach(async () => {
  repo = new MemoryRepo(createSeed(new Date(2026, 9, 22)));
  dir = await mkdtemp(join(tmpdir(), 'foncodes-img-'));
  creadas.push(dir);
  app = createApp(repo, { allowReset: true, dirImagenes: dir });
});
afterAll(async () => {
  for (const d of creadas) await rm(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const png = (ancho = 40, alto = 30) => sharp({ create: { width: ancho, height: alto, channels: 3, background: '#c0392b' } }).png().toBuffer();
const subir = (agente: ReturnType<typeof request.agent>, ruta: string, cuerpo: Buffer | string, tipo = 'image/png') =>
  agente.post(ruta).set('Content-Type', tipo).send(typeof cuerpo === 'string' ? Buffer.from(cuerpo) : cuerpo);
const proyectoNuevo = { code: 'PRY-SEG-1', name: 'Obra de prueba de seguridad', department: 'Cusco', province: 'Quispicanchi', district: 'Ccatcca', description: '', status: 'Planificado', startDate: '2026-11-01', endDate: '2027-03-01', budget: 100000, responsibleId: 'per-1' };

describe('Sin sesión no se entra a la gestión', () => {
  it('toda ruta de gestión responde 401, y solo lo público está abierto', async () => {
    const anonimo = request(app);
    for (const [metodo, ruta] of [['get', '/api/gestion'], ['post', '/api/proyectos'], ['put', '/api/proyectos/pro-1'], ['delete', '/api/proyectos/pro-1'], ['get', '/api/papelera'], ['get', '/api/auditoria'], ['post', '/api/demo/reset'], ['patch', '/api/actividades/act-1/avance'], ['get', '/api/proyectos/pro-1/publicacion']] as const) {
      const r = await anonimo[metodo](ruta).send({});
      expect(r.status, `${metodo} ${ruta}`).toBe(401);
    }
    expect((await anonimo.get('/api/health')).status).toBe(200);
    expect((await anonimo.get('/api/publico/obras')).status).toBe(200);
  });
});

describe('Inicio de sesión', () => {
  it('una clave incorrecta y un usuario inexistente dan el mismo mensaje (no revela qué cuentas existen)', async () => {
    await agenteCon(app, repo, 'administrador');
    const clavemala = await request(app).post('/api/auth/login').send({ usuario: 'prueba_administrador', clave: 'incorrecta-123456' });
    const sinusuario = await request(app).post('/api/auth/login').send({ usuario: 'no_existe', clave: 'incorrecta-123456' });
    expect(clavemala.status).toBe(401);
    expect(sinusuario.status).toBe(401);
    expect(clavemala.body.message).toBe(sinusuario.body.message);
  });

  it('la cookie es HttpOnly y SameSite=Strict, y es Secure solo cuando el sitio va por HTTPS', async () => {
    await new AuthService(repo).crearUsuario('ana', 'Ana', 'gerente', CLAVE_PRUEBA);
    const normal = await request(app).post('/api/auth/login').send({ usuario: 'ana', clave: CLAVE_PRUEBA });
    const cookie = String(normal.headers['set-cookie']);
    expect(cookie).toMatch(/foncodes_sid=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).not.toMatch(/Secure/);
    const https = await request(createApp(repo, { cookieSegura: true, dirImagenes: dir })).post('/api/auth/login').send({ usuario: 'ana', clave: CLAVE_PRUEBA });
    expect(String(https.headers['set-cookie'])).toMatch(/Secure/);
  });

  it('la respuesta nunca incluye la clave ni su hash, y cerrar sesión invalida la cookie', async () => {
    await new AuthService(repo).crearUsuario('ana', 'Ana', 'gerente', CLAVE_PRUEBA);
    const agente = request.agent(app);
    const r = await agente.post('/api/auth/login').send({ usuario: 'ana', clave: CLAVE_PRUEBA });
    expect(JSON.stringify(r.body)).not.toMatch(/scrypt|clave/i);
    expect((await agente.get('/api/auth/yo')).body.usuario).toMatchObject({ usuario: 'ana', rol: 'gerente' });
    expect((await agente.post('/api/auth/logout')).status).toBe(204);
    expect((await agente.get('/api/auth/yo')).status).toBe(401);
  });

  it('en la base la clave se guarda con scrypt y el código de sesión solo como hash', async () => {
    await new AuthService(repo).crearUsuario('ana', 'Ana', 'gerente', CLAVE_PRUEBA);
    const u = await repo.findUserByName('ana');
    expect(u?.claveHash).toMatch(/^scrypt\$/);
    expect(u?.claveHash).not.toContain(CLAVE_PRUEBA);
    const s = await new AuthService(repo).iniciarSesion('ana', CLAVE_PRUEBA);
    expect(await repo.getSession(s.token)).toBeNull(); // el código en claro no está guardado
  });

  it('tras 5 intentos fallidos la cuenta se bloquea 15 minutos, aunque luego se use la clave correcta', async () => {
    const auth = new AuthService(repo);
    await auth.crearUsuario('ana', 'Ana', 'gerente', CLAVE_PRUEBA);
    const t0 = new Date('2026-12-01T10:00:00Z');
    for (let i = 0; i < MAX_FALLOS; i++) await expect(auth.iniciarSesion('ana', 'mala-clave-12345', t0)).rejects.toMatchObject({ status: 401 });
    await expect(auth.iniciarSesion('ana', CLAVE_PRUEBA, new Date(t0.getTime() + 60_000))).rejects.toMatchObject({ status: 429 });
    const despues = await auth.iniciarSesion('ana', CLAVE_PRUEBA, new Date(t0.getTime() + (BLOQUEO_MINUTOS + 1) * 60_000));
    expect(despues.usuario.usuario).toBe('ana');
  });

  it('una sesión vencida deja de valer', async () => {
    const auth = new AuthService(repo);
    await auth.crearUsuario('ana', 'Ana', 'gerente', CLAVE_PRUEBA);
    const t0 = new Date('2026-12-01T10:00:00Z');
    const s = await auth.iniciarSesion('ana', CLAVE_PRUEBA, t0);
    expect(await auth.autenticar(s.token, new Date(t0.getTime() + 60_000))).not.toBeNull();
    expect(await auth.autenticar(s.token, new Date(t0.getTime() + 9 * 3_600_000))).toBeNull();
  });

  it('las claves se comparan bien y una cadena de hash dañada no la acepta', async () => {
    const h = await hashClave('otra-clave-larga-1');
    expect(await verificarClave('otra-clave-larga-1', h)).toBe(true);
    expect(await verificarClave('otra-clave-larga-2', h)).toBe(false);
    expect(await verificarClave('x', 'basura')).toBe(false);
  });

  it('exige una clave de al menos 12 caracteres y no repetitiva', async () => {
    const auth = new AuthService(repo);
    await expect(auth.crearUsuario('a', 'A', 'monitor', 'corta')).rejects.toMatchObject({ status: 422 });
    await expect(auth.crearUsuario('a', 'A', 'monitor', 'aaaaaaaaaaaaaaaa')).rejects.toMatchObject({ status: 422 });
  });
});

describe('Permisos por rol', () => {
  it('el monitor registra avances pero no crea ni elimina proyectos', async () => {
    const monitor = await agenteCon(app, repo, 'monitor');
    expect((await monitor.patch('/api/actividades/act-3/avance').send({ progress: 60 })).status).toBe(200);
    expect((await monitor.get('/api/gestion')).status).toBe(200);
    expect((await monitor.post('/api/proyectos').send(proyectoNuevo)).status).toBe(403);
    expect((await monitor.delete('/api/proyectos/pro-1')).status).toBe(403);
    expect((await monitor.get('/api/papelera')).status).toBe(403);
  });

  it('el gerente solo consulta', async () => {
    const gerente = await agenteCon(app, repo, 'gerente');
    expect((await gerente.get('/api/gestion')).status).toBe(200);
    expect((await gerente.post('/api/proyectos').send(proyectoNuevo)).status).toBe(403);
    expect((await gerente.patch('/api/actividades/act-3/avance').send({ progress: 60 })).status).toBe(403);
    expect((await gerente.post('/api/evidencias').send({})).status).toBe(403);
  });

  it('el jefe de proyecto gestiona proyectos pero no publica, no elimina ni toca el presupuesto', async () => {
    const jefe = await agenteCon(app, repo, 'jefe_proyecto');
    expect((await jefe.post('/api/proyectos').send(proyectoNuevo)).status).toBe(201);
    expect((await jefe.delete('/api/proyectos/pro-1')).status).toBe(403);
    expect((await jefe.put('/api/proyectos/pro-1/publicacion').send({ publicado: false, programa: 'haku_winay' })).status).toBe(403);
    expect((await jefe.post('/api/partidas').send({})).status).toBe(403);
    expect((await jefe.post('/api/responsables').send({})).status).toBe(403);
    expect((await jefe.post('/api/demo/reset')).status).toBe(403);
  });
});

describe('Defensa contra peticiones desde otros sitios', () => {
  it('rechaza un cambio si el navegador indica que viene de otro origen', async () => {
    const admin = await agenteCon(app, repo);
    const r = await admin.post('/api/proyectos').set('Origin', 'https://sitio-malicioso.example').send(proyectoNuevo);
    expect(r.status).toBe(403);
    expect(r.body.message).toMatch(/origen/i);
    expect((await admin.get('/api/gestion')).body.projects.some((p: { code: string }) => p.code === 'PRY-SEG-1')).toBe(false);
  });
});

describe('Publicación de una obra en el portal', () => {
  it('no deja publicar sin portada, sin resumen ni sin descripción de la imagen', async () => {
    const admin = await agenteCon(app, repo);
    const id = (await admin.post('/api/proyectos').send(proyectoNuevo)).body.id;
    const r = await admin.put(`/api/proyectos/${id}/publicacion`).send({ publicado: true, programa: 'agua_mas', comunidad: '', familias: 10, resumen: 'corto' });
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.errors).sort()).toEqual(['comunidad', 'portada', 'resumen']);
    expect((await admin.put(`/api/proyectos/${id}/publicacion`).send({ publicado: false, programa: 'inventado', familias: -3 })).body.errors).toMatchObject({ programa: expect.any(String), familias: expect.any(String) });
  });

  it('flujo completo: subir la portada, publicar, verla en el portal público y retirarla', async () => {
    const admin = await agenteCon(app, repo);
    const id = (await admin.post('/api/proyectos').send(proyectoNuevo)).body.id;
    const sube = await subir(admin, `/api/proyectos/${id}/imagen?alt=${encodeURIComponent('Vista de la obra terminada en la comunidad')}`, await png());
    expect(sube.status).toBe(201);
    expect(sube.body.portada).toMatch(/^\/api\/media\/[0-9a-f-]{36}\.webp$/);
    const pub = await admin.put(`/api/proyectos/${id}/publicacion`).send({ publicado: true, programa: 'agua_mas', comunidad: 'Ccollana', familias: 25, nucleoEjecutor: 'NE Ccollana', yachachiq: 'Ing. Prueba', resumen: 'Sistema de agua para veinticinco familias de la comunidad.', componentes: ['Captación', 'Línea de conducción'] });
    expect(pub.status).toBe(200);

    const publico = (await request(app).get('/api/publico/obras')).body as Record<string, unknown>[];
    const obra = publico.find((o) => o.id === id) as Record<string, unknown>;
    expect(obra).toMatchObject({ name: proyectoNuevo.name, community: 'Ccollana', beneficiaryFamilies: 25, status: 'En formulación', imageReferential: false });
    // lo privado no sale al público
    expect(JSON.stringify(publico)).not.toMatch(/authorId|fileName|responsibleId|bcondori@ejemplo/);
    // la imagen subida se puede ver sin iniciar sesión
    const img = await request(app).get(String(obra.image));
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/webp');
    expect(img.headers['x-content-type-options']).toBe('nosniff');

    await admin.put(`/api/proyectos/${id}/publicacion`).send({ ...pub.body, publicado: false });
    expect(((await request(app).get('/api/publico/obras')).body as { id: string }[]).some((o) => o.id === id)).toBe(false);
  });

  it('el portal solo muestra las obras publicadas (en los datos de demostración, 4 de 5)', async () => {
    const lista = (await request(app).get('/api/publico/obras')).body as { id: string; progressPercent: number; spending: { planned: number } }[];
    expect(lista.map((o) => o.id)).toEqual(['pro-1', 'pro-2', 'pro-3', 'pro-4']);
    expect(lista[0].spending.planned).toBeGreaterThan(0);
    // lo que se publique o retire debe verse al instante: el navegador revalida en vez de guardar la lista
    const r = await request(app).get('/api/publico/obras');
    expect(r.headers['cache-control']).toBe('public, no-cache');
    expect(r.headers.etag).toBeTruthy();
    expect((await request(app).get('/api/publico/obras').set('If-None-Match', r.headers.etag)).status).toBe(304);
    expect(lista[0].progressPercent).toBeGreaterThanOrEqual(0);
  });
});

describe('Subida de imágenes: defensas', () => {
  const ruta = '/api/proyectos/pro-1/imagen';

  it('rechaza lo que no es una imagen aunque diga serlo (texto, SVG con script, GIF)', async () => {
    const admin = await agenteCon(app, repo);
    for (const falso of ['esto no es una imagen, es texto', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00']) {
      const r = await subir(admin, ruta, falso, 'image/png');
      expect(r.status, falso.slice(0, 20)).toBe(422);
    }
    expect(await readdir(dir)).toEqual([]); // no se guardó nada
  });

  it('rechaza un tipo de contenido no permitido y un archivo de más de 5 MB', async () => {
    const admin = await agenteCon(app, repo);
    expect((await subir(admin, ruta, await png(), 'image/svg+xml')).status).toBeGreaterThanOrEqual(400);
    const grande = Buffer.concat([await png(), Buffer.alloc(5 * 1024 * 1024 + 10)]);
    expect((await subir(admin, ruta, grande)).status).toBe(413);
  });

  it('quita los metadatos (EXIF) y reduce las imágenes grandes', async () => {
    const admin = await agenteCon(app, repo);
    const conExif = await sharp({ create: { width: 3200, height: 2000, channels: 3, background: '#2f7a8c' } }).jpeg().withExif({ IFD0: { ImageDescription: 'ubicacion-secreta-de-una-familia' } }).toBuffer();
    expect((await sharp(conExif).metadata()).exif).toBeDefined();
    const r = await subir(admin, ruta, conExif, 'image/jpeg');
    expect(r.status).toBe(201);
    const guardado = join(dir, String(r.body.portada).split('/').pop() as string);
    const meta = await sharp(guardado).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.format).toBe('webp');
    expect(meta.width).toBeLessThanOrEqual(1600);
  });

  it('el nombre del archivo lo elige el servidor y no se puede salir de la carpeta de imágenes', async () => {
    const admin = await agenteCon(app, repo);
    const r = await subir(admin, `${ruta}?alt=x`, await png());
    expect(r.body.portada).toMatch(/^\/api\/media\/[0-9a-f-]{36}\.webp$/);
    for (const mala of ['..%2F..%2Fetc%2Fpasswd', '%2e%2e%2fpackage.json', 'a.webp', 'x.php', '..']) {
      expect((await request(app).get(`/api/media/${mala}`)).status, mala).toBe(404);
    }
  });

  it('solo el administrador puede subir imágenes de obras; el monitor, solo la foto de una evidencia', async () => {
    const monitor = await agenteCon(app, repo, 'monitor');
    expect((await subir(monitor, ruta, await png())).status).toBe(403);
    const ev = (await monitor.post('/api/evidencias').send({ projectId: 'pro-1', description: 'Foto de la obra', date: '2026-10-20', authorId: 'per-1' })).body;
    expect((await subir(monitor, `/api/evidencias/${ev.id}/foto`, await png())).status).toBe(201);
    expect((await subir(await agenteCon(app, repo, 'gerente'), `/api/evidencias/${ev.id}/foto`, await png())).status).toBe(403);
  });

  it('la imagen de portada reemplazada se borra del disco', async () => {
    const admin = await agenteCon(app, repo);
    const primera = (await subir(admin, ruta, await png(20, 20))).body.portada as string;
    const archivo1 = join(dir, primera.split('/').pop() as string);
    expect(existsSync(archivo1)).toBe(true);
    await subir(admin, ruta, await png(30, 30));
    expect(existsSync(archivo1)).toBe(false);
  });
});

describe('Papelera', () => {
  it('eliminar oculta el proyecto del portal y de la gestión, y restaurar lo devuelve con todo lo suyo', async () => {
    const admin = await agenteCon(app, repo);
    const antes = (await admin.get('/api/gestion')).body;
    await admin.delete('/api/proyectos/pro-1');
    expect(((await request(app).get('/api/publico/obras')).body as { id: string }[]).some((o) => o.id === 'pro-1')).toBe(false);
    expect((await admin.put('/api/proyectos/pro-1').send(proyectoNuevo)).status).toBe(404); // ya no se puede editar
    expect((await admin.post('/api/restaurar')).status).toBe(404);
    expect((await admin.post('/api/papelera/pro-1/restaurar')).status).toBe(204);
    const despues = (await admin.get('/api/gestion')).body;
    expect(despues.projects).toHaveLength(antes.projects.length);
    expect(despues.activities).toHaveLength(antes.activities.length);
    expect(despues.evidence).toHaveLength(antes.evidence.length);
    expect(((await request(app).get('/api/publico/obras')).body as { id: string }[]).some((o) => o.id === 'pro-1')).toBe(true);
  });

  it('no se puede eliminar definitivamente un proyecto que no está en la papelera', async () => {
    const admin = await agenteCon(app, repo);
    expect((await admin.delete('/api/papelera/pro-1')).status).toBe(404);
  });

  it('el borrado definitivo también elimina las imágenes subidas de ese proyecto', async () => {
    const admin = await agenteCon(app, repo);
    const portada = (await subir(admin, '/api/proyectos/pro-1/imagen', await png())).body.portada as string;
    const archivo = join(dir, portada.split('/').pop() as string);
    expect(existsSync(archivo)).toBe(true);
    await admin.delete('/api/proyectos/pro-1');
    expect(existsSync(archivo)).toBe(true); // en la papelera todavía se conserva
    await admin.delete('/api/papelera/pro-1');
    expect(existsSync(archivo)).toBe(false);
  });

  it('el código de un proyecto en la papelera sigue reservado', async () => {
    const admin = await agenteCon(app, repo);
    await admin.delete('/api/proyectos/pro-1');
    const r = await admin.post('/api/proyectos').send({ ...proyectoNuevo, code: 'PRY-2026-001' });
    expect(r.status).toBe(409);
  });
});

describe('Auditoría', () => {
  it('registra quién hizo qué, no guarda claves y solo la ve el administrador', async () => {
    const admin = await agenteCon(app, repo);
    await admin.delete('/api/proyectos/pro-2');
    await admin.post('/api/papelera/pro-2/restaurar');
    await request(app).post('/api/auth/login').send({ usuario: 'prueba_administrador', clave: 'clave-equivocada-1' });
    const lista = (await admin.get('/api/auditoria')).body as { accion: string; usuario: string }[];
    const acciones = lista.map((a) => a.accion);
    expect(acciones).toEqual(expect.arrayContaining(['Inicio de sesión', 'Proyecto movido a la papelera', 'Proyecto restaurado', 'Intento de acceso fallido']));
    expect(lista.find((a) => a.accion === 'Proyecto restaurado')?.usuario).toContain('prueba_administrador');
    expect(JSON.stringify(lista)).not.toMatch(/clave-equivocada|Clave-de-prueba|scrypt/);
    expect((await (await agenteCon(app, repo, 'gerente')).get('/api/auditoria')).status).toBe(403);
  });
});
