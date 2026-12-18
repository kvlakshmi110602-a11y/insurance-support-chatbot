'use strict';

/**
 * Zero-dependency Node.js server (built-in `http` only).
 * Serves the accessible demo chat page and a small REST API:
 *   GET  /api/health          -> { status: "ok" }
 *   GET  /api/faqs            -> suggested questions + sample claim IDs
 *   POST /api/chat { message } -> { intent, reply, suggestions, confidence }
 *
 * Run:  node server/server.js   then open http://localhost:3002
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { answer, SUGGESTED_QUESTIONS, SAMPLE_CLAIMS } = require('../lib/chatbot');

const PORT = process.env.PORT || 3002;
const INDEX = path.join(__dirname, '..', 'public', 'index.html');

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(payload);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/') {
    fs.readFile(INDEX, 'utf8', (err, html) => {
      if (err) return sendJson(res, 500, { error: 'Demo page unavailable' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', sampleDataOnly: true });
  }

  if (req.method === 'GET' && url.pathname === '/api/faqs') {
    return sendJson(res, 200, {
      suggestedQuestions: SUGGESTED_QUESTIONS,
      sampleClaimIds: SAMPLE_CLAIMS.map((c) => c.id),
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/chat') {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 4096) req.destroy(); // basic payload guard
    });
    req.on('end', () => {
      let body;
      try {
        body = JSON.parse(raw || '{}');
      } catch {
        return sendJson(res, 400, { error: 'Request body must be valid JSON.' });
      }
      const result = answer(body.message);
      const status = result.intent === 'invalid' ? 400 : 200;
      return sendJson(res, status, result);
    });
    return;
  }

  return sendJson(res, 404, { error: 'Not found' });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Insurance Support Chatbot demo: http://localhost:${PORT}`);
  });
}

module.exports = server;
