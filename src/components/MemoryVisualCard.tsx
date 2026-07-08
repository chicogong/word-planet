"use client";

import type { RootData } from "@/lib/roots";
import { Image, Sparkles, Volume2 } from "lucide-react";

interface MemoryVisualCardProps {
  rootData: RootData;
}

const palettes = [
  "from-teal-400 via-cyan-400 to-sky-500",
  "from-violet-400 via-fuchsia-400 to-rose-500",
  "from-amber-300 via-orange-400 to-red-500",
  "from-emerald-400 via-lime-300 to-yellow-300",
  "from-indigo-400 via-blue-400 to-cyan-300"
];

function hashText(value: string) {
  return value.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function firstChineseMeaning(rootData: RootData) {
  return rootData.meaning[0]?.replace(/\s*\([^)]*\)/g, "") || "核心含义";
}

export function MemoryVisualCard({ rootData }: MemoryVisualCardProps) {
  const meaning = firstChineseMeaning(rootData);
  const heroWord = rootData.derivatives[0]?.word || rootData.root;
  const supportWords = rootData.derivatives.slice(1, 4).map(item => item.word);
  const palette = palettes[hashText(rootData.id) % palettes.length];
  const prompt = rootData.imagePrompt || `A vivid educational memory card for the English root "${rootData.root}" meaning "${meaning}", featuring the word "${heroWord}", child-friendly, magical planet, clean typography, bright colors, no clutter`;

  const speak = (text: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      // Cancel any ongoing speech so it doesn't queue up forever
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.85; // slightly slower for kids
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <section className="relative z-10 mb-10 overflow-hidden rounded-3xl border border-white/70 bg-slate-950 text-white shadow-[0_24px_80px_-32px_rgba(15,23,42,0.7)]">
      <div className={`absolute inset-0 bg-gradient-to-br ${palette} opacity-80`} />
      <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/30 blur-3xl" />
      <div className="absolute -bottom-24 left-8 h-64 w-64 rounded-full bg-slate-950/30 blur-3xl" />

      <div className="relative grid gap-6 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-8">
        <div className="flex min-h-64 flex-col justify-between rounded-3xl border border-white/20 bg-white/15 p-6 ">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-white/75">
              <Sparkles size={16} />
              视觉记忆卡
            </div>
            <div className="flex items-center gap-4">
              <div className="text-6xl font-black tracking-tight md:text-7xl">{rootData.root}</div>
              <button 
                onClick={(e) => speak(rootData.root, e)}
                className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors border border-white/30"
                title="读音"
              >
                <Volume2 size={24} className="text-white" />
              </button>
            </div>
            <div className="mt-3 text-2xl font-semibold text-white/90">= {meaning}</div>
          </div>

          <div className="mt-8 rounded-2xl bg-slate-950/35 p-4">
            <div className="text-sm text-white/70">想象画面</div>
            <p className="mt-2 text-lg font-semibold leading-relaxed">
              把 <span className="font-black">{rootData.root}</span> 想成一颗发光星球，中心写着 {meaning}，周围飞着 {heroWord}
              {supportWords.length > 0 ? `、${supportWords.join("、")}` : ""}，看到同根词就像看到同一颗星球的轨道。
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/20 bg-slate-950/35 p-6 ">
          {rootData.imageUrl ? (
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-black/20">
              <img src={rootData.imageUrl} alt={`${rootData.root} visual memory card`} className="h-52 w-full object-cover" />
            </div>
          ) : null}

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-950">
              <Image size={22} />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Image2 Prompt</div>
              <div className="text-xs text-white/60">可缓存为 imageUrl 后直接展示</div>
            </div>
          </div>

          <p className="rounded-2xl border border-white/10 bg-black/20 p-4 font-mono text-sm leading-relaxed text-white/85">
            {prompt}
          </p>

          <div className="grid grid-cols-2 gap-3 text-sm">
            {rootData.derivatives.slice(0, 4).map(item => (
              <div 
                key={item.word} 
                onClick={(e) => speak(item.word, e)}
                className="rounded-2xl bg-white/15 px-4 py-3 cursor-pointer hover:bg-white/25 transition-colors group relative"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold">{item.word}</div>
                  <Volume2 size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-white/80" />
                </div>
                <div className="mt-1 line-clamp-2 text-white/70">{item.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
