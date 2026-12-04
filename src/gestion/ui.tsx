import React from 'react';
import { X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import type { ActivityStatus, Health } from './logic';

export { fmtDate, money } from './format';

type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

const TONES: Record<Tone, string> = {
  ok: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  warn: 'bg-amber-100 text-amber-900 border-amber-300',
  bad: 'bg-red-100 text-red-900 border-red-300',
  info: 'bg-sky-100 text-sky-900 border-sky-300',
  neutral: 'bg-stone-100 text-stone-800 border-stone-300',
};

export const Badge: React.FC<{ tone?: Tone; children: React.ReactNode }> = ({ tone = 'neutral', children }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${TONES[tone]}`}>
    {children}
  </span>
);

export const healthTone = (h: Health): Tone => (h === 'Crítico' ? 'bad' : h === 'En riesgo' ? 'warn' : 'ok');
export const activityTone = (s: ActivityStatus): Tone =>
  s === 'Retrasada' ? 'bad' : s === 'Completada' ? 'ok' : s === 'En curso' ? 'info' : 'neutral';

export const ProgressBar: React.FC<{ value: number; label: string; tone?: 'red' | 'green' | 'amber' }> = ({
  value,
  label,
  tone = 'red',
}) => {
  const color = tone === 'green' ? 'bg-emerald-600' : tone === 'amber' ? 'bg-amber-500' : 'bg-red-700';
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="flex items-center gap-2 min-w-[110px]">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden"
      >
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${v}%` }} />
      </div>
      <span className="text-xs font-mono tabular-nums text-stone-700 w-9 text-right">{v}%</span>
    </div>
  );
};

export const Kpi: React.FC<{ label: string; value: string; hint?: string; tone?: 'default' | 'bad' | 'good' }> = ({
  label,
  value,
  hint,
  tone = 'default',
}) => (
  <div className="p-4 bg-white rounded-xl border border-stone-200 shadow-xs">
    <p className="text-xs font-medium text-stone-600">{label}</p>
    <p
      className={`mt-1 text-2xl font-serif font-bold tabular-nums ${
        tone === 'bad' ? 'text-red-800' : tone === 'good' ? 'text-emerald-800' : 'text-stone-900'
      }`}
    >
      {value}
    </p>
    {hint && <p className="mt-0.5 text-[11px] text-stone-600">{hint}</p>}
  </div>
);

export const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({
  title,
  onClose,
  children,
  wide,
}) => {
  useEscapeKey(true, onClose);
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 bg-stone-950/60 flex items-center justify-center p-4">
      <div className={`bg-white rounded-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[92vh] overflow-y-auto p-6 shadow-2xl border border-stone-200`}>
        <div className="flex items-start justify-between pb-3 mb-4 border-b border-stone-200">
          <h2 className="text-lg font-serif font-bold text-stone-900">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar ventana" className="p-1 rounded-lg text-stone-500 hover:bg-stone-100">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const inputCls = (err?: string) =>
  `w-full px-3 py-2 bg-white border rounded-lg text-sm text-stone-900 focus:outline-none focus:ring-2 ${
    err ? 'border-red-600 focus:ring-red-600' : 'border-stone-300 focus:ring-red-800'
  }`;

interface FieldBase {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export const TextField: React.FC<FieldBase & React.InputHTMLAttributes<HTMLInputElement>> = ({
  id,
  label,
  error,
  hint,
  ...rest
}) => (
  <div>
    <label htmlFor={id} className="block text-xs font-medium text-stone-700 mb-1">
      {label}
    </label>
    <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={inputCls(error)} {...rest} />
    {hint && !error && <p className="mt-1 text-[11px] text-stone-600">{hint}</p>}
    {error && (
      <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-700">
        {error}
      </p>
    )}
  </div>
);

export const TextAreaField: React.FC<FieldBase & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  id,
  label,
  error,
  hint,
  ...rest
}) => (
  <div>
    <label htmlFor={id} className="block text-xs font-medium text-stone-700 mb-1">
      {label}
    </label>
    <textarea id={id} rows={3} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={inputCls(error)} {...rest} />
    {hint && !error && <p className="mt-1 text-[11px] text-stone-600">{hint}</p>}
    {error && (
      <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-700">
        {error}
      </p>
    )}
  </div>
);

export const SelectField: React.FC<
  FieldBase & React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[]; placeholder?: string }
> = ({ id, label, error, options, placeholder, ...rest }) => (
  <div>
    <label htmlFor={id} className="block text-xs font-medium text-stone-700 mb-1">
      {label}
    </label>
    <select id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={inputCls(error)} {...rest}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && (
      <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-700">
        {error}
      </p>
    )}
  </div>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }
> = ({ variant = 'primary', className = '', ...rest }) => {
  const styles = {
    primary: 'bg-red-800 hover:bg-red-900 text-white shadow-sm',
    secondary: 'bg-white hover:bg-stone-50 text-stone-800 border border-stone-300',
    danger: 'bg-white hover:bg-red-50 text-red-800 border border-red-300',
    ghost: 'text-stone-700 hover:bg-stone-100',
  }[variant];
  return (
    <button
      type="button"
      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 ${styles} ${className}`}
      {...rest}
    />
  );
};

export const EmptyState: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="p-6 text-center text-sm text-stone-600 bg-stone-50 border border-dashed border-stone-300 rounded-xl">{children}</p>
);
