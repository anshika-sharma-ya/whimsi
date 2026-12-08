'use strict';

// Postgres access for Whimsi (Neon on Vercel, or any Postgres via DATABASE_URL).
// Statements are written with `?` placeholders, like the old SQLite code, and converted to $1, $2...

const { Pool, types } = require('pg');

// BIGINT (ids, counts, ms timestamps) and NUMERIC come back as strings by default; every value here fits in a JS number.
types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);

// Made on first use, so pages and /healthz still load while the database is not connected yet.
let pool = null;
function getPool() {
  if (pool) return pool;
  // Neon's URL says sslmode=require; pg already treats that as verify-full but logs a warning on every cold start, so say verify-full outright.
  const connectionString = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').replace(/([?&]sslmode=)(prefer|require|verify-ca)\b/, '$1verify-full');
  if (!connectionString) throw new Error('Set DATABASE_URL (a Postgres connection string) to run Whimsi.');
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
  pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10e3, ssl: local ? false : { rejectUnauthorized: true } });
  return pool;
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS tests (
    id BIGSERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    admin_token TEXT UNIQUE NOT NULL,
    creator_name TEXT NOT NULL,
    mode TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    parent_id BIGINT REFERENCES tests(id) ON DELETE SET NULL,
    round INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS questions (
    id BIGSERIAL PRIMARY KEY,
    test_id BIGINT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    type TEXT NOT NULL,
    text TEXT NOT NULL,
    options TEXT,
    correct_answer TEXT NOT NULL,
    bank_id TEXT,
    tag TEXT
  );
  CREATE TABLE IF NOT EXISTS attempts (
    id BIGSERIAL PRIMARY KEY,
    token TEXT UNIQUE NOT NULL,
    test_id BIGINT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
    guesser_name TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  ALTER TABLE tests ADD COLUMN IF NOT EXISTS versus_attempt_id BIGINT REFERENCES attempts(id) ON DELETE SET NULL;
  ALTER TABLE tests ADD COLUMN IF NOT EXISTS lang TEXT NOT NULL DEFAULT 'en';
  CREATE TABLE IF NOT EXISTS answers (
    id BIGSERIAL PRIMARY KEY,
    attempt_id BIGINT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    given TEXT NOT NULL,
    is_correct INTEGER            -- 1 right, 0 wrong, NULL = waiting for the creator (short text)
  );
  CREATE INDEX IF NOT EXISTS idx_questions_test ON questions(test_id, position);
  CREATE INDEX IF NOT EXISTS idx_attempts_test ON attempts(test_id);
  CREATE INDEX IF NOT EXISTS idx_answers_attempt ON answers(attempt_id);
  CREATE INDEX IF NOT EXISTS idx_tests_versus ON tests(versus_attempt_id);
  -- Rate-limit counters shared by every serverless instance. key = bucket + hashed IP, never the raw IP.
  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    window_start BIGINT NOT NULL,
    count INTEGER NOT NULL
  );
`;

// Created once per process (each serverless instance), before the first query.
let ready = null;
const init = () => (ready ||= getPool().query(SCHEMA).catch((e) => { ready = null; throw e; }));

const toPg = (sql) => { let n = 0; return sql.replace(/\?/g, () => `$${++n}`); };

// A prepared-statement look-alike: get = first row, all = rows, run = { id of an INSERT ... RETURNING id, changes }.
function prepare(sql, client) {
  const text = toPg(sql);
  const exec = async (args) => { await init(); return (client || getPool()).query(text, args); };
  return {
    get: async (...args) => (await exec(args)).rows[0],
    all: async (...args) => (await exec(args)).rows,
    run: async (...args) => { const r = await exec(args); return { id: r.rows[0] && r.rows[0].id, changes: r.rowCount }; },
    on: (c) => prepare(sql, c),
  };
}

async function transaction(fn) {
  await init();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { prepare, transaction, init };
