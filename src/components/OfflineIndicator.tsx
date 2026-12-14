import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#3A3A36] px-3.5 py-2 text-xs font-medium text-[#FFFDF8] shadow-lg border border-white/15"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#F6DE97] shrink-0" />
      <span>오프라인 모드 — 기기에 안전하게 저장 중이에요</span>
    </div>
  );
};
