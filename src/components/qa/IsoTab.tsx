import React from 'react';

import { ISO_QUALITY_METRICS } from '../../data/mockData';
import type { VistaCaso } from '../../qa/informe';

interface IsoTabProps {
  testCases: VistaCaso[];
}

export const IsoTab: React.FC<IsoTabProps> = ({ testCases }) => (
  <>
      <div className="space-y-6">
        <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700">
          <h3 className="font-bold text-stone-900 text-sm mb-1">
            Modelo de Calidad del Producto de Software (ISO/IEC 25010 - SQuaRE)
          </h3>
          <p>
            Esta evaluación cuantifica el grado en que el software del portal FONCODES satisface los requisitos declarados y las necesidades implícitas de los usuarios y las comunidades rurales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ISO_QUALITY_METRICS.map((metric, idx) => {
            const related = testCases.filter((t) => metric.characteristic.startsWith(t.characteristic));
            const executed = related.filter((t) => t.status === 'passed' || t.status === 'failed');
            const passed = executed.filter((t) => t.status === 'passed').length;
            const pct = executed.length ? Math.round((passed / executed.length) * 100) : null;
            return (
            <div key={idx} className="p-5 rounded-xl border border-stone-200 bg-white shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-serif font-bold text-stone-900">
                  {metric.characteristic}
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {pct === null ? 'Sin medir' : `${pct}%`}
                </span>
              </div>

              <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                {metric.description}
              </p>

              <div className="mt-3">
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${pct === 100 ? 'bg-emerald-700' : 'bg-red-700'}`}
                    style={{ width: `${pct ?? 0}%` }}
                  ></div>
                </div>
                <p className="mt-1 text-[11px] text-stone-500">
                  {related.length === 0
                    ? 'Sin pruebas automatizadas para esta característica.'
                    : executed.length === 0
                    ? `${related.length} prueba(s) asociada(s); ejecútalas en la pestaña Matriz de Pruebas.`
                    : `${passed} de ${executed.length} prueba(s) ejecutadas aprobadas.`}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100">
                <span className="text-[11px] font-semibold text-stone-500 uppercase block mb-1">
                  Criterios de referencia (no se verifican automáticamente):
                </span>
                <ul className="space-y-1 text-xs text-stone-600">
                  {metric.criteria.map((crit, cIdx) => (
                    <li key={cIdx} className="flex items-start gap-1.5">
                      <span className="text-stone-500" aria-hidden="true">•</span>
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            );
          })}
        </div>
      </div>
  </>
);
