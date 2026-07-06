import fs from 'fs';
import path from 'path';

const rootsDir = path.join(process.cwd(), 'src/data/roots');
const outputFile = path.join(process.cwd(), 'src/data/image-prompts.json');

function hashText(value) {
  return value.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function promptForRoot(root) {
  if (root.imagePrompt) return root.imagePrompt;
  const meaning = root.meaning?.[0]?.replace(/\s*\([^)]*\)/g, '') || '核心含义';
  const heroWord = root.derivatives?.[0]?.word || root.root;
  const styleSeed = hashText(root.id) % 5;
  return `A vivid educational memory card for the English root "${root.root}" meaning "${meaning}", featuring the word "${heroWord}", child-friendly, magical planet, clean typography, bright colors, style variant ${styleSeed}, no clutter`;
}

const prompts = fs.readdirSync(rootsDir)
  .filter(file => file.endsWith('.json'))
  .sort()
  .map(file => {
    const root = JSON.parse(fs.readFileSync(path.join(rootsDir, file), 'utf8'));
    return {
      id: root.id,
      root: root.root,
      imageUrl: root.imageUrl || null,
      imagePrompt: promptForRoot(root),
    };
  });

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, `${JSON.stringify(prompts, null, 2)}\n`);
console.log(`Wrote ${prompts.length} prompts to ${path.relative(process.cwd(), outputFile)}`);
