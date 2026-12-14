const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DEFAULT_DB_PATH = path.join(__dirname, '..', 'data', 'prompt_sabotage.db');

let db = null;
let dbFilePath = DEFAULT_DB_PATH;

/**
 * Persist the in-memory sql.js SQLite database to disk as a standard .db file.
 */
function persistDb() {
  if (!db) return;
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const binary = db.export();
  fs.writeFileSync(dbFilePath, Buffer.from(binary));
}

/**
 * Initialize SQLite database schema and seed default prompt decks if empty.
 * @param {string} [customPath]
 */
async function initDb(customPath) {
  dbFilePath = customPath || process.env.DB_PATH || DEFAULT_DB_PATH;
  const SQL = await initSqlJs();

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '🕵️',
      title TEXT NOT NULL DEFAULT 'Rookie Agent',
      games_played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      total_score INTEGER NOT NULL DEFAULT 0,
      saboteur_rounds INTEGER NOT NULL DEFAULT 0,
      saboteur_stealth_wins INTEGER NOT NULL DEFAULT 0,
      correct_accusations INTEGER NOT NULL DEFAULT 0,
      total_accusations INTEGER NOT NULL DEFAULT 0,
      best_answer_streak INTEGER NOT NULL DEFAULT 0,
      settings_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS decks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Party',
      creator_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      is_public INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deck_id INTEGER NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('text', 'draw')),
      text TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deck_constraints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deck_id INTEGER NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
      instruction TEXT NOT NULL,
      clue TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_code TEXT NOT NULL,
      deck_title TEXT NOT NULL,
      rounds_played INTEGER NOT NULL,
      winner_username TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS match_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      username TEXT NOT NULL,
      score INTEGER NOT NULL,
      is_winner INTEGER NOT NULL DEFAULT 0,
      is_bot INTEGER NOT NULL DEFAULT 0
    );
  `);

  const userColumns = queryAll('PRAGMA table_info(users)');
  if (!userColumns.some((column) => column.name === 'best_answer_streak')) {
    db.run('ALTER TABLE users ADD COLUMN best_answer_streak INTEGER NOT NULL DEFAULT 0');
  }
  if (!userColumns.some((column) => column.name === 'settings_json')) {
    db.run("ALTER TABLE users ADD COLUMN settings_json TEXT NOT NULL DEFAULT '{}'");
  }

  seedDefaultDecks();
  migrateTextOnlyDecks();
  persistDb();
  return db;
}

/**
 * Remove legacy drawing prompts/decks from an existing DB so all rounds are text prompts.
 */
function migrateTextOnlyDecks() {
  db.run("DELETE FROM decks WHERE creator_id IS NULL AND title = 'Canvas Chaos (Drawing Only)'");
  db.run("DELETE FROM prompts WHERE type = 'draw'");
  db.run(
    "UPDATE decks SET description = 'Code disasters, Zoom finals, and chaotic campus takes.' WHERE creator_id IS NULL AND title = 'CS Majors Unfiltered'"
  );
  const existingDecks = queryOne('SELECT COUNT(*) AS count FROM decks');
  if (!existingDecks || existingDecks.count === 0) {
    seedDefaultDecks();
  }
}

/**
 * Seed starter prompt decks so a fresh deployment is immediately playable.
 */
function seedDefaultDecks() {
  const existing = queryOne('SELECT COUNT(*) AS count FROM decks');
  if (existing && existing.count > 0) return;

  const now = new Date().toISOString();
  const starterDecks = [
    {
      title: 'CS Majors Unfiltered',
      description: 'Code disasters, Zoom finals, and chaotic campus takes.',
      category: 'CS & Tech',
      prompts: [
        { type: 'text', text: 'Write the worst possible git commit message before pushing directly to main.' },
        { type: 'text', text: 'Describe what your code looks like at 4:58 PM right before the 5:00 PM deadline.' },
        { type: 'text', text: 'Explain recursion to a golden retriever in one sentence.' },
        { type: 'text', text: 'What is going through a programmer’s head while trying to center a div using CSS?' },
        { type: 'text', text: 'What is the real reason the production server crashed during the live demo?' },
        { type: 'text', text: 'Pitch an app that nobody asked for, using at least two AI buzzwords.' }
      ]
    },
    {
      title: 'Startup Pitch Disaster',
      description: 'Overfunded bad ideas, chaotic taglines, and Silicon Valley nonsense.',
      category: 'Comedy',
      prompts: [
        { type: 'text', text: 'Invent a billion-dollar startup that only solves an extremely petty inconvenience.' },
        { type: 'text', text: 'Write the slogan for a suspiciously sketchy crypto startup.' },
        { type: 'text', text: 'Write a 1-sentence apology tweet from a CEO after an outage.' },
        { type: 'text', text: 'Name a new energy drink marketed exclusively to exhausted college students.' },
        { type: 'text', text: 'Describe a revolutionary gadget that costs $999 and does almost nothing.' },
        { type: 'text', text: 'Give a terrible Shark Tank opening line that makes investors walk out immediately.' }
      ]
    },
    {
      title: 'Group Chat Chaos',
      description: 'Unfiltered hot takes, weird excuses, and late-night party prompts.',
      category: 'Party',
      prompts: [
        { type: 'text', text: 'Text your group chat an excuse for being 45 minutes late that is somehow believable.' },
        { type: 'text', text: 'What is the worst possible thing to whisper during a silent exam?' },
        { type: 'text', text: 'Give a suspiciously specific warning label that belongs on a college dining hall tray.' },
        { type: 'text', text: 'Write a 1-star Yelp review for Earth.' },
        { type: 'text', text: 'What secret agenda does a toaster definitely have?' },
        { type: 'text', text: 'Pitch a terrible reality TV show that you would still binge-watch immediately.' }
      ]
    }
  ];

  for (const deck of starterDecks) {
    db.run(
      'INSERT INTO decks (title, description, category, creator_id, is_public, created_at) VALUES (?, ?, ?, NULL, 1, ?)',
      [deck.title, deck.description, deck.category, now]
    );
    const row = queryOne('SELECT last_insert_rowid() AS id');
    const deckId = row.id;
    for (const prompt of deck.prompts) {
      db.run('INSERT INTO prompts (deck_id, type, text) VALUES (?, ?, ?)', [
        deckId,
        prompt.type,
        prompt.text
      ]);
    }
  }
}

/**
 * Execute a SELECT query returning all rows as plain objects.
 * @param {string} sql
 * @param {Array} [params]
 * @returns {Array<Object>}
 */
function queryAll(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

/**
 * Execute a SELECT query returning the first row or null.
 * @param {string} sql
 * @param {Array} [params]
 * @returns {Object|null}
 */
function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Execute an INSERT/UPDATE/DELETE statement and persist to disk.
 * @param {string} sql
 * @param {Array} [params]
 * @param {boolean} [skipPersist]
 * @returns {{ lastInsertRowid: number, changes: number }}
 */
function runSql(sql, params = [], skipPersist = false) {
  if (!db) throw new Error('Database not initialized');
  db.run(sql, params);
  const changes = db.getRowsModified();
  const idRow = queryOne('SELECT last_insert_rowid() AS id');
  if (!skipPersist) {
    persistDb();
  }
  return {
    lastInsertRowid: idRow ? idRow.id : 0,
    changes
  };
}

/**
 * Execute multiple database operations inside a SQL transaction, persisting once.
 * @param {Function} fn
 */
function runTransaction(fn) {
  if (!db) throw new Error('Database not initialized');
  db.run('BEGIN TRANSACTION');
  try {
    const result = fn({ queryAll, queryOne, runSql: (sql, p) => runSql(sql, p, true) });
    db.run('COMMIT');
    persistDb();
    return result;
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

/**
 * Compute unlocked title for a player based on their lifetime stats.
 * @param {Object} user
 * @returns {string}
 */
function computeTitle(user) {
  if ((user.saboteur_stealth_wins || 0) >= 3) return 'Phantom Saboteur';
  if ((user.wins || 0) >= 5) return 'Grand Champion';
  if ((user.correct_accusations || 0) >= 5) return 'Master Detective';
  if ((user.games_played || 0) >= 3) return 'Veteran Operative';
  if ((user.games_played || 0) >= 1) return 'Field Agent';
  return 'Rookie Agent';
}

module.exports = {
  initDb,
  persistDb,
  queryAll,
  queryOne,
  runSql,
  runTransaction,
  computeTitle
};
