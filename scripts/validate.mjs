import path from 'path';
import { validateAllRoots, validateRootFile } from './lib/root-validation.mjs';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const json = args.includes('--json');
const failOnWarnings = args.includes('--fail-on-warnings');
const checkImageFiles = args.includes('--check-images');
const showDuplicates = args.includes('--show-duplicates') || args.includes('--duplicates=details');
const hideDuplicates = args.includes('--hide-duplicates') || args.includes('--duplicates=none');
const fileArg = args.find(arg => arg.startsWith('--file='));
const rootsDir = process.env.ROOT_OUTPUT_DIR || path.join(process.cwd(), 'src/data/roots');

const validation = fileArg
  ? {
      results: [{ file: path.basename(fileArg.slice('--file='.length)), ...validateRootFile(path.resolve(fileArg.slice('--file='.length)), { strictChinese: strict, checkImageFiles }) }],
      summary: { duplicateDerivativeGroups: [] }
    }
  : validateAllRoots(rootsDir, { strictChinese: strict, checkImageFiles });

const { results, summary } = validation;

const total = results.length;
const filesWithErrors = results.filter(result => result.errors.length > 0);
const filesWithWarnings = results.filter(result => result.warnings.length > 0);
const valid = results.filter(result => result.errors.length === 0).length;
const errorCount = results.reduce((sum, result) => sum + result.errors.length, 0);
const warningCount = results.reduce((sum, result) => sum + result.warnings.length, 0);

function countByCode(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item.code, (counts.get(item.code) || 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
}

if (json) {
  console.log(JSON.stringify({ total, valid, errorCount, warningCount, summary, results }, null, 2));
} else {
  console.log(`\nValidation complete. Valid: ${valid}/${total}`);
  console.log(`Errors: ${errorCount}`);
  console.log(`Warnings: ${warningCount}`);

  const allErrors = results.flatMap(result => result.errors.map(error => ({ file: result.file, ...error })));
  const allWarnings = results.flatMap(result => result.warnings.map(warning => ({ file: result.file, ...warning })));

  if (allErrors.length > 0) {
    console.log('\nError categories:');
    countByCode(allErrors).forEach(([code, count]) => console.log(`- ${code}: ${count}`));

    console.log('\nErrors found:');
    allErrors.slice(0, 80).forEach(error => console.log(`- ${error.file}: [${error.code}] ${error.message}`));
    if (allErrors.length > 80) console.log(`- ...and ${allErrors.length - 80} more`);
  }

  if (allWarnings.length > 0) {
    console.log('\nWarning categories:');
    countByCode(allWarnings).forEach(([code, count]) => console.log(`- ${code}: ${count}`));

    console.log('\nWarnings:');
    allWarnings.slice(0, 80).forEach(warning => console.log(`- ${warning.file}: [${warning.code}] ${warning.message}`));
    if (allWarnings.length > 80) console.log(`- ...and ${allWarnings.length - 80} more`);
  }

  if (!hideDuplicates && summary.duplicateDerivativeGroups.length > 0) {
    console.log(`\nDuplicate derivative groups: ${summary.duplicateDerivativeGroups.length}`);
    if (showDuplicates) {
      summary.duplicateDerivativeGroups.slice(0, 80).forEach(group => console.log(`- ${group.word}: ${group.files.join(', ')}`));
      if (summary.duplicateDerivativeGroups.length > 80) console.log(`- ...and ${summary.duplicateDerivativeGroups.length - 80} more`);
    } else {
      console.log('Run with --show-duplicates to list duplicate derivative groups.');
    }
  }
}

if (filesWithErrors.length > 0 || (failOnWarnings && filesWithWarnings.length > 0)) {
  process.exit(1);
}
