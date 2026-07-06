import fs from 'fs/promises';
import path from 'path';
import { cleanModelJson, validateRootData } from './lib/root-validation.mjs';

// This script runs LOCALLY by the developer (you) to populate the database.
// It is NOT run by the end-user (children), keeping the app free and safe.

const BASE_URL = normalizeBaseUrl(process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1');
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const TEMPERATURE = numberEnv('OPENAI_TEMPERATURE', 0.2, { min: 0 });
const TIMEOUT_MS = numberEnv('OPENAI_TIMEOUT_MS', 60000, { min: 1000, integer: true });
const MAX_RETRIES = numberEnv('OPENAI_MAX_RETRIES', 5, { min: 1, integer: true });
const RETRY_BASE_MS = numberEnv('OPENAI_RETRY_BASE_MS', 1000, { min: 0, integer: true });
const RATE_LIMIT_MS = numberEnv('OPENAI_RATE_LIMIT_MS', 1000, { min: 0, integer: true });
const OUTPUT_DIR = process.env.ROOT_OUTPUT_DIR || path.join(process.cwd(), 'src', 'data', 'roots');
const OPENAI_API_KEY = resolveApiKey();

if (!OPENAI_API_KEY) {
  console.error('Error: OPENAI_API_KEY or OPENAI_API_KEY_B64 environment variable is missing.');
  process.exit(1);
}

function normalizeBaseUrl(value) {
  const trimmed = value.replace(/\/+$/, '');
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
}

function numberEnv(name, fallback, options = {}) {
  const raw = process.env[name];
  const value = raw === undefined || raw === '' ? fallback : Number(raw);
  if (!Number.isFinite(value)) {
    console.error(`Error: ${name} must be a finite number.`);
    process.exit(1);
  }
  if (options.integer && !Number.isInteger(value)) {
    console.error(`Error: ${name} must be an integer.`);
    process.exit(1);
  }
  if (options.min !== undefined && value < options.min) {
    console.error(`Error: ${name} must be >= ${options.min}.`);
    process.exit(1);
  }
  return value;
}

function resolveApiKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY.trim();
  if (!process.env.OPENAI_API_KEY_B64) return '';

  try {
    return Buffer.from(process.env.OPENAI_API_KEY_B64.trim(), 'base64').toString('utf8').trim();
  } catch {
    console.error('Error: OPENAI_API_KEY_B64 is not valid base64.');
    process.exit(1);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function retryDelay(attempt, response) {
  const retryAfter = response?.headers?.get('retry-after');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return seconds * 1000;
  }
  return RETRY_BASE_MS * 2 ** attempt + Math.floor(Math.random() * 500);
}

function shouldRetry(status) {
  return [408, 409, 429, 500, 502, 503, 504].includes(status);
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function requestChatCompletion(rootName, prompt) {
  const url = `${BASE_URL}/chat/completions`;
  let lastError;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      console.log(`[${rootName}] API attempt ${attempt + 1}/${MAX_RETRIES} model=${OPENAI_MODEL}`);
      const response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: TEMPERATURE
        })
      });

      const bodyText = await response.text();
      let data;
      try {
        data = JSON.parse(bodyText);
      } catch {
        const preview = bodyText.replace(/\s+/g, ' ').trim().slice(0, 200);
        if (shouldRetry(response.status) && attempt < MAX_RETRIES - 1) {
          const delay = retryDelay(attempt, response);
          console.warn(`[${rootName}] HTTP ${response.status} non-JSON response${preview ? `: ${preview}` : ''}; retrying in ${delay}ms`);
          await sleep(delay);
          continue;
        }
        throw new Error(`API returned non-JSON response: HTTP ${response.status}${preview ? `: ${preview}` : ''}`);
      }

      if (!response.ok || data.error) {
        const message = data.error?.message || `HTTP ${response.status}`;
        if (shouldRetry(response.status) && attempt < MAX_RETRIES - 1) {
          const delay = retryDelay(attempt, response);
          console.warn(`[${rootName}] ${message}; retrying in ${delay}ms`);
          await sleep(delay);
          continue;
        }
        throw new Error(message);
      }

      const content = data.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('API response missing choices[0].message.content.');
      }
      return content;
    } catch (error) {
      lastError = error;
      const retryable = error.name === 'AbortError' || /fetch failed|network|timeout/i.test(error.message);
      if (retryable && attempt < MAX_RETRIES - 1) {
        const delay = retryDelay(attempt);
        console.warn(`[${rootName}] ${error.name === 'AbortError' ? 'request timed out' : error.message}; retrying in ${delay}ms`);
        await sleep(delay);
        continue;
      }
      break;
    }
  }

  throw lastError;
}

async function generateRootData(rootName) {
  console.log(`🚀 正在呼叫 AI 空间站，请求生成星球: [${rootName}]...`);

  const prompt = `
你是一个专为中国中学生设计的英语词源学专家。请为英语词根 "${rootName}" 生成详细的教学数据。
必须返回**纯 JSON 格式**（不要任何 Markdown 标记，不要输出 \`\`\`json）。

JSON 结构要求如下：
{
  "id": "${rootName}",
  "root": "${rootName}",
  "aliases": ["可选：该词根在英语单词中常见的拼写变体，比如 duc 的 duct；没有就省略或填 []"],
  "meaning": ["这里填该词根的核心中文含义，比如 '看'"],
  "origin": "该词根真实可靠的来源，例如 Latin trahere, tractus, meaning to pull or draw",
  "level": "难度级别，如：初中、高中、四六级、托福雅思",
  "ageRange": "建议年龄段，如：12-15岁",
  "story": "写一段简短、生动、有趣的中文介绍，告诉学生这个词根的来源（如拉丁语），以及如何用想象力记住它（100字左右）。",
  "derivatives": [
    {
      "word": "包含该词根的单词",
      "meaning": "该单词的中文意思",
      "breakdown": [
        { "text": "前缀", "meaning": "前缀的中文意思", "type": "prefix" },
        { "text": "${rootName}", "meaning": "词根的意思", "type": "root" },
        { "text": "后缀", "meaning": "后缀的意思，如名词后缀", "type": "suffix" }
      ]
    }
  ]
}

要求：
1. 提供 5-8 个最常见的派生词（derivatives）。
2. breakdown（拆解）必须完全拼写出该单词，例如 construct 的 breakdown 应该是 con + struct，加起来严格等于单词。
3. 请确保数据对中学生友好易懂。
4. meaning、story、derivatives.meaning 必须包含中文，story 必须用中文写。
5. 只选择真实、常见、适合教学的英语单词；不要编造冷僻派生词。
6. 每个 breakdown 必须包含至少一个 { "type": "root" } 部分。
7. breakdown.type 只能使用 "prefix"、"root"、"suffix"、"connector" 四种值；词根部分必须写 "root"，禁止使用 "base"、"stem"、"combining" 等其他类型。
8. 如果真实单词中常用的是变体（如 duc -> duct），请把变体写入 aliases，并在 breakdown 中使用真实拼写。
`;

  const content = await requestChatCompletion(rootName, prompt);
  return JSON.parse(cleanModelJson(content));
}

async function main() {
  const rootArg = process.argv[2];
  if (!rootArg) {
    console.log("👉 用法: node scripts/build-planet.mjs <词根>");
    console.log("   例如: node scripts/build-planet.mjs port");
    process.exit(1);
  }

  const rootName = rootArg.toLowerCase();
  console.log(`[config] baseUrl=${BASE_URL} model=${OPENAI_MODEL} outputDir=${OUTPUT_DIR}`);
  const rootData = await generateRootData(rootName);
  const validation = validateRootData(rootData, { expectedId: rootName, generated: true, strictChinese: true });

  if (validation.errors.length > 0) {
    console.error('❌ 生成数据未通过校验，未写入正式目录。');
    validation.errors.forEach(error => console.error(`- [${error.code}] ${error.message}`));
    if (validation.warnings.length > 0) {
      console.error('Warnings:');
      validation.warnings.forEach(warning => console.error(`- [${warning.code}] ${warning.message}`));
    }
    process.exit(1);
  }

  if (validation.warnings.length > 0) {
    console.warn(`⚠️  校验通过，但有 ${validation.warnings.length} 个提醒：`);
    validation.warnings.slice(0, 10).forEach(warning => console.warn(`- [${warning.code}] ${warning.message}`));
  }

  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const stagingPath = path.join(OUTPUT_DIR, `.${rootName}.${process.pid}.${Date.now()}.json.tmp`);
  const outputPath = path.join(OUTPUT_DIR, `${rootName}.json`);
  await fs.writeFile(stagingPath, JSON.stringify(rootData, null, 2), 'utf-8');
  await fs.rename(stagingPath, outputPath);

  console.log(`✅ 星球建造成功！已保存至: ${outputPath}`);
  console.log(`立刻运行 npm run dev 并访问 http://localhost:3000/?q=${rootName} 预览吧！`);
  if (RATE_LIMIT_MS > 0) await sleep(RATE_LIMIT_MS);
}

main().catch(error => {
  console.error('❌ 生成失败:', error?.message || String(error));
  process.exit(1);
});
