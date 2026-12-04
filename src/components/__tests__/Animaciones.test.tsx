import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BarraAvance } from '../BarraAvance';
import { LineaDeTiempo } from '../LineaDeTiempo';

describe('Barra de avance', () => {
  it('expone el porcentaje a los lectores de pantalla y lo limita entre 0 y 100', () => {
    const { rerender } = render(<BarraAvance porcentaje={60} />);
    expect(screen.getByRole('progressbar', { name: 'Avance físico de la obra' })).toHaveAttribute('aria-valuenow', '60');
    rerender(<BarraAvance porcentaje={140} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    rerender(<BarraAvance porcentaje={-5} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });
});

describe('Línea de tiempo', () => {
  it('muestra todos los hitos en una lista, en el orden dado', () => {
    render(
      <LineaDeTiempo>
        <p>Inicio de obra</p>
        <p>Entrega de materiales</p>
      </LineaDeTiempo>,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Inicio de obra');
    expect(items[1]).toHaveTextContent('Entrega de materiales');
  });
});
