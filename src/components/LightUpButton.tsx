'use client';

import React, { useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { Stars, CheckCircle2 } from 'lucide-react';

export function LightUpButton({ rootId, rootName }: { rootId: string; rootName: string }) {
  const { isUnlocked, unlockRoot, isLoaded } = useProgress();
  const [justUnlocked, setJustUnlocked] = useState(false);

  if (!isLoaded) return <div className="h-10 w-32 bg-slate-100 rounded-xl animate-pulse"></div>;

  const unlocked = isUnlocked(rootId);

  const handleUnlock = () => {
    if (!unlocked) {
      unlockRoot(rootId);
      setJustUnlocked(true);
      setTimeout(() => setJustUnlocked(false), 2000);
      // Optional: you can add a lightweight confetti effect here later!
    }
  };

  if (unlocked) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold border border-emerald-200 shadow-sm">
        <CheckCircle2 size={18} />
        已点亮
      </div>
    );
  }

  return (
    <button 
      onClick={handleUnlock}
      className={`relative flex items-center gap-2 px-5 py-2 font-bold rounded-xl transition-all shadow-sm ${
        justUnlocked 
          ? 'bg-emerald-500 text-white border border-emerald-600 scale-105'
          : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white border border-transparent hover:shadow-md hover:-translate-y-0.5'
      }`}
    >
      <Stars size={18} className={justUnlocked ? 'animate-spin' : ''} />
      {justUnlocked ? '点亮成功！' : '点亮星球'}
    </button>
  );
}
