import { useEscapeKey } from '../hooks/useEscapeKey';
import React, { useEffect, useState } from 'react';
import { Send, CheckCircle2, Shield, AlertCircle, X } from 'lucide-react';
import { DigitalTramite } from '../types/foncodes';
import { generateTicketCode } from '../lib/ticket';
import { validateDniOrRuc, validateEmail, validatePhone } from '../lib/validators';
import { INITIAL_TRAMITES } from '../data/mockData';

interface DigitalFilingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess?: (tramite: DigitalTramite) => void;
}

const STORAGE_KEY = 'foncodes.tramites';

export const DigitalFilingModal: React.FC<DigitalFilingModalProps> = ({
  isOpen,
  onClose,
  onRegisterSuccess,
}) => {
  const [tramites, setTramites] = useState<DigitalTramite[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DigitalTramite[];
    } catch {
      /* sin almacenamiento o datos corruptos */
    }
    return INITIAL_TRAMITES;
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tramites));
    } catch {
      /* sin almacenamiento */
    }
  }, [tramites]);
  const [applicantName, setApplicantName] = useState('');
  const [dniRuc, setDniRuc] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subjectType, setSubjectType] = useState<DigitalTramite['subjectType']>('Solicitud de Intervención');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [createdTicket, setCreatedTicket] = useState<DigitalTramite | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEscapeKey(isOpen, onClose);

  const errors: Record<string, string | undefined> = {
    applicantName: !isAnonymous && !applicantName.trim() ? 'Ingrese el nombre del solicitante o comunidad.' : undefined,
    dniRuc: !isAnonymous ? validateDniOrRuc(dniRuc).message : undefined,
    email: !isAnonymous && email.trim() && !validateEmail(email).valid ? 'Correo electrónico no válido.' : undefined,
    phone: !isAnonymous && phone.trim() && !validatePhone(phone).valid ? 'Debe tener 9 dígitos y empezar con 9.' : undefined,
    description: description.trim().length < 15 ? `Describa su solicitud (${description.trim().length}/15 caracteres como mínimo).` : undefined,
  };
  const markTouched = (k: string) => setTouched((t) => ({ ...t, [k]: true }));
  const err = (k: string) => (touched[k] ? errors[k] : undefined);
  const fieldProps = (k: string) => ({
    id: `f-${k}`,
    onBlur: () => markTouched(k),
    'aria-invalid': !!err(k),
    'aria-describedby': err(k) ? `f-${k}-err` : undefined,
  });
  const fieldClass = (k: string) =>
    `w-full px-3 py-2 bg-stone-50 border rounded-lg text-sm text-stone-900 focus:outline-none focus:ring-2 ${
      err(k) ? 'border-red-600 focus:ring-red-600' : 'border-stone-300 focus:ring-red-800'
    }`;
  const ErrorText = ({ k }: { k: string }) =>
    err(k) ? (
      <p id={`f-${k}-err`} role="alert" className="mt-1 text-xs text-red-700">
        {errors[k]}
      </p>
    ) : null;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setTouched({ applicantName: true, dniRuc: true, email: true, phone: true, description: true });

    // Validation
    if (!isAnonymous && !applicantName.trim()) {
      setValidationError('Por favor ingrese el nombre del solicitante o comunidad.');
      return;
    }

    if (!isAnonymous) {
      const id = validateDniOrRuc(dniRuc);
      if (!id.valid) {
        setValidationError(`Documento de identidad: ${id.message}`);
        return;
      }
      if (email.trim() && !validateEmail(email).valid) {
        setValidationError('Correo electrónico no válido.');
        return;
      }
      if (phone.trim() && !validatePhone(phone).valid) {
        setValidationError('El celular debe tener 9 dígitos y empezar con 9.');
        return;
      }
    }

    if (!description.trim() || description.trim().length < 15) {
      setValidationError('Por favor detalle el asunto o descripción con al menos 15 caracteres.');
      return;
    }

    // React escapa el texto al renderizarlo; se guarda sin transformar para no duplicar entidades.
    const cleanDescription = description.trim();
    const newTicketCode = generateTicketCode(tramites.map((t) => t.ticketCode));

    const newTramite: DigitalTramite = {
      ticketCode: newTicketCode,
      dniRuc: isAnonymous ? 'CONFIDENCIAL' : dniRuc.trim(),
      applicantName: isAnonymous ? 'Denunciante Anónimo Protegido (Ley N° 29542)' : applicantName.trim(),
      email: isAnonymous ? 'anonimo@anticorrupcion.gob.pe' : email.trim(),
      phone: isAnonymous ? '---' : phone.trim(),
      subjectType,
      description: cleanDescription,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Recibido'
    };

    setTramites([newTramite, ...tramites]);
    setCreatedTicket(newTramite);
    if (onRegisterSuccess) onRegisterSuccess(newTramite);

    // Reset form
    setApplicantName('');
    setDniRuc('');
    setEmail('');
    setPhone('');
    setDescription('');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Mesa de Partes Digital" className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-4 border-b border-stone-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-red-800 uppercase tracking-widest">
              <span>Mesa de Partes Digital & Canal de Integridad</span>
            </div>
            <h3 className="text-xl font-serif font-bold text-stone-900 mt-1">
              Registro Oficial de Trámites y Denuncias
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar ventana" className="p-1 rounded-lg text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Banner if ticket created */}
        {createdTicket && (
          <div className="mt-4 p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>¡Expediente Registrado con Éxito!</span>
              </div>
              <span className="font-mono text-xs font-bold bg-white px-3 py-1 rounded border border-emerald-300 text-emerald-800">
                {createdTicket.ticketCode}
              </span>
            </div>
            <p className="text-xs text-emerald-700 mt-2">
              Se ha remitido acuse de recibo conforme al Texto Único Ordenado de la Ley N° 27444 del Procedimiento Administrativo General. Puede realizar seguimiento con su código.
            </p>
            <button
              onClick={() => setCreatedTicket(null)}
              className="mt-3 text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
            >
              Registrar otro trámite
            </button>
          </div>
        )}

        {/* Form */}
        {!createdTicket && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {validationError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Anonymous Toggle for Anti-Corruption */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-stone-700" />
                <div>
                  <span className="text-xs font-semibold text-stone-900 block">
                    Canal de Denuncia de Integridad / Anticorrupción
                  </span>
                  <span className="text-[11px] text-stone-500">
                    Active si desea presentar una denuncia con reserva de identidad garantizada.
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                id="f-anon"
                aria-label="Presentar como denuncia anónima"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 rounded text-red-800 focus:ring-red-800 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-subject" className="text-xs font-medium text-stone-700 block mb-1">
                  Tipo de solicitud
                </label>
                <select
                  id="f-subject"
                  value={subjectType}
                  onChange={(e) => setSubjectType(e.target.value as DigitalTramite['subjectType'])}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-red-800"
                >
                  <option value="Solicitud de Intervención">Solicitud de Intervención Comunal</option>
                  <option value="Rendición de Cuentas">Rendición de Cuentas de Núcleo Ejecutor</option>
                  <option value="Denuncia Anticorrupción">Denuncia Anticorrupción / Transparencia</option>
                  <option value="Consulta Ciudadana">Consulta Ciudadana General</option>
                  <option value="Certificación">Certificación de Yachachiq / Operador</option>
                </select>
              </div>

              {!isAnonymous && (
                <div>
                  <label htmlFor="f-dniRuc" className="text-xs font-medium text-stone-700 block mb-1">
                    DNI (8 dígitos) o RUC (11 dígitos)
                  </label>
                  <input
                    {...fieldProps('dniRuc')}
                    type="text"
                    inputMode="numeric"
                    maxLength={11}
                    value={dniRuc}
                    onChange={(e) => setDniRuc(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ej: 45812903"
                    className={`${fieldClass('dniRuc')} font-mono`}
                  />
                  <ErrorText k="dniRuc" />
                </div>
              )}
            </div>

            {!isAnonymous && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="f-applicantName" className="text-xs font-medium text-stone-700 block mb-1">
                    Nombre o razón social
                  </label>
                  <input
                    {...fieldProps('applicantName')}
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Ej: Comunidad de Ccollana"
                    className={fieldClass('applicantName')}
                  />
                  <ErrorText k="applicantName" />
                </div>
                <div>
                  <label htmlFor="f-email" className="text-xs font-medium text-stone-700 block mb-1">
                    Correo electrónico (opcional)
                  </label>
                  <input
                    {...fieldProps('email')}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className={fieldClass('email')}
                  />
                  <ErrorText k="email" />
                </div>
                <div>
                  <label htmlFor="f-phone" className="text-xs font-medium text-stone-700 block mb-1">
                    Celular (opcional)
                  </label>
                  <input
                    {...fieldProps('phone')}
                    type="tel"
                    inputMode="numeric"
                    maxLength={9}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9 dígitos"
                    className={fieldClass('phone')}
                  />
                  <ErrorText k="phone" />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="f-description" className="text-xs font-medium text-stone-700 block mb-1">
                Descripción de la solicitud o los hechos
              </label>
              <textarea
                {...fieldProps('description')}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describa claramente la solicitud, la ubicación de la comunidad o los hechos a reportar..."
                className={fieldClass('description')}
              ></textarea>
              <ErrorText k="description" />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-stone-300 text-stone-700 text-xs font-medium rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-red-800 hover:bg-red-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Generar Expediente Digital</span>
              </button>
            </div>
          </form>
        )}

        {/* Recent Registered Filings */}
        <div className="mt-8 pt-6 border-t border-stone-200">
          <span className="text-xs font-bold text-stone-900 uppercase tracking-wider block mb-3">
            Expedientes Recientes Registrados en la Sede Virtual
          </span>
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {tramites.map((t) => (
              <div key={t.ticketCode} className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500">
                    <span className="font-bold text-stone-900">{t.ticketCode}</span>
                    <span>·</span>
                    <span>{t.createdAt}</span>
                  </div>
                  <div className="font-medium text-stone-800 mt-0.5">{t.subjectType} — {t.applicantName}</div>
                </div>
                <span className="text-[11px] font-semibold text-stone-700 bg-white px-2 py-0.5 rounded border border-stone-200 self-start sm:self-auto shrink-0">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
