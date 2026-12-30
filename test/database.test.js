import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../src/database.js';

function folder(t) {
  const path = mkdtempSync(join(tmpdir(), 'game-core-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
const schema = db => db.prepare('PRAGMA user_version').get().user_version;

test('data survives closing and opening again', t => {
  const data = folder(t);
  let db = openDatabase(data);
  db.exec("INSERT INTO games VALUES ('third', 'Third', 'https://example.org')");
  db.close();
  db = openDatabase(data);
  assert.equal(db.prepare('SELECT count(*) AS n FROM games').get().n, 3);
  db.close();
});

test('new migrations are applied once, a failing one leaves nothing behind', t => {
  const data = folder(t), migrations = join(folder(t), 'migrations');
  mkdirSync(migrations);
  writeFileSync(join(migrations, '0001_a.sql'), 'CREATE TABLE a (x INTEGER);');
  openDatabase(data, migrations).close();
  writeFileSync(join(migrations, '0002_b.sql'), 'CREATE TABLE b (x INTEGER); CREATE TABLE a (x INTEGER);');
  assert.throws(() => openDatabase(data, migrations), /already exists/);
  writeFileSync(join(migrations, '0002_b.sql'), 'CREATE TABLE b (x INTEGER);');
  const db = openDatabase(data, migrations);
  assert.equal(schema(db), 2);
  db.close();
});

test('a database of a newer release is refused', t => {
  const data = folder(t);
  const db = openDatabase(data);
  db.exec('PRAGMA user_version = 999');
  db.close();
  assert.throws(() => openDatabase(data), /only knows/);
});

test('gaps in the migration numbers are refused', t => {
  const migrations = folder(t);
  writeFileSync(join(migrations, '0002_b.sql'), 'CREATE TABLE b (x INTEGER);');
  assert.throws(() => openDatabase(folder(t), migrations), /without gaps/);
});
