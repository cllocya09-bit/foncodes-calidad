import React, { useEffect, useState } from 'react';
import { Languages, ShieldCheck, Eye, Type, Scale, Menu, X, Moon, Sun, LayoutDashboard } from 'lucide-react';

import { useIdioma } from '../hooks/useIdioma';
import { IDIOMAS, type Idioma } from '../lib/idiomas';

interface HeaderProps {
  onOpenQualitySuite: () => void;
  onOpenAnalysis: () => void;
  onNavigateSection: (sectionId: string) => void;
  activeSection: string;
  progress: number;
  fontSize: 'normal' | 'large' | 'xlarge';
  setFontSize: React.Dispatch<React.SetStateAction<'normal' | 'large' | 'xlarge'>>;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  dark: boolean;
  setDark: React.Dispatch<React.SetStateAction<boolean>>;
}

const NAV_ITEMS: { id: string; label: string }[] = [
  { id: 'programas', label: 'Programas' },
  { id: 'proyectos', label: 'Mapa de obras' },
  { id: 'consulta', label: 'Consultar DNI' },
  { id: 'nucleos', label: 'Núcleos ejecutores' },
  { id: 'tramites', label: 'Mesa de partes' },
  { id: 'faq', label: 'Preguntas' },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenQualitySuite,
  onOpenAnalysis,
  onNavigateSection,
  activeSection,
  progress,
  fontSize,
  setFontSize,
  highContrast,
  setHighContrast,
  dark,
  setDark,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { idioma, setIdioma } = useIdioma();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (id: string) => {
    setMenuOpen(false);
    onNavigateSection(id);
  };

  const sizeBtn = (value: 'normal' | 'large' | 'xlarge', label: string, title: string) => (
    <button
      onClick={() => setFontSize(value)}
      aria-pressed={fontSize === value}
      className={`px-1.5 rounded transition-colors ${
        fontSize === value ? 'bg-stone-600 text-white font-bold' : 'text-stone-300 hover:text-white'
      }`}
      title={title}
      // WCAG 2.5.3 (etiqueta en el nombre): el nombre accesible empieza con el texto visible ("A+"), para quien maneja la página por voz
      aria-label={`${label}, ${title.charAt(0).toLowerCase()}${title.slice(1)}`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      {/* Franja institucional y herramientas de accesibilidad */}
      <div className="bg-stone-900 text-stone-200 text-xs px-4 sm:px-8 py-1.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold tracking-wider text-red-300">GOB.PE</span>
          <span className="text-stone-600" aria-hidden="true">|</span>
          <span className="truncate text-stone-300">
            <span className="hidden sm:inline">Ministerio de Desarrollo e Inclusión Social — </span>MIDIS
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="#/gestion"
            className="flex items-center gap-1.5 text-white font-semibold hover:text-amber-200"
          >
            <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sistema de gestión</span>
            <span className="sr-only sm:hidden">Sistema de gestión</span>
          </a>
          <span className="text-stone-600" aria-hidden="true">|</span>
          <button
            onClick={onOpenAnalysis}
            className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-medium"
            title="Ver análisis comparativo con gob.pe"
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Análisis vs gob.pe</span>
            <span className="sr-only md:hidden">Análisis vs gob.pe</span>
          </button>
          <span className="text-stone-600" aria-hidden="true">|</span>
          <button
            onClick={() => setHighContrast(!highContrast)}
            aria-pressed={highContrast}
            className={`flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${
              highContrast ? 'bg-amber-300 text-stone-950 font-bold' : 'text-stone-200 hover:text-white'
            }`}
            title="Alternar alto contraste"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Contraste</span>
            <span className="sr-only sm:hidden">Contraste</span>
          </button>
          <button
            onClick={() => setDark(!dark)}
            aria-pressed={dark}
            aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={dark ? 'Modo claro' : 'Modo oscuro'}
            className="p-1 rounded text-stone-200 hover:text-white"
          >
            {dark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
          <label className="flex items-center gap-1 text-stone-200">
            <Languages className="hidden sm:block w-3.5 h-3.5" aria-hidden="true" />
            <span className="sr-only">Idioma</span>
            <select
              value={idioma}
              onChange={(e) => setIdioma(e.target.value as Idioma)}
              className="bg-stone-800 text-stone-100 rounded px-0.5 py-0.5 text-xs max-w-[4.75rem] sm:max-w-none"
            >
              {IDIOMAS.map((i) => <option key={i.codigo} value={i.codigo} lang={i.codigo}>{i.nombre}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-0.5 bg-stone-800 px-1.5 py-0.5 rounded" role="group" aria-label="Tamaño de letra">
            <Type className="w-3 h-3 text-stone-400 mr-0.5" aria-hidden="true" />
            {sizeBtn('normal', 'A', 'Tamaño de letra normal')}
            {sizeBtn('large', 'A+', 'Tamaño de letra grande')}
            {sizeBtn('xlarge', 'A++', 'Tamaño de letra extra grande')}
          </div>
        </div>
      </div>

      {/* Navegación principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        <button
          onClick={() => go('inicio')}
          className="text-xl font-bold tracking-tight text-stone-900 hover:text-red-800 transition-colors whitespace-nowrap flex items-center gap-2.5"
          title="Ir al inicio"
        >
          <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-700 to-red-900 text-white flex items-center justify-center font-serif text-lg font-bold shadow-sm" aria-hidden="true">
            F
          </span>
          <span className="leading-none text-left">
            FONCODES
            <span className="block text-[10px] font-medium tracking-wide text-stone-500 mt-0.5">Fondo de Cooperación para el Desarrollo Social</span>
          </span>
        </button>

        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium text-stone-600" aria-label="Principal">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                aria-current={active ? 'true' : undefined}
                className={`relative px-3 py-2 rounded-lg whitespace-nowrap transition-colors hover:bg-stone-100 hover:text-stone-900 ${
                  active ? 'text-red-800 font-semibold' : ''
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-3 right-3 -bottom-0.5 h-0.5 rounded bg-red-800 transition-transform origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenQualitySuite}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-800 hover:bg-red-900 active:scale-[0.98] rounded-lg transition-all shadow-sm whitespace-nowrap"
            title="Abrir la suite de pruebas y calidad"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Pruebas QA</span>
          </button>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="xl:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100"
          >
            {menuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {menuOpen && (
        <nav id="menu-movil" aria-label="Menú móvil" className="xl:hidden border-t border-stone-200 bg-white px-4 py-3 grid gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                activeSection === item.id ? 'bg-red-50 text-red-800' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              setMenuOpen(false);
              onOpenQualitySuite();
            }}
            className="sm:hidden mt-1 px-3 py-3 rounded-lg text-sm font-semibold text-white bg-red-800"
          >
            Pruebas QA
          </button>
        </nav>
      )}

      {/* Barra de progreso de lectura */}
      <div className="h-0.5 bg-transparent" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-red-700 to-amber-500 origin-left" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </header>
  );
};
