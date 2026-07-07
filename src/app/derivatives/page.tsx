import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ChevronLeft, Network, Search } from "lucide-react";
import { getDuplicateDerivativeGroups } from "@/lib/roots";

export const metadata: Metadata = {
  title: "多词根词库 - Word Planet",
  description: "浏览同时连接多个英语词根的派生词，从不同词根视角理解复合词、前后缀和词源路径。",
};

export default function DerivativesIndexPage() {
  const groups = getDuplicateDerivativeGroups();
  const featuredGroups = groups.filter((group) => group.roots.length >= 3).slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-amber-200">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-amber-600">
            <ChevronLeft size={18} />
            返回星图
          </Link>
          <div className="text-xl font-bold tracking-tight text-slate-800">Word Planet</div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12 md:py-16">
        <section className="mb-10 overflow-hidden rounded-[2rem] border border-amber-100 bg-white p-8 shadow-sm md:p-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
            <Network size={16} />
            多词根交汇点
          </div>
          <div className="grid gap-8 md:grid-cols-[1.3fr_0.7fr] md:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
                一个单词，连接多个词根星球
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-500">
                这里收录 {groups.length} 个重复出现的派生词。它们不是错误，而是学习入口：同一个单词可以从不同词根、前缀、后缀或词源路径理解。
              </p>
            </div>
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <div className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">Index Size</div>
              <div className="mt-3 text-6xl font-black">{groups.length}</div>
              <div className="mt-2 text-sm text-white/65">duplicate derivative groups</div>
            </div>
          </div>
        </section>

        {featuredGroups.length > 0 ? (
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-bold text-slate-900">高连接词</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {featuredGroups.map((group) => (
                <Link
                  key={group.word}
                  href={`/derivatives/${group.word}`}
                  className="group rounded-3xl border border-amber-100 bg-amber-50/70 p-5 transition-all hover:border-amber-200 hover:bg-amber-50 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-mono text-2xl font-black text-amber-800">{group.word}</div>
                    <ArrowRight size={18} className="text-amber-500 transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.roots.map((root) => (
                      <span key={root.id} className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-amber-700">
                        {root.root}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-slate-400">
            <Search size={16} />
            全部多词根派生词
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {groups.map((group) => (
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
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
