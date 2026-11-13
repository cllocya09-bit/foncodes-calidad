import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import App from '../../App';
import { QA_CASES, mutantImpl, realImpl, runCase } from '../testSuite';

describe('casos de la suite QA (los mismos que ejecuta el panel)', () => {
  it.each(QA_CASES.filter((c) => !c.needsDom))('$code $name', async (c) => {
    const r = await runCase(c, realImpl);
    const failed = r.checks.filter((k) => !k.passed);
    expect(r.error).toBeUndefined();
    expect(failed, JSON.stringify(failed)).toEqual([]);
  });

  it('mutation testing: CP-VAL-01 detecta el validador defectuoso', async () => {
    const c = QA_CASES.find((x) => x.code === 'CP-VAL-01')!;
    const r = await runCase(c, mutantImpl);
    expect(r.status).toBe('failed');
  });
});

describe('casos que requieren la aplicación montada', () => {
  beforeAll(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
  });
  it.each(QA_CASES.filter((c) => c.needsDom))('$code $name', async (c) => {
    render(<App />);
    const r = await runCase(c, realImpl);
    const failed = r.checks.filter((k) => !k.passed);
    expect(failed, JSON.stringify(failed)).toEqual([]);
  });
});
