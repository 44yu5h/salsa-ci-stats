import express from 'express';
import OpenAI from 'openai';
import { init, search } from '../../services/searchRepoService.js';

const router = express.Router();

const SYSTEM = `You are Salsa CI assistant. Help build debian/salsa-ci.yml config for Debian packaging CI on Salsa.
Keep your messages short and to the point and in markdown. Always use language tags in code blocks (e.g. \`\`\`yaml, \`\`\`bash).
Repo: https://salsa.debian.org/salsa-ci-team/pipeline`;

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || '',
});

// Init repo for search
init();

router.post('/', async (req, res) => {
  const { messages } = req.body;
  if (!process.env.OPENROUTER_API_KEY)
    return res.status(500).json({ error: 'OpenRouter api key is not set!' });

  // Get last user message for search
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  const context = lastUserMsg ? search(lastUserMsg.content) : '';

  // Keep only last 10 messages (5 back&forths)
  const recentMessages = messages.slice(-10);

  res.setHeader('Content-Type', 'text/plain');

  const systemWithContext = context
    ? `${SYSTEM}\n\n<context>\n${context}\n</context>`
    : SYSTEM;

  const stream = await openai.chat.completions.create({
    model: process.env.OPENROUTER_MODEL || 'x-ai/grok-4.1-fast',
    messages: [
      { role: 'system', content: systemWithContext },
      ...recentMessages,
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    res.write(chunk.choices[0]?.delta?.content || '');
  }
  res.end();
});

export default router;
