"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, LibraryBig } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import type { RootSearchItem } from "@/lib/roots";

export function RootGalaxy({ allRoots }: { allRoots: RootSearchItem[] }) {
  const { unlockedRoots, isLoaded } = useProgress();
  const [filter, setFilter] = useState<"all" | "learned">("all");
  const [visibleCount, setVisibleCount] = useState(40);
  const learnedIds = useMemo(() => new Set(unlockedRoots), [unlockedRoots]);

  if (!isLoaded) return null;

  const roots = filter === "learned" ? allRoots.filter((root) => learnedIds.has(root.id)) : allRoots;
  const visibleRoots = roots.slice(0, visibleCount);

  function selectFilter(nextFilter: "all" | "learned") {
    setFilter(nextFilter);
    setVisibleCount(40);
  }

  return (
    <section className="border-t border-[#d9d2c3] pt-14 sm:pt-20" aria-labelledby="root-directory">
      <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--word-green)]">
            <LibraryBig size={15} aria-hidden="true" /> 词根目录
          </p>
          <h2 id="root-directory" className="font-editorial mt-2 text-3xl font-black sm:text-4xl">按字母浏览全部词根</h2>
          <p className="mt-2 text-sm text-[#756f63]" aria-live="polite">显示 {Math.min(visibleCount, roots.length)} / {roots.length}</p>
        </div>
        <div className="flex w-fit rounded-xl border border-[#d9d2c3] bg-[#f3efe5] p-1" role="group" aria-label="筛选词根">
          <button type="button" aria-pressed={filter === "all"} onClick={() => selectFilter("all")} className={`rounded-lg px-4 py-2 text-sm font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)] ${filter === "all" ? "bg-white text-[var(--word-ink)] shadow-sm" : "text-[#756f63] hover:text-[var(--word-ink)]"}`}>全部 {allRoots.length}</button>
          <button type="button" aria-pressed={filter === "learned"} onClick={() => selectFilter("learned")} className={`rounded-lg px-4 py-2 text-sm font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)] ${filter === "learned" ? "bg-white text-[var(--word-ink)] shadow-sm" : "text-[#756f63] hover:text-[var(--word-ink)]"}`}>已标记 {unlockedRoots.length}</button>
        </div>
      </div>

      {visibleRoots.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {visibleRoots.map((root) => {
            const isLearned = learnedIds.has(root.id);
            return (
              <Link key={root.id} href={`/roots/${encodeURIComponent(root.id)}`} className="root-card group flex min-w-0 items-center gap-3 rounded-xl border border-transparent px-4 py-3 hover:border-[#cfc7b8] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-black ${isLearned ? "bg-[#dcefe7] text-[var(--word-green)]" : "bg-[#ede8dd] text-[#5f594f]"}`}>{isLearned ? <Check size={16} aria-hidden="true" /> : root.root.slice(0, 1)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-base font-black">{root.root}</span>
                  <span className="block truncate text-xs text-[#756f63]">{root.meaning.join("、")}</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-[#a59c8e] group-hover:text-[var(--word-green)]" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#cfc7b8] bg-[#f7f3e9] p-10 text-center text-sm text-[#756f63]">还没有标记过词根。先从上方推荐起点选择一个。</div>
      )}

      {visibleCount < roots.length ? (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setVisibleCount((count) => count + 40)} className="rounded-xl border border-[var(--word-ink)] bg-white px-5 py-3 text-sm font-black shadow-[0_3px_0_#bcb4a5] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_5px_0_#bcb4a5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]">再看 40 个词根</button>
        </div>
      ) : null}
    </section>
  );
}
