import fs from 'fs';
import path from 'path';

export interface RootDerivative {
  word: string;
  breakdown: { text: string; type: string; meaning?: string }[];
  meaning: string;
  imagePrompt?: string;
  imageUrl?: string;
}

export interface DerivativeCrossReference {
  id: string;
  root: string;
  meaning: string[];
}

export interface RootData {
  id: string;
  root: string;
  aliases?: string[];
  origin?: string;
  meaning: string[];
  story: string;
  level?: string;
  ageRange?: string;
  imagePrompt?: string;
  imageUrl?: string;
  derivatives: RootDerivative[];
}

const ROOTS_DIR = path.join(process.cwd(), 'src/data/roots');

export function getRootData(id: string): RootData | null {
  try {
    const filePath = path.join(ROOTS_DIR, `${id.toLowerCase()}.json`);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error(`Error reading root data for ${id}:`, error);
    return null;
  }
}

export function getAllRootIds(): string[] {
  try {
    if (!fs.existsSync(ROOTS_DIR)) return [];
    const fileNames = fs.readdirSync(ROOTS_DIR);
    return fileNames
      .filter((fileName) => fileName.endsWith('.json'))
      .map((fileName) => fileName.replace(/\.json$/, ''));
  } catch (error) {
    console.error('Error reading roots directory:', error);
    return [];
  }
}

export function getAllRootsData(): RootData[] {
  const ids = getAllRootIds();
  const roots = ids.map(id => getRootData(id)).filter(Boolean) as RootData[];
  return roots.sort((a, b) => a.id.localeCompare(b.id));
}

export function getDerivativeCrossReferences(rootData: RootData): Record<string, DerivativeCrossReference[]> {
  const currentId = rootData.id.toLowerCase();
  const words = new Set(rootData.derivatives.map((derivative) => derivative.word.toLowerCase()));
  const references: Record<string, DerivativeCrossReference[]> = {};

  for (const root of getAllRootsData()) {
    if (root.id.toLowerCase() === currentId) continue;

    for (const derivative of root.derivatives) {
      const wordKey = derivative.word.toLowerCase();
      if (!words.has(wordKey)) continue;

      references[wordKey] ??= [];
      references[wordKey].push({
        id: root.id,
        root: root.root,
        meaning: root.meaning,
      });
    }
  }

  return references;
}

export interface DuplicateDerivativeGroup {
  word: string;
  roots: DerivativeCrossReference[];
}

export interface DerivativeRootEntry extends DerivativeCrossReference {
  derivative: RootDerivative;
}

function normalizeDerivativeWord(value: string) {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

export function getDuplicateDerivativeGroups(): DuplicateDerivativeGroup[] {
  const groups = new Map<string, DerivativeCrossReference[]>();

  for (const root of getAllRootsData()) {
    const seenInRoot = new Set<string>();
    for (const derivative of root.derivatives) {
      const word = normalizeDerivativeWord(derivative.word);
      if (!word || seenInRoot.has(word)) continue;
      seenInRoot.add(word);
      groups.set(word, [
        ...(groups.get(word) || []),
        { id: root.id, root: root.root, meaning: root.meaning },
      ]);
    }
  }

  return Array.from(groups.entries())
    .filter(([, roots]) => roots.length > 1)
    .map(([word, roots]) => ({ word, roots }))
    .sort((a, b) => a.word.localeCompare(b.word));
}

export function getDerivativeRootEntries(word: string): DerivativeRootEntry[] {
  const target = normalizeDerivativeWord(word);
  if (!target) return [];

  const entries: DerivativeRootEntry[] = [];
  for (const root of getAllRootsData()) {
    for (const derivative of root.derivatives) {
      if (normalizeDerivativeWord(derivative.word) !== target) continue;
      entries.push({
        id: root.id,
        root: root.root,
        meaning: root.meaning,
        derivative,
      });
    }
  }

  return entries.sort((a, b) => a.id.localeCompare(b.id));
}
