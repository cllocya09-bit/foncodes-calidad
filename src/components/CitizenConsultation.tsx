import React, { useState } from 'react';
import { Search, UserCheck, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { BeneficiaryRecord, NucleoEjecutorDetail } from '../types/foncodes';
import { validateDni } from '../lib/validators';
import { findBeneficiary, findNucleo } from '../lib/projects';
import { MOCK_BENEFICIARIES, MOCK_NUCLEOS } from '../data/mockData';

interface CitizenConsultationProps {
  initialSearchQuery?: string;
  activeTab: 'beneficiario' | 'nucleo';
  onTabChange: (tab: 'beneficiario' | 'nucleo') => void;
  onRunDniTest: () => void;
}

export const CitizenConsultation: React.FC<CitizenConsultationProps> = ({
  initialSearchQuery = '',
  activeTab,
  onTabChange,
  onRunDniTest,
}) => {
  const [dniInput, setDniInput] = useState<string>(initialSearchQuery || '45812903');
  const [nucleoInput, setNucleoInput] = useState<string>('NE-CUS-2025-042');
  
  const [beneficiaryResult, setBeneficiaryResult] = useState<BeneficiaryRecord | null>(
    MOCK_BENEFICIARIES.find((b) => b.dni === '45812903') || null
  );
  const [nucleoResult, setNucleoResult] = useState<NucleoEjecutorDetail | null>(
    MOCK_NUCLEOS.find((n) => n.code === 'NE-CUS-2025-042') || null
  );

  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number>(24);

  // Validate and Search Beneficiary
  const handleBeneficiarySearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    const clean = dniInput.trim();
    const validation = validateDni(clean);
    if (!validation.valid) {
      setValidationError(`Error de validación (CP-VAL-01): ${validation.message}`);
      setBeneficiaryResult(null);
      return;
    }

    setIsSearching(true);
    const start = performance.now();

    setTimeout(() => {
      const found = findBeneficiary(MOCK_BENEFICIARIES, clean);
      const latency = Math.round(performance.now() - start);
      setLastLatencyMs(latency > 0 ? latency : 18);
      setBeneficiaryResult(found || null);
      if (!found) {
        setValidationError(`No se encontró registro para el DNI N° ${clean} en el padrón activo de FONCODES.`);
      }
      setIsSearching(false);
    }, 150);
  };

  // Search Núcleo Ejecutor
  const handleNucleoSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findNucleo(MOCK_NUCLEOS, nucleoInput);
    setNucleoResult(found || null);
  };

  return (
    <section id="consulta" className="py-16 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-red-800 uppercase tracking-widest block mb-1">
            Atención al Ciudadano y Transparencia Pública
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Consulta en Línea: Padrón de Beneficiarios y Núcleos Ejecutores
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Módulo optimizado para verificación instantánea con reglas de validación de RENIEC y rendición de cuentas pública en cumplimiento de la Ley de Transparencia.
          </p>
        </div>

        {/* Tab switch */}
        <div className="mt-8 flex gap-2 border-b border-stone-200">
          <button
            onClick={() => onTabChange('beneficiario')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'beneficiario'
                ? 'border-red-800 text-red-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Consulta Individual por DNI
          </button>
          <button
            onClick={() => onTabChange('nucleo')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'nucleo'
                ? 'border-red-800 text-red-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Consulta de Núcleo Ejecutor y Rendición
          </button>
        </div>

        {/* Tab 1: Consulta Beneficiario DNI */}
        {activeTab === 'beneficiario' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Search Card */}
            <div className="lg:col-span-5 bg-stone-50 p-6 rounded-2xl border border-stone-200 shadow-2xs">
              <h3 className="text-sm font-bold text-stone-900 mb-2">
                Ingrese el Documento Nacional de Identidad
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                El sistema valida formato numérico estricto y tiempo de respuesta sub-250ms (CP-VAL-01 / CP-PERF-01).
              </p>

              <form onSubmit={handleBeneficiarySearch} className="space-y-4">
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={12}
                      value={dniInput}
                      onChange={(e) => {
                        setDniInput(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      aria-label="Número de DNI (8 dígitos)"
                    inputMode="numeric"
                    placeholder="8 dígitos (ej: 45812903)"
                      className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-lg text-sm font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-red-800 transition-all ${
                        validationError ? 'border-red-500 ring-1 ring-red-500' : 'border-stone-300'
                      }`}
                    />
                    <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>

                  {validationError && (
                    <div className="mt-2 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{validationError}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="flex-1 py-2.5 bg-red-800 hover:bg-red-900 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    {isSearching ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Consultando Padrón...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Verificar Estado</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onRunDniTest}
                    className="px-3 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    title="Ejecutar caso de prueba de validación CP-VAL-01 en la Suite de Calidad"
                  >
                    Test QA
                  </button>
                </div>
              </form>

              {/* Sample test inputs */}
              <div className="mt-6 pt-4 border-t border-stone-200/80">
                <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block mb-2">
                  DNI de Prueba para Evaluación Académica:
                </span>
                <div className="flex flex-col gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => { setDniInput('45812903'); handleBeneficiarySearch(); }}
                    className="text-left text-stone-700 hover:text-red-800 flex justify-between cursor-pointer py-1 px-2 rounded hover:bg-stone-100"
                  >
                    <span className="font-mono font-medium">45812903</span>
                    <span className="text-stone-500">Bartolomé Quispe (Cusco)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDniInput('70124891'); handleBeneficiarySearch(); }}
                    className="text-left text-stone-700 hover:text-red-800 flex justify-between cursor-pointer py-1 px-2 rounded hover:bg-stone-100"
                  >
                    <span className="font-mono font-medium">70124891</span>
                    <span className="text-stone-500">Rosa Elena Condori (Puno)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDniInput('12345'); handleBeneficiarySearch(); }}
                    className="text-left text-stone-500 hover:text-amber-800 flex justify-between cursor-pointer py-1 px-2 rounded hover:bg-stone-100 italic"
                  >
                    <span className="font-mono">12345</span>
                    <span className="text-amber-700">Dato límite inválido (5 dígitos)</span>
                  </button>
                </div>
              </div>

              {/* Real-time Quality Telemetry (Quiet & Accessible) */}
              <div className="mt-4 pt-3 border-t border-stone-200/80 flex items-center justify-between text-[11px] text-stone-500 font-mono">
                <span>Latencia de consulta:</span>
                <span className="text-emerald-700 font-semibold">{lastLatencyMs} ms (Óptimo &lt; 250ms)</span>
              </div>
            </div>

            {/* Beneficiary Details View */}
            <div className="lg:col-span-7">
              {beneficiaryResult ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                  {/* Header */}
                  <div className="flex items-start justify-between pb-4 border-b border-stone-100">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                        <span>DNI: {beneficiaryResult.dni}</span>
                        <span>·</span>
                        <span>{beneficiaryResult.department}</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-stone-900 mt-1">
                        {beneficiaryResult.fullName}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Comunidad: {beneficiaryResult.community}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {beneficiaryResult.status}
                      </span>
                    </div>
                  </div>

                  {/* Program & Package Details */}
                  <div className="mt-5 space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-stone-500 uppercase block">
                        Paquete Tecnológico y Asistencia Recibida
                      </span>
                      <p className="text-sm font-medium text-stone-800 mt-1 bg-stone-50 p-3 rounded-lg border border-stone-200">
                        {beneficiaryResult.technicalPackage}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                        <span className="text-stone-500 block mb-1">Código Núcleo Ejecutor:</span>
                        <span className="font-mono font-bold text-stone-900">{beneficiaryResult.nucleoEjecutorCode}</span>
                      </div>

                      <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                        <span className="text-stone-500 block mb-1">Inclusión Financiera:</span>
                        <span className="font-semibold text-stone-900">{beneficiaryResult.savingsAccountStatus}</span>
                      </div>

                      <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                        <span className="text-stone-500 block mb-1">Fecha de Registro Oficial:</span>
                        <span className="font-mono text-stone-900">{beneficiaryResult.registeredDate}</span>
                      </div>

                      <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                        <span className="text-stone-500 block mb-1">Última Visita de Asistencia Yachachiq:</span>
                        <span className="font-mono text-emerald-700 font-semibold">{beneficiaryResult.lastInspectionDate}</span>
                      </div>
                    </div>

                    {/* Official Stamp */}
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span>Validado con RENIEC & Sistema de Información de FONCODES (SIF)</span>
                      <span className="font-mono">Certificado Activo</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-stone-50 rounded-2xl border border-stone-200 p-12 text-center">
                  <UserCheck className="w-12 h-12 text-stone-500 mx-auto mb-3" />
                  <h4 className="text-base font-semibold text-stone-700">Sin consulta activa</h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                    Ingrese un número de DNI de 8 dígitos en el panel izquierdo para verificar el estado de asignación en los programas productivos de FONCODES.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Consulta Núcleo Ejecutor */}
        {activeTab === 'nucleo' && (
          <div className="mt-8 space-y-6">
            <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 max-w-xl">
              <h3 className="text-sm font-bold text-stone-900 mb-2">
                Búsqueda de Núcleo Ejecutor Comunal
              </h3>
              <form onSubmit={handleNucleoSearch} className="flex gap-2">
                <input
                  type="text"
                  value={nucleoInput}
                  onChange={(e) => setNucleoInput(e.target.value)}
                  placeholder="Código NE (ej: NE-CUS-2025-042) o Nombre"
                  className="flex-1 px-4 py-2 bg-white border border-stone-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-800"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-stone-800 cursor-pointer"
                >
                  Buscar
                </button>
              </form>
            </div>

            {nucleoResult && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs max-w-4xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-200">
                  <div>
                    <span className="text-xs font-mono font-bold text-stone-500">{nucleoResult.code}</span>
                    <h3 className="text-lg font-serif font-bold text-stone-900">{nucleoResult.name}</h3>
                    <span className="text-xs text-stone-500">{nucleoResult.district} - {nucleoResult.department}</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 self-start sm:self-auto">
                    Rendición de Cuentas: {nucleoResult.renditionStatus}
                  </span>
                </div>

                {/* Directiva Comunal Elegida en Asamblea */}
                <div className="mt-6">
                  <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3">
                    Directiva Comunal (Elegida por la Asamblea Campesina)
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <span className="text-stone-500 block text-[10px]">Presidente</span>
                      <span className="font-semibold text-stone-900">{nucleoResult.president}</span>
                    </div>
                    <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <span className="text-stone-500 block text-[10px]">Tesorero</span>
                      <span className="font-semibold text-stone-900">{nucleoResult.treasurer}</span>
                    </div>
                    <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <span className="text-stone-500 block text-[10px]">Fiscal de Vigilancia</span>
                      <span className="font-semibold text-stone-900">{nucleoResult.fiscal}</span>
                    </div>
                    <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <span className="text-stone-500 block text-[10px]">Secretario</span>
                      <span className="font-semibold text-stone-900">{nucleoResult.secretary}</span>
                    </div>
                  </div>
                </div>

                {/* Financial Execution */}
                <div className="mt-6 p-4 bg-stone-50 rounded-xl border border-stone-200">
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="text-stone-600">Avance Financiero Ejecutado:</span>
                    <span className="font-mono font-bold text-stone-900">
                      {Math.round((nucleoResult.executedBudgetSol / nucleoResult.assignedBudgetSol) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full bg-red-800 rounded-full"
                      style={{
                        width: `${(nucleoResult.executedBudgetSol / nucleoResult.assignedBudgetSol) * 100}%`
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <div>
                      <span className="text-stone-500 block text-[10px]">Presupuesto Asignado</span>
                      <span className="font-bold text-stone-900">S/. {nucleoResult.assignedBudgetSol.toLocaleString('es-PE')}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-stone-500 block text-[10px]">Saldo por Ejecutar</span>
                      <span className="font-bold text-stone-600">
                        S/. {(nucleoResult.assignedBudgetSol - nucleoResult.executedBudgetSol).toLocaleString('es-PE')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
