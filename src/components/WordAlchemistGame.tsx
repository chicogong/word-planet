"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Reorder, motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Play, CheckCircle2, RotateCcw } from "lucide-react";
import type { RootData, RootDerivative } from "@/lib/roots";

interface Props {
  rootData: RootData;
}

type AlchemyPart = RootDerivative["breakdown"][number] & { id: string };

function shuffledPartsFor(word: RootDerivative): AlchemyPart[] {
  const parts = word.breakdown.map((part, index) => ({
    ...part,
    id: `${index}-${part.text}`,
  }));
  const shuffled = [...parts].sort(() => Math.random() - 0.5);
  if (shuffled.length > 1 && shuffled.map((part) => part.text).join("") === word.word) {
    shuffled.push(shuffled.shift() as AlchemyPart);
  }
  return shuffled;
}

export function WordAlchemistGame({ rootData }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [shuffledParts, setShuffledParts] = useState<AlchemyPart[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [score, setScore] = useState(0);
  const nextWordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const words = useMemo(
    () => rootData.derivatives.filter((derivative) => derivative.breakdown.length > 1),
    [rootData.derivatives],
  );
  const currentWord = words[currentWordIndex];

  useEffect(() => {
    return () => {
      if (nextWordTimer.current) clearTimeout(nextWordTimer.current);
    };
  }, []);

  function startGame() {
    setIsPlaying(true);
    setCurrentWordIndex(0);
    setScore(0);
    setIsSuccess(false);
    setShuffledParts(shuffledPartsFor(words[0]));
  }

  function handleReorder(parts: AlchemyPart[]) {
    setShuffledParts(parts);
    if (isSuccess || !currentWord) return;

    const assembledWord = parts.map((part) => part.text).join("");
    if (assembledWord !== currentWord.word) return;

    setIsSuccess(true);
    setScore((currentScore) => currentScore + 100);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#14b8a6", "#0ea5e9", "#3b82f6"],
    });

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(assembledWord);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }

    nextWordTimer.current = setTimeout(() => {
      const nextIndex = currentWordIndex + 1;
      if (nextIndex < words.length) {
        setCurrentWordIndex(nextIndex);
        setShuffledParts(shuffledPartsFor(words[nextIndex]));
        setIsSuccess(false);
        return;
      }

      setCurrentWordIndex(words.length);
      confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
    }, 2000);
  }

  if (words.length === 0) {
    return (
      <div className="bg-slate-100 rounded-3xl p-8 text-center text-slate-500">
        该词根暂无足够的派生词进行炼金训练。
      </div>
    );
  }

  if (!isPlaying) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-12 text-center shadow-xl border border-indigo-900/50">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-teal-400 to-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(45,212,191,0.4)] mb-6 rotate-3">
            <span className="text-4xl">🧪</span>
          </div>
          <h3 className="text-3xl font-black text-white tracking-tight mb-3">词源炼金术士</h3>
          <p className="text-indigo-200/80 mb-8 max-w-md mx-auto">
            拖拽合并前缀、词根和后缀，根据释义炼制出正确的单词。激活你的肌肉记忆！
          </p>
          <button 
            onClick={startGame}
            className="group relative px-8 py-4 bg-teal-500 hover:bg-teal-400 text-white font-black rounded-2xl text-lg shadow-[0_0_20px_rgba(20,184,166,0.3)] transition-all hover:scale-105 flex items-center gap-2 mx-auto"
          >
            <Play fill="currentColor" size={20} />
            开始炼制 ({words.length} 词)
            <div className="absolute inset-0 bg-white/20 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>
        </div>
      </div>
    );
  }

  const isFinished = currentWordIndex >= words.length;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 md:p-10 shadow-2xl border border-slate-800 flex flex-col items-center min-h-[450px]">
      {/* Header Stats */}
      <div className="w-full flex justify-between items-center mb-10 text-slate-400 font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
            进度: {Math.min(currentWordIndex + 1, words.length)} / {words.length}
          </span>
        </div>
        <div className="flex items-center gap-2 text-teal-400 font-bold">
          得分: {score}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div 
            key={currentWordIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 w-full flex flex-col items-center justify-center"
          >
            {/* Target Meaning Hint */}
            <div className="text-center mb-12 max-w-lg">
              <h4 className="text-teal-500 font-bold tracking-widest uppercase text-xs mb-3">目标释义 (Target Meaning)</h4>
              <p className="text-2xl md:text-3xl text-white font-medium leading-relaxed">
                &quot;{currentWord.meaning}&quot;
              </p>
            </div>

            {/* Draggable Reorder Group */}
            <Reorder.Group 
              axis="x" 
              values={shuffledParts} 
              onReorder={handleReorder}
              className="flex flex-wrap items-center justify-center gap-3 md:gap-4 p-4"
            >
              {shuffledParts.map((part) => (
                <Reorder.Item 
                  key={part.id} 
                  value={part}
                  className={`
                    cursor-grab active:cursor-grabbing px-5 py-4 rounded-2xl font-mono text-2xl md:text-3xl font-black shadow-lg
                    transition-colors border-2
                    ${isSuccess 
                      ? 'bg-teal-500 text-white border-teal-400 shadow-[0_0_30px_rgba(20,184,166,0.5)]' 
                      : part.type === 'root' 
                        ? 'bg-slate-800 text-teal-400 border-teal-500/30 hover:border-teal-400' 
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }
                  `}
                >
                  <div className="relative">
                    {part.text}
                    {part.meaning && !isSuccess && (
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 font-sans whitespace-nowrap opacity-0 md:opacity-100">
                        {part.meaning}
                      </span>
                    )}
                  </div>
                </Reorder.Item>
              ))}
            </Reorder.Group>

            {/* Success indicator */}
            <div className="h-12 mt-10">
              <AnimatePresence>
                {isSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 text-teal-400 font-bold text-lg"
                  >
                    <CheckCircle2 /> 炼制成功！
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 w-full flex flex-col items-center justify-center text-center"
          >
            <div className="text-6xl mb-6">🏆</div>
            <h3 className="text-3xl font-black text-white mb-2">炼金大宗师！</h3>
            <p className="text-slate-400 mb-8">你已经掌握了本词根的所有派生奥秘。</p>
            <p className="text-teal-400 font-mono text-2xl font-bold mb-10">最终得分: {score}</p>
            
            <button 
              onClick={startGame}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors flex items-center gap-2 border border-slate-700"
            >
              <RotateCcw size={18} /> 再玩一次
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
