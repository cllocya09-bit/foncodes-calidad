import aguaImg from '../assets/images/foncodes_agua_mas_1792678743381.webp';
import nucleoImg from '../assets/images/foncodes_nucleo_ejecutor_1792678742196.webp';
import React, { useState } from 'react';
import { Sprout, Droplets, Users, Briefcase, Home, Calculator, CheckCircle2, ArrowRight } from 'lucide-react';
import { ProgramType } from '../types/foncodes';

interface ProgramsShowcaseProps {
  onSelectProgramFilter: (program: ProgramType) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const ProgramsShowcase: React.FC<ProgramsShowcaseProps> = ({
  onSelectProgramFilter,
  onNavigateSection,
}) => {
  const [activeTab, setActiveTab] = useState<'haku_winay' | 'agua_mas' | 'nucleos' | 'compras_myperu' | 'mi_abrigo'>('haku_winay');

  // Interactive Simulator for Haku Wiñay project budgeting
  const [familiasInput, setFamiliasInput] = useState<number>(100);
  const [selectedComponents, setSelectedComponents] = useState<string[]>([
    'Riego por aspersión',
    'Biohuerto de hortalizas',
    'Módulo de cuyes reproductor'
  ]);

  const toggleComponent = (comp: string) => {
    if (selectedComponents.includes(comp)) {
      if (selectedComponents.length > 1) {
        setSelectedComponents(selectedComponents.filter((c) => c !== comp));
      }
    } else {
      setSelectedComponents([...selectedComponents, comp]);
    }
  };

  const estimatedCostPerFamily = selectedComponents.length * 1850;
  const totalEstimatedBudget = familiasInput * estimatedCostPerFamily;

  return (
    <section id="programas" className="py-16 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-red-800 uppercase tracking-widest block mb-1">
            Líneas de Intervención Estratégica
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            Programas para el desarrollo productivo y social en comunidades rurales
          </h2>
          <p className="mt-3 text-stone-600 text-sm sm:text-base leading-relaxed">
            FONCODES transfiere capacidades técnicas y financiamiento no reembolsable para que las familias generen ingresos autónomos sostenibles y mejoren su calidad de vida.
          </p>
        </div>

        {/* Tab Navigation Controls (Interactive button elements per frontend-design guidelines) */}
        <div className="mt-8 flex flex-wrap gap-2 p-1.5 bg-stone-100 rounded-xl border border-stone-200">
          <button
            onClick={() => setActiveTab('haku_winay')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'haku_winay'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>Haku Wiñay / Noa Jayatai</span>
          </button>

          <button
            onClick={() => setActiveTab('agua_mas')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'agua_mas'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Droplets className="w-4 h-4 text-sky-600" />
            <span>Agua Más (Agua Segura)</span>
          </button>

          <button
            onClick={() => setActiveTab('nucleos')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'nucleos'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Users className="w-4 h-4 text-amber-600" />
            <span>Núcleos Ejecutores</span>
          </button>

          <button
            onClick={() => setActiveTab('compras_myperu')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'compras_myperu'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>Compras a MYPErú</span>
          </button>

          <button
            onClick={() => setActiveTab('mi_abrigo')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'mi_abrigo'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Home className="w-4 h-4 text-red-600" />
            <span>Mi Abrigo (Heladas)</span>
          </button>
        </div>

        {/* Tab 1: Haku Wiñay / Noa Jayatai */}
        {activeTab === 'haku_winay' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                  Programa de Inclusión Productiva Rural
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  Haku Wiñay en la Sierra y Noa Jayatai en la Amazonía
                </h3>
                <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                  Intervención diseñada para hogares en situación de pobreza y pobreza extrema con potencial productivo. Mediante asistencia técnica personalizada de campesino a campesino (<strong className="text-stone-900">Yachachiqs</strong>), dotación de activos productivos, y fondos concursables para negocios rurales, las familias diversifican sus ingresos y logran seguridad alimentaria.
                </p>
              </div>

              {/* 4 Ejes Productivos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-900">1. Sistemas de Producción Familiar</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Riego por aspersión familiar, biohuertos a campo abierto y fitotoldos, abonos orgánicos (biol, compost) y cultivos andinos.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-900">2. Mejora de la Vivienda Saludable</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Instalación de cocinas mejoradas certificadas por SENCICO, agua segura para consumo y ordenamiento de ambientes.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-900">3. Emprendimientos Rurales Inclusivos</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Concursos de planes de negocios con fondos semilla para crianza de cuyes, panadería, derivados lácteos, café y apicultura.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-900">4. Fomento de Capacidades Financieras</div>
                  <p className="text-xs text-stone-600 mt-1">
                    Inclusión financiera real: apertura de cuentas de ahorro en Banco de la Nación, uso de tarjetas de débito y cultura del ahorro.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <button
                  onClick={() => {
                    onSelectProgramFilter('haku_winay');
                    onNavigateSection('proyectos');
                  }}
                  className="px-5 py-2.5 bg-red-800 hover:bg-red-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Ver Proyectos de Haku Wiñay en el Mapa</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Calculator for Project Formulation */}
            <div className="lg:col-span-5 bg-stone-50 rounded-2xl p-6 border border-stone-200">
              <div className="flex items-center gap-2 mb-4">
                <Calculator className="w-5 h-5 text-red-800" />
                <span className="font-serif font-bold text-stone-900 text-base">
                  Simulador de Presupuesto para Núcleo Ejecutor
                </span>
              </div>
              <p className="text-xs text-stone-600 mb-4">
                Calcule la asignación estimada de activos y capacitación de acuerdo a la cantidad de familias usuarias de su comunidad.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-stone-700 mb-1">
                    <span>Hogares usuarios a intervenir:</span>
                    <span className="font-mono font-bold text-stone-900">{familiasInput} familias</span>
                  </div>
                  <input
                    aria-label="Hogares usuarios a intervenir"
                    type="range"
                    min={30}
                    max={500}
                    step={10}
                    value={familiasInput}
                    onChange={(e) => setFamiliasInput(Number(e.target.value))}
                    className="w-full accent-red-800 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-stone-500 mt-0.5">
                    <span>30 familias</span>
                    <span>250 familias</span>
                    <span>500 familias</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 block mb-2">
                    Paquetes tecnológicos requeridos:
                  </p>
                  <div className="space-y-2">
                    {[
                      'Riego por aspersión',
                      'Biohuerto de hortalizas',
                      'Módulo de cuyes reproductor',
                      'Cocina mejorada ecológica',
                      'Fondo concursable de negocios'
                    ].map((comp) => (
                      <label
                        key={comp}
                        className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer bg-white p-2 rounded-lg border border-stone-200 hover:border-stone-300"
                      >
                        <input
                          type="checkbox"
                          checked={selectedComponents.includes(comp)}
                          onChange={() => toggleComponent(comp)}
                          className="rounded text-red-800 focus:ring-red-800"
                        />
                        <span>{comp}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Calculation Summary */}
                <div className="p-4 bg-white rounded-xl border border-stone-200 space-y-2">
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Costo estimado por familia:</span>
                    <span className="font-mono font-medium">S/. {estimatedCostPerFamily.toLocaleString('es-PE')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Acompañamiento Yachachiq (3 años):</span>
                    <span className="font-mono font-medium text-emerald-700">100% Asignado</span>
                  </div>
                  <div className="pt-2 border-t border-stone-100 flex justify-between items-baseline">
                    <span className="text-xs font-bold text-stone-900">Presupuesto Estimado del Proyecto:</span>
                    <span className="text-lg font-serif font-bold text-red-800 tabular-nums">
                      S/. {totalEstimatedBudget.toLocaleString('es-PE')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Agua Más */}
        {activeTab === 'agua_mas' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
                  Agua Segura y Lucha contra la Anemia Infantil
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  Agua Más: Rehabilitación de Sistemas de Agua Clorada
                </h3>
                <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                  Intervención prioritaria que rehabilita y pone en valor la infraestructura de agua potable en centros poblados rurales dispersos. Implementa sistemas automáticos de dosificación de cloro para garantizar agua apta para consumo humano (0.5 a 1.0 mg/l de cloro residual libre), disminuyendo drásticamente las diarreas y la anemia en niños menores de 5 años.
                </p>
              </div>

              <div className="p-4 bg-sky-50 rounded-xl border border-sky-200 space-y-2 text-xs text-sky-950">
                <div className="font-bold flex items-center gap-1.5 text-sky-900">
                  <CheckCircle2 className="w-4 h-4 text-sky-700" />
                  <span>Fortalecimiento de la JASS (Junta Administradora de Servicios de Saneamiento)</span>
                </div>
                <p>
                  FONCODES no solo repara tuberías y reservorios; capacita y certifica a los operadores locales campesinos para el monitoreo químico continuo del agua potable.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-lg font-serif font-bold text-stone-900 block tabular-nums">1,480+</span>
                  <span className="text-[11px] text-stone-500">Sistemas rehabilitados</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-lg font-serif font-bold text-stone-900 block tabular-nums">0.5 - 1.0</span>
                  <span className="text-[11px] text-stone-500">mg/L Cloro residual</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-lg font-serif font-bold text-emerald-800 block tabular-nums">-34%</span>
                  <span className="text-[11px] text-stone-500">Reducción de EDAs</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectProgramFilter('agua_mas');
                  onNavigateSection('proyectos');
                }}
                className="px-5 py-2.5 bg-sky-800 hover:bg-sky-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Ver Obras de Agua Más en el Mapa</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
                <img
                  src={aguaImg}
                  alt="Sistema de cloración de agua potable y pileta comunitaria en comunidad rural del altiplano"
                  className="w-full h-80 object-cover"
                  loading="lazy" decoding="async"
                />
                <div className="p-4 bg-white border-t border-stone-200">
                  <span className="text-xs font-semibold text-stone-900 block">
                    Comunidad Cangalli - Puno
                  </span>
                  <span className="text-xs text-stone-500">
                    Operador técnico calibrando el sistema de dosificación por difusión continua
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Núcleos Ejecutores */}
        {activeTab === 'nucleos' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
                  Modelo de Autogestión y Participación Ciudadana
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  Los Núcleos Ejecutores: La Comunidad como Administradora del Estado
                </h3>
                <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                  Es el sello de identidad de FONCODES desde 1991. En lugar de licitar a contratistas foráneos, los recursos económicos se transfieren a una directiva comunal elegida democráticamente en asamblea: <strong className="text-stone-900">Presidente, Tesorero, Secretario y Fiscal</strong>. Ellos contratan la mano de obra local, administran el presupuesto y rinden cuentas públicas ante la comunidad.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="font-bold text-stone-900 block">Cero Corrupción Intermediaria</span>
                  <span className="text-stone-600">Vigilancia social comunitaria con libros de actas y facturas públicas.</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="font-bold text-stone-900 block">Generación de Empleo Comunal</span>
                  <span className="text-stone-600">Jornales remunerados directamente a las familias de la propia zona.</span>
                </div>
              </div>

              <button
                onClick={() => onNavigateSection('nucleos')}
                className="px-5 py-2.5 bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Consultar Directorio de Núcleos Ejecutores</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
                <img
                  src={nucleoImg}
                  alt="Asamblea comunal del Núcleo Ejecutor revisando planos y balances contables"
                  className="w-full h-80 object-cover"
                  loading="lazy" decoding="async"
                />
                <div className="p-4 bg-white border-t border-stone-200">
                  <span className="text-xs font-semibold text-stone-900 block">
                    Asamblea Comunal - Cusco
                  </span>
                  <span className="text-xs text-stone-500">
                    Revisión de planos técnicos y cuaderno de obra con aprobación asamblearia
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Compras a MYPErú */}
        {activeTab === 'compras_myperu' && (
          <div className="mt-8 p-6 bg-stone-50 rounded-2xl border border-stone-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-purple-800 uppercase tracking-wider block">
                Reactivación Económica y Apoyo a Microempresas
              </span>
              <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                Compras a MYPErú: Mercado Seguro para la Micro y Pequeña Empresa
              </h3>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Mecanismo que articula la demanda de compras del Estado peruano (Ministerio de Defensa, Ministerio del Interior, Educación y Salud) con la oferta de micro y pequeñas empresas nacionales del rubro textil, confecciones, calzado y carpintería de madera y metal.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white rounded-xl border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Rubro Confecciones</span>
                <p className="text-xs text-stone-800 mt-1 font-medium">Uniformes escolares, casacas, chalecos y buzos para ministerios.</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Rubro Calzado y Cuero</span>
                <p className="text-xs text-stone-800 mt-1 font-medium">Borceguíes y calzado escolar según Normas Técnicas Peruanas (NTP).</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Rubro Madera y Metal</span>
                <p className="text-xs text-stone-800 mt-1 font-medium">Carpetas unipersonales, estantes y mobiliario para colegios públicos.</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Mi Abrigo */}
        {activeTab === 'mi_abrigo' && (
          <div className="mt-8 p-6 bg-stone-50 rounded-2xl border border-stone-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold text-red-800 uppercase tracking-wider block">
                Plan Multisectorial ante Heladas y Friaje
              </span>
              <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                Mi Abrigo: Muros Trombe y Casas Térmicas a más de 3,500 msnm
              </h3>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed">
                Acondiciona térmicamente dormitorios en zonas altoandinas de Puno, Cusco, Huancavelica, Apurímac y Arequipa. Mediante la captación de energía solar pasiva (muro trombe), la temperatura interna del dormitorio se eleva entre 10°C y 15°C por encima de la gélida intemperie exterior nocturna.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-xs">
              <div className="px-4 py-3 bg-white rounded-xl border border-stone-200">
                <span className="font-bold text-stone-900 block">Elevación Térmica: +10°C a +15°C</span>
                <span className="text-stone-500">Evita muertes por hipotermia y neumonía infantil</span>
              </div>
              <div className="px-4 py-3 bg-white rounded-xl border border-stone-200">
                <span className="font-bold text-stone-900 block">Aislamiento con Madera y Yeso</span>
                <span className="text-stone-500">Cielorraso hermético y doble ventana sellada</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
