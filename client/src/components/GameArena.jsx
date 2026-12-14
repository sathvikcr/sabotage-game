import React, { useEffect, useState } from 'react';
import {
  Users,
  Play,
  Copy,
  Check,
  Bot,
  Trash2,
  Zap,
  Skull,
  Award,
  Flame,
  ArrowRight,
  LogOut,
  Send,
  EyeOff,
  Search
} from 'lucide-react';
import { apiRequest } from '../api';

export default function GameArena({ socket, user, initialRoomCode, onMatchFinished }) {
  const [room, setRoom] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [decks, setDecks] = useState([]);
  const [joinCode, setJoinCode] = useState(initialRoomCode || '');
  const [createDeckId, setCreateDeckId] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Submitting state
  const [textAnswer, setTextAnswer] = useState('');

  // Sabotage state
  const [sabotageTargetId, setSabotageTargetId] = useState('');
  const [sabotageText, setSabotageText] = useState('');

  // Voting state
  const [bestPick, setBestPick] = useState('');
  const [accusePick, setAccusePick] = useState('');

  useEffect(() => {
    apiRequest('/api/decks')
      .then((d) => {
        setDecks(d.decks);
        if (d.decks[0]) setCreateDeckId(String(d.decks[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!socket) return;

    function handleState(nextRoom) {
      if (!nextRoom) {
        setRoom(null);
        setTimeLeft(0);
        setError('');
        return;
      }
      setRoom(nextRoom);
      setTimeLeft(nextRoom.timeLeft || 0);
      setError('');

      if (nextRoom.phase === 'SUBMITTING') {
        setTextAnswer('');
        setSabotageTargetId('');
        setSabotageText('');
        setBestPick('');
        setAccusePick('');
      }
      if (nextRoom.phase === 'GAME_OVER' && onMatchFinished) {
        onMatchFinished();
      }
    }

    function handleTick({ timeLeft: t }) {
      setTimeLeft(t);
    }

    socket.on('room:state', handleState);
    socket.on('room:tick', handleTick);

    return () => {
      socket.off('room:state', handleState);
      socket.off('room:tick', handleTick);
    };
  }, [socket, onMatchFinished]);

  const myPlayerId = `u_${user.id}`;
  const isHost = room && room.hostId === myPlayerId;
  const me = room && room.players.find((p) => p.id === myPlayerId);

  function handleCreateRoom() {
    setError('');
    socket.emit('room:create', { deckId: Number(createDeckId) || undefined }, (res) => {
      if (res && res.error) setError(res.error);
    });
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    setError('');
    socket.emit('room:join', { code: joinCode }, (res) => {
      if (res && res.error) setError(res.error);
    });
  }

  function copyInviteLink() {
    if (!room) return;
    const url = `${window.location.origin}/?room=${room.code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  // Landing View: Create or Join a Room
  if (!room) {
    return (
      <div className="grid-2">
        <div className="card">
          <h2 style={{ margin: '0 0 8px' }}>Host a Live Match</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
            Create a 4-letter room code and share the invite URL with players!
          </p>

          {error && <div className="error-banner">{error}</div>}

          <div style={{ display: 'grid', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 6 }}>
                Select Prompt Deck
              </label>
              <select
                className="select"
                value={createDeckId}
                onChange={(e) => setCreateDeckId(e.target.value)}
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.prompt_count} prompts)
                  </option>
                ))}
              </select>
            </div>

            <button type="button" className="btn btn-primary" onClick={handleCreateRoom}>
              <Play size={16} /> Create Game Room
            </button>
          </div>
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 8px' }}>Join via 4-Letter Code</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
            Got a code from the host? Enter it below to enter the lobby.
          </p>

          <form onSubmit={handleJoinRoom} style={{ display: 'grid', gap: 12 }}>
            <input
              className="input mono"
              style={{ textTransform: 'uppercase', fontSize: '1.25rem', letterSpacing: '0.15em' }}
              placeholder="ABCD"
              maxLength={4}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              required
            />
            <button type="submit" className="btn btn-accent">
              <Users size={16} /> Join Room
            </button>
          </form>
        </div>
      </div>
    );
  }

  const round = room.round;
  const maxTimer =
    room.phase === 'SUBMITTING'
      ? room.submitSeconds
      : room.phase === 'REVEAL'
      ? 18
      : 25;
  const timerPct = Math.max(0, Math.min(100, (timeLeft / maxTimer) * 100));

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Top Room Header */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="pill pill-cyan mono">ROOM {room.code}</span>
            {me && <span className="pill pill-cyan mono">PLAYER #{me.playerNumber}</span>}
            <span className="pill">{room.deckTitle}</span>
            {round && (
              <span className="pill pill-pink">
                Round {round.roundNumber} / {round.totalRounds}
              </span>
            )}
            <span className="pill">{room.phase}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {room.phase !== 'LOBBY' && room.phase !== 'GAME_OVER' && (
              <span className="pill pill-green mono" style={{ fontSize: '0.95rem' }}>
                ⏱ {timeLeft}s
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
              onClick={() => {
                socket.emit('room:leave');
                setRoom(null);
                setTimeLeft(0);
              }}
            >
              <LogOut size={14} /> Leave
            </button>
          </div>
        </div>

        {room.phase !== 'LOBBY' && room.phase !== 'GAME_OVER' && (
          <div className="timer-bar-wrap">
            <div className="timer-bar-fill" style={{ width: `${timerPct}%` }} />
          </div>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* LOBBY PHASE */}
      {room.phase === 'LOBBY' && (
        <div className="grid-2">
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div className="room-code-box">{room.code}</div>
              <div style={{ marginTop: 12 }}>
                <button type="button" className="btn btn-secondary" onClick={copyInviteLink}>
                  {copied ? <Check size={16} color="#34d399" /> : <Copy size={16} />}
                  {copied ? 'Invite Link Copied!' : 'Copy Direct Invite Link'}
                </button>
              </div>
            </div>

            {isHost ? (
              <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Prompt Deck</label>
                  <select
                    className="select"
                    value={room.deckId}
                    onChange={(e) =>
                      socket.emit('room:config', { deckId: Number(e.target.value) })
                    }
                  >
                    {decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.prompt_count})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Rounds</label>
                    <select
                      className="select"
                      value={room.totalRounds}
                      onChange={(e) =>
                        socket.emit('room:config', { totalRounds: Number(e.target.value) })
                      }
                    >
                      <option value={2}>2 Rounds (Quick Demo)</option>
                      <option value={3}>3 Rounds (Standard)</option>
                      <option value={4}>4 Rounds</option>
                      <option value={5}>5 Rounds</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Submit Timer</label>
                    <select
                      className="select"
                      value={room.submitSeconds}
                      onChange={(e) =>
                        socket.emit('room:config', { submitSeconds: Number(e.target.value) })
                      }
                    >
                      <option value={25}>25s (Fast)</option>
                      <option value={35}>35s (Normal)</option>
                      <option value={50}>50s (Chill)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => socket.emit('room:add_bot')}
                  >
                    <Bot size={16} /> Add Practice Bot
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() =>
                      socket.emit('room:start', (res) => {
                        if (res && res.error) setError(res.error);
                      })
                    }
                  >
                    <Play size={16} /> Start Match ({room.players.length}/3+ min)
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '16px 0' }}>
                Waiting for host to configure deck &amp; launch the match...
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 12px' }}>Agents in Lobby ({room.players.length})</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {room.players.map((p) => (
                <div key={p.id} className="player-chip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="player-number-badge">#{p.playerNumber}</span>
                    <div>
                      <div style={{ fontWeight: 700 }}>
                        {p.username}{' '}
                        {p.isHost && <span className="pill pill-cyan">HOST</span>}{' '}
                        {p.isBot && <span className="pill">BOT</span>}
                      </div>
                    </div>
                  </div>
                  {isHost && p.isBot && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      style={{ padding: '6px 8px' }}
                      onClick={() => socket.emit('room:remove_bot', { botId: p.id })}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBMITTING PHASE */}
      {room.phase === 'SUBMITTING' && round && (
        <div className={`card ${round.isSaboteur ? 'card-sabotage' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span className={`pill ${round.isSaboteur ? 'pill-pink' : 'pill-cyan'}`}>
              {round.isSaboteur
                ? 'SECRET ROLE: YOU ARE THE SABOTEUR THIS ROUND!'
                : 'ROLE: LOYAL AGENT — SUBMIT YOUR BEST ANSWER'}
            </span>
            <span className="pill">
              Submitted: {round.submittedCount} / {room.players.length}
            </span>
          </div>

          <h2 style={{ margin: '16px 0 14px', fontSize: '1.45rem' }}>{round.prompt.text}</h2>

          {round.isSaboteur && round.saboteurConstraint && (
            <div
              className="submission-card sabotaged"
              style={{ marginBottom: 14, padding: '12px 14px' }}
            >
              <div style={{ fontWeight: 700, color: '#8c3458', fontSize: '0.84rem', marginBottom: 4 }}>
                SECRET SABOTEUR CONSTRAINT (BLEND IT IN NATURALLY!)
              </div>
              <div style={{ fontSize: '0.94rem' }}>{round.saboteurConstraint}</div>
            </div>
          )}

          {round.hasSubmitted ? (
            <div
              style={{
                padding: 20,
                background: '#fffdf8',
                borderRadius: 12,
                border: '1px solid var(--border)',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#147d66' }}>
                Submission Locked In!
              </div>
              <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
                Waiting for remaining agents ({round.submittedCount}/{room.players.length})...
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!textAnswer.trim()) return;
                socket.emit('game:submit', { content: textAnswer });
              }}
              style={{ display: 'grid', gap: 12 }}
            >
              <textarea
                className="textarea"
                rows={3}
                maxLength={240}
                placeholder="Type something hilarious before the timer hits zero..."
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                required
              />
              <div>
                <button type="submit" className="btn btn-primary">
                  <Send size={16} /> Submit Answer
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* SABOTAGE PHASE */}
      {room.phase === 'SABOTAGE' && round && (
        <div className={`card ${round.isSaboteur ? 'card-sabotage' : ''}`}>
          {round.isSaboteur ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <div className="pill pill-pink">
                  <Skull size={14} /> SABOTAGE WINDOW OPEN — ALTER ONE ANSWER OR LAY LOW
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => socket.emit('game:skip_sabotage')}
                >
                  <EyeOff size={15} /> Skip Sabotage (Lay Low)
                </button>
              </div>
              <h2 style={{ margin: '0 0 8px' }}>Pick an Answer to Tamper With (Or Skip)</h2>
              <p style={{ color: 'var(--muted)', marginTop: 0 }}>
                Alter another player&apos;s answer, rewrite your own to hide your tell, or lay low without sabotaging anyone.
              </p>

              {round.saboteurConstraint && (
                <div
                  className="submission-card"
                  style={{ marginBottom: 14, padding: '10px 14px', borderColor: '#e4a5b8' }}
                >
                  <span style={{ color: '#8c3458', fontWeight: 700, fontSize: '0.82rem' }}>
                    Your Round Constraint:{' '}
                  </span>
                  <span style={{ fontSize: '0.88rem' }}>{round.saboteurConstraint}</span>
                </div>
              )}

              <div className="grid-3" style={{ marginBottom: 16 }}>
                {round.sabotageTargets.map((item) => (
                  <div
                    key={item.targetId}
                    className={`submission-card ${
                      sabotageTargetId === item.targetId ? 'sabotaged' : ''
                    }`}
                    style={{
                      cursor: 'pointer',
                      borderColor: item.isSelf && sabotageTargetId !== item.targetId ? '#8bc8c5' : undefined
                    }}
                    onClick={() => {
                      setSabotageTargetId(item.targetId);
                      setSabotageText(item.content);
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        marginBottom: 8,
                        color: item.isSelf ? '#f472b6' : 'var(--cyan)'
                      }}
                    >
                      {item.label}
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{item.content}</div>
                  </div>
                ))}
              </div>

              {sabotageTargetId && (
                <div style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <label style={{ fontWeight: 700, color: '#8c3458' }}>
                      Rewrite or Inject Chaos Into Their Answer:
                    </label>
                    <textarea
                      className="textarea"
                      rows={3}
                      maxLength={260}
                      value={sabotageText}
                      onChange={(e) => setSabotageText(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                          setSabotageText((prev) => `${prev} (also I deleted the database)`)
                        }
                      >
                        <Zap size={15} /> Quick Chaos Append
                      </button>
                      <button
                        type="button"
                        className="btn btn-accent"
                        onClick={() =>
                          socket.emit('game:sabotage', {
                            targetId: sabotageTargetId,
                            alteredContent: sabotageText
                          })
                        }
                      >
                        <Skull size={15} /> Execute Sabotage
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '28px 10px' }}>
              <div className="pill pill-cyan" style={{ marginBottom: 12 }}>
                SECURITY SCAN IN PROGRESS
              </div>
              <h2 style={{ margin: '6px 0' }}>The Saboteur is making their move...</h2>
              <p style={{ color: 'var(--muted)', maxWidth: 480, margin: '8px auto 0' }}>
                One player in this room is secretly altering someone&apos;s submission right now.
                Watch closely during voting to spot who looks guilty!
              </p>
            </div>
          )}
        </div>
      )}

      {/* VOTING PHASE */}
      {room.phase === 'VOTING' && round && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span className="pill pill-cyan">VOTING PHASE</span>
            <span className="pill">
              Votes Cast: {round.votedCount} / {room.players.length}
            </span>
          </div>
          <h2 style={{ margin: '12px 0 4px' }}>{round.prompt.text}</h2>
          <p style={{ color: 'var(--muted)', marginTop: 0 }}>
            {round.isSaboteur ? (
              <>
                Pick the <strong>Best Answer</strong> while everyone else hunts for the Saboteur.
              </>
            ) : (
              <>
                Use the subtle tell below to spot who had the secret constraint. Pick the{' '}
                <strong>Best Answer</strong> AND <strong>Accuse the Saboteur</strong>!
              </>
            )}
          </p>

          {round.intelClue && (
            <div
              className="submission-card"
              style={{
                marginBottom: 16,
                padding: '12px 14px',
                borderColor: '#8bc8c5',
                background: '#e5f5ef',
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}
            >
              <Search size={17} color="#087e8b" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.92rem' }}>{round.intelClue}</div>
            </div>
          )}

          {round.hasVoted ? (
            <div
              style={{
                padding: 20,
                background: '#fffdf8',
                borderRadius: 12,
                textAlign: 'center',
                border: '1px solid var(--border)'
              }}
            >
              <strong style={{ color: '#147d66' }}>Votes Recorded!</strong> Waiting for remaining players...
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 18 }}>
              <div>
                <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>
                  1. Vote for Best / Funniest Submission (cannot pick yourself)
                </h3>
                <div className="grid-3">
                  {round.votingItems.map((item) => {
                    const isMine = item.authorId === myPlayerId;
                    return (
                      <div
                        key={item.authorId}
                        className={`submission-card ${bestPick === item.authorId ? 'selected' : ''}`}
                        style={{
                          opacity: isMine ? 0.55 : 1,
                          cursor: isMine ? 'not-allowed' : 'pointer'
                        }}
                        onClick={() => !isMine && setBestPick(item.authorId)}
                      >
                        <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--muted)' }}>
                          {item.authorName} {isMine && '(Yours)'}
                        </div>
                        <div style={{ fontSize: '0.96rem', lineHeight: 1.45 }}>{item.content}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {!round.isSaboteur && (
                <div>
                  <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>
                    2. Who is the Secret Saboteur?
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {room.players
                      .filter((p) => p.id !== myPlayerId)
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`btn ${
                            accusePick === p.id ? 'btn-accent' : 'btn-secondary'
                          }`}
                          onClick={() => setAccusePick(p.id)}
                        >
                          {p.username}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              <div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!bestPick || (!round.isSaboteur && !accusePick)}
                  onClick={() =>
                    socket.emit('game:vote', {
                      bestSubmissionId: bestPick,
                      accusedSaboteurId: round.isSaboteur ? null : accusePick
                    })
                  }
                >
                  {round.isSaboteur ? 'Lock In Vote' : 'Lock In Both Votes'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* REVEAL PHASE */}
      {room.phase === 'REVEAL' && round && round.reveal && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card card-sabotage">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span className="pill pill-pink">SABOTEUR EXPOSED</span>
                <h2 style={{ margin: '10px 0 4px', fontSize: '1.6rem' }}>
                  Player #{round.reveal.saboteurNumber} ({round.reveal.saboteurName}) was the Saboteur!
                </h2>
                <p style={{ margin: 0, color: 'var(--muted)' }}>
                  {round.reveal.saboteurCaught
                    ? `Busted! ${round.reveal.correctAccusations}/${round.reveal.totalAccusers} agents spotted them (+150 pts each).`
                    : `Got away with it! Only ${round.reveal.correctAccusations}/${round.reveal.totalAccusers} guessed right (+200 Stealth Bonus!).`}
                </p>
              </div>

              {isHost && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => socket.emit('game:next_round')}
                >
                  {round.roundNumber >= round.totalRounds ? 'Show Final Podium' : 'Next Round'}{' '}
                  <ArrowRight size={16} />
                </button>
              )}
            </div>

            {round.reveal.constraintClue && (
              <div
                style={{
                  marginTop: 12,
                  fontSize: '0.88rem',
                  color: 'var(--muted)'
                }}
              >
                <strong style={{ color: 'var(--cyan)' }}>Round Tell:</strong>{' '}
                {round.reveal.constraintClue}
              </div>
            )}

            {round.reveal.targetName ? (
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: '1px solid var(--border)'
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span>
                    Sabotage Target: Player #{round.reveal.targetNumber} ({round.reveal.targetName})&apos;s Submission (Before vs. After)
                  </span>
                  {round.reveal.isSelfSabotage && (
                    <span className="pill pill-pink">SELF-SABOTAGE</span>
                  )}
                </div>
                <div className="grid-2">
                  <div className="submission-card">
                    <div className="pill pill-green" style={{ marginBottom: 8 }}>
                      ORIGINAL
                    </div>
                    <div>{round.reveal.originalContent}</div>
                  </div>
                  <div className="submission-card sabotaged">
                    <div className="pill pill-pink" style={{ marginBottom: 8 }}>
                      SABOTAGED
                    </div>
                    <div>{round.reveal.sabotagedContent}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: '1px solid var(--border)',
                  color: 'var(--muted)',
                  fontSize: '0.92rem'
                }}
              >
                No submission was altered this round — the Saboteur chose to lay low!
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px' }}>
              {round.reveal.winningAnswers && round.reveal.winningAnswers.length > 1
                ? 'Round Best Answer (Tie!)'
                : 'Round Best Answer Winner'}
            </h3>
            {round.reveal.winningAnswers && round.reveal.winningAnswers.length > 0 ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {round.reveal.winningAnswers.map((w) => (
                  <div
                    key={w.playerId}
                    className="submission-card"
                    style={{ borderColor: '#80c4a8', background: '#e4f4e8' }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 8
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="player-number-badge">#{w.playerNumber}</span>
                        <strong>{w.username}&apos;s Answer Won!</strong>
                      </div>
                      <span className="pill pill-green mono">
                        {w.votes} {w.votes === 1 ? 'vote' : 'votes'} (+{w.votes * 100} pts)
                      </span>
                      {round.reveal.streakBonuses[w.playerId] > 0 && (
                        <span className="pill pill-streak">
                          <Flame size={14} />
                          {room.players.find((p) => p.id === w.playerId)?.answerStreak} in a row
                          {' '}· +{round.reveal.streakBonuses[w.playerId]} pts
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.96rem', lineHeight: 1.45 }}>{w.content}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
                No Best Answer votes were cast this round.
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 12px' }}>Round Results &amp; Standings</h3>
            <div className="grid-3">
              {[...room.players]
                .sort((a, b) => b.score - a.score)
                .map((p) => (
                  <div key={p.id} className="player-chip">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="player-number-badge">#{p.playerNumber}</span>
                      <div>
                        <div style={{ fontWeight: 700 }}>{p.username}</div>
                        <div style={{ fontSize: '0.78rem', color: '#147d66' }}>
                          +{round.reveal.roundPoints[p.id] || 0} pts this round
                        </div>
                        <div className="streak-caption">
                          <Flame size={13} />
                          {p.answerStreak > 0
                            ? `${p.answerStreak} round streak · best ${p.bestAnswerStreak}`
                            : `Streak ended · best ${p.bestAnswerStreak}`}
                        </div>
                      </div>
                    </div>
                    <div className="mono" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                      {p.score}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER PODIUM */}
      {room.phase === 'GAME_OVER' && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="pill pill-green" style={{ marginBottom: 10 }}>
            <Award size={15} /> MATCH COMPLETE
          </div>
          <h2 style={{ fontSize: '2rem', margin: '6px 0 18px' }}>Final Podium</h2>

          <div style={{ maxWidth: 520, margin: '0 auto 20px', display: 'grid', gap: 10 }}>
            {[...room.players]
              .sort((a, b) => b.score - a.score)
              .map((p, idx) => (
                <div
                  key={p.id}
                  className="player-chip"
                  style={{
                    borderColor: idx === 0 ? 'var(--warning)' : 'var(--border)',
                    background: idx === 0 ? 'rgba(245, 158, 11, 0.12)' : 'var(--surface-2)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                      #{idx + 1}
                    </span>
                    <span className="player-number-badge">#{p.playerNumber}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 700 }}>{p.username}</div>
                      <div className="streak-caption">
                        <Flame size={13} /> Best streak: {p.bestAnswerStreak}
                      </div>
                    </div>
                  </div>
                  <div className="mono" style={{ fontWeight: 800, fontSize: '1.2rem' }}>
                    {p.score} pts
                  </div>
                </div>
              ))}
          </div>

          {isHost ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => socket.emit('room:reset')}
            >
              Play Again (Return to Lobby)
            </button>
          ) : (
            <p style={{ color: 'var(--muted)' }}>Waiting for host to start a rematch...</p>
          )}
        </div>
      )}
    </div>
  );
}
