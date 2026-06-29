import fs from 'fs/promises';
import path from 'path';

// This script runs LOCALLY by the developer (you) to populate the database.
// It is NOT run by the end-user (children), keeping the app free and safe.

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ''; // 必须在环境变量中提供
const BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.siliconflow.cn/v1';

if (!OPENAI_API_KEY) {
  console.error("Error: OPENAI_API_KEY environment variable is missing.");
  process.exit(1);
}

async function generateRootData(rootName) {
  if (!OPENAI_API_KEY) {
    console.error("❌ 错误: 请先设置环境变量 OPENAI_API_KEY");
    console.error("例如: export OPENAI_API_KEY='sk-xxxxxx'");
    process.exit(1);
  }

  console.log(`🚀 正在呼叫 AI 空间站，请求生成星球: [${rootName}]...`);

  const prompt = `
你是一个专为中国中学生设计的英语词源学专家。请为英语词根 "${rootName}" 生成详细的教学数据。
必须返回**纯 JSON 格式**（不要任何 Markdown 标记，不要输出 \`\`\`json）。

JSON 结构要求如下：
{
  "id": "${rootName}",
  "root": "${rootName}",
  "meaning": ["这里填该词根的核心中文含义，比如 '看'"],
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
`;

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-ai/DeepSeek-V3',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message);
    }

    const content = data.choices[0].message.content.trim();
    // 简单的清理，防止大模型抽风加上 markdown
    const jsonStr = content.replace(/^```json/i, '').replace(/```$/, '').trim();
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("❌ 生成失败:", error.message);
    process.exit(1);
  }
}

async function main() {
  const rootArg = process.argv[2];
  if (!rootArg) {
    console.log("👉 用法: node scripts/build-planet.mjs <词根>");
    console.log("   例如: node scripts/build-planet.mjs port");
    process.exit(1);
  }

  const rootName = rootArg.toLowerCase();
  const rootData = await generateRootData(rootName);

  const outputPath = path.join(process.cwd(), 'src', 'data', 'roots', `${rootName}.json`);
  await fs.writeFile(outputPath, JSON.stringify(rootData, null, 2), 'utf-8');

  console.log(`✅ 星球建造成功！已保存至: ${outputPath}`);
  console.log(`立刻运行 npm run dev 并访问 http://localhost:3000/?q=${rootName} 预览吧！`);
}

main();
