'use client';

import React, { useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { Stars, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export function LightUpButton({ rootId, rootName }: { rootId: string; rootName: string }) {
  const { isUnlocked, unlockRoot, isLoaded } = useProgress();
  const [justUnlocked, setJustUnlocked] = useState(false);

  if (!isLoaded) return <div className="h-10 w-32 bg-slate-100 rounded-xl animate-pulse"></div>;

  const unlocked = isUnlocked(rootId);

  const handleUnlock = () => {
    if (!unlocked) {
      unlockRoot(rootId);
      setJustUnlocked(true);
      
      // Fire confetti effect
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#A855F7', '#EC4899', '#3B82F6', '#14B8A6']
      });

      setTimeout(() => setJustUnlocked(false), 2000);
    }
  };

  if (unlocked) {
    return (
      <div className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-xl font-bold border border-emerald-200 shadow-sm">
        <CheckCircle2 size={18} />
        已点亮
      </div>
    );
  }

  return (
    <button 
      onClick={handleUnlock}
      className={`relative flex items-center gap-2 px-6 py-2.5 font-bold rounded-xl transition-all shadow-sm ${
        justUnlocked 
          ? 'bg-emerald-500 text-white border border-emerald-600 scale-110 shadow-lg'
          : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white border border-transparent shadow-md hover:shadow-lg hover:-translate-y-1'
      }`}
    >
      <Stars size={20} className={justUnlocked ? 'animate-spin' : ''} />
      {justUnlocked ? '点亮成功！' : '点亮星球'}
    </button>
  );
}
