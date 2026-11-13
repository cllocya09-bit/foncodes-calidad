import { useEscapeKey } from '../hooks/useEscapeKey';
import React, { useState } from 'react';
import { ShieldCheck, Activity, Layers, Terminal, X, FileCheck } from 'lucide-react';
import { QA_CASES, CaseResult, mutantImpl, realImpl, runCase, benchSearch } from '../qa/testSuite';
import { generarInforme, type VistaCaso } from '../qa/informe';
import { TestsTab } from './qa/TestsTab';
import { IsoTab } from './qa/IsoTab';
import { LoadTab } from './qa/LoadTab';
import { ReportTab } from './qa/ReportTab';
import { useMemo } from 'react';

interface SoftwareQualitySuiteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SoftwareQualitySuite: React.FC<SoftwareQualitySuiteProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'tests' | 'iso25010' | 'stress' | 'report'>('tests');
  const [results, setResults] = useState<Record<string, CaseResult | 'running'>>({});
  const [isRunningAll, setIsRunningAll] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [simulateBug, setSimulateBug] = useState<boolean>(false);

  // Prueba de carga real: consultas consecutivas medidas con performance.now()
  const [loadRuns, setLoadRuns] = useState<number>(5000);
  const [isStressRunning, setIsStressRunning] = useState<boolean>(false);
  const [stressMetrics, setStressMetrics] = useState<ReturnType<typeof benchSearch> | null>(null);

  const testCases: VistaCaso[] = useMemo(
    () =>
      QA_CASES.map((c) => {
        const r = results[c.code];
        const done = r && r !== 'running' ? r : null;
        return {
          id: c.code,
          code: c.code,
          name: c.name,
          category: c.category,
          objective: c.objective,
          inputData: c.inputData,
          expectedResult: c.expectedResult,
          isoStandard: `ISO/IEC 25010 - ${c.characteristic}`,
          characteristic: c.characteristic,
          status: (r === 'running' ? 'running' : done ? done.status : 'idle') as 'idle' | 'running' | 'passed' | 'failed',
          executionTimeMs: done ? Math.round(done.durationMs * 100) / 100 : undefined,
          actualResult: done
            ? done.error
              ? `Excepción: ${done.error}`
              : `${done.checks.filter((k) => k.passed).length}/${done.checks.length} verificaciones correctas`
            : undefined,
          assertions: done?.checks ?? [],
        };
      }),
    [results],
  );

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const runSingleTest = async (code: string) => {
    const c = QA_CASES.find((x) => x.code === code);
    if (!c) return;
    setResults((prev) => ({ ...prev, [code]: 'running' }));
    // Mutación: el caso CP-VAL-01 se ejecuta contra una implementación defectuosa
    const impl = simulateBug && code === 'CP-VAL-01' ? mutantImpl : realImpl;
    const res = await runCase(c, impl);
    setResults((prev) => ({ ...prev, [code]: res }));
  };

  const runAllTests = async () => {
    setIsRunningAll(true);
    for (const c of QA_CASES) {
      await runSingleTest(c.code);
    }
    setIsRunningAll(false);
  };

  const resetTests = () => setResults({});

  // Filter test cases
  const filteredTests = testCases.filter(
    (t) => selectedCategory === 'Todos' || t.category === selectedCategory
  );

  const passedCount = testCases.filter((t) => t.status === 'passed').length;
  const failedCount = testCases.filter((t) => t.status === 'failed').length;
  const executedCount = passedCount + failedCount;

  const handleRunStressSimulation = () => {
    setIsStressRunning(true);
    setTimeout(() => {
      setStressMetrics(benchSearch(loadRuns));
      setIsStressRunning(false);
    }, 30);
  };

  const generateMarkdownReport = () => generarInforme(testCases);

  const copyReportToClipboard = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    alert('¡Informe de Calidad copiado al portapapeles! Listo para pegar en tu informe o Visual Studio Code.');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Suite de pruebas de calidad" className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl border border-stone-200 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-800 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
                <span>Suite de Pruebas y Aseguramiento de Calidad de Software</span>
                <span className="text-[11px] font-sans font-medium bg-red-900/60 text-red-200 px-2 py-0.5 rounded border border-red-700/50">
                  ISO/IEC 25010 & QA
                </span>
              </h2>
              <p className="text-xs text-stone-400">
                Herramienta de auditoría para el curso de Pruebas y Calidad de Software
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar ventana" className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('tests')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'tests'
                ? 'border-red-800 text-red-800 bg-white'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Matriz de Pruebas ({testCases.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('iso25010')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'iso25010'
                ? 'border-red-800 text-red-800 bg-white'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Auditoría ISO/IEC 25010</span>
          </button>

          <button
            onClick={() => setActiveTab('stress')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'stress'
                ? 'border-red-800 text-red-800 bg-white'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Pruebas de Carga & Estrés</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'report'
                ? 'border-red-800 text-red-800 bg-white'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Informe Académico para VS Code</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {activeTab === 'tests' && (
            <TestsTab {...{ runAllTests, isRunningAll, resetTests, simulateBug, setSimulateBug, passedCount, failedCount, testCases, executedCount, selectedCategory, setSelectedCategory, filteredTests, runSingleTest }} />
          )}
          {activeTab === 'iso25010' && <IsoTab testCases={testCases} />}
          {activeTab === 'stress' && <LoadTab {...{ loadRuns, setLoadRuns, handleRunStressSimulation, isStressRunning, stressMetrics }} />}
          {activeTab === 'report' && <ReportTab {...{ generateMarkdownReport, copyReportToClipboard }} />}
        </div>
      </div>
    </div>
  );
};
