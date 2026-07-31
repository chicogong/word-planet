"use client";

import Link from "next/link";
import { ArrowRight, BookMarked, History } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";

export function MyUniverse() {
  const { unlockedRoots, isLoaded } = useProgress();
  if (!isLoaded) return null;

  const recentRoots = unlockedRoots.slice(-4).reverse();
  const nextRoot = recentRoots[0] || "struct";

  return (
    <section className="grid gap-5 border-b border-[#d9d2c3] py-10 sm:grid-cols-[1fr_auto] sm:items-center sm:py-12" aria-labelledby="continue-learning">
      <div>
        <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--word-green)]">
          <History size={15} aria-hidden="true" /> 本机学习记录
        </p>
        <h2 id="continue-learning" className="font-editorial mt-2 text-2xl font-black sm:text-3xl">
          {recentRoots.length > 0 ? `继续拆解 ${nextRoot}` : "从 struct 开始第一次拆解"}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[#756f63]">
          <span className="flex items-center gap-1.5"><BookMarked size={15} aria-hidden="true" /> 已标记 {unlockedRoots.length} 个词根</span>
          {recentRoots.length > 0 ? <span aria-hidden="true">·</span> : null}
          {recentRoots.map((root) => (
            <Link key={root} href={`/?q=${encodeURIComponent(root)}`} className="rounded-md bg-white px-2 py-1 font-mono font-bold text-[var(--word-green)] hover:bg-[#dcefe7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]">
              {root}
            </Link>
          ))}
        </div>
      </div>
      <Link href={`/?q=${encodeURIComponent(nextRoot)}`} className="inline-flex w-fit items-center gap-2 rounded-xl bg-[var(--word-ink)] px-5 py-3 text-sm font-black text-white shadow-[0_4px_0_#7d766a] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#7d766a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)] focus-visible:ring-offset-4">
        {recentRoots.length > 0 ? "继续学习" : "开始学习"}<ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}
