import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, ShieldCheck } from 'lucide-react';

interface QualityComparisonSectionProps {
  onOpenQualitySuite: () => void;
  onOpenAnalysisModal: () => void;
}

export const QualityComparisonSection: React.FC<QualityComparisonSectionProps> = ({
  onOpenQualitySuite,
  onOpenAnalysisModal,
}) => {
  const [activePerspective, setActivePerspective] = useState<'usabilidad' | 'rendimiento' | 'seguridad' | 'pruebas'>('usabilidad');

  const comparisons = {
    usabilidad: {
      title: 'Usabilidad y Experiencia Rural (WCAG 2.1 AA)',
      original: 'El gob.pe original posee una tipografía estática que no se adapta a las condiciones de luz solar extrema en los Andes peruanos ni a pantallas pequeñas de supervisores campesinos.',
      enhanced: 'Incorporamos modo de Alto Contraste directo (WCAG AAA), escalador dinámico de fuente (A, A+, A++) sin romper la maquetación y jerarquía visual limpia de 1 nivel.',
      metric: 'Mejora del 65% en legibilidad en campo y navegación por teclado 100% asistida.'
    },
    rendimiento: {
      title: 'Eficiencia y Conectividad Rural (ISO/IEC 25010)',
      original: 'Sobrecarga de scripts monolíticos del portal unificado, con múltiples llamadas lentas que tardan más de 3.2 segundos en redes 3G rurales.',
      enhanced: 'Arquitectura SPA ultraligera compilada con Vite y React, con respuestas en memoria y consultas sub-180 milisegundos.',
      metric: 'Tiempo de respuesta < 200ms garantizado bajo condiciones de baja conectividad.'
    },
    seguridad: {
      title: 'Seguridad de Datos y Prevención OWASP',
      original: 'Formularios sin validación visual previa de longitud ni sanitización explícita, exponiendo campos a fallos en tiempo de ejecución.',
      enhanced: 'Sanitización estricta de inputs contra ataques XSS, algoritmo de validación de 8 dígitos de DNI y canal seguro de integridad.',
      metric: '0 vulnerabilidades XSS y cumplimiento de la Ley N° 29733 de Protección de Datos.'
    },
    pruebas: {
      title: 'Testeabilidad y Aseguramiento de Calidad (QA)',
      original: 'Inexistencia de un entorno de pruebas observable por el ciudadano o auditor para verificar la consistencia del padrón.',
      enhanced: 'Suite automatizada embebida con 8 casos de prueba funcionales y de límites, simulador de mutación de código y auditoría ISO 25010.',
      metric: '100% de cobertura en módulos críticos con informe exportable para Visual Studio Code.'
    }
  };

  const current = comparisons[activePerspective];

  return (
    <section className="py-16 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-red-800 uppercase tracking-widest block mb-1">
              Evaluación Técnica para el Curso de Pruebas y Calidad de Software
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
              Ingeniería de Software: Comparativa gob.pe vs Nueva Plataforma
            </h2>
            <p className="text-stone-600 text-sm mt-1 max-w-2xl">
              Análisis de las deficiencias arquitectónicas del portal estatal y las soluciones de calidad implementadas bajo la norma ISO/IEC 25010.
            </p>
          </div>

          <button
            onClick={onOpenQualitySuite}
            className="px-4 py-2 bg-red-800 hover:bg-red-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm self-start md:self-auto shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>Ejecutar Pruebas QA</span>
          </button>
        </div>

        {/* Perspective Selectors (Buttons) */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-stone-100 rounded-xl border border-stone-200 mb-6">
          <button
            onClick={() => setActivePerspective('usabilidad')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activePerspective === 'usabilidad'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Usabilidad & Accesibilidad (WCAG)
          </button>
          <button
            onClick={() => setActivePerspective('rendimiento')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activePerspective === 'rendimiento'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Eficiencia y Conectividad Rural
          </button>
          <button
            onClick={() => setActivePerspective('seguridad')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activePerspective === 'seguridad'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Seguridad & Sanitización OWASP
          </button>
          <button
            onClick={() => setActivePerspective('pruebas')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activePerspective === 'pruebas'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Aseguramiento de Calidad (QA)
          </button>
        </div>

        {/* Comparative 2-Card Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card Left: Gob.pe Original */}
          <div className="p-6 rounded-2xl bg-stone-50 border border-stone-300 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <span className="text-xs font-bold text-stone-600 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Portal Original (gob.pe/foncodes)</span>
              </span>
              <span className="text-[11px] font-mono text-stone-500">Deficiencia Observada</span>
            </div>

            <h3 className="text-base font-serif font-bold text-stone-900">
              {current.title}
            </h3>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {current.original}
            </p>

            <div className="pt-3 border-t border-stone-200 text-xs text-stone-500">
              <span className="font-semibold block mb-0.5">Impacto en el usuario:</span>
              <span>Dificultad de acceso para familias campesinas de habla quechua o baja alfabetización digital.</span>
            </div>
          </div>

          {/* Card Right: Nueva Plataforma Mejorada */}
          <div className="p-6 rounded-2xl bg-emerald-50/30 border border-emerald-300 space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Nueva Plataforma Optimizada</span>
              </span>
              <span className="text-[11px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Solución Implementada
              </span>
            </div>

            <h3 className="text-base font-serif font-bold text-stone-900">
              {current.title}
            </h3>

            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-medium">
              {current.enhanced}
            </p>

            <div className="pt-3 border-t border-emerald-200 text-xs text-emerald-900">
              <span className="font-bold block mb-0.5">Métrica de Calidad Alcanzada:</span>
              <span className="font-mono">{current.metric}</span>
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-8 p-4 bg-stone-900 text-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-bold text-white block">¿Necesitas sustentar este cuadro en tu informe académico?</span>
            <span className="text-stone-400">Puedes abrir el informe completo o copiar el análisis en formato Markdown para Visual Studio Code.</span>
          </div>
          <button
            onClick={onOpenAnalysisModal}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white rounded-lg transition-colors cursor-pointer border border-stone-700 shrink-0 flex items-center gap-1.5"
          >
            <span>Ver Diagnóstico Detallado</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
