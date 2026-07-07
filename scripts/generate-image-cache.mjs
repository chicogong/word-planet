import fs from 'fs';
import path from 'path';

const rootsDir = path.join(process.cwd(), 'src/data/roots');
const outputDir = path.join(process.cwd(), 'public/generated/root-images');

const palettes = [
  ['#14b8a6', '#22d3ee', '#0ea5e9'],
  ['#8b5cf6', '#d946ef', '#f43f5e'],
  ['#f59e0b', '#fb923c', '#ef4444'],
  ['#10b981', '#a3e635', '#fde047'],
  ['#6366f1', '#3b82f6', '#22d3ee'],
];

function hashText(value) {
  return String(value || '').split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function imageUrlFor(root) {
  return `/generated/root-images/${root.id}.svg`;
}

function svgForRoot(root) {
  const meaning = root.meaning?.[0]?.replace(/\s*\([^)]*\)/g, '') || '核心含义';
  const heroWord = root.derivatives?.[0]?.word || root.root;
  const supportWords = (root.derivatives || []).slice(1, 4).map((item) => item.word).join(' · ');
  const palette = palettes[hashText(root.id) % palettes.length];
  const stars = Array.from({ length: 18 }, (_, index) => {
    const x = 70 + ((hashText(`${root.id}-${index}-x`) * 37) % 1060);
    const y = 50 + ((hashText(`${root.id}-${index}-y`) * 53) % 560);
    const r = 2 + (hashText(`${root.id}-${index}-r`) % 4);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="white" opacity="0.32"/>`;
  }).join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(root.root)} visual memory card">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette[0]}"/>
      <stop offset="52%" stop-color="${palette[1]}"/>
      <stop offset="100%" stop-color="${palette[2]}"/>
    </linearGradient>
    <radialGradient id="planet" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="white" stop-opacity="0.92"/>
      <stop offset="45%" stop-color="white" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.38"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="985" cy="95" r="210" fill="white" opacity="0.18"/>
  <circle cx="190" cy="575" r="250" fill="#0f172a" opacity="0.2"/>
  ${stars}
  <ellipse cx="600" cy="348" rx="390" ry="92" fill="none" stroke="white" stroke-width="5" opacity="0.34" transform="rotate(-9 600 348)"/>
  <circle cx="600" cy="312" r="184" fill="url(#planet)" stroke="white" stroke-width="8" opacity="0.98"/>
  <text x="600" y="284" text-anchor="middle" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="108" font-weight="900" letter-spacing="-4">${escapeXml(root.root)}</text>
  <text x="600" y="355" text-anchor="middle" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="800">= ${escapeXml(meaning)}</text>
  <text x="600" y="420" text-anchor="middle" fill="white" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="800">${escapeXml(heroWord)}</text>
  <text x="600" y="466" text-anchor="middle" fill="white" opacity="0.82" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="600">${escapeXml(supportWords)}</text>
  <text x="72" y="82" fill="white" opacity="0.78" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="5">WORD PLANET MEMORY CARD</text>
</svg>\n`;
}

function readRoot(file) {
  return JSON.parse(fs.readFileSync(path.join(rootsDir, file), 'utf8'));
}

function writeRoot(file, root) {
  fs.writeFileSync(path.join(rootsDir, file), `${JSON.stringify(root, null, 2)}\n`);
}

fs.mkdirSync(outputDir, { recursive: true });

const files = fs.readdirSync(rootsDir).filter((file) => file.endsWith('.json')).sort();
let updatedRoots = 0;

for (const file of files) {
  const root = readRoot(file);
  const outputFile = path.join(outputDir, `${root.id}.svg`);
  fs.writeFileSync(outputFile, svgForRoot(root));

  const imageUrl = imageUrlFor(root);
  if (root.imageUrl !== imageUrl) {
    root.imageUrl = imageUrl;
    writeRoot(file, root);
    updatedRoots += 1;
  }
}

console.log(`Wrote ${files.length} cached root images to ${path.relative(process.cwd(), outputDir)}`);
console.log(`Updated ${updatedRoots} root imageUrl fields.`);
