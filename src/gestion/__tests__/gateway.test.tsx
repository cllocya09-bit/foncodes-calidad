import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GestionGateway } from '../api';
import { createSeed } from '../seed';
import { GestionProvider, useGestion, type Action } from '../store';

/** Prueba del principio DIP: el almacén funciona con cualquier implementación de GestionGateway (aquí, una falsa). */
function Consumidor() {
  const { state, dispatch, mode, error } = useGestion();
  return (
    <div>
      <p data-testid="modo">{mode}</p>
      <p data-testid="proyectos">{state.projects.length}</p>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => dispatch({ type: 'deleteProject', id: 'pro-1' })}>borrar</button>
    </div>
  );
}

let servidor: ReturnType<typeof createSeed>;
let recibidas: Action[];
let fallar: boolean;

const gateway: GestionGateway = {
  health: async () => ({ status: 'ok' }),
  getState: async () => structuredClone(servidor),
  apply: async (a) => {
    recibidas.push(a);
    if (fallar) throw new Error('Error del servidor falso');
    if (a.type === 'deleteProject') servidor = { ...servidor, projects: servidor.projects.filter((p) => p.id !== a.id) };
  },
};

beforeEach(() => {
  servidor = createSeed(new Date(2026, 9, 22));
  recibidas = [];
  fallar = false;
  localStorage.clear();
});

describe('GestionProvider con una pasarela inyectada', () => {
  it('detecta la pasarela, carga su estado y pasa a modo API', async () => {
    render(
      <GestionProvider gateway={gateway}>
        <Consumidor />
      </GestionProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('modo')).toHaveTextContent('api'));
    expect(screen.getByTestId('proyectos')).toHaveTextContent('5');
  });

  it('cada acción se envía a la pasarela y el estado se recarga desde ella', async () => {
    const user = userEvent.setup();
    render(
      <GestionProvider gateway={gateway}>
        <Consumidor />
      </GestionProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('modo')).toHaveTextContent('api'));
    await user.click(screen.getByRole('button', { name: 'borrar' }));
    await waitFor(() => expect(screen.getByTestId('proyectos')).toHaveTextContent('4'));
    expect(recibidas).toEqual([{ type: 'deleteProject', id: 'pro-1' }]);
  });

  it('si la pasarela falla se muestra el error y se conservan los datos', async () => {
    const user = userEvent.setup();
    render(
      <GestionProvider gateway={gateway}>
        <Consumidor />
      </GestionProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('modo')).toHaveTextContent('api'));
    fallar = true;
    await user.click(screen.getByRole('button', { name: 'borrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Error del servidor falso');
    expect(screen.getByTestId('proyectos')).toHaveTextContent('5');
  });

  it('si la pasarela no responde usa el modo local', async () => {
    const caida: GestionGateway = { ...gateway, health: vi.fn().mockRejectedValue(new Error('sin conexión')) };
    render(
      <GestionProvider gateway={caida}>
        <Consumidor />
      </GestionProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('modo')).toHaveTextContent('local'));
  });
});
