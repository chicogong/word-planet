import React from "react";
import { notFound } from "next/navigation";
import { getRootData, getAllRootIds, getDerivativeCrossReferences, getDerivativeSlug } from "@/lib/roots";
import { LightUpButton } from "@/components/LightUpButton";
import { WordAlchemistGame } from "@/components/WordAlchemistGame";
import { MemoryVisualCard } from "@/components/MemoryVisualCard";
import { DerivativeTargetHighlighter } from "@/components/DerivativeTargetHighlighter";
import { ArrowRight, BookOpen, Compass, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Metadata } from "next";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const ids = getAllRootIds();
  return ids.map((id) => ({
    id: id,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const rootData = getRootData(id);

  if (!rootData) {
    return {
      title: "未找到词根 | Word Planet",
    };
  }

  const meanings = rootData.meaning.join(", ");
  return {
    title: `${rootData.root} 词根精讲：含义、图解与高频派生词 - Word Planet`,
    description: `深入解析英语词根 ${rootData.root}。核心含义：${meanings}。${rootData.story.substring(0, 80)}... 包含 ${rootData.derivatives.length} 个重点同根词全量拆解。`,
    keywords: [rootData.root, "词根", "英语词根", "词根记忆法", "中考词汇", "高考词汇", "考研英语", meanings],
  };
}

export default async function RootDetailPage({ params }: PageProps) {
  const { id } = await params;
  const rootData = getRootData(id);

  if (!rootData) {
    notFound();
  }

  const derivativeCrossReferences = getDerivativeCrossReferences(rootData);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-teal-200">
      <DerivativeTargetHighlighter />
      <header className="sticky top-0 z-10 bg-white/80  border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-1 text-slate-500 hover:text-teal-600 transition-colors font-medium">
              <ChevronLeft size={18} />
              返回星图
            </Link>
          </div>
          <div className="font-bold text-xl tracking-tight text-slate-800">Word Planet</div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 flex flex-col items-center">
        {/* Breadcrumb for SEO */}
        <nav className="w-full max-w-3xl mb-8 text-sm text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-teal-600">首页</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">词根 {rootData.root}</span>
        </nav>

        {/* Dynamic Root Card */}
        <article className="w-full max-w-3xl bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-teal-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
          
          <header className="flex items-center justify-between mb-8 relative z-10 border-b border-slate-100 pb-8">
            <div>
              <h1 className="text-sm font-bold text-teal-600 tracking-wider uppercase mb-2 flex items-center gap-1.5">
                <Compass size={16} />
                核心词根剖析
              </h1>
              <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-4 mt-2">
                <span className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">{rootData.root}</span>
                <span className="text-2xl md:text-3xl font-medium text-slate-400 mb-1">
                  / {rootData.meaning.join(", ")} /
                </span>
              </div>
            </div>
            <div className="hidden md:block">
              <LightUpButton rootId={rootData.id} rootName={rootData.root} />
            </div>
          </header>

          <div className="md:hidden mb-8">
            <LightUpButton rootId={rootData.id} rootName={rootData.root} />
          </div>

          <div className="bg-slate-50/50 rounded-2xl p-6 mb-10 border border-slate-100 relative z-10">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">起源与故事 (Origin & Story)</h2>
            <p className="text-slate-700 leading-relaxed text-lg md:text-xl font-medium">
              {rootData.story}
            </p>
          </div>

          <MemoryVisualCard rootData={rootData} />

          <section className="space-y-6 relative z-10">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
              <BookOpen size={20} className="text-teal-600" />
              必背衍生词族 ({rootData.derivatives.length})
            </h2>
            
            <div className="grid gap-4">
              {rootData.derivatives.map((item, i) => (
                <div id={getDerivativeSlug(item.word)} key={i} className="scroll-mt-24 flex flex-col md:flex-row md:items-center p-5 md:p-6 rounded-2xl bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(20,184,166,0.15)] transition-all duration-300 border border-slate-100 hover:border-teal-100 group">
                  <div className="w-full md:w-5/12 font-mono text-xl flex flex-wrap items-center gap-y-2 mb-3 md:mb-0">
                    {item.breakdown.map((part, pidx) => (
                      <span 
                        key={pidx} 
                        title={part.meaning}
                        className={`
                          ${part.type === 'root' ? 'text-teal-600 font-bold bg-teal-50 px-1.5 py-0.5 rounded' : ''}
                          ${part.type === 'prefix' ? 'text-slate-500' : ''}
                          ${part.type === 'suffix' ? 'text-slate-400' : ''}
                          cursor-help transition-colors hover:text-teal-800
                        `}
                      >
                        {part.text}
                      </span>
                    ))}
                  </div>
                  <div className="hidden md:flex w-1/12 justify-center text-slate-200 group-hover:text-teal-300 transition-colors">
                    <ArrowRight size={20} />
                  </div>
                  <div className="w-full md:w-6/12 flex flex-col">
                    <span className="text-slate-900 font-bold text-xl">{item.word}</span>
                    <span className="text-slate-500 mt-1">{item.meaning}</span>
                    {derivativeCrossReferences[getDerivativeSlug(item.word)]?.length ? (
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <Link href={`/derivatives/${getDerivativeSlug(item.word)}`} className="font-semibold text-amber-700 hover:text-amber-800 hover:underline">
                          多词根拆解
                        </Link>
                        <span>也连接到</span>
                        {derivativeCrossReferences[getDerivativeSlug(item.word)].map((reference) => (
                          <Link
                            key={reference.id}
                            href={`/roots/${reference.id}`}
                            className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 transition-colors hover:border-amber-300 hover:bg-amber-100"
                            title={reference.meaning.join(", ")}
                          >
                            {reference.root}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Gamification Section */}
          <section className="mt-16 relative z-10">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
              <span className="text-2xl">🕹️</span> 开启星际训练
            </h2>
            <WordAlchemistGame rootData={rootData} />
          </section>
        </article>
      </main>

      <footer className="border-t border-slate-200 py-8 bg-white text-center text-sm text-slate-500 mt-12">
        <p>Word Planet · 单词星球</p>
      </footer>
    </div>
  );
}
