import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOCK_PROJECTS } from '../../data/mockData';
import { ProjectsMapExplorer } from '../ProjectsMapExplorer';

afterEach(() => {
  window.location.hash = '';
});

describe('Mapa de obras: una imagen por obra', () => {
  it('cada obra tiene su propia imagen, con texto alternativo, y se rotula como referencial', () => {
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const imagenes = MOCK_PROJECTS.map((p) => p.image);
    expect(new Set(imagenes).size).toBe(MOCK_PROJECTS.length); // ninguna se repite
    for (const p of MOCK_PROJECTS) {
      expect(p.image).toMatch(/^\/obras\/proj-\d+\.webp$/);
      expect(screen.getByRole('img', { name: p.imageAlt })).toHaveAttribute('src', p.image);
    }
    expect(screen.getAllByText('Imagen referencial')).toHaveLength(MOCK_PROJECTS.length);
  });

  it('con el mapa al lado, todas las obras se muestran en la misma cuadrícula (ninguna ocupa el ancho completo)', () => {
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const tarjetas = screen.getAllByRole('article');
    expect(tarjetas).toHaveLength(MOCK_PROJECTS.length);
    for (const t of tarjetas) expect(t.className).not.toContain('col-span');
  });
});

describe('Ficha de la obra: antes y después, enlace y QR', () => {
  const concluida = MOCK_PROJECTS.find((p) => p.imageBefore)!;
  const enCurso = MOCK_PROJECTS.find((p) => !p.imageBefore)!;

  it('una obra concluida muestra el comparador, que se mueve con el teclado y se anuncia', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    await u.click(screen.getByRole('button', { name: `Vista previa de la obra: ${concluida.name}` }));
    await u.click(screen.getByRole('button', { name: /ficha técnica completa/ }));
    const control = screen.getByRole('slider', { name: /Comparar la obra antes y después/ });
    expect(control).toHaveAttribute('aria-valuetext', 'Se ve 50 % de la imagen de antes');
    fireEvent.change(control, { target: { value: '20' } });
    expect(control).toHaveAttribute('aria-valuetext', 'Se ve 20 % de la imagen de antes');
    expect(screen.getByRole('img', { name: new RegExp(`^Antes de la obra`) })).toHaveAttribute('src', concluida.imageBefore);
    expect(screen.getByRole('img', { name: new RegExp(`^Después de la obra`) })).toHaveAttribute('src', concluida.image);
  });

  it('una obra en curso no tiene comparador (no hay foto de "antes")', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    await u.click(screen.getByRole('button', { name: `Vista previa de la obra: ${enCurso.name}` }));
    await u.click(screen.getByRole('button', { name: /ficha técnica completa/ }));
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('el enlace #obra/<id> abre directamente la ficha de esa obra (es el del código QR)', () => {
    window.location.hash = `#obra/${enCurso.id}`;
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const ficha = screen.getByRole('dialog', { name: enCurso.name });
    expect(within(ficha).getByText(new RegExp(`#obra/${enCurso.id}$`))).toBeInTheDocument();
  });

  it('un enlace de obra que no existe no abre nada', () => {
    window.location.hash = '#obra/no-existe';
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('"Copiar enlace" copia la dirección de la obra y lo avisa', async () => {
    const escribir = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribir }, configurable: true });
    window.location.hash = `#obra/${enCurso.id}`;
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    fireEvent.click(screen.getByRole('button', { name: /Copiar enlace/ }));
    await waitFor(() => expect(escribir).toHaveBeenCalledWith(expect.stringContaining(`#obra/${enCurso.id}`)));
    expect(await screen.findByRole('button', { name: /Enlace copiado/ })).toBeInTheDocument();
  });
});
