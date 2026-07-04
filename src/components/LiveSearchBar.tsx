'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { RootData } from '@/lib/roots';
import Link from 'next/link';

export function LiveSearchBar({ allRoots, initialQuery = '' }: { allRoots: RootData[], initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter roots based on query
  const matches = query.trim() 
    ? allRoots.filter(r => 
        r.id.toLowerCase().includes(query.toLowerCase()) || 
        r.meaning.some(m => m.includes(query))
      ).slice(0, 5) // top 5 matches
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsFocused(false);
      router.push(`/roots/${encodeURIComponent(query.toLowerCase().trim())}`);
    } else {
      router.push(`/`);
    }
  };

  return (
    <div ref={wrapperRef} className="relative max-w-xl mx-auto group mt-10 w-full z-50">
      <div className="absolute inset-0 bg-teal-400/20 rounded-2xl blur-xl group-hover:bg-teal-400/30 transition-all duration-300"></div>
      
      <form 
        onSubmit={handleSubmit}
        className={`relative flex items-center bg-white shadow-sm border transition-all
          ${isFocused && query ? 'rounded-t-2xl border-teal-500 border-b-0' : 'rounded-2xl border-slate-200'}
          focus-within:ring-2 focus-within:ring-teal-500/50
        `}
      >
        <Search className="ml-4 text-slate-400 shrink-0" size={20} />
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="极速检索词根或中文，例如: struct, 水..." 
          className="w-full px-4 py-4 outline-none text-slate-700 placeholder:text-slate-400 bg-transparent font-medium"
        />
        <button type="submit" className="mr-2 px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl transition-colors shrink-0">
          探索
        </button>
      </form>

      {/* Autocomplete Dropdown */}
      {isFocused && query && (
        <div className="absolute top-full left-0 right-0 bg-white border border-teal-500 border-t-0 rounded-b-2xl shadow-xl overflow-hidden divide-y divide-slate-100">
          {matches.length > 0 ? (
            matches.map(root => (
              <Link
                key={root.id}
                href={`/roots/${root.id}`}
                onClick={() => {
                  setQuery(root.id);
                  setIsFocused(false);
                }}
                className="flex items-center justify-between px-5 py-3 hover:bg-teal-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-teal-700 text-lg">{root.root}</span>
                  <span className="text-slate-500 text-sm">{root.meaning.join(", ")}</span>
                </div>
                <div className="text-xs font-bold text-slate-300 bg-slate-100 px-2 py-1 rounded">
                  Enter
                </div>
              </Link>
            ))
          ) : (
            <div className="px-5 py-6 text-center text-slate-400 text-sm">
              未找到匹配的星球，敲击回车直接前往未知的深空探索...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
