import express from 'express';
import OpenAI from 'openai';

const router = express.Router();

const SYSTEM = `You are Salsa CI assistant. Help build salsa-ci.yml config for Debian packaging CI on Salsa.
Keep you messages short and to the point. Repo: https://salsa.debian.org/salsa-ci-team/pipeline`;

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || '',
});

router.post('/', async (req, res) => {
  const { messages } = req.body;
  if (!process.env.OPENROUTER_API_KEY)
    return res.status(500).json({ error: 'OpenRouter api key is not set!' });

  res.setHeader('Content-Type', 'text/plain');

  const stream = await openai.chat.completions.create({
    model: process.env.OPENROUTER_MODEL || 'x-ai/grok-4.1-fast',
    messages: [{ role: 'system', content: SYSTEM }, ...messages],
    stream: true,
  });

  for await (const chunk of stream) {
    res.write(chunk.choices[0]?.delta?.content || '');
  }
  res.end();
});

export default router;
