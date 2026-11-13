import React, { useState, useMemo } from 'react';
import { MapPin, Search, CheckCircle, ChevronRight, X } from 'lucide-react';
import { ProjectIntervention, ProgramType } from '../types/foncodes';
import { MOCK_PROJECTS } from '../data/mockData';
import { filterProjects } from '../lib/projects';
import { PeruMapVector } from './PeruMapVector';

interface ProjectsMapExplorerProps {
  initialProgramFilter?: ProgramType | 'all';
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

export const ProjectsMapExplorer: React.FC<ProjectsMapExplorerProps> = ({ initialProgramFilter = 'all' }) => {
  const [selectedDept, setSelectedDept] = useState<string>('Todos');
  const [selectedProgram, setSelectedProgram] = useState<string>(initialProgramFilter);
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeProjectModal, setActiveProjectModal] = useState<ProjectIntervention | null>(null);

  // Compute departmental stats for the vector map
  const departmentCounts = useMemo(() => {
    const map: Record<string, { projects: number; families: number; budgetM: number }> = {};
    MOCK_PROJECTS.forEach((p) => {
      if (!map[p.department]) {
        map[p.department] = { projects: 0, families: 0, budgetM: 0 };
      }
      map[p.department].projects += 1;
      map[p.department].families += p.beneficiaryFamilies;
      map[p.department].budgetM += p.budgetSol / 1000000;
    });
    return map;
  }, []);

  // Filter projects
  const filteredProjects = useMemo(
    () =>
      filterProjects(MOCK_PROJECTS, {
        department: selectedDept,
        program: selectedProgram as ProgramType | 'all',
        status: selectedStatus,
        search: searchTerm,
      }),
    [selectedDept, selectedProgram, selectedStatus, searchTerm],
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

        {/* Interactive Vector Map of Peru */}
        <div className="mb-8">
          <PeruMapVector
            selectedDept={selectedDept}
            onSelectDept={setSelectedDept}
            departmentCounts={departmentCounts}
          />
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

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-xl border border-stone-200 hover:border-stone-300 transition-all shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5">
                  {/* Clean unboxed metadata per frontend-design */}
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-2 font-mono">
                    <span className="font-semibold text-stone-900">{project.code}</span>
                    <span className="text-stone-500">·</span>
                    <span>{project.department}</span>
                    <span className="text-stone-500">·</span>
                    <span className={project.status === 'Concluido y liquidado' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      {project.status}
                    </span>
                  </div>

                  <h3 className="text-base font-serif font-bold text-stone-900 group-hover:text-red-800 transition-colors line-clamp-2">
                    {project.name}
                  </h3>

                  <p className="text-xs text-stone-600 mt-2 line-clamp-3 leading-relaxed">
                    {project.summary}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-4 pt-4 border-t border-stone-100">
                    <div className="flex justify-between text-xs text-stone-600 mb-1">
                      <span>Avance Físico de Obra:</span>
                      <span className="font-mono font-bold text-stone-900">{project.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          project.progressPercent === 100 ? 'bg-emerald-600' : 'bg-red-800'
                        }`}
                        style={{ width: `${project.progressPercent}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Key Details */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-stone-50 rounded-lg">
                      <span className="text-[10px] text-stone-500 block">Presupuesto</span>
                      <span className="font-mono font-bold text-stone-900">
                        S/. {(project.budgetSol).toLocaleString('es-PE')}
                      </span>
                    </div>
                    <div className="p-2 bg-stone-50 rounded-lg">
                      <span className="text-[10px] text-stone-500 block">Familias</span>
                      <span className="font-mono font-bold text-stone-900">
                        {project.beneficiaryFamilies} hogares
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-xs text-stone-500 truncate mr-2">
                    {project.community} ({project.district})
                  </span>
                  <button
                    onClick={() => setActiveProjectModal(project)}
                    className="text-xs font-semibold text-red-800 hover:text-red-950 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>Ficha Técnica</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Ficha Técnica Detallada (Estilo Invierte.pe / Banco de Inversiones) */}
        {activeProjectModal && (
          <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between pb-4 border-b border-stone-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 font-mono mb-1">
                    <span className="font-bold text-stone-900">{activeProjectModal.code}</span>
                    <span>·</span>
                    <span>{activeProjectModal.department} ({activeProjectModal.province} - {activeProjectModal.district})</span>
                  </div>
                  <h3 className="text-xl font-serif font-bold text-stone-900">
                    {activeProjectModal.name}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveProjectModal(null)}
                  aria-label="Cerrar ventana" className="p-1 rounded-lg text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-1">
                    Descripción del Proyecto Comunal
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {activeProjectModal.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Inversión Autorizada</span>
                    <span className="font-mono font-bold text-stone-900">S/. {activeProjectModal.budgetSol.toLocaleString('es-PE')}</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Familias Beneficiadas</span>
                    <span className="font-mono font-bold text-stone-900">{activeProjectModal.beneficiaryFamilies}</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Avance Físico</span>
                    <span className="font-mono font-bold text-red-800">{activeProjectModal.progressPercent}%</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Estado</span>
                    <span className="font-mono font-bold text-stone-900">{activeProjectModal.status}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-2">
                    Componentes Técnicos y Entregables
                  </h4>
                  <ul className="space-y-1.5 text-xs text-stone-700">
                    {activeProjectModal.components.map((comp, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{comp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Núcleo Ejecutor Administrador:</span>
                    <span className="font-semibold text-stone-900">{activeProjectModal.nucleoEjecutorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Yachachiq / Supervisor a cargo:</span>
                    <span className="font-semibold text-stone-900">{activeProjectModal.yachachiqLead}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Periodo de Ejecución:</span>
                    <span className="font-mono text-stone-900">{activeProjectModal.startDate} al {activeProjectModal.endDate}</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setActiveProjectModal(null)}
                    className="px-5 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-stone-800 cursor-pointer"
                  >
                    Cerrar Ficha
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
