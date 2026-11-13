import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import App from '../../App';
import { QA_CASES } from '../../qa/testSuite';

type ActGlobal = { IS_REACT_ACT_ENVIRONMENT?: boolean };

async function openPanel() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getAllByRole('button', { name: /Panel de Pruebas QA/i })[0]);
  await screen.findByRole('dialog', {}, { timeout: 10000 });
  return user;
}

describe('Panel de pruebas QA (integrado en la aplicación)', () => {
  beforeAll(() => {
    (globalThis as ActGlobal).IS_REACT_ACT_ENVIRONMENT = false;
  });
  afterAll(() => {
    (globalThis as ActGlobal).IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('ejecuta todas las pruebas reales y las aprueba', async () => {
    const user = await openPanel();
    await user.click(screen.getByRole('button', { name: /Ejecutar Todas las Pruebas/i }));
    await waitFor(() => expect(screen.getAllByText('PASS')).toHaveLength(QA_CASES.length), { timeout: 8000 });
    expect(screen.queryAllByText('FAIL')).toHaveLength(0);
  });

  it('el mutante hace fallar CP-VAL-01', async () => {
    const user = await openPanel();
    await user.click(screen.getByRole('checkbox', { name: /Mutation testing/i }));
    await user.click(screen.getAllByRole('button', { name: /Probar/i })[0]);
    await waitFor(() => expect(screen.getByText('FAIL')).toBeInTheDocument());
  });

  it('se cierra con Escape', async () => {
    const user = await openPanel();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
