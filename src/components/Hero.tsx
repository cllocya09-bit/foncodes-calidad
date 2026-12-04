import hakuImg from '../assets/images/foncodes_haku_winay_field_1792678727598.webp';
import React from 'react';
import { Search, MapPin, FileText, ArrowRight } from 'lucide-react';
import { OFFICIAL_STATS } from '../data/mockData';
import { CountUp } from './Reveal';
import { useIdioma } from '../hooks/useIdioma';

interface HeroProps {
  onQuickSearch: (dni: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenQualitySuite: () => void;
  onOpenAnalysis: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onQuickSearch,
  onNavigateSection,
}) => {
  const [quickDni, setQuickDni] = React.useState('');
  const { idioma, t } = useIdioma();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickDni.trim()) {
      onQuickSearch(quickDni.trim());
    } else {
      onNavigateSection('consulta');
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-stone-100 via-stone-50 to-white pt-8 pb-14 border-b border-stone-200">
      <div className="pointer-events-none absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-red-200/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 w-[26rem] h-[26rem] rounded-full bg-amber-200/30 blur-3xl" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <p lang={idioma} className="font-serif text-xl text-red-800 mb-1">{t('bienvenida')}</p>
        {idioma !== 'es' && <p className="text-xs text-stone-600 mb-2">{t('avisoTraduccion')}</p>}
        {/* Subtle kicker */}
        <div className="flex items-center gap-2 text-xs font-semibold text-red-800 uppercase tracking-widest mb-3">
          <span>Fondo de Cooperación para el Desarrollo Social</span>
          <span aria-hidden="true">·</span>
          <span>MIDIS Perú</span>
          <span aria-hidden="true">·</span>
          <span>Modelo de Núcleos Ejecutores</span>
        </div>

        {/* 2-Column Split: Editorial Hero & Authentic Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Mission, Direct Value & Quick DNI Portal */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h1 
                className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-stone-900 tracking-tight leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                Inclusión económica y oportunidades sostenibles para las familias del Perú rural
              </h1>
              
              <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
                Impulsamos proyectos productivos como <strong className="text-stone-900">Haku Wiñay / Noa Jayatai</strong>, acceso a agua potable con <strong className="text-stone-900">Agua Más</strong>, y viviendas térmicas con <strong className="text-stone-900">Mi Abrigo</strong>, gestionados directamente por las propias comunidades campesinas e indígenas.
              </p>
            </div>

            {/* Quick Citizen DNI & Project Search Card */}
            <div className="mt-8 p-6 bg-white rounded-xl border border-stone-200 shadow-sm">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-2">
                Consulta rápida de beneficiarios (datos de muestra)
              </span>
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <input
                    type="text"
                    maxLength={8}
                    value={quickDni}
                    onChange={(e) => setQuickDni(e.target.value.replace(/\D/g, ''))}
                    aria-label="Número de DNI (8 dígitos)"
                    inputMode="numeric"
                    placeholder="Ingresa tu DNI (ej: 45812903)"
                    className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-300 rounded-lg text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-800 focus:bg-white font-mono transition-all"
                  />
                  <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-red-800 hover:bg-red-900 text-white font-medium text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm shrink-0"
                >
                  <span>Consultar Padrón</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-500">
                <span>DNI de prueba:</span>
                <button 
                  type="button" 
                  onClick={() => { setQuickDni('45812903'); onQuickSearch('45812903'); }}
                  className="underline hover:text-red-800 cursor-pointer font-mono"
                >
                  45812903 (Cusco)
                </button>
                <span>·</span>
                <button 
                  type="button" 
                  onClick={() => { setQuickDni('70124891'); onQuickSearch('70124891'); }}
                  className="underline hover:text-red-800 cursor-pointer font-mono"
                >
                  70124891 (Puno)
                </button>
                <span>·</span>
                <button 
                  type="button" 
                  onClick={() => { setQuickDni('48901235'); onQuickSearch('48901235'); }}
                  className="underline hover:text-red-800 cursor-pointer font-mono"
                >
                  48901235 (Loreto)
                </button>
              </div>
            </div>

            {/* Accesos rápidos */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigateSection('proyectos')}
                className="px-4 py-2.5 text-sm font-semibold text-stone-800 bg-white border border-stone-300 hover:border-stone-400 hover:bg-stone-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <MapPin className="w-4 h-4 text-red-800" aria-hidden="true" />
                <span lang={idioma}>{t('explorarMapa')}</span>
              </button>
              <button
                onClick={() => onNavigateSection('tramites')}
                className="px-4 py-2.5 text-sm font-semibold text-stone-800 bg-white border border-stone-300 hover:border-stone-400 hover:bg-stone-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-red-800" aria-hidden="true" />
                <span>Presentar un trámite</span>
              </button>
            </div>
          </div>

          {/* Right Column: Authentic Peruvian Highland Photograph */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative h-full min-h-[360px] rounded-2xl overflow-hidden border border-stone-200 shadow-sm group">
              <img
                src={hakuImg}
                alt="Productores de Haku Wiñay trabajando en biohuerto con riego tecnificado por aspersión en los Andes peruanos"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                fetchPriority="high" decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-900/30 to-transparent flex flex-col justify-end p-6 text-white">
                <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold mb-1">
                  Proyecto Haku Wiñay / Noa Jayatai
                </span>
                <p className="font-serif text-lg font-medium leading-snug">
                  Tecnificación de biohuertos y riego por aspersión comunal en la sierra del Cusco
                </p>
                <div className="mt-3 flex items-center gap-3 text-xs text-stone-300">
                  <span>Núcleo Ejecutor Ccatcca</span>
                  <span>·</span>
                  <span>420 Familias beneficiadas</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Proof Metrics Strip (Claim-to-Proof Adjacency) */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white rounded-xl border border-stone-200 shadow-xs">
          <div>
            <span className="text-xs text-stone-500 font-medium block">Familias usuarias activas</span>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tabular-nums">
              <CountUp value={OFFICIAL_STATS.familiasAtendidas} />
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">En 24 departamentos del Perú</span>
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Núcleos Ejecutores</span>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tabular-nums">
              <CountUp value={OFFICIAL_STATS.nucleosEjecutoresActivos} />
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">Gestión comunal transparente</span>
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Inversión Social Directa</span>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-red-800 tabular-nums">
              <CountUp value={1245.8} decimals={1} prefix="S/ " suffix=" M" />
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">Fondos transferidos por FONCODES</span>
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Yachachiqs en Campo</span>
            <span className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tabular-nums">
              <CountUp value={OFFICIAL_STATS.yachachiqsEnCampo} />
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">Líderes técnicos campesinos</span>
          </div>
        </div>
      </div>
    </section>
  );
};
