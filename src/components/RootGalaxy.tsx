'use client';

import React, { useMemo, useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import { RootData } from '@/lib/roots';
import Link from 'next/link';

export function RootGalaxy({ allRoots }: { allRoots: RootData[] }) {
  const { unlockedRoots, isLoaded } = useProgress();
  const [filter, setFilter] = useState<'all' | 'unlocked'>('all');
  const [visibleCount, setVisibleCount] = useState(40);
  const unlockedRootIds = useMemo(() => new Set(unlockedRoots), [unlockedRoots]);

  if (!isLoaded) return null;

  const filteredRoots = filter === 'unlocked'
    ? allRoots.filter((root) => unlockedRootIds.has(root.id))
    : allRoots;
  const visibleRoots = filteredRoots.slice(0, visibleCount);

  function selectFilter(nextFilter: 'all' | 'unlocked') {
    setFilter(nextFilter);
    setVisibleCount(40);
  }

  return (
    <div className="w-full max-w-5xl mt-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2 tracking-tight">
          <Sparkles className="text-teal-500" />
          全宇宙词根星图
        </h2>
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => selectFilter('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filter === 'all' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            全部 ({allRoots.length})
          </button>
          <button 
            onClick={() => selectFilter('unlocked')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1 ${filter === 'unlocked' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <CheckCircle2 size={14} />
            已点亮 ({unlockedRoots.length})
          </button>
        </div>
      </div>

      <p className="mb-4 text-sm font-medium text-slate-500" aria-live="polite">
        当前展示 {Math.min(visibleCount, filteredRoots.length)} / {filteredRoots.length} 个词根
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {visibleRoots.map(root => {
          const isUnlocked = unlockedRootIds.has(root.id);
          return (
            <Link 
              key={root.id} 
              href={`/roots/${root.id}`}
              className={`
                group relative flex flex-col items-center justify-center p-6 rounded-[1.5rem] border transition-all duration-300
                ${isUnlocked 
                  ? 'bg-white border-teal-100 shadow-sm hover:shadow-md hover:border-teal-300 hover:-translate-y-1' 
                  : 'bg-slate-50 border-slate-100 opacity-70 hover:opacity-100 hover:border-slate-300'
                }
              `}
            >
              <div className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center shadow-inner transition-colors ${isUnlocked ? 'bg-teal-50 text-teal-500 group-hover:bg-teal-100 group-hover:text-teal-600' : 'bg-slate-200 text-slate-400'}`}>
                {isUnlocked ? <Sparkles size={20} /> : <Lock size={18} />}
              </div>
              <span className={`text-lg font-extrabold tracking-tight ${isUnlocked ? 'text-teal-700' : 'text-slate-500'}`}>
                {root.root}
              </span>
              <span className="text-xs text-slate-400 font-medium text-center mt-1 line-clamp-1">
                {root.meaning.join(", ")}
              </span>
              
              {/* Optional level badge */}
              {root.level && (
                <span className="absolute top-3 right-3 text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-400">
                  {root.level}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {visibleCount < filteredRoots.length ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + 40)}
            className="rounded-full border border-teal-200 bg-white px-6 py-3 text-sm font-bold text-teal-700 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200"
          >
            再看 40 个词根
          </button>
        </div>
      ) : null}
      
      {filteredRoots.length === 0 && (
        <div className="w-full py-16 text-center text-slate-400 bg-slate-50 border border-slate-100 rounded-3xl border-dashed">
          这片星空暂时没有符合条件的星球。
        </div>
      )}
    </div>
  );
}
