import React from 'react';
import { ShieldCheck, Phone, Mail, MapPin, ExternalLink, Scale } from 'lucide-react';

interface FooterProps {
  onOpenAnalysis: () => void;
  onOpenQualitySuite: () => void;
  onOpenDigitalFiling: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAnalysis,
  onOpenQualitySuite,
  onOpenDigitalFiling,
}) => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-14 pb-8 border-t border-stone-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-stone-800">
          {/* Brand & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-red-800 text-white flex items-center justify-center font-serif font-bold text-sm">
                F
              </div>
              <span className="text-base font-bold text-white tracking-tight">FONCODES</span>
            </div>
            <p className="text-stone-400 text-xs leading-relaxed">
              Fondo de Cooperación para el Desarrollo Social, programa nacional del Ministerio de Desarrollo e Inclusión Social (MIDIS) del Perú. Promueve la autonomía económica de hogares rurales en pobreza.
            </p>
            <div className="pt-2 text-[11px] text-amber-300/90 font-mono">
              ★ Adaptado y optimizado para el curso de Pruebas y Calidad de Software
            </div>
          </div>

          {/* Programas */}
          <div className="space-y-2">
            <span className="text-white font-bold uppercase tracking-wider text-xs block mb-3">
              Programas Nacionales
            </span>
            <ul className="space-y-2 text-stone-400">
              <li>Haku Wiñay / Noa Jayatai (Desarrollo Productivo)</li>
              <li>Agua Más (Sistemas de Agua Clorada)</li>
              <li>Núcleos Ejecutores Comunitarios</li>
              <li>Compras a MYPErú (Micro y Pequeña Empresa)</li>
              <li>Mi Abrigo (Viviendas Térmicas Altoandinas)</li>
            </ul>
          </div>

          {/* Servicios al Ciudadano */}
          <div className="space-y-2">
            <span className="text-white font-bold uppercase tracking-wider text-xs block mb-3">
              Atención al Ciudadano
            </span>
            <ul className="space-y-2 text-stone-400">
              <li>
                <button onClick={onOpenDigitalFiling} className="hover:text-white transition-colors cursor-pointer text-left">
                  Mesa de Partes Virtual y Expedientes
                </button>
              </li>
              <li>
                <button onClick={onOpenDigitalFiling} className="hover:text-white transition-colors cursor-pointer text-left">
                  Canal de Denuncias de Integridad
                </button>
              </li>
              <li>
                <a href="https://www.gob.pe/foncodes" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  <span>Portal Oficial gob.pe/foncodes</span>
                  <ExternalLink className="w-3 h-3 text-stone-500" />
                </a>
              </li>
              <li>
                <button onClick={onOpenAnalysis} className="hover:text-amber-300 text-amber-400 transition-colors cursor-pointer text-left flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" />
                  <span>Análisis Técnico de Calidad</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Sede y Contacto */}
          <div className="space-y-2.5 text-stone-400">
            <span className="text-white font-bold uppercase tracking-wider text-xs block mb-3">
              Sede Central MIDIS
            </span>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>Av. Paseo de la República 3101, San Isidro, Lima - Perú</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-stone-500 shrink-0" />
              <span>(01) 311-8900 / Línea Gratuita 0800-1-6434</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-stone-500 shrink-0" />
              <span>foncodes@midis.gob.pe</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-stone-400 text-[11px]">
          <div>
            © {new Date().getFullYear()} Fondo de Cooperación para el Desarrollo Social — FONCODES | MIDIS Perú.
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenQualitySuite}
              className="text-stone-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Suite de Pruebas ISO/IEC 25010</span>
            </button>
            <span>·</span>
            <span>Estándar WCAG 2.1 AA</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
