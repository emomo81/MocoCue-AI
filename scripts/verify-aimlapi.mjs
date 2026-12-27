import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import OpenAI from 'openai';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });

const apiKey = process.env.AIMLAPI_API_KEY;
if (!apiKey) {
  console.error('AIMLAPI_API_KEY missing from .env');
  process.exit(1);
}

const client = new OpenAI({ apiKey, baseURL: 'https://api.aimlapi.com/v1', maxRetries: 0 });

try {
  const response = await client.chat.completions.create({
    model: process.argv[2] || 'alibaba/qwen3.7-max',
    messages: [{ role: 'user', content: 'Say hello' }],
    max_tokens: 16,
  });
  console.log(JSON.stringify(response, null, 2));
} catch (error) {
  console.error(error.message);
  if (error.error) console.error(JSON.stringify(error.error, null, 2));
  process.exitCode = 1;
}
