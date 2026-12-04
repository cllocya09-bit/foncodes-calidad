import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../../server/app';
import { MemoryRepo } from '../../../server/memoryRepo';
import { MOCK_PROJECTS } from '../../data/mockData';
import { createSeed } from '../../gestion/seed';
import { cargarObrasPublicadas } from '../../hooks/useObras';
import { ProjectsMapExplorer } from '../ProjectsMapExplorer';

/** El portal público lee las obras publicadas desde la API real (repositorio en memoria, mismas rutas), sin abrir puertos. */
let repo: MemoryRepo;

function conservarServidor() {
  const agente = request(createApp(repo));
  vi.stubGlobal('fetch', async (input: string) => {
    const r = await agente.get(String(input));
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'content-type': 'application/json' } });
  });
}

beforeEach(() => {
  repo = new MemoryRepo(createSeed(new Date(2026, 9, 22)));
  conservarServidor();
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('Portal público: obras que vienen de la gestión', () => {
  it('muestra solo las obras publicadas (4 de 5) y no las que están sin publicar', async () => {
    render(<ProjectsMapExplorer />);
    expect(await screen.findAllByRole('article')).toHaveLength(4);
    expect(screen.getByRole('button', { name: /Vista previa de la obra: Biohuertos y riego tecnificado en Ccatcca/ })).toBeInTheDocument();
    expect(screen.queryByText(/Reservorios de geomembrana/)).toBeNull();
  });

  it('mientras llega la respuesta se avisa que se están cargando las obras', () => {
    render(<ProjectsMapExplorer />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando las obras');
  });

  it('la ficha muestra el gasto, el sello de verificación y la línea de tiempo con datos de la gestión', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer />);
    await u.click(await screen.findByRole('button', { name: /Vista previa de la obra: Biohuertos/ }));
    await u.click(screen.getByRole('button', { name: /ficha técnica completa/ }));
    const ficha = screen.getByRole('dialog');
    expect(within(ficha).getByText('Cómo se gasta cada sol')).toBeInTheDocument();
    expect(within(ficha).getByText(/ejecutados de S\/\. [\d.,]+ programados/)).toBeInTheDocument();
    expect(within(ficha).getByRole('progressbar', { name: 'Gasto ejecutado frente al programado' })).toBeInTheDocument();
    expect(within(ficha).getByText(/Verificado:/)).toBeInTheDocument();
    expect(within(ficha).getByText('Así avanzó la obra')).toBeInTheDocument();
    expect(within(ficha).getByText('Fotografías de 260 biohuertos terminados')).toBeInTheDocument();
    // lo privado de la gestión no llega al portal
    expect(ficha.textContent).not.toMatch(/bcondori@ejemplo|per-\d/);
  });

  it('al publicar otra obra desde la gestión, aparece en el portal', async () => {
    const pub = (await repo.getPublication('pro-5'))!;
    await repo.savePublication('pro-5', { ...pub, publicado: true });
    render(<ProjectsMapExplorer />);
    expect(await screen.findAllByRole('article')).toHaveLength(5);
    expect(screen.getByRole('button', { name: /Vista previa de la obra: Reservorios de geomembrana/ })).toBeInTheDocument();
  });

  it('sin ninguna obra publicada se explica con un mensaje claro', async () => {
    for (const [id, pub] of Object.entries(await repo.listPublications())) await repo.savePublication(id, { ...pub, publicado: false });
    render(<ProjectsMapExplorer />);
    expect(await screen.findByText('Todavía no hay obras publicadas')).toBeInTheDocument();
    expect(screen.queryByRole('article')).toBeNull();
  });

  it('una obra enviada a la papelera deja de verse en el portal', async () => {
    await repo.trashProject('pro-1', 'Ana', new Date().toISOString());
    render(<ProjectsMapExplorer />);
    expect(await screen.findAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText(/Biohuertos y riego tecnificado/)).toBeNull();
  });

  it('el enlace #obra/<id> abre la ficha cuando las obras llegan del servidor', async () => {
    window.location.hash = '#obra/pro-3';
    render(<ProjectsMapExplorer />);
    const ficha = await screen.findByRole('dialog', { name: /Viviendas térmicas Mi Abrigo en Yauli/ });
    expect(within(ficha).getByRole('slider', { name: /Comparar la obra antes y después/ })).toBeInTheDocument(); // pro-3 tiene imagen de "antes"
  });

  it('sin servidor se muestran los datos de ejemplo del prototipo', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });
    render(<ProjectsMapExplorer />);
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(MOCK_PROJECTS.length));
  });
});

describe('cargarObrasPublicadas', () => {
  const json = (cuerpo: unknown, estado = 200, tipo = 'application/json') => async () => new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'content-type': tipo } });
  const obra = { id: 'x', name: 'Obra', components: [] };

  it('devuelve la lista cuando la respuesta es válida', async () => {
    expect(await cargarObrasPublicadas(json([obra]) as typeof fetch)).toHaveLength(1);
    expect(await cargarObrasPublicadas(json([]) as typeof fetch)).toEqual([]);
  });

  it('devuelve null si no hay servidor: error de red, error del servidor, HTML o datos inválidos', async () => {
    expect(await cargarObrasPublicadas((async () => { throw new TypeError('sin red'); }) as typeof fetch)).toBeNull();
    expect(await cargarObrasPublicadas(json({ message: 'x' }, 500) as typeof fetch)).toBeNull();
    expect(await cargarObrasPublicadas(json([obra], 200, 'text/html') as typeof fetch)).toBeNull();
    expect(await cargarObrasPublicadas(json({ no: 'es lista' }) as typeof fetch)).toBeNull();
    expect(await cargarObrasPublicadas(json([{ id: 1 }]) as typeof fetch)).toBeNull();
  });

  it('se rinde si el servidor tarda demasiado', async () => {
    const lento = ((_: string, init?: RequestInit) => new Promise((_ok, fallo) => init?.signal?.addEventListener('abort', () => fallo(new Error('abortado'))))) as unknown as typeof fetch;
    expect(await cargarObrasPublicadas(lento, 20)).toBeNull();
  });
});
