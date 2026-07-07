import fs from 'fs';
import path from 'path';

const allowedBreakdownTypes = new Set(['prefix', 'root', 'suffix', 'connector']);
const hasCjk = /[\u3400-\u9FFF]/;

function add(list, code, message, context = {}) {
  list.push({ code, message, ...context });
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeWord(value) {
  return String(value || '').toLowerCase().replace(/[^a-z]/g, '');
}

function rootVariants(value) {
  return String(value || '')
    .toLowerCase()
    .split(/[\s,/|]+/)
    .map(normalizeWord)
    .filter(Boolean);
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

export function cleanModelJson(content) {
  const trimmed = String(content || '').trim();
  return trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

export function validateRootData(data, options = {}) {
  const errors = [];
  const warnings = [];
  const fileName = options.fileName || '';
  const expectedId = options.expectedId || (fileName ? fileName.replace(/\.json$/, '') : undefined);
  const expectedRoot = normalizeWord(expectedId || data.id);
  const strictChinese = Boolean(options.strictChinese);
  const generated = Boolean(options.generated);
  const acceptedRootForms = new Set([expectedRoot]);

  if (!isPlainObject(data)) {
    add(errors, 'invalid_root_object', 'Root data must be a JSON object.');
    return { errors, warnings };
  }

  if (typeof data.id !== 'string' || !data.id.trim()) {
    add(errors, 'missing_id', "Missing or invalid 'id'.");
  } else {
    if (!/^[a-z][a-z-]*$/.test(data.id)) {
      add(errors, 'invalid_id', `'id' must be a lowercase ASCII slug: ${data.id}`);
    }
    if (expectedId && data.id !== expectedId) {
      add(errors, 'id_filename_mismatch', `'id' should match file name '${expectedId}'.`);
    }
  }

  if (typeof data.root !== 'string' || !data.root.trim()) {
    add(errors, 'missing_root', "Missing or invalid 'root'.");
  } else if (expectedRoot && !rootVariants(data.root).includes(expectedRoot)) {
    add(generated ? errors : warnings, 'root_identity_mismatch', `'root' should include expected id '${expectedRoot}'.`);
  }

  if (typeof data.root === 'string') {
    rootVariants(data.root).forEach(value => acceptedRootForms.add(value));
  }

  if (data.aliases !== undefined) {
    if (!Array.isArray(data.aliases)) {
      add(errors, 'invalid_aliases', "Optional 'aliases' should be an array of root variant strings.");
    } else {
      const normalizedAliases = uniqueValues(data.aliases.flatMap(rootVariants));
      if (normalizedAliases.length !== data.aliases.length) {
        add(warnings, 'aliases_normalization', "'aliases' should contain unique lowercase root forms without punctuation.");
      }
      normalizedAliases.forEach(value => acceptedRootForms.add(value));
    }
  }

  if (!Array.isArray(data.meaning) || data.meaning.length === 0) {
    add(errors, 'invalid_meaning', "'meaning' should be a non-empty array of strings.");
  } else {
    const badMeaning = data.meaning.find(item => typeof item !== 'string' || !item.trim());
    if (badMeaning !== undefined) {
      add(errors, 'invalid_meaning_item', "'meaning' should only contain non-empty strings.");
    }
    if (!data.meaning.some(item => hasCjk.test(item))) {
      add(strictChinese || generated ? errors : warnings, 'meaning_no_chinese', "'meaning' should include Chinese text.");
    }
  }

  if (typeof data.story !== 'string' || !data.story.trim()) {
    add(errors, 'missing_story', "Missing or invalid 'story'.");
  } else {
    if (data.story.trim().length < 40) {
      add(warnings, 'short_story', "'story' is short; target at least 40 characters.");
    }
    if (!hasCjk.test(data.story)) {
      add(strictChinese || generated ? errors : warnings, 'story_no_chinese', "'story' should be written for Chinese learners.");
    }
    if (data.id && !data.story.toLowerCase().includes(String(data.id).toLowerCase())) {
      add(warnings, 'story_missing_root', "'story' should mention the root id.");
    }
  }

  if (typeof data.origin !== 'string' || !data.origin.trim()) {
    add(generated ? errors : warnings, 'missing_origin', "Missing optional 'origin'.");
  }

  if (typeof data.level !== 'string' || !data.level.trim()) {
    add(warnings, 'missing_level', "Missing optional 'level'.");
  }

  if (typeof data.ageRange !== 'string' || !data.ageRange.trim()) {
    add(warnings, 'missing_age_range', "Missing optional 'ageRange'.");
  }

  if (data.imagePrompt !== undefined && (typeof data.imagePrompt !== 'string' || !data.imagePrompt.trim())) {
    add(warnings, 'invalid_image_prompt', "Optional 'imagePrompt' should be a non-empty string.");
  }

  if (data.imageUrl !== undefined) {
    if (typeof data.imageUrl !== 'string' || !data.imageUrl.startsWith('/')) {
      add(warnings, 'invalid_image_url', "Optional 'imageUrl' should be a root-relative public path.");
    } else if (options.checkImageFiles) {
      const imagePath = path.join(process.cwd(), 'public', data.imageUrl.replace(/^\//, ''));
      if (!fs.existsSync(imagePath)) {
        add(errors, 'missing_image_file', `imageUrl points to a missing file: ${data.imageUrl}`);
      }
    }
  }

  if (!Array.isArray(data.derivatives)) {
    add(errors, 'missing_derivatives', "Missing 'derivatives' array.");
    return { errors, warnings };
  }

  if (data.derivatives.length === 0) {
    add(errors, 'empty_derivatives', "'derivatives' should not be empty.");
  } else if (data.derivatives.length < 5) {
    add(generated ? errors : warnings, 'low_derivative_count', "'derivatives' should include at least 5 common words.");
  } else if (data.derivatives.length > 8) {
    add(warnings, 'high_derivative_count', "'derivatives' has more than 8 words; check quality.");
  }

  const seenWords = new Set();

  data.derivatives.forEach((deriv, index) => {
    const prefix = `derivatives[${index}]`;

    if (!isPlainObject(deriv)) {
      add(errors, 'invalid_derivative', `${prefix} must be an object.`);
      return;
    }

    if (typeof deriv.word !== 'string' || !deriv.word.trim()) {
      add(errors, 'missing_derivative_word', `${prefix} missing 'word'.`);
      return;
    }

    const normalizedDerivative = normalizeWord(deriv.word);
    if (!normalizedDerivative) {
      add(errors, 'invalid_derivative_word', `${prefix}.word is not a valid English word.`);
    }
    if (seenWords.has(normalizedDerivative)) {
      add(errors, 'duplicate_derivative_word', `Duplicate derivative '${deriv.word}'.`);
    }
    seenWords.add(normalizedDerivative);

    if (typeof deriv.meaning !== 'string' || !deriv.meaning.trim()) {
      add(errors, 'missing_derivative_meaning', `Derivative '${deriv.word}' missing 'meaning'.`);
    } else if (!hasCjk.test(deriv.meaning)) {
      add(strictChinese || generated ? errors : warnings, 'derivative_meaning_no_chinese', `Derivative '${deriv.word}' meaning should include Chinese text.`);
    }

    if (!Array.isArray(deriv.breakdown) || deriv.breakdown.length === 0) {
      add(errors, 'missing_breakdown', `Derivative '${deriv.word}' missing 'breakdown' array.`);
      return;
    }

    const assembled = normalizeWord(deriv.breakdown.map(part => part && part.text).join(''));
    if (assembled !== normalizedDerivative) {
      add(errors, 'breakdown_concat', `Derivative '${deriv.word}' breakdown concatenates to '${assembled}', expected '${normalizedDerivative}'.`);
    }

    const rootParts = deriv.breakdown.filter(part => part && part.type === 'root');
    if (rootParts.length === 0) {
      add(errors, 'breakdown_missing_root', `Derivative '${deriv.word}' breakdown should include a root part.`);
    } else if (expectedRoot && !rootParts.some(part => acceptedRootForms.has(normalizeWord(part.text)))) {
      if (generated) {
        const forms = Array.from(acceptedRootForms).join("' or '");
        add(errors, 'breakdown_missing_target_root', `Derivative '${deriv.word}' should include root part '${forms}'.`);
      }
    }

    deriv.breakdown.forEach((part, partIndex) => {
      const partPrefix = `${prefix}.breakdown[${partIndex}]`;
      if (!isPlainObject(part)) {
        add(errors, 'invalid_breakdown_part', `${partPrefix} must be an object.`);
        return;
      }
      if (typeof part.text !== 'string' || !part.text.trim()) {
        add(errors, 'missing_breakdown_text', `${partPrefix} missing 'text'.`);
      }
      if (typeof part.type !== 'string' || !allowedBreakdownTypes.has(part.type)) {
        add(errors, 'invalid_breakdown_type', `${partPrefix} has invalid type '${part.type}'.`);
      }
      if (part.type !== 'connector' && (typeof part.meaning !== 'string' || !part.meaning.trim())) {
        add(warnings, 'missing_breakdown_meaning', `${partPrefix} should include a meaning.`);
      }
    });
  });

  return { errors, warnings };
}

export function validateRootFile(filePath, options = {}) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return validateRootData(data, {
      ...options,
      fileName: path.basename(filePath),
      expectedId: options.expectedId || path.basename(filePath, '.json')
    });
  } catch (error) {
    return {
      errors: [{ code: 'invalid_json', message: error.message }],
      warnings: []
    };
  }
}

export function validateAllRoots(rootsDir, options = {}) {
  const files = fs.readdirSync(rootsDir).filter(file => file.endsWith('.json')).sort();
  const duplicateWords = new Map();
  const results = [];

  for (const file of files) {
    const filePath = path.join(rootsDir, file);
    const result = validateRootFile(filePath, options);

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (Array.isArray(data.derivatives)) {
        for (const deriv of data.derivatives) {
          if (!deriv || typeof deriv.word !== 'string') continue;
          const key = normalizeWord(deriv.word);
          if (!key) continue;
          const entries = duplicateWords.get(key) || [];
          entries.push(file);
          duplicateWords.set(key, entries);
        }
      }
    } catch {
      // Parse errors are already reported by validateRootFile.
    }

    results.push({ file, ...result });
  }

  const duplicateDerivativeGroups = [];
  for (const [word, filesWithWord] of duplicateWords.entries()) {
    const uniqueFiles = Array.from(new Set(filesWithWord));
    if (uniqueFiles.length < 2) continue;
    duplicateDerivativeGroups.push({ word, files: uniqueFiles });
  }

  return { results, summary: { duplicateDerivativeGroups } };
}
