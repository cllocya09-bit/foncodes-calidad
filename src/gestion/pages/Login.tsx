import React, { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { useGestion } from '../store';
import { Button, TextField } from '../ui';

/** Pantalla de entrada al sistema de gestión (cuando hay servidor, hay que iniciar sesión). */
export const Login: React.FC = () => {
  const { login, error, clearError } = useGestion();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string; general?: string }>({});
  const [enviando, setEnviando] = useState(false);
  useEffect(() => document.getElementById('login-usuario')?.focus(), []);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const nuevos: typeof errores = {};
    if (!usuario.trim()) nuevos.usuario = 'Ingrese su usuario.';
    if (!clave) nuevos.clave = 'Ingrese su clave.';
    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;
    setEnviando(true);
    const fallo = await login(usuario.trim(), clave);
    setEnviando(false);
    if (fallo) {
      setErrores({ general: fallo });
      setClave('');
      document.getElementById('login-usuario')?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <main className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 shadow-sm p-7">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-red-800 text-white flex items-center justify-center" aria-hidden="true">
            <LockKeyhole className="w-5 h-5" />
          </span>
          <div className="leading-tight">
            <h1 className="text-lg font-serif font-bold text-stone-900">Ingresar al sistema</h1>
            <p className="text-xs text-stone-600">Gestión de proyectos sociales de FONCODES</p>
          </div>
        </div>

        {(errores.general || error) && (
          <p role="alert" className="mt-4 rounded-lg bg-red-100 border border-red-300 text-red-900 text-sm px-3 py-2">
            {errores.general ?? error}
          </p>
        )}

        <form onSubmit={enviar} noValidate className="mt-5 space-y-4">
          <TextField id="login-usuario" label="Usuario" autoComplete="username" value={usuario} error={errores.usuario} onChange={(e) => setUsuario(e.target.value)} maxLength={40} />
          <TextField id="login-clave" label="Clave" type="password" autoComplete="current-password" value={clave} error={errores.clave} onChange={(e) => setClave(e.target.value)} maxLength={200} />
          <Button type="submit" disabled={enviando} className="w-full justify-center">
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </form>

        <p className="mt-5 text-xs text-stone-600">
          Tras 5 intentos fallidos la cuenta se bloquea 15 minutos. <a href="#/" className="font-semibold text-red-800 underline underline-offset-2">Volver al portal público</a>
        </p>
      </main>
    </div>
  );
};
