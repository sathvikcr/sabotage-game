const express = require('express');
const { queryAll, queryOne } = require('../db');

const router = express.Router();

// GET /api/leaderboard - global top players, party awards & recent matches
router.get('/', (req, res) => {
  const players = queryAll(`
    SELECT id, username, title, games_played, wins, total_score,
           saboteur_rounds, saboteur_stealth_wins, correct_accusations, total_accusations,
           best_answer_streak
    FROM users
    ORDER BY total_score DESC, wins DESC, games_played DESC
    LIMIT 25
  `).map((row) => ({
    id: row.id,
    username: row.username,
    gamesPlayed: row.games_played,
    wins: row.wins,
    totalScore: row.total_score,
    saboteurRounds: row.saboteur_rounds,
    saboteurStealthWins: row.saboteur_stealth_wins,
    correctAccusations: row.correct_accusations,
    totalAccusations: row.total_accusations,
    bestAnswerStreak: row.best_answer_streak,
    detectionAccuracy:
      row.total_accusations > 0
        ? Math.round((row.correct_accusations / row.total_accusations) * 100)
        : 0
  }));

  const champion = queryOne(`
    SELECT username, total_score, wins
    FROM users
    WHERE games_played > 0 OR total_score > 0
    ORDER BY total_score DESC, wins DESC, games_played DESC
    LIMIT 1
  `);

  const sneakiestSaboteur = queryOne(`
    SELECT username, saboteur_stealth_wins, saboteur_rounds
    FROM users
    WHERE saboteur_stealth_wins > 0
    ORDER BY saboteur_stealth_wins DESC, total_score DESC
    LIMIT 1
  `);

  const sharpestDetective = queryOne(`
    SELECT username, correct_accusations, total_accusations
    FROM users
    WHERE total_accusations > 0
    ORDER BY (correct_accusations * 1.0 / total_accusations) DESC, correct_accusations DESC, total_score DESC
    LIMIT 1
  `);

  const mostActive = queryOne(`
    SELECT username, games_played, wins
    FROM users
    WHERE games_played > 0
    ORDER BY games_played DESC, wins DESC, total_score DESC
    LIMIT 1
  `);

  const streakChampion = queryOne(`
    SELECT username, best_answer_streak
    FROM users
    WHERE best_answer_streak > 0
    ORDER BY best_answer_streak DESC, total_score DESC
    LIMIT 1
  `);

  const awards = {
    champion: champion
      ? { username: champion.username, totalScore: champion.total_score, wins: champion.wins }
      : null,
    sneakiestSaboteur: sneakiestSaboteur
      ? {
          username: sneakiestSaboteur.username,
          stealthWins: sneakiestSaboteur.saboteur_stealth_wins,
          saboteurRounds: sneakiestSaboteur.saboteur_rounds
        }
      : null,
    sharpestDetective: sharpestDetective
      ? {
          username: sharpestDetective.username,
          accuracy: Math.round(
            (sharpestDetective.correct_accusations / sharpestDetective.total_accusations) * 100
          ),
          correctAccusations: sharpestDetective.correct_accusations,
          totalAccusations: sharpestDetective.total_accusations
        }
      : null,
    mostActive: mostActive
      ? { username: mostActive.username, gamesPlayed: mostActive.games_played, wins: mostActive.wins }
      : null,
    streakChampion: streakChampion
      ? { username: streakChampion.username, bestAnswerStreak: streakChampion.best_answer_streak }
      : null
  };

  const recentMatches = queryAll(`
    SELECT m.id, m.room_code, m.deck_title, m.rounds_played, m.winner_username, m.created_at
    FROM matches m
    ORDER BY m.id DESC
    LIMIT 10
  `);

  res.json({ players, awards, recentMatches });
});

module.exports = router;
