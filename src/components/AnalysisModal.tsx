import { useEscapeKey } from '../hooks/useEscapeKey';
import React from 'react';
import { Scale, CheckCircle2, AlertTriangle, X, Shield } from 'lucide-react';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQualitySuite: () => void;
}

export const AnalysisModal: React.FC<AnalysisModalProps> = ({
  isOpen,
  onClose,
  onOpenQualitySuite,
}) => {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Análisis comparativo" className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-stone-200 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
              <Scale className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-white">
                Análisis Comparativo y Mejoras de Software (gob.pe/foncodes vs Nueva Plataforma)
              </h2>
              <p className="text-xs text-stone-400">
                Diagnóstico de Calidad de Software, Usabilidad y Pruebas para entrega de curso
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Executive Intro */}
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 leading-relaxed">
            <strong className="block text-sm font-serif font-bold text-amber-900 mb-1">
              Contexto de la Evaluación de Calidad:
            </strong>
            El portal oficial <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">gob.pe/foncodes</code> forma parte de la plataforma unificada del Estado peruano. Si bien provee un marco institucional homogéneo, presenta importantes limitaciones desde la perspectiva de la <strong>Ingeniería de Software, la Norma ISO/IEC 25010 y la experiencia de usuario rural</strong>. A continuación se detalla la comparativa técnica entre el portal actual y las mejoras implementadas.
          </div>

          {/* Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: gob.pe actual */}
            <div className="p-5 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
              <div className="flex items-center gap-2 text-stone-700 font-bold text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Portal Oficial gob.pe/foncodes (Actual)</span>
              </div>
              
              <ul className="space-y-2.5 text-xs text-stone-600">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">✕</span>
                  <div>
                    <strong className="text-stone-800">Estructura Plana y Text-Heavy:</strong> Menús enterrados en listados verticales con sobreabundancia de comunicados de prensa y noticias que dificultan la localización de servicios operativos.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">✕</span>
                  <div>
                    <strong className="text-stone-800">Carencia de Geolocalización Interactiva:</strong> La ubicación y ejecución física de proyectos (Haku Wiñay, Agua Más) se entrega en documentos PDF o Excel estáticos sin mapa dinámico ni filtros por región.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">✕</span>
                  <div>
                    <strong className="text-stone-800">Sin Validación Inmediata en el Cliente:</strong> Consultas de beneficiarios sin validación visual previa de longitud ni caracteres de DNI, generando latencia innecesaria en redes móviles rurales.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">✕</span>
                  <div>
                    <strong className="text-stone-800">Falta de Herramientas de Accesibilidad Extrema:</strong> No ofrece modo de alto contraste para visibilidad en campo bajo el sol andino ni escalador tipográfico inmediato en la barra superior.
                  </div>
                </li>
              </ul>
            </div>

            {/* Column 2: Nueva Plataforma Mejorada */}
            <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Plataforma Optimizada (Esta Implementación)</span>
              </div>

              <ul className="space-y-2.5 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <div>
                    <strong className="text-stone-900">Geomapa y Directorio de Obras:</strong> Filtros multicriterio instantáneos (Departamento, Programa, Estado) con cálculo de balances y fichas técnicas tipo Invierte.pe.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <div>
                    <strong className="text-stone-900">Validación de DNI y Valores Límite:</strong> Retroalimentación inmediata con análisis de partición de equivalencia y latencia de respuesta sub-250ms.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <div>
                    <strong className="text-stone-900">Suite Integrada de Calidad & QA:</strong> Matriz ejecutable de pruebas unitarias/funcionales, auditoría ISO/IEC 25010 y simulador de carga concurrente.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <div>
                    <strong className="text-stone-900">Inclusión y WCAG 2.1 AA/AAA:</strong> Modo de alto contraste para exteriores campesinos, escalador de fuente A/A+/A++ y sanitización estricta anti-XSS.
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Table of Improvements by ISO/IEC 25010 Attribute */}
          <div>
            <h4 className="text-sm font-serif font-bold text-stone-900 mb-3">
              Mapeo de Calidad según Atributos de la Norma ISO/IEC 25010
            </h4>
            <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-stone-100 text-stone-700 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="p-3">Característica ISO</th>
                    <th className="p-3">Deficiencia en gob.pe</th>
                    <th className="p-3">Solución en la Nueva Plataforma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  <tr className="bg-white">
                    <td className="p-3 font-semibold text-stone-900">Adecuación Funcional</td>
                    <td className="p-3 text-stone-600">Servicios dispersos sin vinculación directa entre proyectos y beneficiarios.</td>
                    <td className="p-3 text-emerald-800 font-medium">Búsqueda unificada, fichas técnicas y simulador presupuestal por familias.</td>
                  </tr>
                  <tr className="bg-stone-50/50">
                    <td className="p-3 font-semibold text-stone-900">Eficiencia de Desempeño</td>
                    <td className="p-3 text-stone-600">Páginas pesadas con múltiples scripts institucionales lentos en 3G rural.</td>
                    <td className="p-3 text-emerald-800 font-medium">Bundle ultraligero con Vite/React y respuesta en memoria sub-180ms.</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-3 font-semibold text-stone-900">Usabilidad & Accesibilidad</td>
                    <td className="p-3 text-stone-600">Dificultad de lectura para adultos mayores y trabajadores del campo.</td>
                    <td className="p-3 text-emerald-800 font-medium">Contraste AA/AAA, zoom tipográfico y navegación intuitiva por pestañas.</td>
                  </tr>
                  <tr className="bg-stone-50/50">
                    <td className="p-3 font-semibold text-stone-900">Seguridad & Sanitización</td>
                    <td className="p-3 text-stone-600">Módulos externos con formularios sin retroalimentación de sanitización visible.</td>
                    <td className="p-3 text-emerald-800 font-medium">Escape automático de etiquetas maliciosas HTML y canal anticorrupción anónimo.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Action CTA */}
          <div className="p-4 bg-stone-900 text-white rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="font-bold text-sm block">¿Deseas verificar la ejecución de las pruebas de software?</span>
              <span className="text-xs text-stone-400">Ejecuta la suite interactiva de pruebas funcionales y de seguridad.</span>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenQualitySuite();
              }}
              className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm shrink-0"
            >
              <Shield className="w-4 h-4" />
              <span>Abrir Suite de Pruebas</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
