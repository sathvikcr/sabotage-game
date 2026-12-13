const express = require('express');
const { queryAll, queryOne, runTransaction, runSql } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/decks - list all public decks + prompt & constraint counts
router.get('/', (req, res) => {
  const decks = queryAll(`
    SELECT d.id, d.title, d.description, d.category, d.creator_id, d.created_at,
           COALESCE(u.username, 'System') AS creator_name,
           (SELECT COUNT(*) FROM prompts p WHERE p.deck_id = d.id) AS prompt_count,
           (SELECT COUNT(*) FROM deck_constraints dc WHERE dc.deck_id = d.id) AS constraint_count
    FROM decks d
    LEFT JOIN users u ON u.id = d.creator_id
    WHERE d.is_public = 1
    ORDER BY (d.creator_id IS NULL) DESC, d.id DESC
  `);
  res.json({ decks });
});

// GET /api/decks/:id - single deck with all prompts and custom constraints
router.get('/:id', (req, res) => {
  const deckId = Number(req.params.id);
  const deck = queryOne(
    `SELECT d.id, d.title, d.description, d.category, d.creator_id, d.created_at,
            COALESCE(u.username, 'System') AS creator_name
     FROM decks d
     LEFT JOIN users u ON u.id = d.creator_id
     WHERE d.id = ?`,
    [deckId]
  );
  if (!deck) {
    return res.status(404).json({ error: 'Deck not found.' });
  }
  const prompts = queryAll('SELECT id, type, text FROM prompts WHERE deck_id = ? ORDER BY id ASC', [
    deckId
  ]);
  const constraints = queryAll(
    'SELECT id, instruction, clue FROM deck_constraints WHERE deck_id = ? ORDER BY id ASC',
    [deckId]
  );
  res.json({ deck, prompts, constraints });
});

// POST /api/decks - create a custom prompt deck (authenticated users)
router.post('/', requireAuth, (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
  const category = typeof req.body.category === 'string' ? req.body.category.trim() : 'Custom';
  const rawPrompts = Array.isArray(req.body.prompts) ? req.body.prompts : [];
  const rawConstraints = Array.isArray(req.body.constraints) ? req.body.constraints : [];

  if (title.length < 3 || title.length > 60) {
    return res.status(400).json({ error: 'Deck title must be 3-60 characters.' });
  }
  if (rawPrompts.length < 2 || rawPrompts.length > 30) {
    return res.status(400).json({ error: 'Provide between 2 and 30 prompts per deck.' });
  }
  if (rawConstraints.length > 30) {
    return res.status(400).json({ error: 'Provide at most 30 custom constraints per deck.' });
  }

  const sanitizedPrompts = [];
  for (const item of rawPrompts) {
    const text = item && typeof item.text === 'string' ? item.text.trim() : '';
    if (text.length < 5 || text.length > 200) {
      return res.status(400).json({ error: 'Each prompt must be 5-200 characters.' });
    }
    sanitizedPrompts.push({ type: 'text', text });
  }

  const sanitizedConstraints = [];
  for (const c of rawConstraints) {
    const instruction = c && typeof c.instruction === 'string' ? c.instruction.trim() : '';
    const clue = c && typeof c.clue === 'string' ? c.clue.trim() : '';
    if (!instruction && !clue) continue;
    if (instruction.length < 5 || instruction.length > 180) {
      return res
        .status(400)
        .json({ error: 'Each custom constraint must be 5-180 characters.' });
    }
    if (clue.length < 5 || clue.length > 180) {
      return res.status(400).json({ error: 'Each custom hint must be 5-180 characters.' });
    }
    sanitizedConstraints.push({ instruction, clue });
  }

  const now = new Date().toISOString();
  const createdId = runTransaction((tx) => {
    const resDeck = tx.runSql(
      `INSERT INTO decks (title, description, category, creator_id, is_public, created_at)
       VALUES (?, ?, ?, ?, 1, ?)`,
      [title, description || 'User-created custom prompt deck', category || 'Custom', req.user.id, now]
    );
    const deckId = resDeck.lastInsertRowid;
    for (const p of sanitizedPrompts) {
      tx.runSql('INSERT INTO prompts (deck_id, type, text) VALUES (?, ?, ?)', [
        deckId,
        p.type,
        p.text
      ]);
    }
    for (const c of sanitizedConstraints) {
      tx.runSql('INSERT INTO deck_constraints (deck_id, instruction, clue) VALUES (?, ?, ?)', [
        deckId,
        c.instruction,
        c.clue
      ]);
    }
    return deckId;
  });

  const deck = queryOne('SELECT * FROM decks WHERE id = ?', [createdId]);
  const prompts = queryAll('SELECT id, type, text FROM prompts WHERE deck_id = ?', [createdId]);
  const constraints = queryAll(
    'SELECT id, instruction, clue FROM deck_constraints WHERE deck_id = ?',
    [createdId]
  );
  res.status(201).json({ deck, prompts, constraints });
});

// DELETE /api/decks/:id - delete any deck as long as at least one remains
router.delete('/:id', requireAuth, (req, res) => {
  const deckId = Number(req.params.id);
  const deck = queryOne('SELECT id FROM decks WHERE id = ?', [deckId]);
  if (!deck) {
    return res.status(404).json({ error: 'Deck not found.' });
  }
  const total = queryOne('SELECT COUNT(*) AS count FROM decks');
  if (total && total.count <= 1) {
    return res.status(400).json({ error: 'At least one prompt deck must remain.' });
  }
  runSql('DELETE FROM decks WHERE id = ?', [deckId]);
  res.json({ deleted: true });
});

module.exports = router;
