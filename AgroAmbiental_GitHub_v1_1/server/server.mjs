// AgroAmbiental v1.2 — API de sincronização das inspeções salvas.
// Sem dependências: Node 22+ (node:http + node:sqlite). Escuta só em 127.0.0.1;
// HTTPS e senha ficam no Nginx, que repassa /api/ para cá.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const PORT = Number(process.env.PORTA || 8010);
const DATA = process.env.DADOS || '/var/lib/agroambiental';
const MAX_BODY = 40 * 1024 * 1024; // 67 itens × até 3 fotos reduzidas
const ID = /^[A-Za-z0-9-]{1,64}$/;

mkdirSync(DATA, { recursive: true });
const db = new DatabaseSync(join(DATA, 'agroambiental.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS inspections (
  id TEXT PRIMARY KEY,
  rev INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  data TEXT
);
CREATE INDEX IF NOT EXISTS inspections_rev ON inspections(rev);`);

const maxRev = () => db.prepare('SELECT COALESCE(MAX(rev),0) r FROM inspections').get().r;
const upsert = db.prepare(`INSERT INTO inspections(id,rev,updated_at,deleted,data) VALUES(?,?,?,?,?)
  ON CONFLICT(id) DO UPDATE SET rev=excluded.rev, updated_at=excluded.updated_at, deleted=excluded.deleted, data=excluded.data`);
const since = db.prepare('SELECT id,rev,updated_at,deleted,data FROM inspections WHERE rev>? ORDER BY rev');

function send(res, code, body) {
  const s = JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(s);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(Error('Registro grande demais'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function validInspection(d) {
  return d && typeof d === 'object' && !Array.isArray(d) && d.meta && typeof d.meta === 'object' && d.checks && typeof d.checks === 'object';
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://local');
    const path = url.pathname.replace(/^\/api/, '');
    if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true, rev: maxRev() });

    if (req.method === 'GET' && path === '/inspections') {
      const s = Number(url.searchParams.get('since') || 0);
      if (!Number.isInteger(s) || s < 0) return send(res, 400, { error: 'since inválido' });
      const rows = since.all(s).map(r => ({ id: r.id, rev: r.rev, updated_at: r.updated_at, deleted: !!r.deleted, data: r.deleted ? null : JSON.parse(r.data) }));
      return send(res, 200, { rev: rows.length ? rows[rows.length - 1].rev : Math.max(s, maxRev()), items: rows });
    }

    const m = path.match(/^\/inspections\/([^/]+)$/);
    if (m && (req.method === 'PUT' || req.method === 'DELETE')) {
      const id = decodeURIComponent(m[1]);
      if (!ID.test(id)) return send(res, 400, { error: 'id inválido' });
      // PUT/DELETE de outra origem exigem preflight CORS, que esta API não responde.
      const now = new Date().toISOString();
      if (req.method === 'DELETE') {
        db.exec('BEGIN IMMEDIATE');
        try { const rev = maxRev() + 1; upsert.run(id, rev, now, 1, null); db.exec('COMMIT'); return send(res, 200, { id, rev }); }
        catch (e) { db.exec('ROLLBACK'); throw e; }
      }
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'Use application/json' });
      let data;
      try { data = JSON.parse(await readBody(req)); } catch (e) { if (e.code === 413) return send(res, 413, { error: e.message }); return send(res, 400, { error: 'JSON inválido' }); }
      if (!validInspection(data) || String(data.id) !== id) return send(res, 400, { error: 'Inspeção inválida' });
      db.exec('BEGIN IMMEDIATE');
      try { const rev = maxRev() + 1; upsert.run(id, rev, now, 0, JSON.stringify(data)); db.exec('COMMIT'); return send(res, 200, { id, rev }); }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    }
    return send(res, 404, { error: 'Rota não encontrada' });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: 'Erro interno' });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`AgroAmbiental API em 127.0.0.1:${PORT}, dados em ${DATA}`));
