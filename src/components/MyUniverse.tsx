'use client';

import React from 'react';
import { useProgress } from '@/hooks/useProgress';
import { Compass, Sparkles } from 'lucide-react';

export function MyUniverse({ totalRootsCount }: { totalRootsCount: number }) {
  const { unlockedRoots, isLoaded } = useProgress();

  if (!isLoaded) return null;

  return (
    <div className="w-full max-w-3xl mb-10 p-6 rounded-3xl bg-slate-900 text-white shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-[80px] opacity-20 pointer-events-none"></div>
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-yellow-400">
          <Sparkles size={20} />
        </div>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">我的词汇星系</h2>
          <p className="text-slate-400 text-sm font-medium">进度存储在本地，绝对安全</p>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
        <div className="flex gap-4 items-center">
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">已探索星球</span>
            <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
              {unlockedRoots.length}
            </span>
          </div>
          <div className="w-px h-10 bg-slate-700"></div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">总计收录</span>
            <span className="text-xl font-bold text-slate-300">{totalRootsCount}</span>
          </div>
        </div>

        {unlockedRoots.length > 0 ? (
          <div className="flex flex-wrap gap-2 max-w-[50%] justify-end">
            {unlockedRoots.map(root => (
              <a 
                key={root} 
                href={`/?q=${root}`}
                className="px-3 py-1 bg-slate-800 hover:bg-teal-900/50 hover:text-teal-300 text-slate-300 text-sm font-medium rounded-lg border border-slate-700 hover:border-teal-500/30 transition-colors"
              >
                {root}
              </a>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-500 font-medium">
            去探索第一个词根吧！ 👉
          </div>
        )}
      </div>
    </div>
  );
}
