import { DatabaseSync } from 'node:sqlite';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function historyApi(server) {
  let db;
  server.middlewares.use('/api/history', async (req, res) => {
    const fail = code => {
      res.writeHead(code);
      res.end();
    };
    const host = req.headers.host;
    if (
      !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(
        req.socket.remoteAddress
      ) ||
      (req.headers.origin && req.headers.origin !== 'http://' + host) ||
      req.headers['sec-fetch-site'] !== 'same-origin' ||
      req.headers['x-editor'] !== 'workspace'
    )
      return fail(403);
    const id = new URL(req.url, 'http://localhost').searchParams.get('id');
    if (!id || !/^[\da-f-]{36}$/.test(id)) return fail(400);
    try {
      if (!db) {
        db = new DatabaseSync(join(homedir(), '.monaco-speech.sqlite'));
        db.exec(
          'CREATE TABLE IF NOT EXISTS versions (id INTEGER PRIMARY KEY, file TEXT, time INTEGER, content TEXT); CREATE INDEX IF NOT EXISTS by_file ON versions(file,id)'
        );
      }
      if (req.method === 'POST') {
        let body = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 1000000) return fail(413);
        }
        db.prepare('INSERT INTO versions(file,time,content) VALUES(?,?,?)').run(
          id,
          Date.now(),
          body
        );
        db.prepare(
          'DELETE FROM versions WHERE file=? AND id NOT IN (SELECT id FROM versions WHERE file=? ORDER BY id DESC LIMIT 20)'
        ).run(id, id);
      } else if (req.method !== 'GET') return fail(405);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      });
      res.end(
        JSON.stringify(
          db
            .prepare(
              'SELECT time,content FROM versions WHERE file=? ORDER BY id DESC'
            )
            .all(id)
        )
      );
    } catch {
      return fail(500);
    }
  });
}
