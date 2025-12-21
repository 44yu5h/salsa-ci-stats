import type { ChatModelAdapter } from '@assistant-ui/react';

import { API_URL } from './api';

export const ChatApiAdapter: ChatModelAdapter = {
  async *run({ messages, abortSignal }) {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content
            .map((c) => (c.type === 'text' ? c.text : ''))
            .join(''),
        })),
      }),
      signal: abortSignal,
    });

    const reader = res.body?.getReader();
    if (!reader) throw new Error('No response');

    const decoder = new TextDecoder();
    let text = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value);
      yield { content: [{ type: 'text', text }] };
    }
  },
};
