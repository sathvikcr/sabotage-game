const express = require('express');
const bcrypt = require('bcryptjs');
const { queryAll, queryOne, runSql } = require('../db');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

const DEFAULT_SETTINGS = {
  bgColor: '#a9d9fa'
};

function parseUserSettings(raw) {
  let parsed = {};
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        parsed = obj;
      }
    } catch {
      parsed = {};
    }
  }
  const bgColor =
    typeof parsed.bgColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.bgColor)
      ? parsed.bgColor.toLowerCase()
      : DEFAULT_SETTINGS.bgColor;
  return { ...DEFAULT_SETTINGS, ...parsed, bgColor };
}

/**
 * Format safe public user profile (never includes password_hash or password_salt).
 */
function formatUserProfile(row) {
  const detectionAccuracy =
    row.total_accusations > 0
      ? Math.round((row.correct_accusations / row.total_accusations) * 100)
      : 0;
  return {
    id: row.id,
    username: row.username,
    title: row.title,
    gamesPlayed: row.games_played,
    wins: row.wins,
    totalScore: row.total_score,
    saboteurRounds: row.saboteur_rounds,
    saboteurStealthWins: row.saboteur_stealth_wins,
    correctAccusations: row.correct_accusations,
    totalAccusations: row.total_accusations,
    bestAnswerStreak: row.best_answer_streak || 0,
    detectionAccuracy,
    settings: parseUserSettings(row.settings_json),
    createdAt: row.created_at
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const rawUsername = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(rawUsername)) {
      return res.status(400).json({
        error: 'Username must be 3-20 characters using only letters, numbers, or underscores.'
      });
    }
    if (password.length < 6 || password.length > 72) {
      return res.status(400).json({ error: 'Password must be 6-72 characters.' });
    }

    const existing = queryOne('SELECT id FROM users WHERE username = ?', [rawUsername]);
    if (existing) {
      return res.status(409).json({ error: 'Username is already taken.' });
    }

    // Generate explicit per-user cryptographic salt and hash with bcryptjs
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const now = new Date().toISOString();

    const result = runSql(
      `INSERT INTO users (username, password_salt, password_hash, avatar, title, created_at)
       VALUES (?, ?, ?, '', 'Rookie Agent', ?)`,
      [rawUsername, salt, passwordHash, now]
    );

    const created = queryOne(
      `SELECT id, username, title, games_played, wins, total_score,
              saboteur_rounds, saboteur_stealth_wins, correct_accusations,
              total_accusations, best_answer_streak, settings_json, created_at
       FROM users WHERE id = ?`,
      [result.lastInsertRowid]
    );

    const token = signToken(created);
    return res.status(201).json({
      token,
      user: formatUserProfile(created)
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Registration failed.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const user = queryOne('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: formatUserProfile(user)
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const recentMatches = queryAll(
    `SELECT m.id, m.room_code, m.deck_title, m.rounds_played, m.winner_username, m.created_at,
            mp.score, mp.is_winner
     FROM match_players mp
     JOIN matches m ON m.id = mp.match_id
     WHERE mp.user_id = ?
     ORDER BY m.id DESC
     LIMIT 10`,
    [req.user.id]
  );
  return res.json({
    user: formatUserProfile(req.user),
    recentMatches
  });
});

// PATCH /api/auth/settings - save per-account UI/game settings
router.patch('/settings', requireAuth, (req, res) => {
  const current = parseUserSettings(req.user.settings_json);
  const next = { ...current };

  if (req.body && req.body.bgColor !== undefined) {
    const rawColor = typeof req.body.bgColor === 'string' ? req.body.bgColor.trim() : '';
    if (!/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
      return res.status(400).json({ error: 'Background color must be a valid hex color (e.g. #a9d9fa).' });
    }
    next.bgColor = rawColor.toLowerCase();
  }

  const serialized = JSON.stringify(next);
  runSql('UPDATE users SET settings_json = ? WHERE id = ?', [serialized, req.user.id]);
  const updated = queryOne(
    `SELECT id, username, title, games_played, wins, total_score,
            saboteur_rounds, saboteur_stealth_wins, correct_accusations,
            total_accusations, best_answer_streak, settings_json, created_at
     FROM users WHERE id = ?`,
    [req.user.id]
  );

  const profile = formatUserProfile(updated);
  return res.json({
    user: profile,
    settings: profile.settings
  });
});

// DELETE /api/auth/me - permanently delete the signed-in user's account
router.delete('/me', requireAuth, (req, res) => {
  try {
    runSql('DELETE FROM users WHERE id = ?', [req.user.id]);
    return res.json({ deleted: true });
  } catch (err) {
    console.error('Delete account error:', err);
    return res.status(500).json({ error: 'Failed to delete account.' });
  }
});

module.exports = router;
module.exports.formatUserProfile = formatUserProfile;
