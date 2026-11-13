import React from 'react';
import { Activity } from 'lucide-react';

interface LoadTabProps {
  loadRuns: number;
  setLoadRuns: (v: number) => void;
  handleRunStressSimulation: () => void;
  isStressRunning: boolean;
  stressMetrics: { avgMs: number; totalMs: number; opsPerSec: number; errors: number } | null;
}

export const LoadTab: React.FC<LoadTabProps> = ({ loadRuns, setLoadRuns, handleRunStressSimulation, isStressRunning, stressMetrics }) => (
  <>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="p-5 bg-stone-50 rounded-xl border border-stone-200">
          <h3 className="font-bold text-stone-900 text-sm mb-1">Prueba de carga de la consulta de padrón</h3>
          <p className="text-xs text-stone-600">
            Ejecuta consultas consecutivas (validación de DNI + búsqueda) en este navegador y mide el tiempo real con
            performance.now(). Mide solo la lógica local; no incluye red ni servidor.
          </p>
          <div className="mt-6 space-y-3">
            <div className="flex justify-between text-xs font-medium text-stone-700">
              <label htmlFor="load-runs">Número de consultas:</label>
              <span className="font-mono font-bold text-stone-900">{loadRuns.toLocaleString('es-PE')}</span>
            </div>
            <input
              id="load-runs"
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={loadRuns}
              onChange={(e) => setLoadRuns(Number(e.target.value))}
              className="w-full accent-red-800 cursor-pointer"
            />
            <button
              onClick={handleRunStressSimulation}
              disabled={isStressRunning}
              className="w-full mt-4 py-2.5 bg-red-800 hover:bg-red-900 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              <span>{isStressRunning ? 'Midiendo...' : 'Ejecutar prueba de carga'}</span>
            </button>
          </div>
        </div>

        {stressMetrics ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                ['Latencia media', `${stressMetrics.avgMs.toFixed(4)} ms`],
                ['Tiempo total', `${stressMetrics.totalMs.toFixed(1)} ms`],
                ['Consultas / seg', stressMetrics.opsPerSec.toLocaleString('es-PE')],
                ['Errores', String(stressMetrics.errors)],
              ].map(([label, value]) => (
                <div key={label} className="p-3 bg-white rounded-xl border border-stone-200">
                  <span className="text-[10px] text-stone-500 uppercase block">{label}</span>
                  <span className="text-lg font-mono font-bold text-stone-900 tabular-nums">{value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-stone-500">
              Resultado medido en tu equipo; varía según el dispositivo y el navegador.
            </p>
          </>
        ) : (
          <p className="text-xs text-stone-500 text-center">Aún no se ha ejecutado ninguna medición.</p>
        )}
      </div>
  </>
);
