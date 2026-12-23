import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(__dirname, 'data');
mkdirSync(DATA_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3001);
const TOKEN_SECRET =
  process.env.JWT_SECRET || 'bibleverse-local-dev-secret-change-me';

const db = new DatabaseSync(join(DATA_DIR, 'bibleverse.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    user_id TEXT PRIMARY KEY,
    bible_json TEXT NOT NULL,
    progression_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.user = decoded;
  next();
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'bibleverse-world-api' });
});

app.post('/api/auth/register', (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const displayName = String(req.body?.displayName || username).trim();
  const password = String(req.body?.password || '');

  if (username.length < 3 || password.length < 4) {
    res.status(400).json({
      error: 'Username must be at least 3 characters and password at least 4 characters.',
    });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE username = ?')
    .get(username);
  if (existing) {
    res.status(409).json({ error: 'Username is already taken.' });
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = hashPassword(password);
  db.prepare(
    'INSERT INTO users (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(id, username, displayName, passwordHash, Date.now());

  const user = { id, username, displayName };
  const token = signToken(user);
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const row = db
    .prepare('SELECT id, username, display_name, password_hash FROM users WHERE username = ?')
    .get(username);
  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const user = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
  };
  const token = signToken(user);
  res.json({ user, token });
});

app.get('/api/progress', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT bible_json, progression_json FROM user_progress WHERE user_id = ?')
    .get(req.user.id);
  if (!row) {
    res.json({ bible: null, progression: null });
    return;
  }
  res.json({
    bible: JSON.parse(row.bible_json),
    progression: JSON.parse(row.progression_json),
  });
});

app.put('/api/progress', requireAuth, (req, res) => {
  const bibleJson = JSON.stringify(req.body?.bible || {});
  const progressionJson = JSON.stringify(req.body?.progression || {});
  db.prepare(`
    INSERT INTO user_progress (user_id, bible_json, progression_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      bible_json = excluded.bible_json,
      progression_json = excluded.progression_json,
      updated_at = excluded.updated_at
  `).run(req.user.id, bibleJson, progressionJson, Date.now());
  res.json({ ok: true });
});

app.get('/api/bible/:slug/:osis', (req, res) => {
  const slug = String(req.params.slug || '').replace(/[^a-z0-9-]/gi, '');
  const osis = String(req.params.osis || '').replace(/[^a-z0-9]/gi, '');
  const file = join(ROOT, 'public', 'bible', slug, 'books', `${osis}.json`);
  if (!existsSync(file)) {
    res.status(404).json({ error: 'Book not found' });
    return;
  }
  res.type('application/json').send(readFileSync(file, 'utf8'));
});

app.listen(PORT, () => {
  console.log(`BibleVerse World API listening on http://localhost:${PORT}`);
});
