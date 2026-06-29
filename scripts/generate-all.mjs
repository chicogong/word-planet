import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const roadmapPath = path.join(process.cwd(), 'ROOTS_ROADMAP.md');
const roadmapContent = fs.readFileSync(roadmapPath, 'utf-8');

// Extract all roots from the markdown table
const regex = /\|[^|]+\|\s*\*\*(.+?)\*\*\s*\|/g;
let match;
const roots = new Set();

while ((match = regex.exec(roadmapContent)) !== null) {
  const rootStr = match[1].replace(/\\/g, ''); 
  const parts = rootStr.split('/').map(s => s.trim());
  roots.add(parts[0]);
}

const allRoots = Array.from(roots);
console.log(`Found ${allRoots.length} roots to generate.`);

for (const root of allRoots) {
  console.log(`\nGenerating root: ${root}...`);
  try {
    execSync(`node scripts/build-planet.mjs ${root}`, { stdio: 'inherit' });
  } catch (error) {
    console.error(`Failed to generate root: ${root}`);
  }
}

console.log("\nFinished generating all roots.");
