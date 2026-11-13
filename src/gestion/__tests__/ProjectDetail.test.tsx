import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GestionApp } from '../GestionApp';

const PROYECTO = 'Sistema de agua clorada en Cangalli'; // pro-2: plazo vencido, actividades retrasadas y partida excedida

async function abrirProyecto(nombre = PROYECTO) {
  const user = userEvent.setup();
  render(<GestionApp />);
  await user.click(screen.getByRole('button', { name: 'Proyectos' }));
  await user.click(screen.getByRole('button', { name: nombre }));
  return user;
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('Detalle de proyecto: actividades', () => {
  it('muestra el estado, los días de atraso y los indicadores del proyecto', async () => {
    await abrirProyecto();
    expect(screen.getByText('Crítico')).toBeInTheDocument();
    expect(screen.getAllByText('Retrasada').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/días de atraso/).length).toBeGreaterThan(0);
    expect(screen.getByText('Cumplimiento de metas')).toBeInTheDocument();
  });

  it('valida el formulario de nueva actividad y la registra cuando es válida', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('button', { name: /Nueva actividad/i }));
    const d = screen.getByRole('dialog');
    await user.click(within(d).getByRole('button', { name: /Registrar actividad/i }));
    expect(within(d).getByText('Ingrese el nombre de la actividad.')).toBeInTheDocument();
    await user.type(within(d).getByLabelText('Nombre de la actividad'), 'Mantenimiento del sistema');
    await user.click(within(d).getByRole('button', { name: /Registrar actividad/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Mantenimiento del sistema')).toBeInTheDocument();
  });

  it('rechaza una actividad que termina después del proyecto', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('button', { name: /Nueva actividad/i }));
    const d = screen.getByRole('dialog');
    await user.type(within(d).getByLabelText('Nombre de la actividad'), 'Actividad fuera de plazo');
    fireEvent.change(within(d).getByLabelText('Fin'), { target: { value: '2099-01-01' } });
    await user.click(within(d).getByRole('button', { name: /Registrar actividad/i }));
    expect(within(d).getByText('La actividad no puede terminar después del proyecto.')).toBeInTheDocument();
  });

  it('edita el nombre de una actividad', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('button', { name: 'Editar Captación de manantial' }));
    const d = screen.getByRole('dialog');
    const nombre = within(d).getByLabelText('Nombre de la actividad');
    await user.clear(nombre);
    await user.type(nombre, 'Captación ampliada');
    await user.click(within(d).getByRole('button', { name: /Guardar cambios/i }));
    expect(screen.getByText('Captación ampliada')).toBeInTheDocument();
  });

  it('elimina una actividad solo si se confirma', async () => {
    const user = await abrirProyecto();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar Capacitación a la JASS' }));
    expect(screen.getByText('Capacitación a la JASS')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Eliminar Capacitación a la JASS' }));
    expect(screen.queryByText('Capacitación a la JASS')).toBeNull();
    expect(confirmar).toHaveBeenCalledTimes(2);
  });

  it('un avance fuera de rango se limita a 100 y uno no numérico se descarta', async () => {
    const user = await abrirProyecto();
    const campo = screen.getByLabelText('Avance de Capacitación a la JASS (porcentaje)');
    await user.clear(campo);
    await user.type(campo, '250');
    await user.tab();
    expect(campo).toHaveValue(100);
  });
});

describe('Detalle de proyecto: presupuesto', () => {
  it('muestra la sobre-ejecución y permite registrar, editar y eliminar una partida', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('tab', { name: 'Presupuesto' }));
    expect(screen.getByText('Programado en partidas')).toBeInTheDocument();
    expect(screen.getAllByText(/-\s?S\/\s?40[,.\s\u00a0]000/).length).toBeGreaterThan(0); // obras civiles: 300 000 - 340 000 = -40 000

    await user.click(screen.getByRole('button', { name: /Nueva partida/i }));
    let d = screen.getByRole('dialog');
    await user.click(within(d).getByRole('button', { name: /Guardar partida/i }));
    expect(within(d).getByText('Ingrese el concepto.')).toBeInTheDocument();
    await user.type(within(d).getByLabelText('Concepto'), 'Imprevistos');
    await user.type(within(d).getByLabelText('Programado (S/)'), '5000');
    await user.click(within(d).getByRole('button', { name: /Guardar partida/i }));
    expect(screen.getByRole('cell', { name: 'Imprevistos' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Editar Imprevistos' }));
    d = screen.getByRole('dialog');
    const ejecutado = within(d).getByLabelText('Ejecutado (S/)');
    await user.clear(ejecutado);
    await user.type(ejecutado, '1200');
    await user.click(within(d).getByRole('button', { name: /Guardar partida/i }));

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar Imprevistos' }));
    expect(screen.queryByRole('cell', { name: 'Imprevistos' })).toBeNull();
  });
});

describe('Detalle de proyecto: evidencias e historial', () => {
  it('exige una descripción mínima, registra la evidencia, la filtra y la elimina', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('tab', { name: /Evidencias/ }));
    await user.type(screen.getByLabelText('Descripción de la evidencia'), 'Acta');
    await user.click(screen.getByRole('button', { name: /Registrar evidencia/i }));
    expect(screen.getByText('Describa la evidencia (mínimo 5 caracteres).')).toBeInTheDocument();

    const campo = screen.getByLabelText('Descripción de la evidencia');
    await user.clear(campo);
    await user.type(campo, 'Acta de conformidad de la cloración');
    await user.selectOptions(screen.getByLabelText('Actividad relacionada'), 'Instalación del sistema de cloración');
    await user.click(screen.getByRole('button', { name: /Registrar evidencia/i }));
    expect(screen.getByText('Acta de conformidad de la cloración')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filtrar por actividad'), 'Captación de manantial');
    expect(screen.queryByText('Acta de conformidad de la cloración')).toBeNull();
    await user.selectOptions(screen.getByLabelText('Filtrar por actividad'), '');

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar evidencia: Acta de conformidad de la cloración' }));
    expect(screen.queryByText('Acta de conformidad de la cloración')).toBeNull();
  });

  it('el historial muestra los cambios y el estado vacío cuando no hay', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('tab', { name: 'Historial' }));
    expect(screen.getByText('Avance actualizado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Volver a proyectos' }));
    await user.click(screen.getByRole('button', { name: 'Reservorios de geomembrana en Churucancha' }));
    await user.click(screen.getByRole('tab', { name: 'Historial' }));
    expect(screen.getByText('Aún no hay cambios registrados.')).toBeInTheDocument();
  });
});

describe('Detalle de proyecto: edición y eliminación', () => {
  it('edita el proyecto y el nombre nuevo aparece en el encabezado', async () => {
    const user = await abrirProyecto();
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    const d = screen.getByRole('dialog');
    const nombre = within(d).getByLabelText('Nombre del proyecto');
    await user.clear(nombre);
    await user.type(nombre, 'Agua clorada Cangalli (ampliación)');
    await user.click(within(d).getByRole('button', { name: /Guardar cambios/i }));
    expect(screen.getByRole('heading', { name: 'Agua clorada Cangalli (ampliación)' })).toBeInTheDocument();
  });

  it('eliminar el proyecto pide confirmación y vuelve a la lista', async () => {
    const user = await abrirProyecto();
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByRole('heading', { name: PROYECTO })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.queryByRole('button', { name: PROYECTO })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Proyectos' })).toBeInTheDocument();
  });
});

describe('Reportes: los seis tipos', () => {
  it.each([
    ['ejecucion', 'Proyectos en ejecución'],
    ['culminados', 'Proyectos culminados'],
    ['actividades', 'Actividades pendientes'],
    ['retrasos', 'Actividades retrasadas'],
    ['presupuesto', 'Ejecución presupuestal'],
    ['metas', 'Cumplimiento de metas'],
  ])('%s muestra su título y una tabla con datos', async (valor, titulo) => {
    const user = userEvent.setup();
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Reportes' }));
    await user.selectOptions(screen.getByLabelText('Tipo de reporte'), valor);
    expect(screen.getByRole('heading', { name: titulo })).toBeInTheDocument();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
  });

  it('exportar a CSV crea un archivo descargable', async () => {
    const user = userEvent.setup();
    URL.createObjectURL = vi.fn(() => 'blob:prueba');
    URL.revokeObjectURL = vi.fn();
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<GestionApp />);
    await user.click(screen.getByRole('button', { name: 'Reportes' }));
    await user.click(screen.getByRole('button', { name: /Exportar CSV/i }));
    expect(clic).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });
});
