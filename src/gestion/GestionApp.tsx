import React, { useEffect, useState } from 'react';
import { BarChart3, Database, FileText, FolderKanban, Home, LayoutDashboard, LogOut, RotateCcw, Trash2, UserRound, Users } from 'lucide-react';
import { createSeed } from './seed';
import { GestionProvider, useGestion } from './store';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { People } from './pages/People';
import { Reports } from './pages/Reports';
import { Login } from './pages/Login';
import { Papelera } from './pages/Papelera';
import { ROL_NOMBRE } from './types';

type View = 'tablero' | 'proyectos' | 'responsables' | 'reportes' | 'papelera';

const NAV: { id: View; label: string; icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }> }[] = [
  { id: 'tablero', label: 'Tablero', icon: LayoutDashboard },
  { id: 'proyectos', label: 'Proyectos', icon: FolderKanban },
  { id: 'responsables', label: 'Responsables', icon: Users },
  { id: 'reportes', label: 'Reportes', icon: FileText },
  { id: 'papelera', label: 'Papelera', icon: Trash2 },
];

const Shell: React.FC = () => {
  const { dispatch, mode, error, clearError, usuario, can, logout } = useGestion();
  const [view, setView] = useState<View>('tablero');
  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Sistema de Gestión de Proyectos Sociales | FONCODES';
    return () => {
      document.title = 'FONCODES - Fondo de Cooperación para el Desarrollo Social | MIDIS Perú';
    };
  }, []);

  const go = (v: View) => {
    setView(v);
    setProjectId(null);
  };
  const openProject = (id: string) => {
    setView('proyectos');
    setProjectId(id);
  };

  const title = projectId ? 'Detalle del proyecto' : NAV.find((n) => n.id === view)?.label;
  const menu = NAV.filter((n) => n.id !== 'papelera' || can('papelera.ver'));

  // Con servidor, sin sesión iniciada solo se ve la pantalla de entrada
  if (mode === 'login') return <Login />;

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col md:flex-row">
      <aside className="md:w-60 md:min-h-screen bg-stone-900 text-stone-200 shrink-0 md:sticky md:top-0 md:self-start">
        <div className="p-4 flex md:block items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-red-800 text-white flex items-center justify-center font-serif font-bold" aria-hidden="true">F</span>
            <div className="leading-tight">
              <p className="text-white font-bold">FONCODES</p>
              <p className="text-[11px] text-stone-400">Gestión de proyectos</p>
            </div>
          </div>
        </div>
        <nav aria-label="Sistema de gestión" className="px-2 pb-3 flex md:flex-col gap-1 overflow-x-auto">
          {menu.map((n) => {
            const active = view === n.id;
            return (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-red-800 text-white' : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <n.icon className="w-4 h-4" aria-hidden={true} />
                {n.label}
              </button>
            );
          })}
        </nav>
        <div className="hidden md:block p-3 mt-2 border-t border-stone-800 space-y-2">
          {usuario && (
            <div className="px-3 py-2 rounded-lg bg-stone-800/60">
              <p className="flex items-center gap-2 text-sm text-white font-medium"><UserRound className="w-4 h-4 shrink-0" aria-hidden="true" /><span className="truncate">{usuario.nombre}</span></p>
              <p className="text-[11px] text-stone-300 mt-0.5">{ROL_NOMBRE[usuario.rol]}</p>
              <button onClick={() => void logout()} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200 hover:text-white underline underline-offset-2">
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" /> Cerrar sesión
              </button>
            </div>
          )}
          <a href="#/" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-stone-300 hover:bg-stone-800 hover:text-white">
            <Home className="w-4 h-4" aria-hidden="true" /> Portal público
          </a>
          {(mode === 'local' || usuario?.rol === 'administrador') && <button
            onClick={() => window.confirm(mode === 'api' ? '¿Restablecer los datos de demostración en la base de datos? Se borrarán todos los datos actuales.' : '¿Restablecer los datos de demostración? Se perderán los cambios.') && dispatch({ type: 'reset', state: createSeed() })}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-stone-300 hover:bg-stone-800 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> Restablecer datos demo
          </button>}
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-stone-200 px-4 sm:px-8 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-stone-600 flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" aria-hidden="true" /> Sistema web de gestión y seguimiento de proyectos sociales</p>
            <h1 className="text-xl font-serif font-bold text-stone-900">{title}</h1>
          </div>
          <div className="md:hidden flex items-center gap-3">
            {usuario && <button onClick={() => void logout()} className="text-sm font-semibold text-stone-700 hover:underline">Cerrar sesión</button>}
            <a href="#/" className="text-sm font-semibold text-red-800 hover:underline">Portal público</a>
          </div>
        </header>
        <div role="note" className="bg-stone-900 text-stone-200 text-xs px-4 sm:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <span>Prototipo académico con datos ficticios.</span>
          <span data-testid="modo-datos" className="inline-flex items-center gap-1.5 font-semibold">
            <Database className="w-3.5 h-3.5" aria-hidden="true" />
            {mode === 'api' ? 'Conectado a la base de datos MySQL' : mode === 'connecting' ? 'Conectando con la base de datos…' : 'Modo local: datos guardados en este navegador'}
          </span>
        </div>
        {error && (
          <div role="alert" className="bg-red-100 text-red-900 border-b border-red-300 px-4 sm:px-8 py-2 text-sm flex items-start justify-between gap-3">
            <span>{error}</span>
            <button onClick={clearError} className="font-semibold underline shrink-0">
              Cerrar
            </button>
          </div>
        )}
        <main id="contenido-gestion" className="p-4 sm:p-8">
          {view === 'tablero' && <Dashboard onOpenProject={openProject} />}
          {view === 'proyectos' && (projectId ? <ProjectDetail projectId={projectId} onBack={() => setProjectId(null)} /> : <Projects onOpenProject={openProject} />)}
          {view === 'responsables' && <People />}
          {view === 'reportes' && <Reports />}
          {view === 'papelera' && <Papelera />}
        </main>
      </div>
    </div>
  );
};

export const GestionApp: React.FC = () => (
  <GestionProvider>
    <Shell />
  </GestionProvider>
);
