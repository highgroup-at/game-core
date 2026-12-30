// SQLite in one file. The schema is the ordered list of files in migrations/.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS = join(import.meta.dirname, 'migrations');

export function openDatabase(folder, migrations = MIGRATIONS) {
  mkdirSync(folder, { recursive: true });
  const db = new DatabaseSync(join(folder, 'game-core.db'));
  try {
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
    migrate(db, migrations);
  } catch (error) {
    db.close();
    throw error;
  }
  return db;
}

// Applies every file that is newer than the database, each one completely or not at all.
function migrate(db, folder) {
  const files = readdirSync(folder).filter(name => name.endsWith('.sql')).sort();
  files.forEach((name, index) => {
    if (Number(name.slice(0, 4)) !== index + 1) throw new Error(`migrations must be numbered without gaps: ${name}`);
  });
  const current = db.prepare('PRAGMA user_version').get().user_version;
  // An older release must not write to a schema it does not know, for example after a rollback.
  if (current > files.length) throw new Error(`database has schema ${current}, this release only knows ${files.length}`);
  for (let version = current + 1; version <= files.length; version++) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(readFileSync(join(folder, files[version - 1]), 'utf8'));
      db.exec(`PRAGMA user_version = ${version}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}
