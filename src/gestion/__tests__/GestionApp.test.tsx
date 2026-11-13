import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { GestionApp } from '../GestionApp';

beforeEach(() => localStorage.clear());

describe('Sistema de gestión de proyectos', () => {
  it('muestra los indicadores del tablero con los datos demo', () => {
    render(<GestionApp />);
    expect(screen.getByRole('heading', { name: 'Tablero' })).toBeInTheDocument();
    expect(screen.getByText('Proyectos registrados')).toBeInTheDocument();
    expect(screen.getByText('Actividades retrasadas', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /atención prioritaria/i })).toBeInTheDocument();
  });

  it('valida el formulario de nuevo proyecto y evita duplicados', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(screen.getByRole('button', { name: /Nuevo proyecto/i }));
    await user.click(screen.getByRole('button', { name: /Registrar proyecto/i }));
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(4);

    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Código'), 'PRY-2026-001');
    await user.type(within(dialog).getByLabelText('Nombre del proyecto'), 'Proyecto de prueba');
    await user.click(within(dialog).getByRole('button', { name: /Registrar proyecto/i }));
    expect(within(dialog).getByText(/registro duplicado/i)).toBeInTheDocument();
  });

  it('registra un proyecto válido y aparece en la lista con su historial', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(screen.getByRole('button', { name: /Nuevo proyecto/i }));
    const d = screen.getByRole('dialog');
    await user.type(within(d).getByLabelText('Código'), 'PRY-2026-099');
    await user.type(within(d).getByLabelText('Nombre del proyecto'), 'Canal de riego Huaylas');
    await user.selectOptions(within(d).getByLabelText('Departamento'), 'Áncash');
    await user.type(within(d).getByLabelText('Distrito'), 'Yungay');
    fireEvent.change(within(d).getByLabelText('Inicio'), { target: { value: '2026-11-01' } });
    fireEvent.change(within(d).getByLabelText('Fin'), { target: { value: '2027-05-01' } });
    await user.type(within(d).getByLabelText('Presupuesto (S/)'), '350000');
    await user.selectOptions(within(d).getByLabelText('Responsable del proyecto'), 'per-1');
    await user.click(within(d).getByRole('button', { name: /Registrar proyecto/i }));

    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Canal de riego Huaylas' }));
    await user.click(screen.getByRole('tab', { name: 'Historial' }));
    expect(screen.getByText('Proyecto creado')).toBeInTheDocument();
  });

  it('actualizar el avance de una actividad queda registrado en el historial', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Proyectos' }));
    await user.click(screen.getByRole('button', { name: 'Biohuertos y riego tecnificado en Ccatcca' }));
    const input = screen.getByLabelText('Avance de Módulos de crianza de cuyes (porcentaje)');
    await user.clear(input);
    await user.type(input, '55');
    await user.tab();
    await user.click(screen.getByRole('tab', { name: 'Historial' }));
    expect(screen.getByText(/Módulos de crianza de cuyes: 18 % → 55 %/)).toBeInTheDocument();
  });

  it('los reportes cambian de contenido y ofrecen exportar a CSV', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Reportes' }));
    expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Tipo de reporte'), 'retrasos');
    expect(screen.getByRole('heading', { name: 'Actividades retrasadas' })).toBeInTheDocument();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
  });

  it('no permite eliminar un responsable con asignaciones', async () => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Responsables' }));
    const btn = screen.getByRole('button', { name: /Ing\. Braulio Condori Quispe tiene asignaciones/ });
    expect(btn).toBeDisabled();
  });
});
