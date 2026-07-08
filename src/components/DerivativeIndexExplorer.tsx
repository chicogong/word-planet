"use client";

import Link from "next/link";
import React from "react";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import type { DuplicateDerivativeGroup } from "@/lib/roots";

interface DerivativeIndexExplorerProps {
  groups: DuplicateDerivativeGroup[];
}

export function DerivativeIndexExplorer({ groups }: DerivativeIndexExplorerProps) {
  const [query, setQuery] = React.useState("");
  const [minimumRoots, setMinimumRoots] = React.useState(2);
  const [sortBy, setSortBy] = React.useState<"alphabetical" | "connections">("alphabetical");
  const deferredQuery = React.useDeferredValue(query.trim().toLowerCase());

  const filteredGroups = groups
    .filter((group) => {
      if (group.roots.length < minimumRoots) return false;
      if (!deferredQuery) return true;
      return group.word.includes(deferredQuery) || group.roots.some((root) => root.root.toLowerCase().includes(deferredQuery));
    })
    .sort((a, b) => sortBy === "connections"
      ? b.roots.length - a.roots.length || a.word.localeCompare(b.word)
      : a.word.localeCompare(b.word));

  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-slate-400">
          <Search size={16} />
          全部多词根派生词
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600 focus-within:border-amber-200 focus-within:bg-white">
            <Search size={15} className="text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索单词或词根"
              className="w-40 bg-transparent outline-none placeholder:text-slate-400"
            />
          </label>

          <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
            <SlidersHorizontal size={15} className="text-slate-400" />
            至少
            <select
              value={minimumRoots}
              onChange={(event) => setMinimumRoots(Number(event.target.value))}
              className="bg-transparent font-bold text-slate-900 outline-none"
            >
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
            </select>
            个词根
          </label>

          <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
            排序
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as "alphabetical" | "connections")}
              className="bg-transparent font-bold text-slate-900 outline-none"
            >
              <option value="alphabetical">按字母</option>
              <option value="connections">按连接数</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mb-4 text-sm text-slate-500">
        显示 {filteredGroups.length} / {groups.length} 个交汇词
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filteredGroups.map((group) => (
          <Link
            key={group.word}
            href={`/derivatives/${group.word}`}
            className="group flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 transition-all hover:border-amber-200 hover:bg-amber-50/70 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <div className="font-mono text-xl font-black text-slate-900 group-hover:text-amber-800">{group.word}</div>
              <div className="mt-1 text-sm text-slate-500">连接 {group.roots.length} 个词根视角</div>
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              {group.roots.map((root) => (
                <span key={root.id} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 group-hover:border-amber-200 group-hover:text-amber-700">
                  {root.root}
                </span>
              ))}
              <ArrowRight size={16} className="mt-1 hidden text-amber-500 transition-transform group-hover:translate-x-1 md:block" />
            </div>
          </Link>
        ))}
      </div>

      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">
          没有匹配的多词根派生词。换一个单词、词根或降低连接数量试试。
        </div>
      ) : null}
    </section>
  );
}
