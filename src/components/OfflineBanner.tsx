import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div
      role="status"
      data-testid="offline-banner"
      className="bg-amber-100 text-amber-950 border-b border-amber-300 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2"
    >
      <WifiOff className="w-4 h-4" aria-hidden="true" />
      <span>Sin conexión. Puedes seguir consultando los datos ya cargados en esta página.</span>
    </div>
  );
}
