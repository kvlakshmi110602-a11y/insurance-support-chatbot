'use strict';

/**
 * Rule-based insurance support chatbot logic.
 *
 * This is a portfolio/sample project: every policy, claim, premium and
 * person below is fictional sample data. There is no external AI service,
 * no API key, and no real customer or employer data. The same pure
 * functions power the Node.js REST API and the automated tests, so the
 * matching behaviour can be verified without a browser.
 */

const SAMPLE_CLAIMS = [
  { id: 'CLM-1001', type: 'Life Insurance', status: 'In Review', updated: 'Dec 12, 2026', nextStep: 'A claims reviewer is checking the submitted documents.' },
  { id: 'CLM-1002', type: 'Disability', status: 'Approved', updated: 'Dec 10, 2026', nextStep: 'Payment is scheduled in the sample timeline.' },
  { id: 'CLM-1003', type: 'Annuity', status: 'Pending Documents', updated: 'Dec 9, 2026', nextStep: 'A signed sample form is still needed.' },
];

const SAMPLE_POLICY = {
  id: 'POL-SAMPLE-01',
  type: 'Term Life (sample)',
  premium: '$42.50 / month (sample)',
  nextDue: 'Jan 5, 2027 (sample date)',
  coverage: '$250,000 sample coverage amount',
};

const INTENTS = [
  {
    name: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'],
    reply: () => 'Hello! I can help with sample claim status, premiums, coverage, required documents, beneficiaries, or connecting you with a support agent. Try one of the suggested questions below.',
    suggestions: ['What is the status of CLM-1001?', 'When is my premium due?', 'How do I file a claim?'],
  },
  {
    name: 'claim_status',
    keywords: ['claim status', 'status of', 'track claim', 'where is my claim', 'claim update', 'clm-'],
    reply: (message) => {
      const match = message.toUpperCase().match(/CLM-\d{4}/);
      if (!match) {
        return 'I can look up a sample claim if you share its ID, for example CLM-1001, CLM-1002, or CLM-1003.';
      }
      const claim = SAMPLE_CLAIMS.find((c) => c.id === match[0]);
      if (!claim) {
        return `I could not find sample claim ${match[0]}. Try CLM-1001, CLM-1002, or CLM-1003 — this demo only knows fictional sample claims.`;
      }
      return `Sample claim ${claim.id} (${claim.type}) is ${claim.status}, last updated ${claim.updated}. Next step: ${claim.nextStep}`;
    },
    suggestions: ['What documents do I need?', 'How do I file a claim?', 'Talk to an agent'],
  },
  {
    name: 'file_claim',
    keywords: ['file a claim', 'submit a claim', 'start a claim', 'new claim', 'make a claim'],
    reply: () => 'To file a claim in this sample flow: 1) choose the claim type, 2) complete the claim form, 3) upload supporting documents, and 4) save the confirmation ID so you can track status. In a real product this step would hand off to a secure, authenticated claims form.',
    suggestions: ['What documents do I need?', 'What is the status of CLM-1003?', 'Talk to an agent'],
  },
  {
    name: 'premium',
    keywords: ['premium', 'payment due', 'bill', 'pay', 'due date', 'monthly cost'],
    reply: () => `For sample policy ${SAMPLE_POLICY.id}, the premium is ${SAMPLE_POLICY.premium} and the next sample due date is ${SAMPLE_POLICY.nextDue}. This demo never collects payment details.`,
    suggestions: ['What does my policy cover?', 'What is the status of CLM-1002?', 'Talk to an agent'],
  },
  {
    name: 'coverage',
    keywords: ['coverage', 'cover', 'benefit amount', 'policy details', 'what does my policy'],
    reply: () => `Sample policy ${SAMPLE_POLICY.id} is a ${SAMPLE_POLICY.type} policy with ${SAMPLE_POLICY.coverage}. Always check the real policy documents for actual terms, exclusions, and riders.`,
    suggestions: ['When is my premium due?', 'How do I update my beneficiary?', 'What documents do I need?'],
  },
  {
    name: 'documents',
    keywords: ['document', 'documents', 'upload', 'paperwork', 'proof', 'form'],
    reply: () => 'Typical sample supporting documents include a completed claim form, proof of identity, and any records related to the claim type. Uploads in a real product should be virus-scanned, size-limited, and stored in a secure document service — never attached to a chat transcript.',
    suggestions: ['How do I file a claim?', 'What is the status of CLM-1003?', 'Talk to an agent'],
  },
  {
    name: 'beneficiary',
    keywords: ['beneficiary', 'beneficiaries', 'update beneficiary', 'change beneficiary'],
    reply: () => 'Beneficiary changes are sensitive, so a real product should require sign-in plus identity verification before showing or editing beneficiary details. This sample bot only explains the process and never asks for personal details.',
    suggestions: ['What does my policy cover?', 'Talk to an agent', 'When is my premium due?'],
  },
  {
    name: 'agent',
    keywords: ['agent', 'human', 'representative', 'talk to', 'call', 'phone', 'escalate'],
    reply: () => 'I can hand this conversation to a support agent in a real product, including the topic you selected so you do not have to repeat yourself. For this sample, no real call or ticket is created.',
    suggestions: ['What is the status of CLM-1001?', 'When is my premium due?', 'How do I file a claim?'],
  },
];

const FALLBACK = {
  name: 'fallback',
  reply: 'I am a rule-based sample bot, so I only understand a few insurance topics: claim status (try CLM-1001), filing a claim, premiums, coverage, documents, beneficiaries, and talking to an agent. Could you rephrase using one of those topics?',
  suggestions: ['What is the status of CLM-1001?', 'When is my premium due?', 'How do I file a claim?'],
};

const SUGGESTED_QUESTIONS = [
  'What is the status of CLM-1001?',
  'When is my premium due?',
  'How do I file a claim?',
  'What documents do I need?',
  'Talk to an agent',
];

function normalize(text) {
  return String(text || '').toLowerCase().trim().replace(/\s+/g, ' ');
}

/** Score every intent by keyword hits; longer phrases count more. */
function matchIntent(message) {
  const text = normalize(message);
  let best = null;
  for (const intent of INTENTS) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (text.includes(keyword)) score += keyword.includes(' ') ? 2 : 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { intent, score };
  }
  return best;
}

function validateMessage(message) {
  if (typeof message !== 'string' || !message.trim()) {
    return 'Please type a question first.';
  }
  if (message.length > 500) {
    return 'Please keep your question under 500 characters.';
  }
  return null;
}

/** Main entry point used by the REST API. Returns a plain JSON-safe object. */
function answer(message) {
  const error = validateMessage(message);
  if (error) return { intent: 'invalid', reply: error, suggestions: SUGGESTED_QUESTIONS, confidence: 0 };

  const matched = matchIntent(message);
  if (!matched) {
    return { intent: FALLBACK.name, reply: FALLBACK.reply, suggestions: FALLBACK.suggestions, confidence: 0 };
  }
  return {
    intent: matched.intent.name,
    reply: matched.intent.reply(message),
    suggestions: matched.intent.suggestions,
    confidence: Math.min(1, matched.score / 3),
  };
}

module.exports = { SAMPLE_CLAIMS, SAMPLE_POLICY, SUGGESTED_QUESTIONS, answer, matchIntent, validateMessage };
