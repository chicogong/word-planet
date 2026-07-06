import fs from 'fs';
import path from 'path';

export interface RootDerivative {
  word: string;
  breakdown: { text: string; type: string; meaning?: string }[];
  meaning: string;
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
