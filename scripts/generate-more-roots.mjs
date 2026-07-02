import fs from 'fs/promises';
import path from 'path';

// This script uses OpenAI to automatically generate high-quality root data.
// Run this with: OPENAI_API_KEY=your_key_here node scripts/generate-more-roots.mjs

const ROOTS_TO_GENERATE = [
  "aud, audi (hear)", "bene (good)", "bio (life)", "chron (time)", 
  "dict (speak)", "duc, duct (lead)", "fac, fic (make, do)", "gen (birth, produce)", 
  "geo (earth)", "graph, gram (write)", "jur, jus (law)", "log, logue (word, thought)",
  "luc, lum (light)", "man, manu (hand)", "mis, mit (send)", "mort (death)",
  "omni (all)", "path (feeling, disease)", "phil (love)", "phon (sound)",
  "port (carry)", "scrib, script (write)", "sens, sent (feel)", "spec, spect (look)",
  "terr (earth)", "tract (pull)", "vac (empty)", "vid, vis (see)", 
  "vit, viv (life)", "voc, vok (call)"
];

const SYSTEM_PROMPT = `
You are a master etymologist. I will give you a Latin/Greek root.
You must output a JSON object strictly matching this schema, no markdown, no other text:
{
  "root": "the root variants (e.g., 'aud, audi')",
  "meaning": "English meaning (Chinese meaning)",
  "origin": "Latin/Greek origin word",
  "derivatives": [
    {
      "word": "an english word using this root",
      "breakdown": [
        { "text": "prefix/root/suffix", "type": "prefix|root|suffix", "meaning": "meaning of this part" }
      ],
      "meaning": "English meaning (Chinese meaning)"
    }
  ]
}
Rules for derivatives:
1. Provide exactly 4 high-frequency derivatives.
2. The breakdown MUST concatenate exactly to form the word.
3. Keep meanings extremely concise.
`;

async function main() {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.error("❌ Error: OPENAI_API_KEY environment variable is required.");
    console.error("Usage: OPENAI_API_KEY=sk-... node scripts/generate-more-roots.mjs");
    process.exit(1);
  }

  const outputDir = path.join(process.cwd(), 'src/data/roots');
  await fs.mkdir(outputDir, { recursive: true });

  console.log(`🚀 Starting to generate ${ROOTS_TO_GENERATE.length} roots...`);

  for (const rootQuery of ROOTS_TO_GENERATE) {
    try {
      // Extract main root for filename (e.g., "aud, audi (hear)" -> "aud")
      const fileBaseName = rootQuery.split(',')[0].split(' ')[0].toLowerCase().trim();
      const filePath = path.join(outputDir, `${fileBaseName}.json`);

      // Skip if already exists
      try {
        await fs.access(filePath);
        console.log(`⏭️  Skipping ${fileBaseName}, already exists.`);
        continue;
      } catch (e) {
        // File doesn't exist, proceed
      }

      console.log(`🧠 Generating data for: ${rootQuery}...`);

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini", // fast and cheap
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: rootQuery }
          ],
          response_format: { type: "json_object" }
        })
      });

      if (!response.ok) {
        console.error(`Failed API call for ${rootQuery}:`, await response.text());
        continue;
      }

      const data = await response.json();
      const jsonContent = data.choices[0].message.content;

      await fs.writeFile(filePath, jsonContent, 'utf-8');
      console.log(`✅ Saved ${fileBaseName}.json`);

      // Sleep to avoid rate limits
      await new Promise(r => setTimeout(r, 1000));
    } catch (err) {
      console.error(`❌ Error processing ${rootQuery}:`, err);
    }
  }
  
  console.log("🎉 All done! Run 'npm run build' to generate the new SSG pages.");
}

main();
