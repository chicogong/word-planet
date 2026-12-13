import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronLeft, Network } from "lucide-react";
import { getDerivativeRootEntries, getDuplicateDerivativeGroups } from "@/lib/roots";
import type { Metadata } from "next";
import { WordBrand } from "@/components/WordBrand";

interface PageProps {
  params: Promise<{ word: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getDuplicateDerivativeGroups().map((group) => ({ word: group.word }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { word } = await params;
  const entries = getDerivativeRootEntries(word);

  if (entries.length === 0) {
    return { title: "未找到派生词 | Word Planet" };
  }

  return {
    title: `${word} 多词根拆解 - Word Planet`,
    description: `${word} 同时连接 ${entries.map((entry) => entry.root).join(", ")} 等词根，查看每个词根视角下的拆词和含义。`,
  };
}

export default async function DerivativeDetailPage({ params }: PageProps) {
  const { word } = await params;
  const entries = getDerivativeRootEntries(word);

  if (entries.length === 0) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-amber-200">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 ">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-amber-600">
            <ChevronLeft size={18} />
            返回星图
          </Link>
          <WordBrand />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-6 py-12">
        <article className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-100 bg-white p-8 shadow-sm md:p-12">
          <div className="mb-8 border-b border-slate-100 pb-8">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
              <Network size={16} />
              多词根派生词
            </div>
            <h1 className="text-5xl font-black tracking-tight text-slate-950 md:text-6xl">{word}</h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-500">
              这个词在 {entries.length} 个词根星球中出现。保留多个视角，可以帮助你同时理解复合词、前后缀和不同词源路径。
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-800">
              <BookOpen size={20} className="text-amber-600" />
              词根视角
            </h2>

            {entries.map((entry) => (
              <Link
                key={entry.id}
                href={`/roots/${entry.id}`}
                className="group block rounded-3xl border border-slate-100 bg-slate-50 p-5 transition-all hover:border-amber-200 hover:bg-amber-50/70 hover:shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="md:w-4/12">
                    <div className="text-3xl font-black text-amber-700">{entry.root}</div>
                    <div className="mt-1 text-sm font-medium text-slate-500">{entry.meaning.join(", ")}</div>
                  </div>

                  <div className="hidden justify-center text-slate-300 transition-colors group-hover:text-amber-400 md:flex md:w-1/12">
                    <ArrowRight size={18} />
                  </div>

                  <div className="md:w-7/12">
                    <div className="flex flex-wrap items-center font-mono text-lg">
                      {entry.derivative.breakdown.map((part, index) => (
                        <span
                          key={`${entry.id}-${index}`}
                          title={part.meaning}
                          className={`cursor-help rounded px-1 transition-colors ${part.type === "root" ? "bg-amber-100 font-bold text-amber-700" : "text-slate-400"}`}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 text-slate-600">{entry.derivative.meaning}</div>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        </article>
      </main>
    </div>
  );
}
