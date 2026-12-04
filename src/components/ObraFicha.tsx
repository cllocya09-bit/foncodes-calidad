import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle, Copy, Printer, ShieldCheck, X } from 'lucide-react';
import QRCode from 'qrcode';
import type { ProjectIntervention } from '../types/foncodes';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { BeforeAfter } from './BeforeAfter';
import { ObraImagen } from './ObraCard';
import { LineaDeTiempo } from './LineaDeTiempo';

interface ObraFichaProps {
  project: ProjectIntervention;
  onClose: () => void;
}

/** Enlace directo a la ficha de una obra (es el que lleva el código QR del cartel de obra). */
export const enlaceDeObra = (id: string) => `${window.location.origin}${window.location.pathname}#obra/${id}`;

const fechaLarga = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });

export const ObraFicha: React.FC<ObraFichaProps> = ({ project, onClose }) => {
  const cerrar = useRef<HTMLButtonElement>(null);
  const abierto = useRef<Element | null>(null);
  const [qr, setQr] = useState('');
  const [copiado, setCopiado] = useState(false);
  const enlace = enlaceDeObra(project.id);

  useEscapeKey(true, onClose);

  useEffect(() => {
    abierto.current = document.activeElement;
    cerrar.current?.focus();
    return () => {
      if (abierto.current instanceof HTMLElement) abierto.current.focus();
    };
  }, []);

  useEffect(() => {
    let vigente = true;
    QRCode.toDataURL(enlace, { margin: 1, width: 176, color: { dark: '#1c1917', light: '#ffffff' } })
      .then((url) => vigente && setQr(url))
      .catch(() => vigente && setQr(''));
    return () => {
      vigente = false;
    };
  }, [enlace]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 print:static print:bg-white print:p-0"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ficha-titulo"
        className="ficha-impresion bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto print:max-h-none print:overflow-visible print:shadow-none print:border-0"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-200">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-stone-500 font-mono mb-1">
              <span className="font-bold text-stone-900">{project.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                {project.department} ({project.province} - {project.district})
              </span>
            </div>
            <h3 id="ficha-titulo" className="text-xl md:text-2xl font-serif font-bold text-stone-900">
              {project.name}
            </h3>
          </div>
          <button ref={cerrar} onClick={onClose} aria-label="Cerrar ventana" className="p-1 rounded-lg text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer print:hidden">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {project.imageBefore && project.image ? (
            <div>
              <BeforeAfter
                before={project.imageBefore}
                after={project.image}
                altBefore={`Antes de la obra: ${project.imageAlt ?? project.name}`}
                altAfter={`Después de la obra: ${project.imageAlt ?? project.name}`}
              />
              {project.imageReferential && <p className="mt-1 text-[11px] text-stone-500">Imágenes referenciales: ilustraciones, no fotos de la obra.</p>}
            </div>
          ) : (
            <ObraImagen project={project} className="aspect-[16/7] rounded-xl" />
          )}

          <div>
            <h4 className="text-sm font-bold text-stone-900 mb-1">Descripción del proyecto comunal</h4>
            <p className="text-sm text-stone-700 leading-relaxed">{project.summary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
              <span className="text-stone-500 block text-[10px]">Inversión autorizada</span>
              <span className="font-mono font-bold text-stone-900">S/. {project.budgetSol.toLocaleString('es-PE')}</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
              <span className="text-stone-500 block text-[10px]">Familias beneficiadas</span>
              <span className="font-mono font-bold text-stone-900">{project.beneficiaryFamilies}</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
              <span className="text-stone-500 block text-[10px]">Avance físico</span>
              <span className="font-mono font-bold text-red-800">{project.progressPercent}%</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
              <span className="text-stone-500 block text-[10px]">Estado</span>
              <span className="font-mono font-bold text-stone-900">{project.status}</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-stone-900 mb-2">Componentes técnicos y entregables</h4>
            <ul className="space-y-1.5 text-xs text-stone-700">
              {project.components.map((comp) => (
                <li key={comp} className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>{comp}</span>
                </li>
              ))}
            </ul>
          </div>

          {project.spending && project.spending.planned > 0 && (
            <div>
              <h4 className="text-sm font-bold text-stone-900 mb-2">Cómo se gasta cada sol</h4>
              {(() => {
                const { planned, executed } = project.spending;
                const pct = Math.round((executed / planned) * 100);
                return (
                  <>
                    <div className="flex justify-between text-xs text-stone-700 mb-1">
                      <span>
                        S/. {executed.toLocaleString('es-PE')} ejecutados de S/. {planned.toLocaleString('es-PE')} programados
                      </span>
                      <span className="font-mono font-bold text-stone-900">{pct}%</span>
                    </div>
                    <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.min(pct, 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Gasto ejecutado frente al programado">
                      <div className={`h-full rounded-full ${executed > planned ? 'bg-amber-600' : 'bg-red-800'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    {executed > planned && <p className="mt-1 text-xs text-amber-800">El gasto ejecutado supera lo programado en las partidas.</p>}
                    <p className="mt-1 text-[11px] text-stone-500">Datos del sistema de gestión de FONCODES.</p>
                  </>
                );
              })()}
            </div>
          )}

          {project.verifiedOn && (
            <p className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Verificado:</strong> la última evidencia de esta obra se registró el {fechaLarga(project.verifiedOn)}.
              </span>
            </p>
          )}

          {project.timeline && project.timeline.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-stone-900 mb-2">Así avanzó la obra</h4>
              <LineaDeTiempo>
                {project.timeline.map((t) => (
                  <div key={`${t.date}-${t.description}`}>
                    <span className="absolute -left-[20px] top-1.5 h-2.5 w-2.5 rounded-full bg-red-800" aria-hidden="true" />
                    <p className="text-[11px] font-mono text-stone-500">{fechaLarga(t.date)}</p>
                    <p className="text-sm text-stone-800">{t.description}</p>
                    {t.photo && <img src={t.photo} alt={`Foto de la evidencia: ${t.description}`} loading="lazy" className="mt-2 h-32 rounded-lg border border-stone-200 object-cover" />}
                  </div>
                ))}
              </LineaDeTiempo>
            </div>
          )}

          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1.5">
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Núcleo ejecutor administrador</span>
              <span className="font-semibold text-stone-900 text-right">{project.nucleoEjecutorName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Yachachiq / supervisor a cargo</span>
              <span className="font-semibold text-stone-900 text-right">{project.yachachiqLead}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500">Periodo de ejecución</span>
              <span className="font-mono text-stone-900 text-right">
                {project.startDate} al {project.endDate}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl border border-stone-200">
            {qr && <img src={qr} alt={`Código QR con el enlace a la ficha de ${project.name}`} width={112} height={112} className="rounded-md border border-stone-200 shrink-0" />}
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-stone-900">Comparte esta obra</h4>
              <p className="text-xs text-stone-600 mt-0.5">El código QR lleva a esta ficha: sirve para el cartel de la obra en la comunidad.</p>
              <p className="mt-2 text-[11px] font-mono text-stone-500 break-all">{enlace}</p>
              <div className="mt-3 flex flex-wrap gap-2 print:hidden">
                <button onClick={copiar} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 text-stone-800 hover:bg-stone-50 cursor-pointer">
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  {copiado ? 'Enlace copiado' : 'Copiar enlace'}
                </button>
                <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 text-stone-800 hover:bg-stone-50 cursor-pointer">
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Imprimir o guardar en PDF
                </button>
              </div>
              <span role="status" className="sr-only">
                {copiado ? 'Enlace copiado al portapapeles' : ''}
              </span>
            </div>
          </div>

          <div className="pt-1 flex justify-end print:hidden">
            <button onClick={onClose} className="px-5 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-stone-800 cursor-pointer">
              Cerrar ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
