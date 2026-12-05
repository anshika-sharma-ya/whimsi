'use strict';

// Whimsi Quiz server: zero dependencies (node:http + node:sqlite).
// No accounts: a test has a public share slug and a private dashboard token.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { BANK, BANK_BY_ID } = require('./questions');
const { cleanText, checkText } = require('./moderation');

const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'whimsi.db');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (DB_PATH !== ':memory:') fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS tests (
    id INTEGER PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    admin_token TEXT UNIQUE NOT NULL,
    creator_name TEXT NOT NULL,
    mode TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY,
    test_id INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    type TEXT NOT NULL,
    text TEXT NOT NULL,
    options TEXT,
    correct_answer TEXT NOT NULL,
    bank_id TEXT,
    tag TEXT
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY,
    token TEXT UNIQUE NOT NULL,
    test_id INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    guesser_name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY,
    attempt_id INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    given TEXT NOT NULL,
    is_correct INTEGER            -- 1 right, 0 wrong, NULL = waiting for the creator (short text)
  );
  CREATE INDEX IF NOT EXISTS idx_questions_test ON questions(test_id, position);
  CREATE INDEX IF NOT EXISTS idx_attempts_test ON attempts(test_id);
  CREATE INDEX IF NOT EXISTS idx_answers_attempt ON answers(attempt_id);
`);

const q = {
  insertTest: db.prepare('INSERT INTO tests (slug, admin_token, creator_name, mode, created_at) VALUES (?,?,?,?,?)'),
  insertQuestion: db.prepare('INSERT INTO questions (test_id, position, type, text, options, correct_answer, bank_id, tag) VALUES (?,?,?,?,?,?,?,?)'),
  testBySlug: db.prepare('SELECT * FROM tests WHERE slug = ?'),
  testByToken: db.prepare('SELECT * FROM tests WHERE admin_token = ?'),
  questions: db.prepare('SELECT * FROM questions WHERE test_id = ? ORDER BY position'),
  insertAttempt: db.prepare('INSERT INTO attempts (token, test_id, guesser_name, created_at) VALUES (?,?,?,?)'),
  insertAnswer: db.prepare('INSERT INTO answers (attempt_id, question_id, given, is_correct) VALUES (?,?,?,?)'),
  attemptByToken: db.prepare('SELECT * FROM attempts WHERE token = ?'),
  attemptsForTest: db.prepare('SELECT * FROM attempts WHERE test_id = ? ORDER BY created_at, id'),
  answersForAttempt: db.prepare('SELECT * FROM answers WHERE attempt_id = ?'),
  answersForTest: db.prepare(
    'SELECT a.* FROM answers a JOIN attempts t ON t.id = a.attempt_id WHERE t.test_id = ?'
  ),
  answerForTest: db.prepare(
    'SELECT a.id FROM answers a JOIN attempts t ON t.id = a.attempt_id WHERE a.id = ? AND t.test_id = ?'
  ),
  setCorrect: db.prepare('UPDATE answers SET is_correct = ? WHERE id = ?'),
  attemptCount: db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE test_id = ?'),
};

// ---------- helpers ----------

const SLUG_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789';
function makeSlug() {
  const bytes = crypto.randomBytes(8);
  let s = '';
  for (const b of bytes) s += SLUG_CHARS[b % SLUG_CHARS.length];
  return s;
}
const makeToken = () => crypto.randomBytes(24).toString('base64url');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const bad = (msg) => new HttpError(400, msg);

const MODES = ['friend', 'couple'];
const TYPES = ['mc', 'tot', 'tf', 'slider', 'text'];
const MIN_Q = 5;
const MAX_Q = 15;

const normAnswer = (s) =>
  String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();

// Returns 1, 0, or null (needs the creator to judge).
function grade(question, given) {
  const correct = question.correct_answer;
  switch (question.type) {
    case 'slider':
      return Math.abs(Number(given) - Number(correct)) <= 1 ? 1 : 0;
    case 'text': {
      const a = normAnswer(given);
      const b = normAnswer(correct);
      const rawA = String(given).trim().toLowerCase();
      const rawB = String(correct).trim().toLowerCase();
      if (rawA === rawB || (a && a === b)) return 1;
      if (a.length >= 3 && b.length >= 3 && (a.includes(b) || b.includes(a))) return 1;
      return null;
    }
    default:
      return given === correct ? 1 : 0;
  }
}

const TIERS = {
  friend: [
    { min: 90, emoji: '👑', title: 'Ride or die', blurb: 'You know them better than they know themselves. Friendship goals.' },
    { min: 70, emoji: '💖', title: 'Certified bestie', blurb: 'Solid! You clearly pay attention to the little things.' },
    { min: 50, emoji: '🌼', title: 'Good friend, still learning', blurb: 'Not bad at all. A few more hangouts and you will ace it.' },
    { min: 30, emoji: '🫠', title: 'Acquaintance energy', blurb: 'Some lucky guesses in there. Time for a catch-up!' },
    { min: 0, emoji: '🕵️', title: 'Strangers in disguise', blurb: 'Plot twist: who even are you two? Start over with coffee.' },
  ],
  couple: [
    { min: 90, emoji: '💘', title: 'Soulmate status', blurb: 'You are basically reading their mind. Adorable.' },
    { min: 70, emoji: '💕', title: 'Power couple', blurb: 'You really know your person. A few details to polish!' },
    { min: 50, emoji: '🌷', title: 'Sweet and growing', blurb: 'A great start. Date night to fill in the gaps?' },
    { min: 30, emoji: '🙈', title: 'Needs a date night', blurb: 'Hmm. Time to ask more questions and listen to the answers.' },
    { min: 0, emoji: '🧐', title: 'Wait, who are you?', blurb: 'Did you two just meet? Fresh start, then.' },
  ],
};

function tierFor(mode, correct, total) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const t = TIERS[mode].find((x) => pct >= x.min);
  return { percent: pct, emoji: t.emoji, title: t.title, blurb: t.blurb };
}

// ---------- validation of incoming tests ----------

function validateQuestionInput(item, creatorName, index) {
  if (!item || typeof item !== 'object') throw bad(`Question ${index + 1} is invalid.`);
  const label = `Question ${index + 1}`;
  let type;
  let text;
  let options = null;
  let bankId = null;
  let tag = null;

  if (item.bankId) {
    const b = BANK_BY_ID.get(String(item.bankId));
    if (!b) throw bad(`${label} refers to an unknown starter question.`);
    type = b.type;
    text = b.text.replace(/\{name\}/g, creatorName);
    options = b.options;
    bankId = b.id;
    tag = b.tag;
  } else {
    type = String(item.type || '');
    if (!TYPES.includes(type)) throw bad(`${label} has an unknown type.`);
    text = cleanText(item.text).replace(/\{name\}/g, creatorName);
    const err = checkText(text, { max: 140, min: 5, label });
    if (err) throw bad(err);
    tag = 'custom';
    if (type === 'tf') {
      options = ['True', 'False'];
    } else if (type === 'mc' || type === 'tot') {
      if (!Array.isArray(item.options)) throw bad(`${label} needs answer options.`);
      options = item.options.map(cleanText).filter(Boolean);
      const min = type === 'tot' ? 2 : 2;
      const max = type === 'tot' ? 2 : 5;
      if (options.length < min || options.length > max)
        throw bad(`${label} needs ${type === 'tot' ? 'exactly 2' : '2 to 5'} options.`);
      if (new Set(options.map((o) => o.toLowerCase())).size !== options.length)
        throw bad(`${label} has duplicate options.`);
      options.forEach((o, i) => {
        const e = checkText(o, { max: 40, min: 1, label: `${label}, option ${i + 1}` });
        if (e) throw bad(e);
      });
    }
  }

  // The creator's own answer.
  let answer = item.answer;
  if (type === 'slider') {
    const n = Number(answer);
    if (!Number.isInteger(n) || n < 1 || n > 10) throw bad(`${label}: pick a number from 1 to 10.`);
    answer = String(n);
  } else if (type === 'text') {
    answer = cleanText(answer);
    const e = checkText(answer, { max: 60, min: 1, label: `${label} answer` });
    if (e) throw bad(e);
  } else {
    answer = String(answer == null ? '' : answer);
    if (!options.includes(answer)) throw bad(`${label}: choose one of the options as your answer.`);
  }

  return { type, text, options, answer, bankId, tag };
}

function createTest(body) {
  const mode = String(body.mode || '');
  if (!MODES.includes(mode)) throw bad('Pick friendship or couple mode.');
  const creatorName = cleanText(body.creatorName);
  const nameErr = checkText(creatorName, { max: 24, min: 1, label: 'Your name' });
  if (nameErr) throw bad(nameErr);
  const items = body.questions;
  if (!Array.isArray(items) || items.length < MIN_Q || items.length > MAX_Q)
    throw bad(`A test needs ${MIN_Q} to ${MAX_Q} questions.`);

  const validated = items.map((it, i) => validateQuestionInput(it, creatorName, i));
  const seen = new Set();
  for (const v of validated) {
    const key = v.text.toLowerCase();
    if (seen.has(key)) throw bad('Two questions are identical. Make each one different.');
    seen.add(key);
  }

  const slug = makeSlug();
  const adminToken = makeToken();
  db.exec('BEGIN');
  try {
    const info = q.insertTest.run(slug, adminToken, creatorName, mode, Date.now());
    const testId = Number(info.lastInsertRowid);
    validated.forEach((v, i) => {
      q.insertQuestion.run(testId, i, v.type, v.text, v.options ? JSON.stringify(v.options) : null, v.answer, v.bankId, v.tag);
    });
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return { slug, adminToken };
}

// ---------- public views ----------

const publicQuestion = (row) => ({
  id: row.id,
  type: row.type,
  text: row.text,
  options: row.options ? JSON.parse(row.options) : null,
});

function getPublicTest(slug) {
  const test = q.testBySlug.get(slug);
  if (!test) throw new HttpError(404, 'This test does not exist (or the link is mistyped).');
  const questions = q.questions.all(test.id).map(publicQuestion);
  return { creatorName: test.creator_name, mode: test.mode, questions };
}

function submitAttempt(slug, body) {
  const test = q.testBySlug.get(slug);
  if (!test) throw new HttpError(404, 'This test does not exist.');
  const guesserName = cleanText(body.guesserName);
  const nameErr = checkText(guesserName, { max: 24, min: 1, label: 'Your name' });
  if (nameErr) throw bad(nameErr);

  const questions = q.questions.all(test.id);
  if (!Array.isArray(body.answers)) throw bad('No answers were sent.');
  const given = new Map();
  for (const a of body.answers) {
    if (a && Number.isInteger(a.questionId)) given.set(a.questionId, a.value);
  }

  const prepared = questions.map((qu) => {
    if (!given.has(qu.id)) throw bad('Please answer every question.');
    let value = given.get(qu.id);
    if (qu.type === 'slider') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 10) throw bad('Slider answers must be 1 to 10.');
      value = String(n);
    } else if (qu.type === 'text') {
      value = cleanText(value);
      const e = checkText(value, { max: 60, min: 1, label: 'Your short answer' });
      if (e) throw bad(e);
    } else {
      value = String(value == null ? '' : value);
      if (!JSON.parse(qu.options).includes(value)) throw bad('One of your answers is not a valid option.');
    }
    return { qu, value, correct: grade(qu, value) };
  });

  const token = makeToken();
  db.exec('BEGIN');
  try {
    const info = q.insertAttempt.run(token, test.id, guesserName, Date.now());
    const attemptId = Number(info.lastInsertRowid);
    for (const p of prepared) q.insertAnswer.run(attemptId, p.qu.id, p.value, p.correct);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return { token };
}

function buildResult(test, attempt) {
  const questions = q.questions.all(test.id);
  const answers = new Map(q.answersForAttempt.all(attempt.id).map((a) => [a.question_id, a]));
  let correct = 0;
  let pending = 0;
  const breakdown = questions.map((qu) => {
    const a = answers.get(qu.id);
    if (a.is_correct === 1) correct++;
    if (a.is_correct === null) pending++;
    return {
      text: qu.text,
      type: qu.type,
      yourAnswer: a.given,
      correctAnswer: qu.correct_answer,
      status: a.is_correct === 1 ? 'right' : a.is_correct === 0 ? 'wrong' : 'pending',
    };
  });
  return {
    creatorName: test.creator_name,
    guesserName: attempt.guesser_name,
    mode: test.mode,
    score: correct,
    total: questions.length,
    pending,
    tier: tierFor(test.mode, correct, questions.length),
    breakdown,
    shareSlug: test.slug,
  };
}

function getAttemptResult(token) {
  const attempt = q.attemptByToken.get(token);
  if (!attempt) throw new HttpError(404, 'Result not found.');
  const test = db.prepare('SELECT * FROM tests WHERE id = ?').get(attempt.test_id);
  return buildResult(test, attempt);
}

// ---------- creator dashboard (private link) ----------

function getDashboard(adminToken) {
  const test = q.testByToken.get(adminToken);
  if (!test) throw new HttpError(404, 'Dashboard not found. Check your private link.');
  const questions = q.questions.all(test.id);
  const attempts = q.attemptsForTest.all(test.id);
  const allAnswers = q.answersForTest.all(test.id);

  const byAttempt = new Map();
  const byQuestion = new Map();
  for (const a of allAnswers) {
    if (!byAttempt.has(a.attempt_id)) byAttempt.set(a.attempt_id, []);
    byAttempt.get(a.attempt_id).push(a);
    if (!byQuestion.has(a.question_id)) byQuestion.set(a.question_id, []);
    byQuestion.get(a.question_id).push(a);
  }

  const total = questions.length;
  const guessers = attempts.map((at) => {
    const rows = byAttempt.get(at.id) || [];
    const score = rows.filter((r) => r.is_correct === 1).length;
    const pending = rows.filter((r) => r.is_correct === null).length;
    return {
      name: at.guesser_name,
      score,
      pending,
      total,
      at: at.created_at,
      tier: tierFor(test.mode, score, total),
    };
  });
  // Rank: highest score first, earlier attempt wins ties.
  const ranked = guessers
    .map((g, i) => ({ ...g, _i: i }))
    .sort((a, b) => b.score - a.score || a._i - b._i)
    .map(({ _i, ...g }, i) => ({ ...g, rank: i + 1 }));

  const questionStats = questions.map((qu) => {
    const rows = byQuestion.get(qu.id) || [];
    const right = rows.filter((r) => r.is_correct === 1).length;
    const dist = {};
    for (const r of rows) dist[r.given] = (dist[r.given] || 0) + 1;
    const wrong = Object.entries(dist)
      .filter(([val]) => val !== qu.correct_answer)
      .sort((a, b) => b[1] - a[1]);
    return {
      id: qu.id,
      text: qu.text,
      type: qu.type,
      options: qu.options ? JSON.parse(qu.options) : null,
      correctAnswer: qu.correct_answer,
      attempts: rows.length,
      right,
      topWrong: wrong.length ? { answer: wrong[0][0], count: wrong[0][1] } : null,
      distribution: qu.type === 'text' ? null : dist,
    };
  });

  const pendingReview = [];
  for (const at of attempts) {
    for (const a of byAttempt.get(at.id) || []) {
      if (a.is_correct === null) {
        const qu = questions.find((x) => x.id === a.question_id);
        pendingReview.push({
          answerId: a.id,
          guesser: at.guesser_name,
          question: qu.text,
          given: a.given,
          correctAnswer: qu.correct_answer,
        });
      }
    }
  }

  return {
    creatorName: test.creator_name,
    mode: test.mode,
    shareSlug: test.slug,
    totalQuestions: total,
    guesserCount: attempts.length,
    leaderboard: ranked,
    winner: ranked.length ? ranked[0] : null,
    questionStats,
    pendingReview,
  };
}

function gradeAnswer(adminToken, body) {
  const test = q.testByToken.get(adminToken);
  if (!test) throw new HttpError(404, 'Dashboard not found.');
  if (!Number.isInteger(body.answerId) || typeof body.correct !== 'boolean') throw bad('Invalid request.');
  if (!q.answerForTest.get(body.answerId, test.id)) throw new HttpError(404, 'Answer not found.');
  q.setCorrect.run(body.correct ? 1 : 0, body.answerId);
  return { ok: true };
}

// ---------- rate limiting (in memory, per IP) ----------

const hits = new Map();
function rateLimit(ip, bucket, limit, windowMs) {
  const key = bucket + '|' + ip;
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    throw new HttpError(429, 'Slow down a little and try again in a bit.');
  }
  arr.push(now);
  hits.set(key, arr);
}
setInterval(() => {
  const now = Date.now();
  for (const [k, arr] of hits) {
    const fresh = arr.filter((t) => now - t < 3600e3);
    if (fresh.length) hits.set(k, fresh);
    else hits.delete(k);
  }
}, 600e3).unref();

// ---------- http plumbing ----------

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy':
    "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
};

function send(res, status, body, headers = {}) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  const payload = isJson ? JSON.stringify(body) : body;
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    ...(isJson ? { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } : {}),
    ...headers,
  });
  res.end(payload);
}

function readJson(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new HttpError(413, 'Request is too large.'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
        resolve(parsed);
      } catch {
        reject(bad('Invalid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

function serveStatic(req, res, pathname) {
  // Friendly URLs: /t/<slug>, /d/<token>, /r/<token> are all handled by the single page app.
  let rel = pathname;
  if (/^\/(t|d|r)\/[\w-]+\/?$/.test(pathname) || pathname === '/create') rel = '/index.html';
  if (rel === '/') rel = '/index.html';

  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'Forbidden');
  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    const type = MIME[path.extname(filePath)] || 'application/octet-stream';
    send(res, 200, data, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  });
}

async function handleApi(req, res, pathname, ip) {
  const method = req.method;
  let m;

  if (method === 'GET' && pathname === '/api/bank') {
    const url = new URL(req.url, 'http://x');
    const mode = url.searchParams.get('mode');
    if (!MODES.includes(mode)) throw bad('Unknown mode.');
    const items = BANK.filter((b) => b.mode === mode).map((b) => ({
      id: b.id,
      type: b.type,
      ask: b.ask,
      options: b.options,
      tag: b.tag,
    }));
    return send(res, 200, { questions: items });
  }

  if (method === 'POST' && pathname === '/api/tests') {
    rateLimit(ip, 'create', 20, 3600e3);
    return send(res, 201, createTest(await readJson(req)));
  }

  if ((m = pathname.match(/^\/api\/t\/([a-z0-9]{8})$/)) && method === 'GET') {
    return send(res, 200, getPublicTest(m[1]));
  }

  if ((m = pathname.match(/^\/api\/t\/([a-z0-9]{8})\/attempts$/)) && method === 'POST') {
    rateLimit(ip, 'attempt', 60, 3600e3);
    return send(res, 201, submitAttempt(m[1], await readJson(req)));
  }

  if ((m = pathname.match(/^\/api\/r\/([\w-]{20,})$/)) && method === 'GET') {
    return send(res, 200, getAttemptResult(m[1]));
  }

  if ((m = pathname.match(/^\/api\/d\/([\w-]{20,})$/)) && method === 'GET') {
    return send(res, 200, getDashboard(m[1]));
  }

  if ((m = pathname.match(/^\/api\/d\/([\w-]{20,})\/grade$/)) && method === 'POST') {
    return send(res, 200, gradeAnswer(m[1], await readJson(req)));
  }

  throw new HttpError(404, 'Unknown endpoint.');
}

const server = http.createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || 'unknown';
  try {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname.startsWith('/api/')) return await handleApi(req, res, pathname, ip);
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed.');
    return serveStatic(req, res, decodeURIComponent(pathname));
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message });
    console.error(err);
    return send(res, 500, { error: 'Something went wrong on our side.' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Whimsi Quiz running at http://localhost:${PORT}`));
}

module.exports = { server, tierFor, grade };
