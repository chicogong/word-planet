'use client';
import { useState, useEffect } from 'react';

export function useProgress() {
  const [unlockedRoots, setUnlockedRoots] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('word-planet-progress');
    if (saved) {
      try {
        setUnlockedRoots(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load progress', e);
      }
    }
    setIsLoaded(true);
  }, []);

  const unlockRoot = (id: string) => {
    setUnlockedRoots((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem('word-planet-progress', JSON.stringify(next));
      return next;
    });
  };

  const isUnlocked = (id: string) => unlockedRoots.includes(id);

  return { unlockedRoots, unlockRoot, isUnlocked, isLoaded };
}
