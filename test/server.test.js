import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../src/database.js';
import { createApp } from '../src/server.js';

let data, db, server, base;
before(async () => {
  data = mkdtempSync(join(tmpdir(), 'game-core-'));
  db = openDatabase(data);
  server = createApp({ db, version: 'test' });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  server.closeAllConnections();
  db.close();
  rmSync(data, { recursive: true, force: true });
});

test('health check', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, version: 'test' });
});

test('games', async () => {
  const res = await fetch(`${base}/v1/games?x=1`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.deepEqual((await res.json()).games.map(game => game.id), ['highground', 'corefactory']);
});

test('HEAD has no body', async () => {
  const res = await fetch(`${base}/v1/games`, { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '');
});

test('unknown paths and methods', async () => {
  for (const path of ['/', '/v1', '/v2/games', '/v1/games/', '/%', '//x', '/src/main.js']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 404, path);
    assert.deepEqual(await res.json(), { error: 'unknown' });
  }
  const res = await fetch(`${base}/v1/games`, { method: 'POST', body: '{}' });
  assert.equal(res.status, 405);
});

test('every path is documented', () => {
  const docs = readFileSync(join(import.meta.dirname, '../docs/API.md'), 'utf8');
  const source = readFileSync(join(import.meta.dirname, '../src/server.js'), 'utf8');
  const routes = [...source.matchAll(/\['([A-Z]+ \/[^']*)'/g)].map(match => match[1]);
  assert.ok(routes.length > 0);
  for (const route of routes) assert.ok(docs.includes(`\`${route}\``), `${route} is missing in docs/API.md`);
});
