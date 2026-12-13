import React, { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CornerDownRight,
  LibraryBig,
  Orbit,
} from "lucide-react";
import { getAllRootIds, getAllRootSearchItems, getRootData } from "@/lib/roots";
import { MyUniverse } from "@/components/MyUniverse";
import { RootGalaxy } from "@/components/RootGalaxy";
import { LiveSearchBar } from "@/components/LiveSearchBar";
import { BackpackWidget } from "@/components/BackpackWidget";
import { WordBrand } from "@/components/WordBrand";
import { LegacyQueryRedirect } from "@/components/LegacyQueryRedirect";

export const dynamic = "force-static";

const FEATURED_ROOT_IDS = ["struct", "spect", "port", "ject"];

export default function Home() {
  const allRoots = getAllRootSearchItems();
  const validRootIds = getAllRootIds();
  const featuredRoots = FEATURED_ROOT_IDS.flatMap((id) => {
    const root = getRootData(id);
    return root ? [root] : [];
  });

  return (
    <div className="min-h-screen bg-[var(--word-paper)] text-[var(--word-ink)] selection:bg-[#f6cf67]">
      <Suspense fallback={null}>
        <LegacyQueryRedirect validRootIds={validRootIds} />
      </Suspense>

      <header className="sticky top-0 z-40 border-b border-[#b8c9c7] bg-[color:rgba(238,245,243,0.94)] backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <WordBrand />

          <nav aria-label="主导航" className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/derivatives"
              className="rounded-lg px-3 py-2 text-sm font-bold text-[#3d5558] hover:bg-white hover:text-[var(--word-green)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]"
            >
              <span className="sm:hidden">词库</span>
              <span className="hidden sm:inline">多词根词库</span>
            </Link>
            <div className="hidden sm:block"><BackpackWidget /></div>
            <a
              href="https://aimake.cc"
              className="rounded-lg border border-[#b8c9c7] bg-white px-3 py-2 text-sm font-bold text-[#3d5558] hover:border-[var(--word-green)] hover:text-[var(--word-green)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]"
            >
              Aimake
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <section className="grid items-center gap-10 border-b border-[#b8c9c7] pb-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-20">
          <div>
            <p className="mb-5 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--word-green)]">
              <LibraryBig size={16} aria-hidden="true" />
              500 个常用词根 · 12 岁以上
            </p>
            <h1 className="font-editorial max-w-3xl text-balance text-4xl font-black leading-[1.12] tracking-[-0.04em] sm:text-6xl">
              不背孤立单词，
              <span className="text-[var(--word-green)]">看懂它怎么长出来。</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-8 text-[#5f594f] sm:text-lg">
              输入一个词根、单词或中文含义，拆开前缀、词根和后缀，再沿着词族一次记住一组词。
            </p>
            <LiveSearchBar allRoots={allRoots} />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#756f63]">
              <span>试试：</span>
              {FEATURED_ROOT_IDS.slice(0, 3).map((id) => (
                <Link key={id} href={`/roots/${encodeURIComponent(id)}`} className="font-mono font-bold underline decoration-[#c8bfae] underline-offset-4 hover:text-[var(--word-green)]">
                  {id}
                </Link>
              ))}
            </div>
          </div>

          <div className="word-dissection" aria-label="construction 单词拆解示例">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#756f63]">拆解示例</p>
                <p className="font-editorial mt-2 text-3xl font-black">construction</p>
              </div>
              <span className="rounded-full bg-[#f6cf67] px-3 py-1 text-xs font-black text-[#473812]">高中</span>
            </div>
            <div className="grid grid-cols-[auto_auto_auto] items-end gap-2 sm:gap-3">
              <div className="morpheme morpheme-prefix">
                <strong>con</strong><span>共同</span>
              </div>
              <div className="morpheme morpheme-root">
                <strong>struct</strong><span>建造</span>
              </div>
              <div className="morpheme morpheme-suffix">
                <strong>ion</strong><span>名词</span>
              </div>
            </div>
            <div className="mt-7 flex items-center gap-3 border-t border-dashed border-[#beb4a2] pt-5 text-sm text-[#5f594f]">
              <CornerDownRight size={18} className="text-[var(--word-blue)]" aria-hidden="true" />
              <span><b className="text-[var(--word-ink)]">construction</b>：共同建造出来的事物 → 建造、结构</span>
            </div>
          </div>
        </section>

        <MyUniverse />

        <section className="py-14 sm:py-20" aria-labelledby="starter-roots">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--word-blue)]">推荐起点</p>
              <h2 id="starter-roots" className="font-editorial mt-2 text-3xl font-black tracking-tight sm:text-4xl">先学会这 4 个高产词根</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#756f63]">每个词根都连接一组常见派生词。选择一个，读故事、看拆解，再完成一次联想练习。</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRoots.map((root, index) => (
              <Link
                key={root.id}
                href={`/roots/${encodeURIComponent(root.id)}`}
                className="group rounded-2xl border border-[#d9d2c3] bg-white p-5 shadow-[0_5px_0_#d9d2c3] transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-[var(--word-green)] hover:shadow-[0_8px_0_#b7cfc6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)]"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs font-bold text-[#928a7d]">0{index + 1}</span>
                  <ArrowRight size={18} className="text-[#928a7d] transition-transform group-hover:translate-x-1 group-hover:text-[var(--word-green)]" aria-hidden="true" />
                </div>
                <p className="mt-8 font-mono text-2xl font-black text-[var(--word-green)]">{root.root}</p>
                <p className="mt-2 text-sm font-bold text-[var(--word-ink)]">{root.meaning.join(" · ")}</p>
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#756f63]">{root.story}</p>
              </Link>
            ))}
          </div>
        </section>

        <RootGalaxy allRoots={allRoots} />
      </main>

      <footer className="border-t border-[#d9d2c3] bg-[#f3efe5] py-8 text-center text-sm text-[#756f63]">
        <p className="flex items-center justify-center gap-2"><Orbit size={15} aria-hidden="true" /> Word Planet · Aimake</p>
        <p className="mt-1 text-xs">数据保存在本机 · 无广告</p>
      </footer>
    </div>
  );
}
