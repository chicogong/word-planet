import fs from 'fs';
import path from 'path';

const rootsDir = path.join(process.cwd(), 'src/data/roots');
const files = fs.readdirSync(rootsDir).filter(f => f.endsWith('.json'));

let total = 0;
let valid = 0;
const errors = [];

for (const file of files) {
  total++;
  const filePath = path.join(rootsDir, file);
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    // Check required fields
    if (!data.id) throw new Error("Missing 'id'");
    if (!data.root) throw new Error("Missing 'root'");
    if (!Array.isArray(data.meaning)) throw new Error("'meaning' should be an array of strings");
    if (typeof data.story !== 'string') throw new Error("Missing or invalid 'story'");
    
    // Check derivatives
    if (!Array.isArray(data.derivatives)) {
        // Fallback for old ones like dict.json, spect.json which might not have been overwritten yet
        if (data.family) {
            console.warn(`[WARNING] ${file} uses old 'family' format instead of 'derivatives'`);
            continue;
        } else {
            throw new Error("Missing 'derivatives' array");
        }
    }

    for (const deriv of data.derivatives) {
      if (!deriv.word) throw new Error(`Derivative missing 'word' in ${file}`);
      if (!Array.isArray(deriv.breakdown)) throw new Error(`Derivative '${deriv.word}' missing 'breakdown' array in ${file}`);
      
      for (const b of deriv.breakdown) {
        if (!b.text) throw new Error(`Breakdown missing 'text' in ${deriv.word} (${file})`);
        if (!b.type) throw new Error(`Breakdown missing 'type' in ${deriv.word} (${file})`);
      }
    }
    
    valid++;
  } catch (err) {
    errors.push({ file, error: err.message });
  }
}

console.log(`\nValidation complete. Valid: ${valid}/${total}`);
if (errors.length > 0) {
  console.log("\nErrors found:");
  errors.forEach(e => console.log(`- ${e.file}: ${e.error}`));
}
