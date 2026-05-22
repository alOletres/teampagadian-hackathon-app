import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { ChatMessage } from '@/shared/types/api';

const PROMPT_CHIPS = [
  'How much did I earn from US clients this quarter?',
  "Who's my biggest client?",
  "What's my tax estimate for this quarter?",
  'How much have I saved vs PayPal this year?',
] as const;

export { PROMPT_CHIPS };

export function useChat() {
  const { session } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);

  const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

  const sendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setStreaming(true);

    const assistantId = (Date.now() + 1).toString();
    let accumulated = '';

    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: 'assistant', content: '', createdAt: new Date().toISOString() },
    ]);

    try {
      const response = await fetch(`${apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ message: content, history: messages }),
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        accumulated += decoder.decode(value, { stream: true });

        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m)),
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: 'Sorry, something went wrong.' } : m,
        ),
      );
    } finally {
      setStreaming(false);
    }
  };

  const clearHistory = () => setMessages([]);

  return { messages, sendMessage, streaming, clearHistory };
}
