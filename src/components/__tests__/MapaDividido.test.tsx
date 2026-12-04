import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOCK_PROJECTS } from '../../data/mockData';
import { ProjectsMapExplorer } from '../ProjectsMapExplorer';

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('Mapa dividido: pines y obras cerca de mí', () => {
  it('hay un pin por cada obra visible y su nombre accesible indica que la ubicación es referencial', () => {
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const pines = screen.getAllByRole('button', { name: /^Obra: .*Ubicación referencial en / });
    expect(pines).toHaveLength(MOCK_PROJECTS.length);
  });

  it('al pasar el cursor por un pin se resalta la tarjeta de esa obra, y al salir se quita', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const obra = MOCK_PROJECTS[1];
    const pin = screen.getByRole('button', { name: new RegExp(`^Obra: ${obra.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) });
    const tarjeta = document.getElementById(`obra-${obra.id}`)!;
    expect(tarjeta.className).not.toContain('ring-2');
    await u.hover(pin);
    expect(tarjeta.className).toContain('ring-2');
    await u.unhover(pin);
    expect(tarjeta.className).not.toContain('ring-2');
  });

  it('al hacer clic en un pin se abre la vista previa de esa obra', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const obra = MOCK_PROJECTS[0];
    await u.click(screen.getByRole('button', { name: new RegExp(`^Obra: ${obra.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }));
    expect(screen.getByRole('dialog', { name: obra.name })).toBeInTheDocument();
  });

  it('"Obras cerca de mí" ordena de la más cercana a la más lejana y muestra la distancia', async () => {
    const u = userEvent.setup();
    // Desde Juliaca (Puno): la obra de Puno debe quedar primera.
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition: (ok: PositionCallback) => ok({ coords: { latitude: -15.5, longitude: -70.13 } } as GeolocationPosition) } });
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    await u.click(screen.getByRole('button', { name: 'Obras cerca de mí' }));
    const primera = screen.getAllByRole('article')[0];
    expect(within(primera).getByText(/Puno/)).toBeInTheDocument();
    expect(within(primera).getByText(/^A unos .* km de ti/)).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Quitar orden' }));
    expect(screen.queryByText(/^A unos .* km de ti/)).not.toBeInTheDocument();
  });

  it('si no hay permiso de ubicación, lo explica y no cambia el orden', async () => {
    const u = userEvent.setup();
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition: (_ok: PositionCallback, err: PositionErrorCallback) => err({ code: 1 } as GeolocationPositionError) } });
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const antes = screen.getAllByRole('article').map((a) => a.id);
    await act(async () => { await u.click(screen.getByRole('button', { name: 'Obras cerca de mí' })); });
    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos ver tu ubicación');
    expect(screen.getAllByRole('article').map((a) => a.id)).toEqual(antes);
  });

  it('el resumen de la región usa las obras publicadas, no cifras fijas', () => {
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS.slice(0, 2)} />);
    expect(screen.queryByText('7 Intervenciones')).not.toBeInTheDocument();
  });
});
