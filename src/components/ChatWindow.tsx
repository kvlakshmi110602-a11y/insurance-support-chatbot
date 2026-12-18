import React, { useEffect, useRef, useState } from 'react';
import type { ChatMessage, ChatResponse } from '../types';

const STARTER_SUGGESTIONS = [
  'What is the status of CLM-1001?',
  'When is my premium due?',
  'How do I file a claim?',
  'What documents do I need?',
  'Talk to an agent',
];

/**
 * Accessible chat window: the message log is an aria-live region so screen
 * readers announce new replies, every control is labelled, suggested
 * questions are real buttons, and focus returns to the input after sending.
 */
export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', text: 'Hello! Ask me about a sample claim (try CLM-1001), premiums, coverage, or documents.' },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(STARTER_SUGGESTIONS);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, typing]);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || typing) return;
    setMessages((prev) => [...prev, { id: nextId.current++, role: 'user', text: message }]);
    setDraft('');
    setTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = (await res.json()) as ChatResponse;
      setMessages((prev) => [...prev, { id: nextId.current++, role: 'assistant', text: data.reply }]);
      setSuggestions(data.suggestions ?? []);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: 'assistant', text: 'I could not reach the sample chat service. Please try again.' },
      ]);
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  }

  return (
    <section aria-label="Insurance support chat">
      <div ref={logRef} role="log" aria-live="polite" aria-label="Chat messages" className="chat-log">
        {messages.map((m) => (
          <p key={m.id} className={`msg ${m.role}`}>
            <span className="who">{m.role === 'user' ? 'You' : 'Assistant'}</span>
            {m.text}
          </p>
        ))}
        {typing && <p className="msg assistant typing">Assistant is typing…</p>}
      </div>

      <div aria-label="Suggested questions">
        {suggestions.map((q) => (
          <button key={q} type="button" className="chip" onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <label htmlFor="chat-message">Ask a question</label>
        <input
          id="chat-message"
          ref={inputRef}
          value={draft}
          maxLength={500}
          autoComplete="off"
          placeholder="e.g. What is the status of CLM-1001?"
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" disabled={typing}>
          Send
        </button>
      </form>
    </section>
  );
}
