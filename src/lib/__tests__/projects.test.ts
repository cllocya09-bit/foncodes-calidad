import { describe, expect, it } from 'vitest';
import { MOCK_BENEFICIARIES, MOCK_NUCLEOS, MOCK_PROJECTS } from '../../data/mockData';
import { aggregateProjects, filterProjects, findBeneficiary, findNucleo, nucleoBalance } from '../projects';
import { contrastRatio } from '../contrast';
import { generateTicketCode, isValidTicketCode } from '../ticket';

describe('filterProjects', () => {
  it('aplica la intersección AND', () => {
    const r = filterProjects(MOCK_PROJECTS, { department: 'Cusco', program: 'haku_winay' });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((p) => p.department === 'Cusco' && p.program === 'haku_winay')).toBe(true);
  });
  it('sin filtros devuelve todo', () => expect(filterProjects(MOCK_PROJECTS, {})).toHaveLength(MOCK_PROJECTS.length));
  it('búsqueda sin coincidencias devuelve vacío', () =>
    expect(filterProjects(MOCK_PROJECTS, { search: 'zzz-no-existe' })).toEqual([]));
  it('la búsqueda ignora mayúsculas y espacios exteriores', () =>
    expect(filterProjects(MOCK_PROJECTS, { search: '  CCATCCA ' }).length).toBeGreaterThan(0));
});

describe('aggregateProjects', () => {
  it('suma familias y presupuesto', () => {
    const a = aggregateProjects(MOCK_PROJECTS);
    expect(a.count).toBe(MOCK_PROJECTS.length);
    expect(a.totalFamilies).toBe(MOCK_PROJECTS.reduce((x, p) => x + p.beneficiaryFamilies, 0));
  });
  it('lista vacía devuelve ceros', () =>
    expect(aggregateProjects([])).toEqual({ count: 0, totalFamilies: 0, totalBudget: 0 }));
});

describe('búsquedas', () => {
  it('beneficiario existente e inexistente', () => {
    expect(findBeneficiary(MOCK_BENEFICIARIES, '45812903')?.dni).toBe('45812903');
    expect(findBeneficiary(MOCK_BENEFICIARIES, '00000000')).toBeNull();
  });
  it('núcleo por código; vacío no devuelve nada', () => {
    expect(findNucleo(MOCK_NUCLEOS, 'ne-cus-2025-042')).not.toBeNull();
    expect(findNucleo(MOCK_NUCLEOS, '')).toBeNull();
  });
});

describe('nucleoBalance', () => {
  it('calcula saldo y porcentaje', () => {
    const r = nucleoBalance({ assignedBudgetSol: 2_400_000, executedBudgetSol: 1_872_000 });
    expect(r.balance).toBe(528_000);
    expect(r.executedPercent).toBeCloseTo(78);
    expect(r.isConsistent).toBe(true);
  });
  it('detecta sobre-ejecución y asignación cero', () => {
    expect(nucleoBalance({ assignedBudgetSol: 100, executedBudgetSol: 101 }).isConsistent).toBe(false);
    expect(nucleoBalance({ assignedBudgetSol: 0, executedBudgetSol: 0 }).executedPercent).toBe(0);
  });
});

describe('contrastRatio', () => {
  it('negro sobre blanco es 21', () => expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1));
  it('es simétrico', () =>
    expect(contrastRatio('#991b1b', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#991b1b')));
  it('rechaza colores inválidos', () => expect(() => contrastRatio('rojo', '#fff')).toThrow());
});

describe('generateTicketCode', () => {
  it('respeta el formato y el año', () => {
    const c = generateTicketCode([], new Date('2026-10-22'), () => 0.5);
    expect(isValidTicketCode(c)).toBe(true);
    expect(c).toBe('FONCODES-2026-T-55000');
  });
  it('evita colisiones', () => {
    const first = generateTicketCode([], new Date('2026-01-01'), () => 0);
    let calls = 0;
    const next = generateTicketCode([first], new Date('2026-01-01'), () => (calls++ === 0 ? 0 : 0.5));
    expect(next).not.toBe(first);
  });
  it('lanza error si no puede generar uno único', () => {
    const only = generateTicketCode([], new Date('2026-01-01'), () => 0);
    expect(() => generateTicketCode([only], new Date('2026-01-01'), () => 0)).toThrow();
  });
});
