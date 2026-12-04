import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../../server/app';
import { AuthService } from '../../../server/auth';
import { MemoryRepo } from '../../../server/memoryRepo';
import { GestionApp } from '../GestionApp';
import { createSeed } from '../seed';

/**
 * Prueba de integración web <-> API: la interfaz real habla con la API de Express
 * (repositorio en memoria con las mismas reglas que MySQL), sin abrir puertos.
 */
let repo: MemoryRepo;
let failWrites = false;
const CLAVE = 'Clave-de-prueba-123';

function stubFetch() {
  const agent = request.agent(createApp(repo, { allowReset: true })); // conserva la cookie de sesión, como el navegador
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    const path = String(input);
    const method = (init?.method ?? 'GET').toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';
    if (failWrites && method !== 'get') {
      return new Response(JSON.stringify({ message: 'Error interno del servidor.' }), { status: 500, headers: { 'content-type': 'application/json' } });
    }
    let t = agent[method](path);
    if (init?.body) t = t.set('Content-Type', 'application/json').send(JSON.parse(String(init.body)));
    const r = await t;
    return new Response(r.status === 204 ? null : JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  });
}

beforeEach(async () => {
  localStorage.clear();
  repo = new MemoryRepo(createSeed(new Date(2026, 9, 22)));
  const cuentas = new AuthService(repo);
  await cuentas.crearUsuario('admin', 'Administrador de prueba', 'administrador', CLAVE);
  await cuentas.crearUsuario('monitor1', 'Monitora de prueba', 'monitor', CLAVE);
  failWrites = false;
  stubFetch();
});
afterEach(() => vi.unstubAllGlobals());

/** Escribe usuario y clave en la pantalla de entrada y pulsa "Ingresar". */
async function entrar(user: ReturnType<typeof userEvent.setup>, usuario = 'admin', clave = CLAVE) {
  await user.type(await screen.findByLabelText('Usuario'), usuario);
  await user.type(screen.getByLabelText('Clave'), clave);
  await user.click(screen.getByRole('button', { name: 'Ingresar' }));
}

describe('Sistema de gestión conectado a la API', () => {
  it('detecta la API y muestra que está conectado a la base de datos', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    expect(await screen.findByText(/Conectado a la base de datos MySQL/)).toBeInTheDocument();
  });

  it('un proyecto creado en la interfaz queda guardado en el repositorio de la API', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    await screen.findByText(/Conectado a la base de datos/);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(screen.getByRole('button', { name: /Nuevo proyecto/i }));
    const d = screen.getByRole('dialog');
    await user.type(within(d).getByLabelText('Código'), 'PRY-API-001');
    await user.type(within(d).getByLabelText('Nombre del proyecto'), 'Proyecto guardado en la base');
    await user.selectOptions(within(d).getByLabelText('Departamento'), 'Puno');
    await user.type(within(d).getByLabelText('Distrito'), 'Juli');
    await user.type(within(d).getByLabelText('Inicio'), '2026-11-01');
    await user.type(within(d).getByLabelText('Fin'), '2027-03-01');
    await user.type(within(d).getByLabelText('Presupuesto (S/)'), '90000');
    await user.selectOptions(within(d).getByLabelText('Responsable del proyecto'), 'per-1');
    await user.click(within(d).getByRole('button', { name: /Registrar proyecto/i }));

    expect(await screen.findByRole('button', { name: 'Proyecto guardado en la base' })).toBeInTheDocument();
    const guardado = (await repo.listProjects()).find((p) => p.code === 'PRY-API-001');
    expect(guardado?.budget).toBe(90000);
  });

  it('actualizar el avance de una actividad se guarda en la API y aparece en el historial', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    await screen.findByText(/Conectado a la base de datos/);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(await screen.findByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' }));
    const input = screen.getByLabelText('Avance de Módulos de crianza de cuyes (porcentaje)');
    await user.clear(input);
    await user.type(input, '55');
    await user.tab();
    await waitFor(async () => expect((await repo.getActivity('act-3'))?.progress).toBe(55));
    await user.click(screen.getByRole('tab', { name: 'Historial' }));
    expect(await screen.findByText(/Módulos de crianza de cuyes: 18 % → 55 %/)).toBeInTheDocument();
  });

  it('si el servidor falla, la interfaz muestra el error y conserva los datos', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    await screen.findByText(/Conectado a la base de datos/);
    failWrites = true;
    await user.click(screen.getByRole('button', { name: 'Responsables' }));
    await user.type(screen.getByLabelText('Nombres y apellidos'), 'Ana Lucía Paredes Rojas');
    await user.type(screen.getByLabelText('Cargo'), 'Monitora');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.pe');
    await user.click(screen.getByRole('button', { name: /Registrar responsable/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno del servidor.');
    expect(screen.queryByText('Ana Lucía Paredes Rojas')).toBeNull();
  });


  it('con servidor y sin sesión solo se ve la pantalla de entrada (ningún dato)', async () => {
    render(<GestionApp />);
    expect(await screen.findByRole('heading', { name: 'Ingresar al sistema' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tablero' })).toBeNull();
    expect(screen.queryByText('Biohuertos y riego tecnificado en Ccatcca')).toBeNull();
  });

  it('una clave incorrecta muestra un mensaje claro y no entra; vacío pide usuario y clave', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(await screen.findByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Ingrese su usuario.')).toBeInTheDocument();
    expect(screen.getByText('Ingrese su clave.')).toBeInTheDocument();
    await entrar(user, 'admin', 'clave-equivocada-1');
    expect(await screen.findByText('Usuario o clave incorrectos.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tablero' })).toBeNull();
  });

  it('cerrar sesión vuelve a la entrada y no deja datos en pantalla', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    expect(await screen.findByText('Administrador de prueba')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Cerrar sesión/ })[0]); // hay uno en el menú lateral y otro para móvil
    expect(await screen.findByRole('heading', { name: 'Ingresar al sistema' })).toBeInTheDocument();
    expect(screen.queryByText('Biohuertos y riego tecnificado en Ccatcca')).toBeNull();
  });

  it('un monitor ve el avance pero no los botones de crear, editar ni eliminar', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user, 'monitor1');
    await screen.findByText('Monitora de prueba');
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    expect(screen.queryByRole('button', { name: /Nuevo proyecto/i })).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' }));
    expect(screen.queryByRole('button', { name: /Editar/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /papelera|Eliminar/i })).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Portal público' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Papelera' })).toBeNull();
    expect(screen.getByLabelText('Avance de Módulos de crianza de cuyes (porcentaje)')).toBeInTheDocument(); // el monitor sí registra avances
  });

  it('el administrador mueve un proyecto a la papelera y lo restaura', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    await screen.findByText(/Conectado a la base de datos/);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(await screen.findByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' }));
    await user.click(screen.getByRole('button', { name: /Mover a la papelera/ }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' })).toBeNull());
    expect((await repo.listTrashed()).map((t) => t.project.id)).toEqual(['pro-1']);

    await user.click(screen.getByRole('button', { name: 'Papelera' }));
    expect(await screen.findByText('Biohuertos y riego tecnificado en Ccatcca')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Restaurar/ }));
    expect(await screen.findByText(/Se restauró/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    expect(await screen.findByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' })).toBeInTheDocument();
    expect(await repo.listTrashed()).toEqual([]);
  });

  it('si la sesión termina a mitad de camino, vuelve a la entrada con un aviso', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await entrar(user);
    await screen.findByText(/Conectado a la base de datos/);
    await repo.deleteExpiredSessions('2999-01-01T00:00:00.000Z'); // la sesión vence
    await user.click(screen.getByRole('button', { name: 'Responsables' }));
    await user.type(screen.getByLabelText('Nombres y apellidos'), 'Ana Lucía Paredes Rojas');
    await user.type(screen.getByLabelText('Cargo'), 'Monitora');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.pe');
    await user.click(screen.getByRole('button', { name: /Registrar responsable/i }));
    expect(await screen.findByText(/Su sesión terminó/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ingresar al sistema' })).toBeInTheDocument();
  });

  it('sin API usa el modo local', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    render(<GestionApp />);
    expect(await screen.findByText(/Modo local/)).toBeInTheDocument();
  });

  it('si el servidor devuelve una página HTML (sin API) también usa el modo local', async () => {
    vi.stubGlobal('fetch', async () => new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } }));
    render(<GestionApp />);
    expect(await screen.findByText(/Modo local/)).toBeInTheDocument();
  });
});
