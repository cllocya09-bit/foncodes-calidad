import React from 'react';
import { ArrowUpRight, FilePlus2, Map, Sprout, UserSearch } from 'lucide-react';
import { Reveal } from './Reveal';

interface QuickActionsProps {
  onNavigateSection: (sectionId: string) => void;
}

const ACTIONS = [
  {
    id: 'consulta',
    icon: UserSearch,
    title: 'Consultar si soy beneficiario',
    text: 'Ingresa tu DNI y revisa tu estado, tu paquete técnico y tu núcleo ejecutor.',
    tint: 'bg-red-50 text-red-800 group-hover:bg-red-800 group-hover:text-white',
  },
  {
    id: 'proyectos',
    icon: Map,
    title: 'Ver obras en mi región',
    text: 'Explora el mapa, filtra por departamento y programa y mira el avance de cada obra.',
    tint: 'bg-emerald-50 text-emerald-800 group-hover:bg-emerald-800 group-hover:text-white',
  },
  {
    id: 'tramites',
    icon: FilePlus2,
    title: 'Presentar un trámite o denuncia',
    text: 'Mesa de partes digital con código de seguimiento. Puedes denunciar de forma anónima.',
    tint: 'bg-amber-50 text-amber-800 group-hover:bg-amber-700 group-hover:text-white',
  },
  {
    id: 'programas',
    icon: Sprout,
    title: 'Conocer los programas',
    text: 'Haku Wiñay, Agua Más y Núcleos Ejecutores: qué hacen y a quién ayudan.',
    tint: 'bg-sky-50 text-sky-800 group-hover:bg-sky-800 group-hover:text-white',
  },
];

export const QuickActions: React.FC<QuickActionsProps> = ({ onNavigateSection }) => (
  <section aria-labelledby="titulo-acciones" className="py-14 bg-white border-b border-stone-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-8">
      <Reveal>
        <h2 id="titulo-acciones" className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
          ¿Qué quieres hacer hoy?
        </h2>
        <p className="mt-1 text-stone-600">Elige una opción y te llevamos directo.</p>
      </Reveal>

      <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ACTIONS.map((a, i) => (
          <li key={a.id}>
            <Reveal delay={i * 80} className="h-full">
              <button
                onClick={() => onNavigateSection(a.id)}
                className="group w-full h-full text-left p-5 rounded-2xl border border-stone-200 bg-stone-50 hover:bg-white hover:border-stone-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col gap-3"
              >
                <span className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${a.tint}`}>
                  <a.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-semibold text-stone-900 flex items-start justify-between gap-2">
                  {a.title}
                  <ArrowUpRight className="w-4 h-4 text-stone-400 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
                <span className="text-sm text-stone-600 leading-relaxed">{a.text}</span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
