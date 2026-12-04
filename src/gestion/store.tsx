import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { api, ApiError, type GestionGateway } from './api';
import { createSeed } from './seed';
import { puede, SOLO_CON_SERVIDOR, type Accion } from './permisos';
import type { Activity, BudgetEntry, Evidence, GestionState, HistoryEntry, Person, Project, Usuario } from './types';

export type Action =
  | { type: 'reset'; state?: GestionState }
  | { type: 'replace'; state: GestionState }
  | { type: 'addProject'; project: Omit<Project, 'id'> }
  | { type: 'updateProject'; project: Project }
  | { type: 'deleteProject'; id: string }
  | { type: 'addActivity'; activity: Omit<Activity, 'id'> }
  | { type: 'updateActivity'; activity: Activity }
  | { type: 'setProgress'; id: string; progress: number }
  | { type: 'deleteActivity'; id: string }
  | { type: 'addBudget'; entry: Omit<BudgetEntry, 'id'> }
  | { type: 'updateBudget'; entry: BudgetEntry }
  | { type: 'deleteBudget'; id: string }
  | { type: 'addEvidence'; evidence: Omit<Evidence, 'id'> }
  | { type: 'deleteEvidence'; id: string }
  | { type: 'addPerson'; person: Omit<Person, 'id'> }
  | { type: 'deletePerson'; id: string };

let counter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;

const log = (s: GestionState, projectId: string, action: string, detail: string): GestionState => {
  const entry: HistoryEntry = { id: newId('his'), at: new Date().toISOString(), projectId, action, detail };
  return { ...s, history: [entry, ...s.history] };
};

type Handlers = { [K in Action['type']]: (s: GestionState, a: Extract<Action, { type: K }>) => GestionState };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Un manejador por acción: agregar una acción nueva no obliga a modificar las demás (principio abierto/cerrado). */
const handlers: Handlers = {
  reset: (_s, a) => a.state ?? createSeed(),
  replace: (_s, a) => a.state,

  addProject: (s, a) => {
    const project = { ...a.project, id: newId('pro') };
    return log({ ...s, projects: [project, ...s.projects] }, project.id, 'Proyecto creado', project.name);
  },
  updateProject: (s, a) =>
    log(
      { ...s, projects: s.projects.map((p) => (p.id === a.project.id ? a.project : p)) },
      a.project.id,
      'Proyecto actualizado',
      `${a.project.name} (${a.project.status})`,
    ),
  deleteProject: (s, a) => ({
    ...s,
    projects: s.projects.filter((p) => p.id !== a.id),
    activities: s.activities.filter((x) => x.projectId !== a.id),
    budget: s.budget.filter((x) => x.projectId !== a.id),
    evidence: s.evidence.filter((x) => x.projectId !== a.id),
    history: s.history.filter((x) => x.projectId !== a.id),
  }),

  addActivity: (s, a) => {
    const activity = { ...a.activity, id: newId('act') };
    return log({ ...s, activities: [...s.activities, activity] }, activity.projectId, 'Actividad registrada', activity.name);
  },
  updateActivity: (s, a) =>
    log(
      { ...s, activities: s.activities.map((x) => (x.id === a.activity.id ? a.activity : x)) },
      a.activity.projectId,
      'Actividad actualizada',
      `${a.activity.name}: ${a.activity.progress} %`,
    ),
  setProgress: (s, a) => {
    const target = s.activities.find((x) => x.id === a.id);
    if (!target) return s;
    const progress = clamp(Math.round(a.progress), 0, 100);
    return log(
      { ...s, activities: s.activities.map((x) => (x.id === a.id ? { ...x, progress } : x)) },
      target.projectId,
      'Avance actualizado',
      `${target.name}: ${target.progress} % → ${progress} %`,
    );
  },
  deleteActivity: (s, a) => {
    const target = s.activities.find((x) => x.id === a.id);
    if (!target) return s;
    return log(
      {
        ...s,
        activities: s.activities.filter((x) => x.id !== a.id),
        evidence: s.evidence.map((e) => (e.activityId === a.id ? { ...e, activityId: undefined } : e)),
      },
      target.projectId,
      'Actividad eliminada',
      target.name,
    );
  },

  addBudget: (s, a) => {
    const entry = { ...a.entry, id: newId('bud') };
    return log({ ...s, budget: [...s.budget, entry] }, entry.projectId, 'Partida registrada', entry.concept);
  },
  updateBudget: (s, a) =>
    log(
      { ...s, budget: s.budget.map((x) => (x.id === a.entry.id ? a.entry : x)) },
      a.entry.projectId,
      'Partida actualizada',
      `${a.entry.concept}: ejecutado S/ ${a.entry.executed.toLocaleString('es-PE')}`,
    ),
  deleteBudget: (s, a) => {
    const target = s.budget.find((x) => x.id === a.id);
    if (!target) return s;
    return log({ ...s, budget: s.budget.filter((x) => x.id !== a.id) }, target.projectId, 'Partida eliminada', target.concept);
  },

  addEvidence: (s, a) => {
    const evidence = { ...a.evidence, id: newId('evi') };
    return log({ ...s, evidence: [evidence, ...s.evidence] }, evidence.projectId, 'Evidencia registrada', evidence.description);
  },
  deleteEvidence: (s, a) => {
    const target = s.evidence.find((x) => x.id === a.id);
    if (!target) return s;
    return log({ ...s, evidence: s.evidence.filter((x) => x.id !== a.id) }, target.projectId, 'Evidencia eliminada', target.description);
  },

  addPerson: (s, a) => ({ ...s, people: [...s.people, { ...a.person, id: newId('per') }] }),
  deletePerson: (s, a) => {
    const inUse = s.projects.some((p) => p.responsibleId === a.id) || s.activities.some((x) => x.responsibleId === a.id);
    return inUse ? s : { ...s, people: s.people.filter((p) => p.id !== a.id) };
  },
};

export function reducer(s: GestionState, a: Action): GestionState {
  const handler = handlers[a.type] as ((s: GestionState, a: Action) => GestionState) | undefined;
  return handler ? handler(s, a) : s;
}

const STORAGE_KEY = 'foncodes.gestion.v1';

function load(): GestionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GestionState;
      if (Array.isArray(parsed.projects) && Array.isArray(parsed.activities)) return parsed;
    }
  } catch {
    /* sin almacenamiento o datos corruptos: se usan los datos de demostración */
  }
  return createSeed();
}

/** 'api': los datos viven en MySQL a través de la API. 'local': sin API, los datos se guardan en este navegador. */
export type Mode = 'connecting' | 'api' | 'local' | 'login';

interface Ctx {
  /** Persona con sesión iniciada (solo con el servidor). */
  usuario: Usuario | null;
  /** ¿Puede esta persona hacer esta acción? En el modo local todo está permitido salvo lo que exige servidor. */
  can: (accion: Accion) => boolean;
  /** Inicia sesión; devuelve el mensaje de error o null si salió bien. */
  login: (usuario: string, clave: string) => Promise<string | null>;
  logout: () => Promise<void>;
  /** Vuelve a leer todos los datos del servidor (después de operaciones que no pasan por el almacén, como restaurar de la papelera). */
  reload: () => Promise<void>;
  state: GestionState;
  dispatch: (action: Action) => void;
  today: Date;
  mode: Mode;
  /** Mensaje del último error de la API (por ejemplo, un dato rechazado por el servidor). */
  error: string | null;
  clearError: () => void;
}

const GestionContext = createContext<Ctx | null>(null);

interface ProviderProps {
  children: React.ReactNode;
  initial?: GestionState;
  /** Acceso a los datos remotos; por defecto la API HTTP. En pruebas puede inyectarse uno falso. */
  gateway?: GestionGateway;
}

export const GestionProvider: React.FC<ProviderProps> = ({ children, initial, gateway = api }) => {
  const [state, localDispatch] = useReducer(reducer, initial, (i) => i ?? load());
  const [mode, setMode] = useState<Mode>(initial ? 'local' : 'connecting');
  const [error, setError] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const today = useMemo(() => new Date(), []);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Al iniciar: si la API responde, los datos vienen de MySQL; si no, se usa el modo local.
  useEffect(() => {
    if (initial) return;
    let cancelled = false;
    (async () => {
      try {
        await gateway.health();
      } catch {
        if (!cancelled) setMode('local'); // sin servidor: modo local
        return;
      }
      try {
        const fresh = await gateway.getState();
        const yo = gateway.me ? await gateway.me().catch(() => null) : null;
        if (cancelled) return;
        localDispatch({ type: 'replace', state: fresh });
        setUsuario(yo ?? null);
        setMode('api');
      } catch (e) {
        // el servidor responde pero pide iniciar sesión
        if (!cancelled) setMode(e instanceof ApiError && e.status === 401 ? 'login' : 'local');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initial, gateway]);

  // Persistencia local solo en modo local (en modo API la fuente de verdad es la base de datos).
  useEffect(() => {
    if (mode !== 'local') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* sin almacenamiento */
    }
  }, [state, mode]);

  const dispatch = useCallback((action: Action) => {
    if (modeRef.current !== 'api') {
      localDispatch(action);
      return;
    }
    // Modo API: se guarda en el servidor y luego se recarga el estado completo desde la base de datos.
    (async () => {
      try {
        await gateway.apply(action);
        localDispatch({ type: 'replace', state: await gateway.getState() });
        setError(null);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          setUsuario(null);
          setMode('login');
          setError('Su sesión terminó. Inicie sesión de nuevo.');
          return;
        }
        const detail = e instanceof ApiError && e.errors ? ' ' + Object.values(e.errors).join(' ') : '';
        setError((e instanceof Error ? e.message : 'Error desconocido.') + detail);
        try {
          localDispatch({ type: 'replace', state: await gateway.getState() });
        } catch {
          /* sin conexión: se conserva lo mostrado */
        }
      }
    })();
  }, [gateway]);

  const clearError = useCallback(() => setError(null), []);

  const login = useCallback(async (nombre: string, clave: string) => {
    if (!gateway.login) return 'El inicio de sesión no está disponible.';
    try {
      const u = await gateway.login(nombre, clave);
      const fresh = await gateway.getState();
      localDispatch({ type: 'replace', state: fresh });
      setUsuario(u);
      setError(null);
      setMode('api');
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : 'No se pudo iniciar sesión.';
    }
  }, [gateway]);

  const logout = useCallback(async () => {
    try {
      await gateway.logout?.();
    } finally {
      // se vacía lo mostrado: al cerrar sesión no debe quedar información en pantalla
      localDispatch({ type: 'replace', state: { people: [], projects: [], activities: [], budget: [], evidence: [], history: [] } });
      setUsuario(null);
      setMode('login');
    }
  }, [gateway]);

  const reload = useCallback(async () => {
    try {
      localDispatch({ type: 'replace', state: await gateway.getState() });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setUsuario(null);
        setMode('login');
      }
    }
  }, [gateway]);

  const can = useCallback((accion: Accion) => (mode === 'local' ? !SOLO_CON_SERVIDOR.includes(accion) : puede(usuario?.rol, accion)), [mode, usuario]);
  const value = useMemo(() => ({ state, dispatch, today, mode, error, clearError, usuario, can, login, logout, reload }), [state, dispatch, today, mode, error, clearError, usuario, can, login, logout, reload]);
  return <GestionContext.Provider value={value}>{children}</GestionContext.Provider>;
};

export function useGestion(): Ctx {
  const ctx = useContext(GestionContext);
  if (!ctx) throw new Error('useGestion debe usarse dentro de GestionProvider');
  return ctx;
}
