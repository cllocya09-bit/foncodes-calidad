import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MOCK_PROJECTS } from '../../data/mockData';
import { ProjectsMapExplorer } from '../ProjectsMapExplorer';

/** Al hacer clic en una obra del mapa se ve una vista previa con la invitación a abrir la ficha técnica completa. */
const obra = MOCK_PROJECTS[0];
const abrirVistaPrevia = (u: ReturnType<typeof userEvent.setup>) => u.click(screen.getByRole('button', { name: `Vista previa de la obra: ${obra.name}` }));

describe('Mapa de obras: vista previa', () => {
  it('cada tarjeta se puede abrir y la vista previa muestra lo esencial y la invitación', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    expect(screen.getAllByRole('button', { name: /^Vista previa de la obra:/ })).toHaveLength(MOCK_PROJECTS.length);
    await abrirVistaPrevia(u);
    const dialogo = screen.getByRole('dialog', { name: obra.name });
    expect(within(dialogo).getByText(obra.code)).toBeInTheDocument();
    expect(within(dialogo).getByText('¿Quieres saber más?')).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: /Haz clic aquí para ver la ficha técnica completa/ })).toBeInTheDocument();
    expect(within(dialogo).getByRole('progressbar', { name: 'Avance físico de obra' })).toHaveAttribute('aria-valuenow', String(obra.progressPercent));
  });

  it('el botón "Haz clic aquí" cierra la vista previa y abre la ficha técnica completa', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    await abrirVistaPrevia(u);
    await u.click(screen.getByRole('button', { name: /Haz clic aquí para ver la ficha técnica completa/ }));
    const ficha = screen.getByRole('dialog', { name: obra.name });
    expect(within(ficha).getByText('Componentes técnicos y entregables')).toBeInTheDocument();
    expect(screen.queryByText('¿Quieres saber más?')).not.toBeInTheDocument();
  });

  it('se cierra con Escape, con "Seguir explorando" y con un clic fuera, y devuelve el foco a la tarjeta', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const tarjeta = screen.getByRole('button', { name: `Vista previa de la obra: ${obra.name}` });

    await u.click(tarjeta);
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tarjeta).toHaveFocus();

    await u.click(tarjeta);
    await u.click(screen.getByRole('button', { name: 'Seguir explorando' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await u.click(tarjeta);
    await u.pointer({ keys: '[MouseLeft]', target: screen.getByRole('dialog').parentElement as HTMLElement });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('se puede abrir solo con el teclado', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    const tarjeta = screen.getByRole('button', { name: `Vista previa de la obra: ${obra.name}` });
    tarjeta.focus();
    await u.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: obra.name })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Haz clic aquí para ver la ficha técnica completa/ })).toHaveFocus();
  });

  it('el enlace "Ficha Técnica" del pie sigue abriendo la ficha completa directamente', async () => {
    const u = userEvent.setup();
    render(<ProjectsMapExplorer obras={MOCK_PROJECTS} />);
    await u.click(screen.getAllByRole('button', { name: /Ficha Técnica/ })[0]);
    expect(screen.getByRole('dialog', { name: obra.name })).toBeInTheDocument();
    expect(screen.getByText('Descripción del proyecto comunal')).toBeInTheDocument();
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
