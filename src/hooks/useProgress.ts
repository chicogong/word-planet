"use client";

import { useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "word-planet-progress";
const PROGRESS_EVENT = "word-planet-progress-change";
const EMPTY_PROGRESS = "[]";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(PROGRESS_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(PROGRESS_EVENT, listener);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) || EMPTY_PROGRESS;
}

function parseProgress(snapshot: string): string[] {
  try {
    const value = JSON.parse(snapshot) as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function useProgress() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_PROGRESS);
  const unlockedRoots = useMemo(() => parseProgress(snapshot), [snapshot]);

  const unlockRoot = (id: string) => {
    if (unlockedRoots.includes(id)) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedRoots, id]));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  };

  const isUnlocked = (id: string) => unlockedRoots.includes(id);

  return { unlockedRoots, unlockRoot, isUnlocked, isLoaded: true };
}
