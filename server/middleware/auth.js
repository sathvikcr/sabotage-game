const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-prompt-sabotage-change-me';

/**
 * Sign a JWT token for an authenticated user.
 * @param {{ id: number, username: string }} user
 * @returns {string}
 */
function signToken(user) {
  return jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '7d'
  });
}

/**
 * Verify a JWT token and return the decoded payload or null.
 * @param {string} token
 * @returns {{ userId: number, username: string }|null}
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Express middleware requiring a valid Bearer JWT and loading req.user.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }

  const user = queryOne(
    `SELECT id, username, title, games_played, wins, total_score,
            saboteur_rounds, saboteur_stealth_wins, correct_accusations,
            total_accusations, best_answer_streak, settings_json, created_at
     FROM users WHERE id = ?`,
    [decoded.userId]
  );

  if (!user) {
    return res.status(401).json({ error: 'Account no longer exists' });
  }

  req.user = user;
  next();
}

module.exports = {
  JWT_SECRET,
  signToken,
  verifyToken,
  requireAuth
};
