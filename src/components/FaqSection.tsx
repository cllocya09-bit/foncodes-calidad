import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Reveal } from './Reveal';

const FAQ = [
  {
    q: '¿Qué es FONCODES?',
    a: 'Es el Fondo de Cooperación para el Desarrollo Social, un programa del MIDIS que apoya a hogares rurales en situación de pobreza con proyectos productivos y obras de pequeña infraestructura.',
  },
  {
    q: '¿Cómo sé si soy beneficiario?',
    a: 'Entra a "Consultar DNI", escribe los 8 dígitos de tu documento y pulsa Consultar. Verás tu estado, tu paquete técnico y el núcleo ejecutor que te corresponde.',
  },
  {
    q: '¿Qué es un núcleo ejecutor?',
    a: 'Es un grupo de vecinos elegido por la propia comunidad (presidente, tesorero, fiscal y secretario) que administra los fondos de la obra y rinde cuentas de cada gasto.',
  },
  {
    q: '¿Cómo presento un trámite?',
    a: 'Abre "Mesa de partes", elige el tipo de trámite, completa tus datos y describe tu solicitud (mínimo 15 caracteres). Al enviar recibirás un código de seguimiento.',
  },
  {
    q: '¿Puedo denunciar de forma anónima?',
    a: 'Sí. En la mesa de partes marca la opción de denuncia anónima: no se pedirán tus datos personales y recibirás igualmente un código para dar seguimiento.',
  },
  {
    q: '¿Los datos de esta página son reales?',
    a: 'No. Este sitio es un proyecto académico de Pruebas y Calidad de Software: beneficiarios, obras y cifras son ficticios y no representan información oficial de FONCODES.',
  },
];

export const FaqSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(0);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [query]);

  return (
    <section id="faq" aria-labelledby="titulo-faq" className="py-16 bg-stone-50 border-b border-stone-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-8">
        <Reveal>
          <span className="text-xs font-semibold text-red-800 uppercase tracking-widest">Ayuda</span>
          <h2 id="titulo-faq" className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight mt-1">
            Preguntas frecuentes
          </h2>
          <div className="relative mt-5">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar en las preguntas frecuentes"
              placeholder="Busca una duda, por ejemplo: denuncia"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-800"
            />
          </div>
        </Reveal>

        <div className="mt-6 space-y-3" aria-live="polite">
          {items.length === 0 && (
            <p className="text-sm text-stone-600 p-4 bg-white border border-stone-200 rounded-xl">
              No encontramos resultados para "{query}". Prueba con otra palabra.
            </p>
          )}
          {items.map((f) => {
            const index = FAQ.indexOf(f);
            const isOpen = open === index || query.trim() !== '';
            return (
              <div key={f.q} className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                <h3>
                  <button
                    onClick={() => setOpen(open === index ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${index}`}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-semibold text-stone-900 hover:bg-stone-50"
                  >
                    {f.q}
                    <ChevronDown
                      className={`w-5 h-5 text-stone-500 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-${index}`}
                  role="region"
                  className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 text-stone-600 leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
