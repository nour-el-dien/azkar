import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-6 start-4 z-50 flex items-center gap-2 rounded-xl border border-brass/30 bg-brass-soft px-3.5 py-2 text-xs font-medium text-ink shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 text-brass shrink-0" aria-hidden="true" />
      <span>وضع عدم الاتصال — جميع الأذكار والمواقيت متاحة محلياً</span>
    </div>
  );
};
