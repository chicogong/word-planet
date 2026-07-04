import React from "react";
import { Search, Compass, Stars, ArrowRight, BookOpen } from "lucide-react";
import { getRootData, getAllRootIds, getAllRootsData } from "@/lib/roots";
import { redirect } from "next/navigation";
import { LightUpButton } from "@/components/LightUpButton";
import { MyUniverse } from "@/components/MyUniverse";
import { RootGalaxy } from "@/components/RootGalaxy";

// Server Component for handling search params
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = (await searchParams).q?.toLowerCase() || "";
  const allRoots = getAllRootsData();
  const totalRootsCount = allRoots.length;
  
  // Default to 'struct' if no query or if query not found
  let rootData = getRootData(query);
  let notFound = false;

  if (query && !rootData) {
    notFound = true;
    // Fallback to struct for demonstration
    rootData = getRootData("struct");
  } else if (!query) {
    rootData = null; // Don't show a specific root card if there's no query
  }

  // Handle server action for the search form
  async function search(formData: FormData) {
    "use server";
    const q = formData.get("q")?.toString().toLowerCase().trim() || "";
    if (q) {
      redirect(`/roots/${encodeURIComponent(q)}`);
    } else {
      redirect(`/`);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-teal-200">
      {/* Header / Nav */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              W
            </div>
            <a href="/" className="font-bold text-xl tracking-tight text-slate-800">
              Word Planet
            </a>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
            <a href="https://aimake.cc" className="hover:text-teal-600 transition-colors flex items-center gap-1">
              爱创星球 · Aimake Universe <Stars size={14} className="text-yellow-400" />
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-sm font-medium mb-6 border border-teal-100">
            <Stars size={16} /> 
            <span>看懂每个英语单词的 DNA</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-slate-900 leading-tight">
            拆解词根，点亮你的<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-cyan-500">
              英语词汇星系
            </span>
          </h1>
          
          {/* Search Bar */}
          <form action={search} className="relative max-w-xl mx-auto group mt-10">
            <div className="absolute inset-0 bg-teal-400/20 rounded-2xl blur-xl group-hover:bg-teal-400/30 transition-all duration-300"></div>
            <div className="relative flex items-center bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500 transition-all">
              <Search className="ml-4 text-slate-400" size={20} />
              <input 
                type="text" 
                name="q"
                defaultValue={query}
                placeholder="探索词根，例如: struct..." 
                className="w-full px-4 py-4 outline-none text-slate-700 placeholder:text-slate-400 bg-transparent"
              />
              <button type="submit" className="mr-2 px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl transition-colors">
                探索
              </button>
            </div>
          </form>

          {notFound && (
            <div className="mt-6 text-orange-600 bg-orange-50 px-4 py-2 rounded-lg inline-block text-sm">
              尚未发现名为 &quot;{query}&quot; 的词根星球。下方是 <b>struct</b> 星球的示例：
            </div>
          )}
        </div>

        {/* Dashboard */}
        {!query && <MyUniverse totalRootsCount={totalRootsCount} />}

        {/* Dynamic Root Card */}
        {rootData && (
          <div className="w-full max-w-3xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Decorative background circle */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-teal-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div>
                <h2 className="text-sm font-bold text-slate-400 tracking-wider uppercase mb-1">
                  {query === rootData.id ? "探索结果" : "今日推荐星球"}
                </h2>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-extrabold text-teal-600">{rootData.root}</span>
                  <span className="text-xl font-medium text-slate-500 mb-1">
                    / {rootData.meaning.join(", ")} /
                  </span>
                </div>
              </div>
              <LightUpButton rootId={rootData.id} rootName={rootData.root} />
            </div>

            <p className="text-slate-600 leading-relaxed mb-8 relative z-10 text-lg">
              {rootData.story}
            </p>

            <div className="space-y-4 relative z-10">
              <h3 className="text-sm font-bold text-slate-400 tracking-wider uppercase flex items-center gap-2">
                <BookOpen size={16} />
                词族分支 (Derivatives)
              </h3>
              
              {/* Derivative Items */}
              <div className="grid gap-4">
                {rootData.derivatives.map((item, i) => (
                  <div key={i} className="flex flex-col md:flex-row md:items-center p-5 rounded-2xl bg-slate-50 hover:bg-teal-50/50 transition-colors border border-transparent hover:border-teal-100">
                    <div className="w-full md:w-5/12 font-mono text-xl flex items-center mb-2 md:mb-0">
                      {item.breakdown.map((part, pidx) => (
                        <span 
                          key={pidx} 
                          title={part.meaning}
                          className={`
                            ${part.type === 'root' ? 'text-teal-600 font-bold bg-teal-100/50 px-1 rounded' : ''}
                            ${part.type === 'prefix' ? 'text-slate-500' : ''}
                            ${part.type === 'suffix' ? 'text-slate-400' : ''}
                            cursor-help transition-colors hover:text-teal-800
                          `}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                    <div className="hidden md:flex w-1/12 justify-center text-slate-300">
                      <ArrowRight size={16} />
                    </div>
                    <div className="w-full md:w-6/12 text-slate-700 font-medium">
                      {item.word} <span className="text-slate-400 font-normal ml-2">{item.meaning}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* All Roots Galaxy View */}
        {!query && <RootGalaxy allRoots={allRoots} />}
      </main>

      <footer className="border-t border-slate-200 py-8 bg-white text-center text-sm text-slate-500">
        <p>
          Word Planet · 单词星球 —{" "}
          <a href="https://aimake.cc" className="text-teal-600 hover:underline font-medium">
            爱创星球 · Aimake Universe
          </a>
        </p>
        <p className="mt-1 text-slate-400 text-xs">Aimake Labs · No Ads · Local First</p>
      </footer>
    </div>
  );
}
