# Insurance Support Chatbot

An accessible, full-stack sample project by **Venkata Lakshmi Kothapalli** (Full Stack Developer) that models an insurance customer-support chat with **fictional sample data only** — no real customer, employer, or proprietary data, and no external AI service or API keys. The bot is rule-based: it matches intents and keywords against sample policy/claim data and says so honestly when it does not understand.

![Architecture diagram](docs/architecture.svg)

## Features
- Chat UI with message log, typing indicator, and suggested-question chips that update after every answer
- Intents: greeting, claim status (with sample claim ID lookup, e.g. `CLM-1001`), file a claim, premium due, coverage, required documents, beneficiary changes, talk to an agent
- Graceful fallback that lists what the bot can help with instead of pretending to be a general AI
- Accessible chat (WCAG): `role="log"` with `aria-live="polite"` so replies are announced, labelled input, real buttons for suggestions, visible focus, status conveyed in text — never color-only
- REST API with input validation (empty / over-500-character messages rejected) and a payload-size guard
- Shared chatbot logic (`lib/chatbot.js`) used by the API and covered by tests

## Tech stack
React.js, TypeScript, JavaScript (ES6+), HTML5, CSS3, Node.js (built-in `http` REST API), REST APIs, WCAG accessibility. Tests use Node's built-in test runner; the same logic is structured for Jest / React Testing Library in a larger app.

## Architecture / flowchart
```mermaid
flowchart LR
  A[React + TypeScript chat UI<br/>aria-live log · chips · typing indicator] -->|POST /api/chat| B[Node.js REST API]
  B --> C[Chatbot logic<br/>intent match · claim lookup · fallback]
  C --> D[(Fictional sample<br/>policy + claims)]
  C --> E[Automated tests]
  C -->|reply + suggestions| A
```

## Run it (zero install)
```bash
node server/server.js
# open http://localhost:3002
```
The Node server serves a demo page (`public/index.html`) plus the API, so it runs with no dependencies. The React/TypeScript source for the same UI lives in `src/` (`App.tsx`, `components/ChatWindow.tsx`, `types.ts`).

Try: “What is the status of CLM-1001?”, “When is my premium due?”, “How do I file a claim?”, “Talk to an agent”.

## API
- `POST /api/chat` — `{ "message": "status of CLM-1002" }` → `{ intent, reply, suggestions, confidence }`
- `GET /api/faqs` — suggested questions and sample claim IDs
- `GET /api/health` — `{ status: "ok", sampleDataOnly: true }`

## Tests
```bash
npm test   # node --test tests/chatbot.test.js
```
Covers greeting, known/unknown claim lookup, premium answers, filing a claim, agent escalation, fallback, input validation, and intent scoring.

## What this demonstrates
Component-based React UI with TypeScript types, REST API design, intent-matching logic shared between server and tests, accessible live-region chat patterns, and honest guardrails for a support bot (sample-data labelling, no payment/personal-data collection, clear escalation path) — patterns used in enterprise finance/insurance web applications.
