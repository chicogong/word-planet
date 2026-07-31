import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CornerDownRight,
  LibraryBig,
  Orbit,
} from "lucide-react";
import { getAllRootsData, getRootData } from "@/lib/roots";
import { LightUpButton } from "@/components/LightUpButton";
import { MyUniverse } from "@/components/MyUniverse";
import { RootGalaxy } from "@/components/RootGalaxy";
import { LiveSearchBar } from "@/components/LiveSearchBar";
import { BackpackWidget } from "@/components/BackpackWidget";

const FEATURED_ROOT_IDS = ["struct", "spect", "port", "ject"];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = (await searchParams).q?.toLowerCase() || "";
  const allRoots = getAllRootsData();
  const featuredRoots = FEATURED_ROOT_IDS.flatMap((id) => {
    const root = getRootData(id);
    return root ? [root] : [];
  });

  let rootData = getRootData(query);
  let notFound = false;

  if (query && !rootData) {
    notFound = true;
    rootData = getRootData("struct");
  } else if (!query) {
    rootData = null;
  }

  return (
    <div className="min-h-screen bg-[var(--word-paper)] text-[var(--word-ink)] selection:bg-[#f6cf67]">
      <header className="sticky top-0 z-40 border-b border-[#b8c9c7] bg-[color:rgba(238,245,243,0.94)] backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)] focus-visible:ring-offset-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--word-ink)] font-mono text-sm font-black text-white">
              W/
            </span>
            <span className="min-w-0">
              <span className="block truncate font-extrabold tracking-tight">Word Planet</span>
              <span className="block text-[10px] font-bold tracking-[0.2em] text-[#53686b]">词根拆解台</span>
            </span>
          </Link>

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
        {!query ? (
          <>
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
                <LiveSearchBar allRoots={allRoots} initialQuery={query} />
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#756f63]">
                  <span>试试：</span>
                  {FEATURED_ROOT_IDS.slice(0, 3).map((id) => (
                    <Link key={id} href={`/?q=${encodeURIComponent(id)}`} className="font-mono font-bold underline decoration-[#c8bfae] underline-offset-4 hover:text-[var(--word-green)]">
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
                  <CornerDownRight size={18} className="text-[var(--word-coral)]" aria-hidden="true" />
                  <span><b className="text-[var(--word-ink)]">construction</b>：共同建造出来的事物 → 建造、结构</span>
                </div>
              </div>
            </section>

            <MyUniverse />

            <section className="py-14 sm:py-20" aria-labelledby="starter-roots">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--word-coral)]">推荐起点</p>
                  <h2 id="starter-roots" className="font-editorial mt-2 text-3xl font-black tracking-tight sm:text-4xl">先学会这 4 个高产词根</h2>
                </div>
                <p className="max-w-md text-sm leading-6 text-[#756f63]">每个词根都连接一组常见派生词。选择一个，读故事、看拆解，再完成一次联想练习。</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featuredRoots.map((root, index) => (
                  <Link
                    key={root.id}
                    href={`/?q=${encodeURIComponent(root.id)}`}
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
          </>
        ) : null}

        {notFound ? (
          <div className="mb-6 rounded-xl border border-[#e7b76b] bg-[#fff6df] px-4 py-3 text-sm text-[#73501a]" role="status">
            没有找到“{query}”。先看看 <b>struct</b> 的拆解方式，再换一个关键词搜索。
          </div>
        ) : null}

        {rootData ? (
          <section className="mx-auto max-w-4xl" aria-labelledby="root-result">
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#756f63] hover:text-[var(--word-green)]">
              ← 返回词根拆解台
            </Link>
            <div className="rounded-3xl border border-[#d9d2c3] bg-white p-6 shadow-[0_8px_0_#e6e0d4] sm:p-10">
              <div className="flex flex-col justify-between gap-6 border-b border-[#e4ded2] pb-8 sm:flex-row sm:items-start">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--word-coral)]">词根档案</p>
                  <h1 id="root-result" className="mt-3 flex flex-wrap items-baseline gap-3">
                    <span className="font-mono text-5xl font-black text-[var(--word-green)]">{rootData.root}</span>
                    <span className="font-editorial text-2xl font-bold text-[#5f594f]">{rootData.meaning.join("、")}</span>
                  </h1>
                </div>
                <LightUpButton rootId={rootData.id} />
              </div>

              <p className="font-editorial border-b border-[#e4ded2] py-8 text-xl leading-9 text-[#403b34]">{rootData.story}</p>

              <div className="pt-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-sm font-black tracking-wide text-[#5f594f]">
                    <BookOpen size={17} aria-hidden="true" /> 词族拆解
                  </h2>
                  <Link href={`/roots/${rootData.id}`} className="text-sm font-black text-[var(--word-green)] underline decoration-[#9fc0b7] underline-offset-4 hover:text-[#096552]">
                    打开完整学习页 →
                  </Link>
                </div>
                <div className="mt-5 grid gap-3">
                  {rootData.derivatives.map((item) => (
                    <div key={`${item.word}-${item.breakdown.map((part) => part.text).join("")}`} className="grid gap-3 rounded-xl border border-[#e4ded2] bg-[#fcfaf5] p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:px-5">
                      <div className="font-mono text-lg">
                        {item.breakdown.map((part, index) => (
                          <span key={`${part.text}-${index}`} className={part.type === "root" ? "rounded bg-[#dcefe7] px-1 font-black text-[var(--word-green)]" : "text-[#756f63]"} title={part.meaning}>
                            {part.text}
                          </span>
                        ))}
                      </div>
                      <ArrowRight size={16} className="hidden text-[#a59c8e] sm:block" aria-hidden="true" />
                      <div><b>{item.word}</b><span className="ml-2 text-sm text-[#756f63]">{item.meaning}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-[#d9d2c3] bg-[#f3efe5] py-8 text-center text-sm text-[#756f63]">
        <p className="flex items-center justify-center gap-2"><Orbit size={15} aria-hidden="true" /> Word Planet · Aimake</p>
        <p className="mt-1 text-xs">数据保存在本机 · 无广告</p>
      </footer>
    </div>
  );
}
