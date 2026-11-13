import React from 'react';
import { FileDown } from 'lucide-react';

interface ReportTabProps {
  generateMarkdownReport: () => string;
  copyReportToClipboard: () => void;
}

export const ReportTab: React.FC<ReportTabProps> = ({ generateMarkdownReport, copyReportToClipboard }) => (
  <>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-stone-50 rounded-xl border border-stone-200">
          <div>
            <h3 className="font-bold text-stone-900 text-sm">
              Informe de Calidad de Software para Entrega Universitaria
            </h3>
            <p className="text-xs text-stone-500">
              Formato estructurado en Markdown listo para copiar a tu proyecto de Visual Studio Code o imprimir.
            </p>
          </div>
          <button
            onClick={copyReportToClipboard}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm shrink-0"
          >
            <FileDown className="w-4 h-4" />
            <span>Copiar Informe Completo</span>
          </button>
        </div>

        <div className="relative">
          <pre className="p-5 bg-stone-900 text-stone-200 rounded-xl font-mono text-xs overflow-x-auto max-h-96 leading-relaxed border border-stone-800">
            {generateMarkdownReport()}
          </pre>
        </div>
      </div>
  </>
);
