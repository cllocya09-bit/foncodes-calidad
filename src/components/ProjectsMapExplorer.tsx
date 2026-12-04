import React, { useState, useMemo, useEffect } from 'react';
import { Crosshair, MapPin, Search } from 'lucide-react';
import { ProjectIntervention, ProgramType } from '../types/foncodes';
import { useObras } from '../hooks/useObras';
import { filterProjects } from '../lib/projects';
import { ordenarPorCercania, type Punto } from '../lib/ubicacion';
import { PeruMapVector } from './PeruMapVector';
import { ProjectPreview } from './ProjectPreview';
import { ObraCard } from './ObraCard';
import { ObraFicha } from './ObraFicha';

interface ProjectsMapExplorerProps {
  initialProgramFilter?: ProgramType | 'all';
  /** Obras ya disponibles (pruebas o datos precargados). Si no se pasan, se piden al servidor (solo las publicadas). */
  obras?: ProjectIntervention[];
}

const DEPARTMENTS = ['Todos', 'Cusco', 'Puno', 'Huancavelica', 'Loreto', 'Cajamarca', 'Ayacucho', 'Lima'];

const PROGRAM_LABELS: Record<string, string> = {
  all: 'Todos los programas',
  haku_winay: 'Haku Wiñay / Noa Jayatai',
  agua_mas: 'Agua Más',
  nucleos_ejecutores: 'Núcleos Ejecutores',
  compras_myperu: 'Compras a MYPErú',
  mi_abrigo: 'Mi Abrigo'
};

export const ProjectsMapExplorer: React.FC<ProjectsMapExplorerProps> = ({ initialProgramFilter = 'all', obras: obrasDadas }) => {
  const cargadas = useObras(!obrasDadas);
  const obras = obrasDadas ?? cargadas.obras;
  const cargando = !obrasDadas && cargadas.origen === 'cargando';
  const [selectedDept, setSelectedDept] = useState<string>('Todos');
  const [selectedProgram, setSelectedProgram] = useState<string>(initialProgramFilter);
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeProjectModal, setActiveProjectModal] = useState<ProjectIntervention | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectIntervention | null>(null);
  const [resaltadaId, setResaltadaId] = useState<string | null>(null);
  const [miPosicion, setMiPosicion] = useState<Punto | null>(null);
  const [errorUbicacion, setErrorUbicacion] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  const buscarCerca = () => {
    if (!('geolocation' in navigator)) {
      setErrorUbicacion('Tu navegador no permite saber dónde estás.');
      return;
    }
    setBuscando(true);
    setErrorUbicacion(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMiPosicion({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setBuscando(false);
      },
      () => {
        setErrorUbicacion('No pudimos ver tu ubicación. Revisa el permiso del navegador y vuelve a intentarlo.');
        setBuscando(false);
      },
      { timeout: 8000, maximumAge: 600000 },
    );
  };

  // Tu ubicación no sale del navegador: la distancia se calcula aquí, sin enviarla a ningún servidor.

  // Enlace directo a una obra (#obra/proj-01): es el que lleva el código QR del cartel de obra
  useEffect(() => {
    const abrirDesdeEnlace = () => {
      const m = /^#obra\/([\w-]+)$/.exec(window.location.hash);
      const obra = m && obras.find((p) => p.id === m[1]);
      if (!obra) return;
      setActiveProjectModal(obra);
      document.getElementById('proyectos')?.scrollIntoView();
    };
    abrirDesdeEnlace();
    window.addEventListener('hashchange', abrirDesdeEnlace);
    return () => window.removeEventListener('hashchange', abrirDesdeEnlace);
  }, [obras]);

  // Compute departmental stats for the vector map
  const departmentCounts = useMemo(() => {
    const map: Record<string, { projects: number; families: number; budgetM: number }> = {};
    obras.forEach((p) => {
      if (!map[p.department]) {
        map[p.department] = { projects: 0, families: 0, budgetM: 0 };
      }
      map[p.department].projects += 1;
      map[p.department].families += p.beneficiaryFamilies;
      map[p.department].budgetM += p.budgetSol / 1000000;
    });
    return map;
  }, [obras]);

  // Filter projects
  const filteredProjects = useMemo(
    () =>
      filterProjects(obras, {
        department: selectedDept,
        program: selectedProgram as ProgramType | 'all',
        status: selectedStatus,
        search: searchTerm,
      }),
    [obras, selectedDept, selectedProgram, selectedStatus, searchTerm],
  );

  const ordenadas = useMemo(
    () => (miPosicion ? ordenarPorCercania(filteredProjects, miPosicion) : filteredProjects.map((obra) => ({ obra, km: null as number | null }))),
    [filteredProjects, miPosicion],
  );

  // Total aggregated stats of current view
  const aggregateStats = useMemo(() => {
    const totalFamilies = filteredProjects.reduce((acc, p) => acc + p.beneficiaryFamilies, 0);
    const totalBudget = filteredProjects.reduce((acc, p) => acc + p.budgetSol, 0);
    return { count: filteredProjects.length, totalFamilies, totalBudget };
  }, [filteredProjects]);

  return (
    <section id="proyectos" className="py-16 bg-stone-100/70 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-red-800 uppercase tracking-widest block mb-1">
              Transparencia y Geolocalización en Tiempo Real
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
              Directorio y Mapa de Intervenciones FONCODES
            </h2>
            <p className="text-stone-600 text-sm mt-1 max-w-2xl">
              Consulte la inversión pública georreferenciada por departamento, avance físico de obras y núcleos ejecutores comunales.
            </p>
          </div>

          {/* Quick Metrics of filtered selection */}
          <div className="flex items-center gap-6 bg-white px-5 py-3 rounded-xl border border-stone-200 shadow-2xs">
            <div>
              <span className="text-[11px] text-stone-500 uppercase block">Proyectos</span>
              <span className="text-lg font-serif font-bold text-stone-900 tabular-nums">{aggregateStats.count}</span>
            </div>
            <div className="h-7 w-[1px] bg-stone-200"></div>
            <div>
              <span className="text-[11px] text-stone-500 uppercase block">Familias</span>
              <span className="text-lg font-serif font-bold text-stone-900 tabular-nums">{aggregateStats.totalFamilies.toLocaleString('es-PE')}</span>
            </div>
            <div className="h-7 w-[1px] bg-stone-200"></div>
            <div>
              <span className="text-[11px] text-stone-500 uppercase block">Inversión S/.</span>
              <span className="text-lg font-serif font-bold text-red-800 tabular-nums">
                S/. {(aggregateStats.totalBudget / 1000000).toFixed(2)}M
              </span>
            </div>
          </div>
        </div>


        {/* Filter Toolbar (Segmented Controls) */}
        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                aria-label="Buscar obras por código, distrito o comunidad"
                placeholder="Buscar por código CUI, distrito o comunidad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-lg text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-red-800 transition-all"
              />
              <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Department Selector */}
            <div>
              <select
                aria-label="Filtrar por departamento"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-red-800 cursor-pointer"
              >
                <option value="Todos">Región / Departamento: Todos</option>
                {DEPARTMENTS.filter(d => d !== 'Todos').map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Program Selector */}
            <div>
              <select
                aria-label="Filtrar por programa"
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-red-800 cursor-pointer"
              >
                {Object.entries(PROGRAM_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            {/* Status Selector */}
            <div>
              <select
                aria-label="Filtrar por estado de la obra"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-red-800 cursor-pointer"
              >
                <option value="Todos">Estado: Todos</option>
                <option value="En ejecución">En ejecución</option>
                <option value="Concluido y liquidado">Concluido y liquidado</option>
                <option value="En formulación">En formulación</option>
              </select>
            </div>
          </div>

          {/* Quick Department Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-100 text-xs">
            <span className="text-stone-500 mr-2 font-medium">Regiones clave:</span>
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-2.5 py-1 rounded text-xs transition-colors cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-red-800 text-white font-semibold shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Mapa a la izquierda (fijo al desplazarse) y obras a la derecha */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-36">
          <PeruMapVector
            compacto
            selectedDept={selectedDept}
            onSelectDept={setSelectedDept}
            departmentCounts={departmentCounts}
            pines={filteredProjects.map((p) => ({ id: p.id, department: p.department, name: p.name }))}
            resaltadaId={resaltadaId}
            onResaltar={setResaltadaId}
            onPinClick={(id) => setPreviewProject(filteredProjects.find((p) => p.id === id) ?? null)}
          />
          <p className="mt-2 text-[11px] text-stone-600">Cada punto rojo es una obra. Su lugar es referencial: marca el departamento, no la comunidad.</p>
        </div>
        <div className="lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={buscarCerca}
            disabled={buscando}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
          >
            <Crosshair className="w-4 h-4 text-red-800" aria-hidden="true" />
            {buscando ? 'Buscando tu ubicación…' : miPosicion ? 'Actualizar mi ubicación' : 'Obras cerca de mí'}
          </button>
          {miPosicion && (
            <>
              <span className="text-xs text-stone-600">Ordenadas de la más cercana a la más lejana.</span>
              <button type="button" onClick={() => setMiPosicion(null)} className="text-xs underline text-stone-700 hover:text-red-800 cursor-pointer">Quitar orden</button>
            </>
          )}
          {errorUbicacion && <p role="alert" className="w-full text-xs text-red-800">{errorUbicacion}</p>}
        </div>
        {/* Project Cards Grid */}
        {cargando ? (
          <div role="status" aria-live="polite" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <span className="sr-only">Cargando las obras…</span>
            {[0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="rounded-xl border border-stone-200 bg-white overflow-hidden animate-pulse">
                <div className="aspect-[16/9] bg-stone-200" />
                <div className="p-5 space-y-3"><div className="h-3 w-1/3 bg-stone-200 rounded" /><div className="h-5 w-4/5 bg-stone-200 rounded" /><div className="h-3 w-full bg-stone-100 rounded" /></div>
              </div>
            ))}
          </div>
        ) : obras.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-stone-200">
            <MapPin className="w-10 h-10 text-stone-500 mx-auto mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-stone-800">Todavía no hay obras publicadas</h3>
            <p className="text-xs text-stone-600 mt-1 max-w-md mx-auto">Las obras aparecerán aquí cuando el equipo de FONCODES las publique.</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-stone-200">
            <MapPin className="w-10 h-10 text-stone-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-stone-800">No se encontraron intervenciones con los filtros actuales</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Intente cambiar el departamento seleccionado o limpie los términos de búsqueda.
            </p>
            <button
              onClick={() => { setSelectedDept('Todos'); setSelectedProgram('all'); setSelectedStatus('Todos'); setSearchTerm(''); }}
              className="mt-4 px-4 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-stone-800 cursor-pointer"
            >
              Restablecer Filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ordenadas.map(({ obra: project, km }) => (
              <ObraCard
                key={project.id}
                project={project}
                distanciaKm={km}
                resaltada={resaltadaId === project.id}
                onResaltar={(activa) => setResaltadaId(activa ? project.id : null)}
                onPreview={() => setPreviewProject(project)}
                onOpenFicha={() => setActiveProjectModal(project)}
              />
            ))}
          </div>
        )}
        </div>
        </div>

        {previewProject && (
          <ProjectPreview
            project={previewProject}
            onClose={() => setPreviewProject(null)}
            onOpenDetail={() => {
              setActiveProjectModal(previewProject);
              setPreviewProject(null);
            }}
          />
        )}

        {activeProjectModal && <ObraFicha project={activeProjectModal} onClose={() => setActiveProjectModal(null)} />}
      </div>
    </section>
  );
};
