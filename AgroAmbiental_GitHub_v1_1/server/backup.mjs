// Backup diário do banco (cópia consistente via VACUUM INTO); mantém os últimos 30 dias.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DATA = process.env.DADOS || '/var/lib/agroambiental';
const DIR = join(DATA, 'backups');
const KEEP = 30;
mkdirSync(DIR, { recursive: true });
const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const out = join(DIR, `agroambiental-${day}.db`);
if (existsSync(out)) unlinkSync(out);
const db = new DatabaseSync(join(DATA, 'agroambiental.db'));
db.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
db.close();
const files = readdirSync(DIR).filter(f => /^agroambiental-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort();
for (const f of files.slice(0, Math.max(0, files.length - KEEP))) unlinkSync(join(DIR, f));
console.log('Backup gravado em', out);
