'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { answer, matchIntent, validateMessage } = require('../lib/chatbot');

test('greets the user and offers suggested questions', () => {
  const result = answer('Hello there');
  assert.equal(result.intent, 'greeting');
  assert.ok(result.suggestions.length > 0);
});

test('looks up a known sample claim by ID', () => {
  const result = answer('What is the status of CLM-1001?');
  assert.equal(result.intent, 'claim_status');
  assert.match(result.reply, /In Review/);
});

test('handles an unknown sample claim ID honestly', () => {
  const result = answer('status of CLM-9999');
  assert.equal(result.intent, 'claim_status');
  assert.match(result.reply, /could not find/i);
});

test('answers premium questions from sample policy data', () => {
  const result = answer('When is my premium due?');
  assert.equal(result.intent, 'premium');
  assert.match(result.reply, /sample/i);
});

test('explains how to file a claim', () => {
  assert.equal(answer('How do I file a claim?').intent, 'file_claim');
});

test('escalates to an agent on request', () => {
  assert.equal(answer('I want to talk to a human agent').intent, 'agent');
});

test('falls back gracefully for off-topic questions', () => {
  const result = answer('What is the weather tomorrow?');
  assert.equal(result.intent, 'fallback');
  assert.equal(result.confidence, 0);
});

test('rejects empty and over-long messages', () => {
  assert.ok(validateMessage('   '));
  assert.ok(validateMessage('x'.repeat(501)));
  assert.equal(answer('').intent, 'invalid');
});

test('matchIntent prefers specific phrases over generic words', () => {
  const matched = matchIntent('What documents do I need to file a claim?');
  assert.ok(['documents', 'file_claim'].includes(matched.intent.name));
  assert.ok(matched.score >= 2);
});
