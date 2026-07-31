'use client';

import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Network, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { RootData } from '@/lib/roots';
import Link from 'next/link';

type SearchResult = {
  key: string;
  label: string;
  description: string;
  href: string;
  kind: 'root' | 'derivative' | 'multi-root';
  score: number;
  rootLabel?: string;
};

function derivativeSlug(value: string) {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

function scoreText(value: string, query: string, baseScore: number) {
  const normalized = value.toLowerCase();
  if (normalized === query) return baseScore + 40;
  if (normalized.startsWith(query)) return baseScore + 24;
  if (normalized.includes(query)) return baseScore + 12;
  return 0;
}

export function LiveSearchBar({ allRoots, initialQuery = '' }: { allRoots: RootData[], initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const normalizedQuery = query.trim().toLowerCase();

  const duplicateDerivativeRoots = new Map<string, Set<string>>();
  for (const root of allRoots) {
    const seenInRoot = new Set<string>();
    for (const derivative of root.derivatives) {
      const slug = derivativeSlug(derivative.word);
      if (!slug || seenInRoot.has(slug)) continue;
      seenInRoot.add(slug);
      duplicateDerivativeRoots.set(slug, (duplicateDerivativeRoots.get(slug) || new Set()).add(root.id));
    }
  }

  const allMatches: SearchResult[] = normalizedQuery
    ? allRoots.flatMap((root) => {
        const rootScore = Math.max(
          scoreText(root.id, normalizedQuery, 80),
          scoreText(root.root, normalizedQuery, 80),
          ...root.meaning.map((meaning) => scoreText(meaning, normalizedQuery, 52)),
        );
        const rootMatches = rootScore > 0;
        const results: SearchResult[] = rootMatches ? [{
          key: `root-${root.id}`,
          label: root.root,
          description: root.meaning.join(', '),
          href: `/roots/${root.id}`,
          kind: 'root',
          score: rootScore,
        }] : [];

        for (const derivative of root.derivatives) {
          const slug = derivativeSlug(derivative.word);
          const querySlug = derivativeSlug(normalizedQuery);
          const duplicateCount = duplicateDerivativeRoots.get(slug)?.size || 0;
          const derivativeScore = Math.max(
            scoreText(derivative.word, normalizedQuery, duplicateCount > 1 ? 92 : 72),
            querySlug ? scoreText(slug, querySlug, duplicateCount > 1 ? 92 : 72) : 0,
            scoreText(derivative.meaning, normalizedQuery, 46),
          );
          const derivativeMatches = derivativeScore > 0;
          if (!derivativeMatches) continue;

          results.push({
            key: `${duplicateCount > 1 ? 'multi' : 'derivative'}-${root.id}-${slug}`,
            label: derivative.word,
            description: derivative.meaning,
            href: duplicateCount > 1 ? `/derivatives/${slug}` : `/roots/${root.id}#${slug}`,
            kind: duplicateCount > 1 ? 'multi-root' : 'derivative',
            score: derivativeScore,
            rootLabel: root.root,
          });
        }

        return results;
      })
    : [];

  const seenMatches = new Set<string>();
  const matches = allMatches.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label)).filter((match) => {
    const key = `${match.kind}-${match.href}-${match.label.toLowerCase()}`;
    if (seenMatches.has(key)) return false;
    seenMatches.add(key);
    return true;
  }).slice(0, 8);

  const firstMatch = matches[0];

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
    if (firstMatch) {
      setIsFocused(false);
      router.push(firstMatch.href);
    } else if (normalizedQuery) {
      setIsFocused(false);
      router.push(`/roots/${encodeURIComponent(normalizedQuery)}`);
    } else {
      router.push(`/`);
    }
  };

  return (
    <div ref={wrapperRef} className="relative mt-8 w-full max-w-xl z-30">
      <form 
        onSubmit={handleSubmit}
        className={`relative flex items-center bg-white border-2 transition-[border-color,border-radius,box-shadow]
          ${isFocused && query ? 'rounded-t-xl border-[var(--word-green)] border-b-0' : 'rounded-xl border-[#cfc7b8]'}
          focus-within:border-[var(--word-green)] focus-within:shadow-[0_4px_0_#b7cfc6]
        `}
      >
        <Search className="ml-4 shrink-0 text-[#756f63]" size={20} aria-hidden="true" />
        <label htmlFor="word-search" className="sr-only">搜索词根、单词或中文含义</label>
        <input 
          id="word-search"
          name="q"
          type="text" 
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="例如：struct、compose、水…"
          className="min-w-0 w-full bg-transparent px-3 py-4 font-medium text-[var(--word-ink)] outline-none placeholder:text-[#a59c8e]"
        />
        <button type="submit" className="mr-2 shrink-0 rounded-lg bg-[var(--word-green)] px-4 py-2.5 text-sm font-black text-white hover:bg-[#096552] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6cf67] sm:px-6">
          拆解
        </button>
      </form>

      {/* Autocomplete Dropdown */}
      {isFocused && query && (
        <div className="absolute left-0 right-0 top-full overflow-hidden rounded-b-xl border-2 border-t-0 border-[var(--word-green)] bg-white shadow-xl divide-y divide-[#e4ded2]">
          {matches.length > 0 ? (
            matches.map(match => (
              <Link
                key={match.key}
                href={match.href}
                onClick={() => {
                  setQuery(match.label);
                  setIsFocused(false);
                }}
                className="flex items-center justify-between px-5 py-3 hover:bg-teal-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${match.kind === 'multi-root' ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}>
                    {match.kind === 'root' ? <Search size={15} /> : match.kind === 'multi-root' ? <Network size={15} /> : <BookOpen size={15} />}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-teal-700 text-lg">{match.label}</span>
                      {match.rootLabel ? <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">{match.rootLabel}</span> : null}
                    </div>
                    <div className="line-clamp-1 text-slate-500 text-sm">{match.description}</div>
                  </div>
                </div>
                <div className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">
                  {match.kind === 'multi-root' ? '多词根' : match.kind === 'root' ? '词根' : '派生词'}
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
