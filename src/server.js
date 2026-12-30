// HTTP server: health check and the versioned API. Every path of the API is listed in docs/API.md.
import { createServer } from 'node:http';

export function createApp({ db, version }) {
  const listGames = db.prepare('SELECT id, name, url FROM games ORDER BY rowid');
  const ping = db.prepare('SELECT 1 FROM games LIMIT 1');

  // "METHOD /path" -> function that returns the answer as an object
  const routes = new Map([
    ['GET /healthz', () => { ping.get(); return { ok: true, version }; }],
    ['GET /v1/games', () => ({ games: listGames.all() })],
  ]);
  const paths = new Set([...routes.keys()].map(key => key.slice(key.indexOf(' ') + 1)));

  const server = createServer(async (req, res) => {
    const reply = (status, body) => {
      const text = JSON.stringify(body);
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'content-length': Buffer.byteLength(text),
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      }).end(req.method === 'HEAD' ? undefined : text);
    };
    req.resume(); // no route reads a body yet
    try {
      const path = req.url.split('?', 1)[0];
      const method = req.method === 'HEAD' ? 'GET' : req.method;
      const route = routes.get(`${method} ${path}`);
      if (route) reply(200, await route(req));
      else if (paths.has(path)) reply(405, { error: 'method' });
      else reply(404, { error: 'unknown' });
    } catch (error) {
      console.error(error);
      if (!res.headersSent) reply(500, { error: 'failed' });
      else res.destroy();
    }
  });
  server.requestTimeout = 30000;
  server.maxConnections = 400;
  return server;
}
