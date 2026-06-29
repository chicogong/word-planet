'use client';

import React from 'react';
import { useProgress } from '@/hooks/useProgress';
import { Compass, Sparkles, Zap } from 'lucide-react';

export function MyUniverse({ totalRootsCount }: { totalRootsCount: number }) {
  const { unlockedRoots, isLoaded } = useProgress();

  if (!isLoaded) return null;

  const xp = unlockedRoots.length * 100;
  const level = Math.floor(unlockedRoots.length / 5) + 1;
  const nextLevelRoots = level * 5;
  const progressPercent = ((unlockedRoots.length % 5) / 5) * 100;

  const levelTitles = ["初级探索者", "星际领航员", "星系开拓者", "宇宙先锋", "词汇大师"];
  const currentTitle = levelTitles[Math.min(level - 1, levelTitles.length - 1)];

  return (
    <div className="w-full max-w-3xl mb-10 p-8 rounded-[2rem] bg-white text-slate-800 shadow-xl border border-slate-100 relative overflow-hidden animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="absolute top-0 right-0 w-80 h-80 bg-teal-100 rounded-full blur-[100px] opacity-60 pointer-events-none"></div>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white shadow-md">
            <Sparkles size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">我的词汇宇宙</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-md border border-yellow-200 flex items-center gap-1">
                <Zap size={12} /> Lv.{level} {currentTitle}
              </span>
              <span className="text-slate-500 text-xs font-medium">总战力: {xp} XP</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full md:w-64">
          <div className="flex justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
            <span>距离下一级</span>
            <span className="text-teal-600">{unlockedRoots.length} / {nextLevelRoots} 星球</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-teal-400 to-cyan-500 transition-all duration-1000 ease-out" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-stretch gap-4 relative z-10">
        <div className="flex-1 p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-2">已探索星球</span>
          <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-teal-500 to-cyan-500 drop-shadow-sm">
            {unlockedRoots.length}
          </span>
        </div>
        
        <div className="flex-[2] p-5 rounded-2xl bg-slate-50 border border-slate-100">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">我的星系徽章</span>
          {unlockedRoots.length > 0 ? (
            <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
              {unlockedRoots.map(root => (
                <a 
                  key={root} 
                  href={`/?q=${root}`}
                  className="px-3 py-1.5 bg-white hover:bg-teal-50 text-teal-700 text-sm font-semibold rounded-lg border border-slate-200 hover:border-teal-200 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
                >
                  🪐 {root}
                </a>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-500 font-medium italic">
              太空空空如也，快去下方搜索并点亮你的第一颗星球吧！ 🚀
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
