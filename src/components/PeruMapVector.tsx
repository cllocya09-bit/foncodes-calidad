import React, { useState } from 'react';
import { PERU_DEPARTMENTS, PERU_VIEWBOX } from '../data/peruDepartments';
import { desplazamientoPin } from '../lib/ubicacion';

interface PeruMapVectorProps {
  selectedDept: string;
  onSelectDept: (dept: string) => void;
  departmentCounts: Record<string, { projects: number; families: number; budgetM: number }>;
  /** Obras que se dibujan como pines (ubicación referencial: capital del departamento). */
  pines?: Array<{ id: string; department: string; name: string }>;
  resaltadaId?: string | null;
  onResaltar?: (id: string | null) => void;
  onPinClick?: (id: string) => void;
  /** Versión estrecha para ponerla junto a la lista: sin la tarjeta de resumen. */
  compacto?: boolean;
}

export const PeruMapVector: React.FC<PeruMapVectorProps> = ({
  selectedDept,
  onSelectDept,
  departmentCounts,
  pines = [],
  resaltadaId = null,
  onResaltar,
  onPinClick,
  compacto = false,
}) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const maxBudget = Math.max(1, ...Object.values(departmentCounts).map((d) => d.budgetM));
  const info = hovered ? departmentCounts[hovered] : undefined;
  const totales = Object.values(departmentCounts).reduce(
    (a, d) => ({ projects: a.projects + d.projects, families: a.families + d.families, budgetM: a.budgetM + d.budgetM }),
    { projects: 0, families: 0, budgetM: 0 },
  );
  const porDepto = pines.reduce<Record<string, string[]>>((m, p) => ((m[p.department] ??= []).push(p.id), m), {});

  return (
    <div className="bg-stone-900 text-white rounded-2xl p-6 border border-stone-800 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-stone-800">
        <div>
          <span className="text-[11px] font-mono text-amber-400 uppercase tracking-widest block">
            Navegación Territorial Georreferenciada
          </span>
          <h3 className="text-base font-serif font-bold text-white">
            Mapa de Intervención por Departamentos
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => onSelectDept('Todos')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedDept === 'Todos' ? 'bg-red-700 text-white font-bold' : 'bg-stone-800 text-stone-300 hover:text-white'
            }`}
          >
            Ver Todo el Perú
          </button>
        </div>
      </div>

      <div className={compacto ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'}>
        {/* Mapa real de departamentos del Perú */}
        <div className={`${compacto ? '' : 'lg:col-span-7'} flex flex-col items-center py-2`}>
          <svg
            viewBox={PERU_VIEWBOX}
            role="group"
            aria-label="Mapa del Perú por departamentos. Use Tab y Enter para seleccionar un departamento."
            className="w-full max-w-[330px] h-auto drop-shadow-lg select-none"
          >
            {PERU_DEPARTMENTS.map((dep) => {
              const data = departmentCounts[dep.name];
              const isSelected = selectedDept.toLowerCase() === dep.name.toLowerCase();
              const isHover = hovered === dep.name;
              const intensity = data ? 0.35 + 0.65 * (data.budgetM / maxBudget) : 0;
              const fill = isSelected ? '#b91c1c' : data ? `rgba(245, 158, 11, ${isHover ? 1 : intensity})` : isHover ? '#44403c' : '#292524';
              const label = data
                ? `${dep.name}: ${data.projects} obra(s), S/ ${data.budgetM.toFixed(1)} millones`
                : `${dep.name}: sin obras registradas`;
              const select = () => onSelectDept(isSelected ? 'Todos' : dep.name);
              return (
                <path
                  key={dep.name}
                  d={dep.d}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-pressed={isSelected}
                  fill={fill}
                  stroke={isSelected ? '#fecaca' : '#78716c'}
                  strokeWidth={isSelected ? 1.6 : 0.7}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 0.2s', cursor: 'pointer', outlineOffset: 2 }}
                  onClick={select}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select();
                    }
                  }}
                  onMouseEnter={() => setHovered(dep.name)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(dep.name)}
                  onBlur={() => setHovered(null)}
                />
              );
            })}
            {PERU_DEPARTMENTS.filter((d) => departmentCounts[d.name]).map((dep) => (
              <text
                key={dep.name}
                x={dep.cx}
                y={dep.cy}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fontFamily="var(--font-sans)"
                fill="#ffffff"
                stroke="#1c1917"
                strokeWidth="2.5"
                strokeLinejoin="round"
                paintOrder="stroke"
                pointerEvents="none"
              >
                {dep.name}
              </text>
            ))}
            {pines.map((pin) => {
              const dep = PERU_DEPARTMENTS.find((d) => d.name === pin.department);
              if (!dep) return null;
              const grupo = porDepto[pin.department];
              const { dx, dy } = desplazamientoPin(grupo.indexOf(pin.id), grupo.length);
              const activo = resaltadaId === pin.id;
              return (
                <g
                  key={pin.id}
                  transform={`translate(${dep.cx + dx}, ${dep.cy + dy + 14})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Obra: ${pin.name}. Ubicación referencial en ${pin.department}`}
                  style={{ cursor: 'pointer', outlineOffset: 2 }}
                  onMouseEnter={() => onResaltar?.(pin.id)}
                  onMouseLeave={() => onResaltar?.(null)}
                  onFocus={() => onResaltar?.(pin.id)}
                  onBlur={() => onResaltar?.(null)}
                  onClick={() => onPinClick?.(pin.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPinClick?.(pin.id);
                    }
                  }}
                >
                  {activo && <circle r="13" fill="#fbbf24" opacity="0.35" className="pin-pulso" />}
                  <circle r={activo ? 8 : 6} fill="#dc2626" stroke="#ffffff" strokeWidth="2" style={{ transition: 'r 0.2s' }} />
                </g>
              );
            })}
          </svg>

          <div className="mt-3 h-5 text-xs text-stone-300 text-center" aria-live="polite">
            {hovered ? (
              <span>
                <strong className="text-white">{hovered}</strong>
                {info ? ` · ${info.projects} obra(s) · ${info.families.toLocaleString('es-PE')} familias · S/ ${info.budgetM.toFixed(1)} M` : ' · sin obras registradas'}
              </span>
            ) : (
              <span className="text-stone-400">Pasa el cursor o toca un departamento</span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-4 text-[11px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-500" aria-hidden="true" /> Con obras FONCODES
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-stone-700 border border-stone-500" aria-hidden="true" /> Sin datos
            </span>
          </div>
        </div>

        {/* Selected Department Overview Card */}
        <div className={`${compacto ? 'hidden' : 'lg:col-span-5'} bg-stone-800/80 p-5 rounded-xl border border-stone-700/80 space-y-4`}>
          <div className="flex items-center justify-between pb-3 border-b border-stone-700">
            <div>
              <span className="text-[10px] uppercase font-mono text-stone-400 block">Región seleccionada</span>
              <h4 className="text-xl font-serif font-bold text-white">
                {selectedDept === 'Todos' ? 'Nacional (Todo el Perú)' : selectedDept}
              </h4>
            </div>
            <span className="text-xs font-mono font-bold bg-red-900/60 text-red-200 px-2.5 py-1 rounded border border-red-700/50">
              FONCODES 2026
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-stone-900/80 rounded-lg border border-stone-700">
              <span className="text-stone-400 block text-[10px]">Obras Registradas</span>
              <span className="text-lg font-mono font-bold text-white tabular-nums">
                {selectedDept === 'Todos' ? `${totales.projects} Intervenciones` : `${departmentCounts[selectedDept]?.projects ?? 0} Proyectos`}
              </span>
            </div>
            <div className="p-3 bg-stone-900/80 rounded-lg border border-stone-700">
              <span className="text-stone-400 block text-[10px]">Familias Beneficiarias</span>
              <span className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                {selectedDept === 'Todos' ? `${totales.families.toLocaleString('es-PE')} Hogares` : `${(departmentCounts[selectedDept]?.families ?? 0).toLocaleString('es-PE')} Familias`}
              </span>
            </div>
          </div>

          <div className="p-3 bg-stone-900/80 rounded-lg border border-stone-700">
            <span className="text-stone-400 block text-[10px]">Inversión Pública en la Zona</span>
            <span className="text-xl font-serif font-bold text-amber-400 tabular-nums">
              S/. {(selectedDept === 'Todos' ? totales.budgetM : (departmentCounts[selectedDept]?.budgetM ?? 0)).toFixed(2)} Millones
            </span>
            <p className="text-[11px] text-stone-400 mt-1 leading-snug">
              {selectedDept === 'Cusco' && 'Proyectos Haku Wiñay en Ccatcca con 420 biohuertos tecnificados y módulos de cuyes.'}
              {selectedDept === 'Puno' && 'Rehabilitación integral de sistemas de agua clorada y fortalecimiento de JASS en Juli.'}
              {selectedDept === 'Huancavelica' && 'Viviendas térmicas bioclimáticas Mi Abrigo frente a heladas en Yauli.'}
              {selectedDept === 'Loreto' && 'Noa Jayatai: Inclusión productiva ribereña con piscigranjas de gamitana y camu camu.'}
              {selectedDept === 'Cajamarca' && 'Seguridad alimentaria con reservorios de geomembrana y pastos cultivados en Chota.'}
              {selectedDept === 'Ayacucho' && 'Agua Más en Vilcashuamán con captación de roca viva y cloración continua.'}
              {selectedDept === 'Lima' && 'Compras a MYPErú textil y calzado confeccionado por microempresas de Ate y el Porvenir.'}
              {selectedDept === 'Todos' && 'Seleccione cualquier punto en el mapa interactivo para filtrar proyectos y ver la ejecución en tiempo real.'}
            </p>
          </div>

          <button
            onClick={() => {
              const el = document.getElementById('proyectos');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full py-2 bg-stone-700 hover:bg-stone-600 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer text-center block"
          >
            Ver Detalle de Expedientes en la Lista
          </button>
        </div>
      </div>
    </div>
  );
};
