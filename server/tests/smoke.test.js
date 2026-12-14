const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const initSqlJs = require('sql.js');

const testDbPath = path.join(__dirname, 'test-smoke.db');
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}
process.env.DB_PATH = testDbPath;
process.env.JWT_SECRET = 'smoke-test-secret';

const { createApp } = require('../index');
const { updateBestAnswerStreaks } = require('../game/streaks');
const { runSql } = require('../db');

function testBestAnswerStreaks() {
  const players = [
    { id: 'one', answerStreak: 0, bestAnswerStreak: 0 },
    { id: 'two', answerStreak: 0, bestAnswerStreak: 0 },
    { id: 'three', answerStreak: 0, bestAnswerStreak: 0 }
  ];

  let result = updateBestAnswerStreaks(players, { one: 2, two: 1, three: 0 });
  assert.strictEqual(players[0].answerStreak, 1);
  assert.strictEqual(result.bonuses.one, 0);

  result = updateBestAnswerStreaks(players, { one: 2, two: 2, three: 0 });
  assert.strictEqual(players[0].answerStreak, 2);
  assert.strictEqual(result.bonuses.one, 50);
  assert.strictEqual(players[1].answerStreak, 1);
  assert.strictEqual(result.bonuses.two, 0);

  updateBestAnswerStreaks(players, { one: 0, two: 0, three: 0 });
  assert.strictEqual(players[0].answerStreak, 0);
  assert.strictEqual(players[0].bestAnswerStreak, 2);
  assert.strictEqual(players[1].answerStreak, 0);
}

function requestJson(port, method, urlPath, body, token) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw || '{}') });
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function createLegacyDatabase() {
  const SQL = await initSqlJs();
  const legacyDb = new SQL.Database();
  legacyDb.run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT 'Rookie Agent',
      games_played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      total_score INTEGER NOT NULL DEFAULT 0,
      saboteur_rounds INTEGER NOT NULL DEFAULT 0,
      saboteur_stealth_wins INTEGER NOT NULL DEFAULT 0,
      correct_accusations INTEGER NOT NULL DEFAULT 0,
      total_accusations INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);
  fs.writeFileSync(testDbPath, Buffer.from(legacyDb.export()));
  legacyDb.close();
}

async function run() {
  testBestAnswerStreaks();
  await createLegacyDatabase();
  const { server } = await createApp();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const health = await requestJson(port, 'GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');

    const reg = await requestJson(port, 'POST', '/api/auth/register', {
      username: 'smoke_agent',
      password: 'Password123!'
    });
    assert.strictEqual(reg.status, 201);
    assert.ok(reg.data.token);
    assert.strictEqual(reg.data.user.username, 'smoke_agent');
    assert.strictEqual(reg.data.user.bestAnswerStreak, 0);

    const login = await requestJson(port, 'POST', '/api/auth/login', {
      username: 'smoke_agent',
      password: 'Password123!'
    });
    assert.strictEqual(login.status, 200);
    assert.ok(login.data.token);

    const decks = await requestJson(port, 'GET', '/api/decks');
    assert.strictEqual(decks.status, 200);
    assert.ok(decks.data.decks.length >= 3);

    const createdDeck = await requestJson(
      port,
      'POST',
      '/api/decks',
      {
        title: 'Smoke Test Deck',
        description: 'Automated test deck',
        category: 'Test',
        prompts: [
          { type: 'text', text: 'Write a funny smoke test prompt.' },
          { type: 'text', text: 'Explain why a passing unit test failed in production.' }
        ],
        constraints: [
          {
            instruction: 'Mention a fruit naturally in your answer.',
            clue: 'Intel Leak: Something fresh from the produce aisle appeared.'
          }
        ]
      },
      login.data.token
    );
    assert.strictEqual(createdDeck.status, 201);
    assert.ok(createdDeck.data.deck && createdDeck.data.deck.id);
    assert.strictEqual(createdDeck.data.constraints.length, 1);

    const fetchedDeck = await requestJson(port, 'GET', `/api/decks/${createdDeck.data.deck.id}`);
    assert.strictEqual(fetchedDeck.status, 200);
    assert.strictEqual(fetchedDeck.data.constraints.length, 1);
    assert.strictEqual(
      fetchedDeck.data.constraints[0].instruction,
      'Mention a fruit naturally in your answer.'
    );
    assert.strictEqual(
      fetchedDeck.data.constraints[0].clue,
      'Intel Leak: Something fresh from the produce aisle appeared.'
    );

    const updatedDecks = await requestJson(port, 'GET', '/api/decks');
    assert.strictEqual(updatedDecks.status, 200);
    const matchingDeck = updatedDecks.data.decks.find((d) => d.id === createdDeck.data.deck.id);
    assert.ok(matchingDeck);
    assert.strictEqual(matchingDeck.constraint_count, 1);

    const starterDelete = await requestJson(
      port,
      'DELETE',
      `/api/decks/${decks.data.decks[0].id}`,
      null,
      login.data.token
    );
    assert.strictEqual(starterDelete.status, 200);
    assert.strictEqual(starterDelete.data.deleted, true);

    const customDelete = await requestJson(
      port,
      'DELETE',
      `/api/decks/${createdDeck.data.deck.id}`,
      null,
      login.data.token
    );
    assert.strictEqual(customDelete.status, 200);
    assert.strictEqual(customDelete.data.deleted, true);

    runSql('UPDATE users SET best_answer_streak = ? WHERE id = ?', [4, reg.data.user.id]);
    const me = await requestJson(port, 'GET', '/api/auth/me', null, login.data.token);
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.user.username, 'smoke_agent');
    assert.strictEqual(me.data.user.bestAnswerStreak, 4);
    assert.strictEqual(me.data.user.settings.bgColor, '#a9d9fa');

    const savedSettings = await requestJson(
      port,
      'PATCH',
      '/api/auth/settings',
      { bgColor: '#e78d43' },
      login.data.token
    );
    assert.strictEqual(savedSettings.status, 200);
    assert.strictEqual(savedSettings.data.settings.bgColor, '#e78d43');

    const badSettings = await requestJson(
      port,
      'PATCH',
      '/api/auth/settings',
      { bgColor: 'not-a-hex' },
      login.data.token
    );
    assert.strictEqual(badSettings.status, 400);

    const otherReg = await requestJson(port, 'POST', '/api/auth/register', {
      username: 'other_agent',
      password: 'password123'
    });
    assert.strictEqual(otherReg.status, 201);
    assert.strictEqual(otherReg.data.user.settings.bgColor, '#a9d9fa');

    const reLogin = await requestJson(port, 'POST', '/api/auth/login', {
      username: 'smoke_agent',
      password: 'Password123!'
    });
    assert.strictEqual(reLogin.status, 200);
    assert.strictEqual(reLogin.data.user.settings.bgColor, '#e78d43');

    const leaderboard = await requestJson(port, 'GET', '/api/leaderboard');
    assert.strictEqual(leaderboard.status, 200);
    const smokePlayer = leaderboard.data.players.find((u) => u.username === 'smoke_agent');
    assert.ok(smokePlayer);
    assert.strictEqual(smokePlayer.bestAnswerStreak, 4);
    assert.ok(leaderboard.data.awards);
    assert.deepStrictEqual(leaderboard.data.awards.streakChampion, {
      username: 'smoke_agent',
      bestAnswerStreak: 4
    });

    const { SABOTEUR_CONSTRAINTS, validateConstraint } = require('../game/constraints');
    for (const c of SABOTEUR_CONSTRAINTS) {
      assert.ok(Array.isArray(c.botSamples) && c.botSamples.length >= 1, `Missing samples for ${c.id}`);
      for (const sample of c.botSamples) {
        const res = validateConstraint(c, sample);
        assert.strictEqual(
          res.valid,
          true,
          `Constraint "${c.id}" failed on its own sample "${sample}": ${res.reason}`
        );
      }
    }
    assert.strictEqual(validateConstraint({ id: 'time_ref' }, 'just plain text').valid, false);
    assert.strictEqual(validateConstraint({ id: 'short_punch' }, 'one two three four five six').valid, false);
    assert.strictEqual(validateConstraint({ id: 'plural_team_we' }, 'I blame our wifi').valid, false);
    assert.strictEqual(validateConstraint({ id: 'quoted_words' }, 'no quotes here').valid, false);
    assert.deepStrictEqual(validateConstraint({ id: 999, instruction: 'Custom rule' }, 'anything'), {
      valid: true,
      checkable: false,
      reason: null
    });

    const deletedMe = await requestJson(port, 'DELETE', '/api/auth/me', null, login.data.token);
    assert.strictEqual(deletedMe.status, 200);
    assert.strictEqual(deletedMe.data.deleted, true);

    const meAfterDelete = await requestJson(port, 'GET', '/api/auth/me', null, login.data.token);
    assert.strictEqual(meAfterDelete.status, 401);

    console.log('All API & SQLite smoke tests passed!');
  } finally {
    server.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
