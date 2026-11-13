import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useGestion } from '../store';
import { toCsv } from '../logic';
import { buildReport, columnasMoneda, REPORTES } from '../reportes';
import { Button, EmptyState, money, SelectField } from '../ui';

export const Reports: React.FC = () => {
  const { state, today } = useGestion();
  const [id, setId] = useState<string>(REPORTES[0].id);

  const table = useMemo(() => buildReport(id, state, today), [id, state, today]);
  const columnasSoles = useMemo(() => columnasMoneda(table.head), [table.head]);
  const label = REPORTES.find((r) => r.id === id)?.titulo ?? '';

  const download = () => {
    const csv = '﻿' + toCsv([table.head, ...table.rows]);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-${id}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div className="w-72 max-w-full">
          <SelectField id="rep" label="Tipo de reporte" value={id} onChange={(e) => setId(e.target.value)} options={REPORTES.map((r) => ({ value: r.id, label: r.titulo }))} />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" /> Imprimir
          </Button>
          <Button onClick={download}>
            <Download className="w-4 h-4" aria-hidden="true" /> Exportar CSV
          </Button>
        </div>
      </div>

      <section aria-label={label} className="bg-white rounded-2xl border border-stone-200 p-4">
        <h2 className="font-serif font-bold text-lg text-stone-900">{label}</h2>
        <p className="text-xs text-stone-600 mb-3">
          Generado el {today.toLocaleDateString('es-PE')} · {table.rows.length} registro(s)
        </p>
        {table.rows.length === 0 ? (
          <EmptyState>No hay registros para este reporte.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">{label}</caption>
              <thead>
                <tr className="text-left text-xs text-stone-600 border-b border-stone-200 bg-stone-50">
                  {table.head.map((h) => (
                    <th key={h} scope="col" className="p-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {table.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j} className={`p-2 ${typeof c === 'number' ? 'font-mono text-xs text-right' : ''}`}>
                        {typeof c === 'number' && columnasSoles.includes(j) ? money(c) : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
