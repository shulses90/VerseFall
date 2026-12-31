import React from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  language: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 om-win bg-obsidian-900 border border-brass-400/55 px-3.5 py-2 text-xs font-mono text-brass-200"
    >
      <WifiOff className="w-3.5 h-3.5 text-brass-400 shrink-0" aria-hidden="true" />
      <span>
        {language === 'fr'
          ? 'Mode hors ligne : chronique locale active'
          : 'Offline mode: local chronicle active'}
      </span>
    </div>
  );
};

export default OfflineIndicator;
