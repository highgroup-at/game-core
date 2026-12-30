// Starts game-core. Settings come from the environment, see DEVELOPMENT.md.
import { join } from 'node:path';
import { openDatabase } from './database.js';
import { createApp } from './server.js';

const port = Number(process.env.PORT) || 8080;
const host = process.env.HOST || '127.0.0.1';
const data = process.env.GAME_CORE_DATA || join(import.meta.dirname, '..', 'data');

// A data folder that is missing, read-only or damaged stops the start instead of losing data later.
const db = openDatabase(data);
const server = createApp({ db, version: process.env.GAME_CORE_VERSION || 'dev' });
server.listen(port, host, () => console.log(`game-core on http://${host}:${port}`));

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    server.close(() => { db.close(); process.exit(0); });
    server.closeIdleConnections();
    setTimeout(() => process.exit(1), 8000).unref();
  });
}
