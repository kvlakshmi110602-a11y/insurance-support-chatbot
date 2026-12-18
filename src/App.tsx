import React from 'react';
import { ChatWindow } from './components/ChatWindow';

/**
 * Insurance Support Chatbot — React + TypeScript UI.
 * Rule-based sample assistant (no external AI service, no API keys):
 * the Node.js REST API matches intents against fictional sample
 * policy/claim data. The zero-install demo of this same UI is
 * served from public/index.html by server/server.js.
 */
export default function App() {
  return (
    <main>
      <h1>
        Insurance Support <span className="accent">Chatbot</span>
      </h1>
      <p>
        Rule-based sample assistant for claim status, premiums, coverage, and documents.
        Fictional sample data only — no real accounts, no external AI service.
      </p>
      <ChatWindow />
      <p>Demo by Venkata Lakshmi Kothapalli, Full Stack Developer.</p>
    </main>
  );
}
