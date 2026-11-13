import React from 'react';
import { CheckCircle2, XCircle, Clock, Play, RotateCcw, Bug } from 'lucide-react';

import type { VistaCaso } from '../../qa/informe';

interface TestsTabProps {
  runAllTests: () => void;
  isRunningAll: boolean;
  resetTests: () => void;
  simulateBug: boolean;
  setSimulateBug: (v: boolean) => void;
  passedCount: number;
  failedCount: number;
  testCases: VistaCaso[];
  executedCount: number;
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  filteredTests: VistaCaso[];
  runSingleTest: (code: string) => void;
}

export const TestsTab: React.FC<TestsTabProps> = ({ runAllTests, isRunningAll, resetTests, simulateBug, setSimulateBug, passedCount, failedCount, testCases, executedCount, selectedCategory, setSelectedCategory, filteredTests, runSingleTest }) => (
  <>
      <div className="space-y-6">
        {/* Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-stone-50 rounded-xl border border-stone-200">
          <div className="flex items-center gap-3">
            <button
              onClick={() => void runAllTests()}
              disabled={isRunningAll}
              className="px-4 py-2 bg-red-800 hover:bg-red-900 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isRunningAll ? 'Ejecutando Pruebas...' : 'Ejecutar Todas las Pruebas'}</span>
            </button>

            <button
              onClick={resetTests}
              className="px-3 py-2 bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          {/* Bug Injection Toggle for Student Demonstrations */}
          <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 text-xs">
            <Bug className="w-4 h-4 text-amber-700" />
            <label className="flex items-center gap-2 text-amber-900 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={simulateBug}
                onChange={(e) => setSimulateBug(e.target.checked)}
                className="rounded text-amber-700 focus:ring-amber-700"
              />
              <span>Mutation testing: ejecutar CP-VAL-01 contra un validador defectuoso (acepta 7 dígitos)</span>
            </label>
          </div>

          {/* Status Summary */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1 text-emerald-700 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {passedCount} PASS
            </span>
            <span className="flex items-center gap-1 text-red-700 font-bold">
              <XCircle className="w-3.5 h-3.5" /> {failedCount} FAIL
            </span>
            <span className="text-stone-500">
              {testCases.length - executedCount} PENDIENTES
            </span>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-stone-500 font-medium mr-1">Filtrar por categoría:</span>
          {['Todos', 'Funcional', 'Valores Límite', 'Seguridad & Sanitización', 'Accesibilidad WCAG', 'Rendimiento & Carga', 'Tolerancia a Fallos'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white font-medium'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Test Cases List */}
        <div className="space-y-4">
          {filteredTests.map((tc) => (
            <div
              key={tc.id}
              className={`p-4 rounded-xl border transition-all ${
                tc.status === 'passed'
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : tc.status === 'failed'
                  ? 'border-red-300 bg-red-50/30'
                  : tc.status === 'running'
                  ? 'border-amber-300 bg-amber-50/20'
                  : 'border-stone-200 bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold bg-stone-100 px-2 py-0.5 rounded text-stone-800">
                    {tc.code}
                  </span>
                  <h3 className="text-sm font-semibold text-stone-900">{tc.name}</h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-stone-500">{tc.category}</span>
                  <span className="text-stone-300">·</span>
                  <span className="text-[11px] font-medium text-stone-600">{tc.isoStandard}</span>
              
                  {/* Status Badge */}
                  {tc.status === 'passed' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> PASS
                    </span>
                  )}
                  {tc.status === 'failed' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-800 bg-red-100 px-2.5 py-0.5 rounded-full">
                      <XCircle className="w-3 h-3" /> FAIL
                    </span>
                  )}
                  {tc.status === 'running' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full animate-pulse">
                      <Clock className="w-3 h-3" /> EVALUANDO...
                    </span>
                  )}
                  {tc.status !== 'running' && (
                    <button
                      onClick={() => void runSingleTest(tc.id)}
                      className="px-2.5 py-1 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded cursor-pointer"
                    >
                      {tc.status === 'idle' ? 'Probar' : 'Repetir'}
                    </button>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-stone-600">
                <div>
                  <strong className="text-stone-800 block mb-0.5">Objetivo:</strong>
                  <p>{tc.objective}</p>
                  <strong className="text-stone-800 block mt-2 mb-0.5">Datos de Entrada:</strong>
                  <code className="text-[11px] font-mono bg-stone-100 p-1 rounded block text-stone-700">{tc.inputData}</code>
                </div>
                <div>
                  <strong className="text-stone-800 block mb-0.5">Resultado Esperado:</strong>
                  <p>{tc.expectedResult}</p>
                  {tc.actualResult && (
                    <div className="mt-2">
                      <strong className="text-stone-800 block mb-0.5">Resultado Obtenido:</strong>
                      <p className={tc.status === 'failed' ? 'text-red-700 font-semibold' : 'text-emerald-700'}>
                        {tc.actualResult}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Assertions Log */}
              <div className="mt-3 pt-3 border-t border-stone-100">
                <span className="text-[11px] font-semibold text-stone-500 uppercase block mb-1.5">
                  Verificaciones ejecutadas:
                </span>
                {tc.assertions.length === 0 ? (
                  <p className="text-[11px] text-stone-500">Aún no ejecutado.</p>
                ) : (
                  <div className="space-y-1 font-mono text-[11px]">
                    {tc.assertions.map((a, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 text-stone-700 bg-stone-50 px-2 py-1 rounded">
                        <span className="truncate">
                          {a.name} <span className="text-stone-500">— {a.detail}</span>
                        </span>
                        <span className={a.passed ? 'text-emerald-700 font-bold shrink-0' : 'text-red-700 font-bold shrink-0'}>
                          {a.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
  </>
);
