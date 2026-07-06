import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const args = process.argv.slice(2);
const inputArg = valueFor('--input') || 'scripts/root-candidates-extra.json';
const limit = parseLimit(valueFor('--limit'));
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const rootsArg = valueFor('--roots');
const outputDir = process.env.ROOT_OUTPUT_DIR || path.join(process.cwd(), 'src', 'data', 'roots');

function valueFor(name) {
  const arg = args.find(item => item.startsWith(`${name}=`));
  return arg ? arg.slice(name.length + 1) : '';
}

function normalizeRoot(value) {
  const root = String(value || '').trim().toLowerCase();
  if (!/^[a-z][a-z-]*$/.test(root)) {
    throw new Error(`Invalid root slug '${value}'. Use lowercase letters and hyphens only.`);
  }
  return root;
}

function parseLimit(value) {
  if (!value) return 0;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error('--limit must be a non-negative integer.');
  }
  return parsed;
}

function loadRoots() {
  if (rootsArg) {
    return rootsArg.split(',').map(normalizeRoot).filter(Boolean);
  }

  const inputPath = path.resolve(inputArg);
  const content = fs.readFileSync(inputPath, 'utf-8');
  const parsed = JSON.parse(content);
  if (!Array.isArray(parsed)) {
    throw new Error(`${inputArg} must contain a JSON array.`);
  }
  return parsed.map(normalizeRoot).filter(Boolean);
}

function unique(values) {
  return Array.from(new Set(values));
}

const allRoots = unique(loadRoots());
const selected = [];
const skipped = [];

for (const root of allRoots) {
  const outputPath = path.join(outputDir, `${root}.json`);
  if (!force && fs.existsSync(outputPath)) {
    skipped.push(root);
    continue;
  }
  selected.push(root);
  if (limit > 0 && selected.length >= limit) break;
}

console.log(`[batch] input=${inputArg}`);
console.log(`[batch] candidates=${allRoots.length} selected=${selected.length} skippedExisting=${skipped.length} force=${force}`);
if (skipped.length > 0) console.log(`[batch] skipped: ${skipped.join(', ')}`);
if (selected.length > 0) console.log(`[batch] selected: ${selected.join(', ')}`);

if (dryRun) {
  console.log('[batch] dry run complete; no API calls made.');
  process.exit(0);
}

const successes = [];
const failures = [];

for (const root of selected) {
  console.log(`\n[batch] generating ${root}`);
  const result = spawnSync(process.execPath, ['scripts/build-planet.mjs', root], {
    stdio: 'inherit',
    env: process.env,
    cwd: process.cwd()
  });

  if (result.status === 0) {
    successes.push(root);
  } else {
    failures.push({ root, status: result.status, signal: result.signal });
  }
}

console.log('\n[batch] complete');
console.log(`[batch] success=${successes.length}${successes.length ? `: ${successes.join(', ')}` : ''}`);
console.log(`[batch] failed=${failures.length}${failures.length ? `: ${failures.map(item => item.root).join(', ')}` : ''}`);

if (failures.length > 0) {
  process.exit(1);
}
