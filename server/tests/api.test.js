import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

test('GET /api/health returns service status ok', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'SAHULAT API');
  } finally {
    server.close();
  }
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/bookings/my' },
      { method: 'GET', path: '/api/wallet' },
      { method: 'GET', path: '/api/providers/me/dashboard' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401, `${ep.method} ${ep.path} should return 401`);
    }
  } finally {
    server.close();
  }
});

test('Unknown API route returns 404 JSON response', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/non-existent-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.match(body.message, /Route not found/);
  } finally {
    server.close();
  }
});

test('POST /api/auth/register validates missing required fields before DB call', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'only@email.com' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.message, /required/i);
  } finally {
    server.close();
  }
});
