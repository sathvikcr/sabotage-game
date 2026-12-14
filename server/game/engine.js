const { queryAll, queryOne, runTransaction, computeTitle } = require('../db');
const { verifyToken } = require('../middleware/auth');
const { updateBestAnswerStreaks } = require('./streaks');
const { SABOTEUR_CONSTRAINTS, validateConstraint } = require('./constraints');

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const BOT_PROFILES = [
  { username: 'Bot_SegFault' },
  { username: 'Bot_NullPtr' },
  { username: 'Bot_StackOvr' },
  { username: 'Bot_RegexCat' }
];

const BOT_TEXT_QUIPS = [
  'Works on my machine, closing ticket as wontfix.',
  'I asked AI to fix it, and now the smart fridge is blinking.',
  'Just add another microservice and blame the cache.',
  'git push --force origin main and pray.',
  'It is not a bug, it is an undocumented premium feature.',
  '404: Motivation not found.',
  'Tried turning it off and on again around noon.',
  'I put it in a spreadsheet, somehow it got worse.',
  'Grabbed coffee first, then ignored the warning lights.',
  'Wait, was nobody watching the dashboard?',
  'Left my notes in the hallway and hoped for the best.',
  'Two hours of work just to fix one semicolon.',
  'Honestly, no comment.',
  'Blamed the campus Wi-Fi and walked out calmly.',
  'Check the group chat—everyone already panicked at lunch.',
  'Nobody reads the manual until the red alarm starts.',
  'My laptop fan sounded like a jet engine before it crashed.',
  'We promised the manager it would only take five minutes.',
  'Somehow a stray raccoon got blamed in the incident report.',
  'Wear a hoodie, nod slowly, and restart the router.'
];

const BOT_SABOTAGE_SUFFIXES = [
  ' (ps: I deleted production by accident)',
  ' ...written entirely in Comic Sans',
  ' — sponsored by Raid Shadow Legends',
  ' [REDACTED BY LEGAL]',
  ' (my lawyer advised me not to finish this)'
];

function generateRoomCode(roomsMap) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
    }
    if (!roomsMap.has(code)) return code;
  }
  return Math.random().toString(36).substring(2, 6).toUpperCase();
}

function getNextPlayerNumber(room) {
  const used = new Set(room.players.map((p) => p.playerNumber));
  let num = 1;
  while (used.has(num)) {
    num += 1;
  }
  return num;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Attach real-time Socket.IO room & game state machine.
 * @param {import('socket.io').Server} io
 */
function registerGameEngine(io) {
  /** @type {Map<string, Object>} */
  const rooms = new Map();
  /** @type {Map<number, string>} userId -> roomCode */
  const userToRoom = new Map();

  // Authenticate every WebSocket connection using the same JWT token as REST
  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication token required'));
    }
    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new Error('Invalid or expired token'));
    }
    const user = queryOne('SELECT id, username, title FROM users WHERE id = ?', [decoded.userId]);
    if (!user) {
      return next(new Error('User account not found'));
    }
    socket.user = user;
    next();
  });

  /**
   * Build safe client-facing room snapshot tailored to a specific player (hides secret saboteur!).
   */
  function buildPublicStateForPlayer(room, viewerPlayerId) {
    const round = room.currentRound;
    const isRevealOrEnd = room.phase === 'REVEAL' || room.phase === 'GAME_OVER';
    const isSaboteur = round && round.saboteurId === viewerPlayerId;

    let roundView = null;
    if (round) {
      const submittedIds = Object.keys(round.submissions);
      const votedIds = Object.keys(round.votes);

      let votingItems = [];
      if (room.phase === 'VOTING' || room.phase === 'REVEAL') {
        votingItems = round.displayOrder.map((authorId, idx) => {
          const sub = round.submissions[authorId];
          const author = room.players.find((p) => p.id === authorId);
          return {
            index: idx + 1,
            authorId,
            authorNumber: author ? author.playerNumber : null,
            authorName: author ? author.username : `Agent ${String.fromCharCode(65 + idx)}`,
            type: round.prompt.type,
            content: sub ? sub.finalContent : '',
            originalContent: isRevealOrEnd && sub ? sub.originalContent : undefined,
            wasSabotaged: isRevealOrEnd && round.sabotage && round.sabotage.targetId === authorId,
            bestVotes: isRevealOrEnd ? (round.bestVoteCounts[authorId] || 0) : undefined
          };
        });
      }

      let sabotageTargets = [];
      if (room.phase === 'SABOTAGE' && isSaboteur) {
        sabotageTargets = Object.entries(round.submissions)
          .filter(([pid]) => pid !== viewerPlayerId)
          .map(([pid, sub], idx) => {
            const owner = room.players.find((p) => p.id === pid);
            return {
              targetId: pid,
              label: `${owner ? owner.username : `Answer ${String.fromCharCode(65 + idx)}`}'s Answer`,
              type: round.prompt.type,
              content: sub.originalContent
            };
          });
      }

      roundView = {
        roundNumber: room.roundNumber,
        totalRounds: room.totalRounds,
        prompt: round.prompt,
        isSaboteur: isSaboteur || false,
        saboteurConstraint: isSaboteur && round.constraint ? round.constraint.instruction : null,
        intelClue:
          (room.phase === 'VOTING' || isRevealOrEnd) && round.constraint
            ? round.constraint.clue
            : null,
        submittedCount: submittedIds.length,
        hasSubmitted: Boolean(round.submissions[viewerPlayerId]),
        votedCount: votedIds.length,
        hasVoted: Boolean(round.votes[viewerPlayerId]),
        sabotageDone: Boolean(round.sabotage || round.sabotageSkipped),
        sabotageTargets,
        votingItems,
        reveal: isRevealOrEnd ? round.revealSummary : null
      };
    }

    return {
      code: room.code,
      phase: room.phase,
      hostId: room.hostId,
      deckId: room.deckId,
      deckTitle: room.deckTitle,
      totalRounds: room.totalRounds,
      submitSeconds: room.submitSeconds,
      timeLeft: room.timeLeft,
      players: room.players.map((p) => ({
        id: p.id,
        playerNumber: p.playerNumber,
        username: p.username,
        title: p.title,
        isBot: p.isBot,
        connected: p.connected,
        score: p.score,
        answerStreak: p.answerStreak,
        bestAnswerStreak: p.bestAnswerStreak,
        isHost: p.id === room.hostId
      })),
      round: roundView,
      matchSaved: room.matchSaved
    };
  }

  function broadcastRoom(room) {
    for (const player of room.players) {
      if (!player.isBot && player.socketId) {
        const sock = io.sockets.sockets.get(player.socketId);
        if (sock) {
          sock.emit('room:state', buildPublicStateForPlayer(room, player.id));
        }
      }
    }
  }

  function clearRoomTimer(room) {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }
  }

  function startPhaseTimer(room, seconds, onExpire) {
    clearRoomTimer(room);
    room.timeLeft = seconds;
    room.timerInterval = setInterval(() => {
      if (!rooms.has(room.code)) {
        clearRoomTimer(room);
        return;
      }
      room.timeLeft -= 1;
      io.to(room.code).emit('room:tick', { timeLeft: Math.max(0, room.timeLeft) });
      if (room.timeLeft <= 0) {
        clearRoomTimer(room);
        onExpire();
      }
    }, 1000);
  }

  function startRound(room) {
    room.roundNumber += 1;
    const promptIndex = (room.roundNumber - 1) % room.shuffledPrompts.length;
    const prompt = room.shuffledPrompts[promptIndex];

    // Prefer a human player as Saboteur when >= 2 humans are present, otherwise any player
    const humans = room.players.filter((p) => !p.isBot && p.connected);
    const saboteurPool = humans.length >= 2 ? humans : room.players;
    const saboteur = saboteurPool[Math.floor(Math.random() * saboteurPool.length)];
    const constraintPool =
      room.shuffledConstraints && room.shuffledConstraints.length
        ? room.shuffledConstraints
        : SABOTEUR_CONSTRAINTS;
    const constraint = constraintPool[(room.roundNumber - 1) % constraintPool.length];

    room.phase = 'SUBMITTING';
    room.currentRound = {
      prompt,
      saboteurId: saboteur.id,
      constraint,
      submissions: {},
      sabotage: null,
      sabotageSkipped: false,
      saboteurFailedConstraint: false,
      displayOrder: [],
      votes: {},
      bestVoteCounts: {},
      revealSummary: null
    };

    broadcastRoom(room);

    // Schedule bot submissions
    const bots = room.players.filter((p) => p.isBot);
    bots.forEach((bot, idx) => {
      setTimeout(() => {
        if (!rooms.has(room.code) || room.phase !== 'SUBMITTING') return;
        const hasBotSamples = Array.isArray(constraint.botSamples) && constraint.botSamples.length > 0;
        const content =
          bot.id === saboteur.id && hasBotSamples
            ? constraint.botSamples[Math.floor(Math.random() * constraint.botSamples.length)]
            : BOT_TEXT_QUIPS[(room.roundNumber + idx + Math.floor(Math.random() * 10)) % BOT_TEXT_QUIPS.length];
        recordSubmission(room, bot.id, content);
      }, 1500 + idx * 700);
    });

    startPhaseTimer(room, room.submitSeconds, () => enterSabotagePhase(room));
  }

  function recordSubmission(room, playerId, content, ack) {
    const round = room.currentRound;
    if (!round || room.phase !== 'SUBMITTING') {
      return ack && ack({ error: 'Submissions are closed for this phase.' });
    }
    if (round.submissions[playerId]) {
      return ack && ack({ ok: true });
    }

    const cleanContent = String(content).trim().slice(0, 240);
    if (!cleanContent) {
      return ack && ack({ error: 'Answer cannot be empty.' });
    }

    if (playerId === round.saboteurId) {
      const check = validateConstraint(round.constraint, cleanContent);
      if (!check.valid) {
        return ack && ack({ error: check.reason || 'Answer must follow your Saboteur constraint.' });
      }
    }

    round.submissions[playerId] = {
      originalContent: cleanContent,
      finalContent: cleanContent
    };
    ack && ack({ ok: true });

    if (Object.keys(round.submissions).length >= room.players.length) {
      clearRoomTimer(room);
      enterSabotagePhase(room);
    } else {
      broadcastRoom(room);
    }
  }

  function enterSabotagePhase(room) {
    const round = room.currentRound;
    if (!round) return;

    if (!round.submissions[round.saboteurId]) {
      round.saboteurFailedConstraint = true;
    }

    // Fill missing submissions with funny defaults so everyone is represented
    for (const p of room.players) {
      if (!round.submissions[p.id]) {
        const fallback = '[Submitted blank screen in sheer panic]';
        round.submissions[p.id] = {
          originalContent: fallback,
          finalContent: fallback
        };
      }
    }

    room.phase = 'SABOTAGE';
    broadcastRoom(room);

    // If Saboteur is a bot, auto-sabotage another player or lay low after 2.5s
    const saboteurPlayer = room.players.find((p) => p.id === round.saboteurId);
    if (saboteurPlayer && saboteurPlayer.isBot) {
      setTimeout(() => {
        if (!rooms.has(room.code) || room.phase !== 'SABOTAGE') return;
        const roll = Math.random();
        if (roll < 0.25) {
          skipSabotage(room, saboteurPlayer.id);
          return;
        }
        const candidates = Object.keys(round.submissions).filter((id) => id !== saboteurPlayer.id);
        const targetId = candidates[Math.floor(Math.random() * candidates.length)];
        const orig = round.submissions[targetId].originalContent;
        const altered = `${orig}${BOT_SABOTAGE_SUFFIXES[Math.floor(Math.random() * BOT_SABOTAGE_SUFFIXES.length)]}`;
        applySabotage(room, saboteurPlayer.id, targetId, altered);
      }, 2500);
    }

    startPhaseTimer(room, 25, () => enterVotingPhase(room));
  }

  function applySabotage(room, playerId, targetId, alteredContent) {
    const round = room.currentRound;
    if (!round || room.phase !== 'SABOTAGE') return;
    if (playerId !== round.saboteurId) return;
    if (targetId === playerId) return;
    if (!round.submissions[targetId]) return;

    const cleanAltered = String(alteredContent).trim().slice(0, 260);
    if (!cleanAltered) return;

    round.submissions[targetId].finalContent = cleanAltered;
    round.sabotage = {
      targetId,
      saboteurId: playerId
    };
    round.sabotageSkipped = false;

    clearRoomTimer(room);
    enterVotingPhase(room);
  }

  function skipSabotage(room, playerId) {
    const round = room.currentRound;
    if (!round || room.phase !== 'SABOTAGE') return;
    if (playerId !== round.saboteurId) return;

    round.sabotage = null;
    round.sabotageSkipped = true;

    clearRoomTimer(room);
    enterVotingPhase(room);
  }

  function enterVotingPhase(room) {
    const round = room.currentRound;
    if (!round) return;

    round.displayOrder = shuffleArray(Object.keys(round.submissions));
    room.phase = 'VOTING';
    broadcastRoom(room);

    // Bots cast votes automatically
    const bots = room.players.filter((p) => p.isBot);
    bots.forEach((bot, idx) => {
      setTimeout(() => {
        if (!rooms.has(room.code) || room.phase !== 'VOTING') return;
        const others = room.players.filter((p) => p.id !== bot.id);
        const bestPick = others[Math.floor(Math.random() * others.length)].id;
        const accusePick =
          bot.id === round.saboteurId
            ? null
            : others[Math.floor(Math.random() * others.length)].id;
        recordVote(room, bot.id, bestPick, accusePick);
      }, 1400 + idx * 500);
    });

    startPhaseTimer(room, 25, () => enterRevealPhase(room));
  }

  function recordVote(room, voterId, bestSubmissionId, accusedSaboteurId) {
    const round = room.currentRound;
    if (!round || room.phase !== 'VOTING') return;
    if (round.votes[voterId]) return;

    const isSaboteur = voterId === round.saboteurId;
    const validIds = new Set(room.players.map((p) => p.id));

    if (bestSubmissionId === voterId || !validIds.has(bestSubmissionId)) return;
    if (!isSaboteur) {
      if (accusedSaboteurId === voterId || !validIds.has(accusedSaboteurId)) return;
    }

    round.votes[voterId] = {
      bestSubmissionId,
      accusedSaboteurId: isSaboteur ? null : accusedSaboteurId
    };

    if (Object.keys(round.votes).length >= room.players.length) {
      clearRoomTimer(room);
      enterRevealPhase(room);
    } else {
      broadcastRoom(room);
    }
  }

  function enterRevealPhase(room) {
    const round = room.currentRound;
    if (!round) return;

    const bestVoteCounts = {};
    const accuseCounts = {};
    let correctAccusations = 0;
    let totalAccusers = 0;
    const roundPoints = {};
    let streakBonuses = {};

    for (const p of room.players) {
      bestVoteCounts[p.id] = 0;
      accuseCounts[p.id] = 0;
      roundPoints[p.id] = 0;
    }

    for (const [voterId, vote] of Object.entries(round.votes)) {
      bestVoteCounts[vote.bestSubmissionId] = (bestVoteCounts[vote.bestSubmissionId] || 0) + 1;
      accuseCounts[vote.accusedSaboteurId] = (accuseCounts[vote.accusedSaboteurId] || 0) + 1;

      if (voterId !== round.saboteurId) {
        totalAccusers += 1;
        const voterStats = room.playerStats[voterId];
        if (voterStats) voterStats.totalAccusations += 1;

        if (vote.accusedSaboteurId === round.saboteurId) {
          correctAccusations += 1;
          roundPoints[voterId] += 150;
          if (voterStats) voterStats.correctAccusations += 1;
        }
      }
    }

    for (const [authorId, count] of Object.entries(bestVoteCounts)) {
      roundPoints[authorId] += count * 100;
    }

    const { maxVotes: maxBestVotes, bonuses } = updateBestAnswerStreaks(
      room.players,
      bestVoteCounts
    );
    streakBonuses = bonuses;
    for (const p of room.players) {
      roundPoints[p.id] += streakBonuses[p.id];
    }

    const saboteurStats = room.playerStats[round.saboteurId];
    if (saboteurStats) saboteurStats.saboteurRounds += 1;

    const saboteurCaught =
      totalAccusers > 0 && correctAccusations >= Math.ceil(totalAccusers / 2);
    if (!saboteurCaught && !round.saboteurFailedConstraint) {
      roundPoints[round.saboteurId] += 200;
      if (saboteurStats) saboteurStats.saboteurStealthWins += 1;
    }

    for (const p of room.players) {
      p.score += roundPoints[p.id] || 0;
    }

    round.bestVoteCounts = bestVoteCounts;
    const winningAnswers =
      maxBestVotes > 0
        ? room.players
            .filter((p) => bestVoteCounts[p.id] === maxBestVotes)
            .map((p) => ({
              playerId: p.id,
              playerNumber: p.playerNumber,
              username: p.username,
              votes: maxBestVotes,
              content: round.submissions[p.id] ? round.submissions[p.id].finalContent : ''
            }))
        : [];

    const saboteurPlayer = room.players.find((p) => p.id === round.saboteurId);
    const targetId = round.sabotage ? round.sabotage.targetId : null;
    const targetPlayer = targetId ? room.players.find((p) => p.id === targetId) : null;

    round.revealSummary = {
      saboteurId: round.saboteurId,
      saboteurNumber: saboteurPlayer ? saboteurPlayer.playerNumber : null,
      saboteurName: saboteurPlayer ? saboteurPlayer.username : 'Unknown',
      saboteurCaught,
      correctAccusations,
      totalAccusers,
      sabotageSkipped: Boolean(round.sabotageSkipped || !round.sabotage),
      saboteurFailedConstraint: Boolean(round.saboteurFailedConstraint),
      constraintClue: round.constraint ? round.constraint.clue : null,
      winningAnswers,
      targetId,
      targetNumber: targetPlayer ? targetPlayer.playerNumber : null,
      targetName: targetPlayer ? targetPlayer.username : null,
      originalContent:
        targetId && round.submissions[targetId] ? round.submissions[targetId].originalContent : null,
      sabotagedContent:
        targetId && round.submissions[targetId] ? round.submissions[targetId].finalContent : null,
      roundPoints,
      streakBonuses
    };

    room.phase = 'REVEAL';
    broadcastRoom(room);

    startPhaseTimer(room, 18, () => advanceFromReveal(room));
  }

  function advanceFromReveal(room) {
    clearRoomTimer(room);
    if (room.roundNumber >= room.totalRounds) {
      finishGame(room);
    } else {
      startRound(room);
    }
  }

  function finishGame(room) {
    room.phase = 'GAME_OVER';
    clearRoomTimer(room);

    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const topScore = sorted[0] ? sorted[0].score : 0;
    const winner = sorted[0];

    if (!room.matchSaved) {
      room.matchSaved = true;
      try {
        runTransaction((tx) => {
          const now = new Date().toISOString();
          const matchRes = tx.runSql(
            `INSERT INTO matches (room_code, deck_title, rounds_played, winner_username, created_at)
             VALUES (?, ?, ?, ?, ?)`,
            [room.code, room.deckTitle, room.roundNumber, winner ? winner.username : null, now]
          );
          const matchId = matchRes.lastInsertRowid;

          for (const p of sorted) {
            const isWinner = p.score === topScore && topScore > 0 ? 1 : 0;
            tx.runSql(
              `INSERT INTO match_players (match_id, user_id, username, score, is_winner, is_bot)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [matchId, p.isBot ? null : p.userId, p.username, p.score, isWinner, p.isBot ? 1 : 0]
            );

            if (!p.isBot && p.userId) {
              const st = room.playerStats[p.id] || {
                saboteurRounds: 0,
                saboteurStealthWins: 0,
                correctAccusations: 0,
                totalAccusations: 0
              };
              tx.runSql(
                `UPDATE users
                 SET games_played = games_played + 1,
                     wins = wins + ?,
                     total_score = total_score + ?,
                     saboteur_rounds = saboteur_rounds + ?,
                     saboteur_stealth_wins = saboteur_stealth_wins + ?,
                     correct_accusations = correct_accusations + ?,
                     total_accusations = total_accusations + ?,
                     best_answer_streak = MAX(best_answer_streak, ?)
                 WHERE id = ?`,
                [
                  isWinner,
                  p.score,
                  st.saboteurRounds,
                  st.saboteurStealthWins,
                  st.correctAccusations,
                  st.totalAccusations,
                  p.bestAnswerStreak,
                  p.userId
                ]
              );
              const updatedUser = tx.queryOne('SELECT * FROM users WHERE id = ?', [p.userId]);
              if (updatedUser) {
                const newTitle = computeTitle(updatedUser);
                tx.runSql('UPDATE users SET title = ? WHERE id = ?', [newTitle, p.userId]);
                p.title = newTitle;
              }
            }
          }
        });
      } catch (err) {
        console.error('Error persisting match stats:', err);
      }
    }

    broadcastRoom(room);
  }

  function removePlayerFromCurrentRoom(socket) {
    const userId = socket.user.id;
    const code = userToRoom.get(userId);
    if (!code) return;
    const room = rooms.get(code);
    userToRoom.delete(userId);
    socket.leave(code);
    if (!room) return;

    const playerId = `u_${userId}`;
    if (room.phase === 'LOBBY') {
      room.players = room.players.filter((p) => p.id !== playerId);
      const remainingHumans = room.players.filter((p) => !p.isBot);
      if (remainingHumans.length === 0) {
        clearRoomTimer(room);
        rooms.delete(code);
        return;
      }
      if (room.hostId === playerId) {
        room.hostId = remainingHumans[0].id;
      }
    } else {
      const p = room.players.find((pl) => pl.id === playerId);
      if (p) {
        p.connected = false;
        p.socketId = null;
      }
      const remainingHumans = room.players.filter((pl) => !pl.isBot && pl.connected);
      if (remainingHumans.length === 0) {
        clearRoomTimer(room);
        rooms.delete(code);
        return;
      }
      if (room.hostId === playerId) {
        room.hostId = remainingHumans[0].id;
      }
    }
    broadcastRoom(room);
  }

  io.on('connection', (socket) => {
    const playerId = `u_${socket.user.id}`;

    // Reattach automatically if user refreshed mid-game
    const existingCode = userToRoom.get(socket.user.id);
    if (existingCode && rooms.has(existingCode)) {
      const room = rooms.get(existingCode);
      const existingPlayer = room.players.find((p) => p.id === playerId);
      if (existingPlayer) {
        existingPlayer.socketId = socket.id;
        existingPlayer.connected = true;
        socket.join(existingCode);
        socket.emit('room:state', buildPublicStateForPlayer(room, playerId));
      }
    }

    socket.on('room:create', (payload = {}, ack) => {
      try {
        removePlayerFromCurrentRoom(socket);
        const decks = queryAll('SELECT id, title FROM decks ORDER BY id ASC');
        const requestedDeckId = Number(payload.deckId) || (decks[0] && decks[0].id);
        const deck = queryOne('SELECT id, title FROM decks WHERE id = ?', [requestedDeckId]) || decks[0];
        if (!deck) {
          return ack && ack({ error: 'No prompt decks available.' });
        }

        const code = generateRoomCode(rooms);
        const room = {
          code,
          phase: 'LOBBY',
          hostId: playerId,
          deckId: deck.id,
          deckTitle: deck.title,
          totalRounds: Math.min(5, Math.max(2, Number(payload.totalRounds) || 3)),
          submitSeconds: Math.min(60, Math.max(20, Number(payload.submitSeconds) || 35)),
          timeLeft: 0,
          timerInterval: null,
          roundNumber: 0,
          shuffledPrompts: [],
          currentRound: null,
          matchSaved: false,
          playerStats: {},
          players: [
            {
              id: playerId,
              playerNumber: 1,
              userId: socket.user.id,
              username: socket.user.username,
              title: socket.user.title,
              socketId: socket.id,
              isBot: false,
              connected: true,
              score: 0,
              answerStreak: 0,
              bestAnswerStreak: 0
            }
          ]
        };
        rooms.set(code, room);
        userToRoom.set(socket.user.id, code);
        socket.join(code);
        broadcastRoom(room);
        ack && ack({ ok: true, code });
      } catch (err) {
        console.error('room:create error:', err);
        ack && ack({ error: 'Could not create room.' });
      }
    });

    socket.on('room:join', ({ code } = {}, ack) => {
      const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
      const room = rooms.get(cleanCode);
      if (!room) {
        return ack && ack({ error: `Room "${cleanCode}" not found.` });
      }

      const existing = room.players.find((p) => p.id === playerId);
      if (existing) {
        existing.socketId = socket.id;
        existing.connected = true;
        userToRoom.set(socket.user.id, cleanCode);
        socket.join(cleanCode);
        broadcastRoom(room);
        return ack && ack({ ok: true, code: cleanCode });
      }

      if (room.phase !== 'LOBBY') {
        return ack && ack({ error: 'Match already in progress. Wait for the next lobby!' });
      }
      if (room.players.length >= 10) {
        return ack && ack({ error: 'Room is full (max 10 players).' });
      }

      removePlayerFromCurrentRoom(socket);
      room.players.push({
        id: playerId,
        playerNumber: getNextPlayerNumber(room),
        userId: socket.user.id,
        username: socket.user.username,
        title: socket.user.title,
        socketId: socket.id,
        isBot: false,
        connected: true,
        score: 0,
        answerStreak: 0,
        bestAnswerStreak: 0
      });
      userToRoom.set(socket.user.id, cleanCode);
      socket.join(cleanCode);
      broadcastRoom(room);
      ack && ack({ ok: true, code: cleanCode });
    });

    socket.on('room:leave', () => {
      removePlayerFromCurrentRoom(socket);
      socket.emit('room:state', null);
    });

    socket.on('room:config', (payload = {}) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId || room.phase !== 'LOBBY') return;

      if (payload.deckId) {
        const deck = queryOne('SELECT id, title FROM decks WHERE id = ?', [Number(payload.deckId)]);
        if (deck) {
          room.deckId = deck.id;
          room.deckTitle = deck.title;
        }
      }
      if (payload.totalRounds) {
        room.totalRounds = Math.min(5, Math.max(2, Number(payload.totalRounds)));
      }
      if (payload.submitSeconds) {
        room.submitSeconds = Math.min(60, Math.max(20, Number(payload.submitSeconds)));
      }
      broadcastRoom(room);
    });

    socket.on('room:add_bot', () => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId || room.phase !== 'LOBBY') return;
      if (room.players.length >= 10) return;

      const usedNames = new Set(room.players.map((p) => p.username));
      const template = BOT_PROFILES.find((b) => !usedNames.has(b.username)) || {
        username: `Bot_${Math.floor(100 + Math.random() * 899)}`
      };
      room.players.push({
        id: `bot_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        playerNumber: getNextPlayerNumber(room),
        userId: null,
        username: template.username,
        title: 'Practice Bot',
        socketId: null,
        isBot: true,
        connected: true,
        score: 0,
        answerStreak: 0,
        bestAnswerStreak: 0
      });
      broadcastRoom(room);
    });

    socket.on('room:remove_bot', ({ botId } = {}) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId || room.phase !== 'LOBBY') return;
      room.players = room.players.filter((p) => !(p.id === botId && p.isBot));
      broadcastRoom(room);
    });

    socket.on('room:start', (ack) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId || room.phase !== 'LOBBY') return;

      if (room.players.length < 3) {
        return ack && ack({ error: 'Need at least 3 players. Add a Practice Bot or ask more players to join with your room code.' });
      }

      const prompts = queryAll("SELECT id, type, text FROM prompts WHERE deck_id = ? AND type = 'text'", [
        room.deckId
      ]);
      if (!prompts.length) {
        return ack && ack({ error: 'Selected deck has no prompts.' });
      }

      const customConstraints = queryAll(
        'SELECT id, instruction, clue FROM deck_constraints WHERE deck_id = ?',
        [room.deckId]
      );
      const shuffledBuiltInConstraints = shuffleArray(SABOTEUR_CONSTRAINTS);
      room.shuffledConstraints = customConstraints.length
        ? [
            ...shuffleArray(customConstraints),
            ...(customConstraints.length < room.totalRounds ? shuffledBuiltInConstraints : [])
          ]
        : shuffledBuiltInConstraints;

      room.shuffledPrompts = shuffleArray(prompts);
      room.roundNumber = 0;
      room.matchSaved = false;
      room.playerStats = {};
      for (const p of room.players) {
        p.score = 0;
        p.answerStreak = 0;
        p.bestAnswerStreak = 0;
        room.playerStats[p.id] = {
          saboteurRounds: 0,
          saboteurStealthWins: 0,
          correctAccusations: 0,
          totalAccusations: 0
        };
      }

      startRound(room);
      ack && ack({ ok: true });
    });

    socket.on('game:check_constraint', ({ content } = {}, ack) => {
      if (typeof ack !== 'function') return;
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      const round = room && room.currentRound;
      if (!round || room.phase !== 'SUBMITTING' || round.saboteurId !== playerId) {
        return ack({ valid: true, checkable: false, reason: null });
      }
      return ack(validateConstraint(round.constraint, content));
    });

    socket.on('game:submit', ({ content } = {}, ack) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room) return ack && ack({ error: 'Not currently in a room.' });
      recordSubmission(room, playerId, content, ack);
    });

    socket.on('game:sabotage', ({ targetId, alteredContent } = {}) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room) return;
      applySabotage(room, playerId, targetId, alteredContent);
    });

    socket.on('game:skip_sabotage', () => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room) return;
      skipSabotage(room, playerId);
    });

    socket.on('game:vote', ({ bestSubmissionId, accusedSaboteurId } = {}) => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room) return;
      recordVote(room, playerId, bestSubmissionId, accusedSaboteurId);
    });

    socket.on('game:next_round', () => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId || room.phase !== 'REVEAL') return;
      advanceFromReveal(room);
    });

    socket.on('room:reset', () => {
      const code = userToRoom.get(socket.user.id);
      const room = rooms.get(code);
      if (!room || room.hostId !== playerId) return;
      clearRoomTimer(room);
      room.phase = 'LOBBY';
      room.currentRound = null;
      room.roundNumber = 0;
      room.matchSaved = false;
      for (const p of room.players) {
        p.score = 0;
        p.answerStreak = 0;
        p.bestAnswerStreak = 0;
      }
      broadcastRoom(room);
    });

    socket.on('disconnect', () => {
      const code = userToRoom.get(socket.user.id);
      if (!code || !rooms.has(code)) return;
      const room = rooms.get(code);
      const p = room.players.find((pl) => pl.id === playerId);
      if (p) {
        p.connected = false;
        p.socketId = null;
        broadcastRoom(room);
      }
    });
  });

  return { rooms };
}

module.exports = { registerGameEngine };
