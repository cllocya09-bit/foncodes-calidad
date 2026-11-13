import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../../server/app';
import { MemoryRepo } from '../../../server/memoryRepo';
import { GestionApp } from '../GestionApp';
import { createSeed } from '../seed';

/**
 * Prueba de integración web <-> API: la interfaz real habla con la API de Express
 * (repositorio en memoria con las mismas reglas que MySQL), sin abrir puertos.
 */
let repo: MemoryRepo;
let failWrites = false;

function stubFetch() {
  const agent = request(createApp(repo, { allowReset: true }));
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

beforeEach(() => {
  localStorage.clear();
  repo = new MemoryRepo(createSeed(new Date(2026, 9, 22)));
  failWrites = false;
  stubFetch();
});
afterEach(() => vi.unstubAllGlobals());

describe('Sistema de gestión conectado a la API', () => {
  it('detecta la API y muestra que está conectado a la base de datos', async () => {
    render(<GestionApp />);
    expect(await screen.findByText(/Conectado a la base de datos MySQL/)).toBeInTheDocument();
  });

  it('un proyecto creado en la interfaz queda guardado en el repositorio de la API', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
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
