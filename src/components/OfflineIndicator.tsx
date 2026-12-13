import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  lang?: 'ur' | 'en';
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang = 'ur' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg no-print"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'ur'
          ? 'آف لائن موڈ — محفوظ شدہ ڈیٹا اور فارمز دستیاب ہیں'
          : 'Offline Mode — Cached forms & local drafts active'}
      </span>
    </div>
  );
};
