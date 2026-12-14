import React, { useEffect, useRef, useState } from 'react';
import {
  Users,
  Play,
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
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { apiRequest } from '../api';
import PlayerOverview from './PlayerOverview';

export default function GameArena({ socket, user, profileMatches = [], onMatchFinished }) {
  const [room, setRoom] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [decks, setDecks] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [createDeckId, setCreateDeckId] = useState('');
  const [error, setError] = useState('');

  // Submitting state
  const [textAnswer, setTextAnswer] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [constraintStatus, setConstraintStatus] = useState(null);
  const [roundBanner, setRoundBanner] = useState(null);
  const prevRoundKeyRef = useRef('');
  const bannerTimerRef = useRef(null);

  // Sabotage state
  const [sabotageTargetId, setSabotageTargetId] = useState('');
  const [sabotageText, setSabotageText] = useState('');
  const [chaosJoltKey, setChaosJoltKey] = useState(0);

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
        setSubmitError('');
        setConstraintStatus(null);
        setRoundBanner(null);
        prevRoundKeyRef.current = '';
        return;
      }
      setRoom(nextRoom);
      setTimeLeft(nextRoom.timeLeft || 0);
      setError('');

      const nextRoundKey = nextRoom.round
        ? `${nextRoom.phase}:${nextRoom.round.roundNumber}`
        : nextRoom.phase;

      if (nextRoom.phase === 'SUBMITTING' && prevRoundKeyRef.current !== nextRoundKey) {
        setTextAnswer('');
        setSubmitError('');
        setConstraintStatus(null);
        setSabotageTargetId('');
        setSabotageText('');
        setBestPick('');
        setAccusePick('');
        if (nextRoom.round) {
          if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
          setRoundBanner({
            roundNumber: nextRoom.round.roundNumber,
            totalRounds: nextRoom.round.totalRounds,
            isSaboteur: nextRoom.round.isSaboteur
          });
          bannerTimerRef.current = setTimeout(() => {
            setRoundBanner(null);
          }, 3400);
        }
      } else if (nextRoom.phase !== 'SUBMITTING') {
        setRoundBanner(null);
      }
      prevRoundKeyRef.current = nextRoundKey;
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
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, [socket, onMatchFinished]);

  useEffect(() => {
    if (!socket || !room || room.phase !== 'SUBMITTING') return;
    if (!room.round || !room.round.isSaboteur || room.round.hasSubmitted) return;
    if (!textAnswer.trim()) {
      setConstraintStatus(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      socket.emit('game:check_constraint', { content: textAnswer }, (res) => {
        if (!cancelled && res) setConstraintStatus(res);
      });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [socket, room, textAnswer]);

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

  // Landing View: Create or Join a Room
  if (!room) {
    return (
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="layout-split">
          <div className="card">
            <h2 style={{ margin: '0 0 8px' }}>Host a Live Match</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
              Create a room, then share its 4-letter code with your players.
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
            <h2 style={{ margin: '0 0 8px' }}>Join with a Room Code</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
              Ask the host for the 4-letter code shown in their lobby, then enter it here.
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

        <PlayerOverview user={user} recentMatches={profileMatches} />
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
        <div className="layout-split phase-animate">
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div className="room-code-box">{room.code}</div>
              <div style={{ marginTop: 8, color: 'var(--muted)', fontSize: '0.9rem' }}>
                Share this code with players so they can join your room.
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
            <h3 style={{ margin: '0 0 12px' }}>Players in Lobby ({room.players.length})</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {room.players.map((p, idx) => (
                <div
                  key={p.id}
                  className="player-chip podium-row"
                  style={{ animationDelay: `${idx * 45}ms` }}
                >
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

      {/* ACTIVE ROUND STAGE + LIVE STANDINGS SIDEBAR */}
      {room.phase !== 'LOBBY' && room.phase !== 'GAME_OVER' && (
        <div className="arena-grid">
          <div style={{ display: 'grid', gap: 16 }}>
      {roundBanner && room.phase === 'SUBMITTING' && (
        <div
          key={`banner-${roundBanner.roundNumber}`}
          className="round-intro-banner"
        >
          <div>
            <div className="mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)' }}>
              ROUND STARTING
            </div>
            <div className="display-font" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              Round {roundBanner.roundNumber} of {roundBanner.totalRounds} Begins
            </div>
          </div>
          <span className="pill pill-cyan mono">WRITE YOUR ANSWER</span>
        </div>
      )}

      {/* SUBMITTING PHASE */}
      {room.phase === 'SUBMITTING' && round && (
        <div key={`sub-${round.roundNumber}`} className="card phase-animate">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span className="pill pill-cyan">
              ANSWER THE PROMPT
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
                SECRET SABOTEUR CONSTRAINT (REQUIRED TO SUBMIT!)
              </div>
              <div style={{ fontSize: '0.94rem' }}>{round.saboteurConstraint}</div>
              {!round.hasSubmitted && constraintStatus && constraintStatus.checkable && (
                <div
                  style={{
                    marginTop: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: constraintStatus.valid ? '#147d66' : '#9f1239'
                  }}
                >
                  {constraintStatus.valid ? (
                    <>
                      <CheckCircle2 size={15} /> Constraint met! Ready to submit.
                    </>
                  ) : (
                    <>
                      <AlertCircle size={15} /> {constraintStatus.reason}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {submitError && <div className="error-banner">{submitError}</div>}

          {round.hasSubmitted ? (
            <div
              className="action-lock-in"
              style={{
                padding: 20,
                background: '#fffdf8',
                borderRadius: 12,
                border: '1px solid var(--border)',
                textAlign: 'center'
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>
                <CheckCircle2 size={20} /> Submission Locked In!
              </div>
              <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
                Waiting for remaining players ({round.submittedCount}/{room.players.length})...
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!textAnswer.trim()) return;
                setSubmitError('');
                socket.emit('game:submit', { content: textAnswer }, (res) => {
                  if (res && res.error) setSubmitError(res.error);
                });
              }}
              style={{ display: 'grid', gap: 12 }}
            >
              <textarea
                className="textarea"
                rows={3}
                maxLength={240}
                placeholder="Type something hilarious before the timer hits zero..."
                value={textAnswer}
                onChange={(e) => {
                  setTextAnswer(e.target.value);
                  if (submitError) setSubmitError('');
                }}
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
        <div key={`sab-${round.roundNumber}`} className={`card phase-animate ${round.isSaboteur ? 'card-sabotage' : ''}`}>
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
                Alter another player&apos;s answer, or lay low without sabotaging anyone.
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
                    className={`submission-card interactive ${
                      sabotageTargetId === item.targetId ? 'sabotaged' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSabotageTargetId(item.targetId);
                      setSabotageText(item.content);
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        marginBottom: 8,
                        color: 'var(--cyan)'
                      }}
                    >
                      {item.label}
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{item.content}</div>
                  </div>
                ))}
              </div>

              {sabotageTargetId && (
                <div
                  key={`${sabotageTargetId}-${chaosJoltKey}`}
                  className={`slide-down-panel ${chaosJoltKey > 0 ? 'chaos-jolt' : ''}`}
                  style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}
                >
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
                        onClick={() => {
                          setSabotageText((prev) => `${prev} (also I deleted the database)`);
                          setChaosJoltKey((k) => k + 1);
                        }}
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
        <div key={`vote-${round.roundNumber}`} className="card phase-animate">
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
              className="action-lock-in"
              style={{
                padding: 20,
                background: '#fffdf8',
                borderRadius: 12,
                textAlign: 'center',
                border: '1px solid var(--border)'
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--success)', fontWeight: 700 }}>
                <CheckCircle2 size={18} /> Votes Recorded!
              </div>{' '}
              <span style={{ color: 'var(--muted)' }}>Waiting for remaining players...</span>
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
                        className={`submission-card ${!isMine ? 'interactive' : ''} ${
                          bestPick === item.authorId ? 'selected' : ''
                        }`}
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
                          className={`btn accuse-btn ${
                            accusePick === p.id ? 'btn-accent selected' : 'btn-secondary'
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
        <div key={`rev-${round.roundNumber}`} className="phase-animate" style={{ display: 'grid', gap: 16 }}>
          <div className="card card-sabotage">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span className="pill pill-pink">SABOTEUR EXPOSED</span>
                <h2 style={{ margin: '10px 0 4px', fontSize: '1.6rem' }}>
                  Player #{round.reveal.saboteurNumber} ({round.reveal.saboteurName}) was the Saboteur!
                </h2>
                <p style={{ margin: 0, color: 'var(--muted)' }}>
                  {round.reveal.saboteurCaught
                    ? `Busted! ${round.reveal.correctAccusations}/${round.reveal.totalAccusers} players spotted them (+150 pts each).`
                    : round.reveal.saboteurFailedConstraint
                      ? `Undetected (${round.reveal.correctAccusations}/${round.reveal.totalAccusers} guessed right), but ran out of time on their constraint — +200 Stealth Bonus forfeited!`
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
                <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--cyan)' }}>
                  Sabotage Target: Player #{round.reveal.targetNumber} ({round.reveal.targetName})&apos;s Submission (Before vs. After)
                </div>
                <div className="grid-2">
                  <div className="submission-card action-lock-in">
                    <div className="pill pill-green" style={{ marginBottom: 8 }}>
                      ORIGINAL
                    </div>
                    <div>{round.reveal.originalContent}</div>
                  </div>
                  <div
                    className="submission-card sabotaged action-lock-in"
                    style={{ animationDelay: '140ms' }}
                  >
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
          </div>

          <aside className="card" style={{ padding: 16 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Live Standings</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {[...room.players]
                .sort((a, b) => b.score - a.score || a.playerNumber - b.playerNumber)
                .map((p) => (
                  <div key={p.id} className="player-chip" style={{ padding: '8px 10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span className="player-number-badge">#{p.playerNumber}</span>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {p.username}
                          {p.id === myPlayerId ? ' (You)' : ''}
                        </div>
                        {p.answerStreak > 1 && (
                          <div className="streak-caption" style={{ marginTop: 1 }}>
                            <Flame size={12} /> {p.answerStreak} streak
                          </div>
                        )}
                      </div>
                    </div>
                    <strong className="mono" style={{ fontSize: '0.9rem' }}>
                      {p.score}
                    </strong>
                  </div>
                ))}
            </div>
          </aside>
        </div>
      )}

      {/* GAME OVER PODIUM */}
      {room.phase === 'GAME_OVER' && (() => {
        const sortedPlayers = [...room.players].sort(
          (a, b) => b.score - a.score || a.playerNumber - b.playerNumber
        );
        const topScore = sortedPlayers[0] ? sortedPlayers[0].score : 0;
        const winners = sortedPlayers.filter((p) => topScore > 0 && p.score === topScore);
        const myRank = sortedPlayers.findIndex((p) => p.id === myPlayerId) + 1;
        const isWinner = Boolean(me && topScore > 0 && me.score === topScore);
        const isTie = winners.length > 1;
        const confettiColors = ['#d94f1c', '#f59e0b', '#1b7346', '#186258', '#a6221e'];

        return (
          <div className={`card endgame-card ${isWinner ? 'endgame-win' : 'endgame-lose'}`}>
            {isWinner && (
              <div className="confetti-layer" aria-hidden="true">
                {Array.from({ length: 16 }).map((_, i) => (
                  <span
                    key={i}
                    className="confetti-piece"
                    style={{
                      left: `${4 + i * 6}%`,
                      background: confettiColors[i % confettiColors.length],
                      animationDelay: `${(i % 5) * 0.18}s`,
                      animationDuration: `${1.8 + (i % 4) * 0.25}s`
                    }}
                  />
                ))}
              </div>
            )}

            <div className={`trophy-pop ${isWinner ? 'win' : 'lose'}`}>
              {isWinner ? <Award size={30} /> : <Skull size={28} />}
            </div>

            <div>
              <span className={`pill ${isWinner ? 'pill-green' : 'pill-pink'}`} style={{ marginBottom: 8 }}>
                {isWinner
                  ? isTie
                    ? 'CO-CHAMPION — MATCH COMPLETE'
                    : 'VICTORY — MATCH CHAMPION'
                  : `DEFEAT — FINISHED #${myRank || sortedPlayers.length}`}
              </span>
            </div>

            <h2 style={{ fontSize: '2.1rem', margin: '6px 0 6px' }}>
              {isWinner
                ? isTie
                  ? 'Tied for First Place!'
                  : 'You Outplayed the Room!'
                : 'Better Luck Next Sabotage'}
            </h2>
            <p style={{ color: 'var(--muted)', margin: '0 0 20px', fontSize: '0.94rem' }}>
              {isWinner
                ? `Top score: ${topScore} pts across ${room.totalRounds} rounds.`
                : me && topScore > me.score
                  ? `Finished ${topScore - me.score} pts behind ${winners[0]?.username || '1st place'}.`
                  : 'All players tied at 0 pts.'}
            </p>

            <div style={{ maxWidth: 540, margin: '0 auto 22px', display: 'grid', gap: 10 }}>
              {sortedPlayers.map((p, idx) => {
                const rowIsWinner = topScore > 0 && p.score === topScore;
                const rowIsMe = p.id === myPlayerId;
                return (
                  <div
                    key={p.id}
                    className="player-chip podium-row"
                    style={{
                      animationDelay: `${idx * 90}ms`,
                      borderColor: rowIsWinner ? '#e2a23b' : rowIsMe ? 'var(--primary)' : 'var(--border)',
                      background: rowIsWinner ? '#fff3d6' : 'var(--surface-2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                        #{idx + 1}
                      </span>
                      <span className="player-number-badge">#{p.playerNumber}</span>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 700 }}>
                          {p.username}
                          {rowIsMe ? ' (You)' : ''}
                        </div>
                        <div className="streak-caption">
                          <Flame size={13} /> Best streak: {p.bestAnswerStreak}
                        </div>
                      </div>
                    </div>
                    <div className="mono" style={{ fontWeight: 800, fontSize: '1.2rem' }}>
                      {p.score} pts
                    </div>
                  </div>
                );
              })}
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
        );
      })()}
    </div>
  );
}
