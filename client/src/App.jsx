import React, { useCallback, useEffect, useState } from 'react';
import { Gamepad2, BookOpen, Trophy, User, LogOut } from 'lucide-react';
import {
  apiRequest,
  createGameSocket,
  getStoredToken,
  setStoredToken
} from './api';
import AuthScreen from './components/AuthScreen';
import GameArena from './components/GameArena';
import DeckStudio from './components/DeckStudio';
import LeaderboardAndDb from './components/LeaderboardAndDb';

export default function App() {
  const [user, setUser] = useState(null);
  const [profileMatches, setProfileMatches] = useState([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [socket, setSocket] = useState(null);
  const [tab, setTab] = useState('play');

  const refreshProfile = useCallback(async () => {
    try {
      const data = await apiRequest('/api/auth/me');
      setUser(data.user);
      setProfileMatches(data.recentMatches || []);
    } catch {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    refreshProfile().finally(() => setCheckingAuth(false));
  }, [refreshProfile]);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const token = getStoredToken();
    const s = createGameSocket(token);
    setSocket(s);
    return () => {
      s.disconnect();
    };
  }, [user?.id]);

  function handleAuthSuccess(token, loggedInUser) {
    setStoredToken(token);
    setUser(loggedInUser);
  }

  function handleLogout() {
    if (socket) socket.disconnect();
    setStoredToken(null);
    setUser(null);
    setSocket(null);
  }

  if (checkingAuth) {
    return (
      <div className="app-shell" style={{ textAlign: 'center', paddingTop: 60 }}>
        Loading Agent Session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-shell">
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-badge">Sabotage</span>
        </div>

        <div className="nav-tabs">
          <button
            type="button"
            className={`nav-btn ${tab === 'play' ? 'active' : ''}`}
            onClick={() => setTab('play')}
          >
            <Gamepad2 size={16} /> Play Live
          </button>
          <button
            type="button"
            className={`nav-btn ${tab === 'decks' ? 'active' : ''}`}
            onClick={() => setTab('decks')}
          >
            <BookOpen size={16} /> Custom Decks
          </button>
          <button
            type="button"
            className={`nav-btn ${tab === 'leaderboard' ? 'active' : ''}`}
            onClick={() => setTab('leaderboard')}
          >
            <Trophy size={16} /> Leaderboard
          </button>
          <button
            type="button"
            className={`nav-btn ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => {
              refreshProfile();
              setTab('profile');
            }}
          >
            <User size={16} /> {user.username}
          </button>
          <button type="button" className="nav-btn" onClick={handleLogout} title="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      {tab === 'play' && (
        <GameArena
          socket={socket}
          user={user}
          onMatchFinished={refreshProfile}
        />
      )}

      {tab === 'decks' && <DeckStudio user={user} />}

      {tab === 'leaderboard' && <LeaderboardAndDb />}

      {tab === 'profile' && (
        <div className="grid-2">
          <div className="card">
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>{user.username}</h2>
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="player-chip">
                <span>Games Played</span>
                <strong className="mono">{user.gamesPlayed}</strong>
              </div>
              <div className="player-chip">
                <span>Lifetime Wins</span>
                <strong className="mono">{user.wins}</strong>
              </div>
              <div className="player-chip">
                <span>Total Score</span>
                <strong className="mono">{user.totalScore}</strong>
              </div>
              <div className="player-chip">
                <span>Detection Accuracy</span>
                <strong className="mono">{user.detectionAccuracy}%</strong>
              </div>
              <div className="player-chip">
                <span>Saboteur Rounds</span>
                <strong className="mono">{user.saboteurRounds}</strong>
              </div>
              <div className="player-chip">
                <span>Stealth Wins</span>
                <strong className="mono">{user.saboteurStealthWins}</strong>
              </div>
              <div className="player-chip">
                <span>Best Answer Streak</span>
                <strong className="mono">{user.bestAnswerStreak}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 12px' }}>Your Recent Match History</h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Deck</th>
                    <th>Score</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {profileMatches.map((m) => (
                    <tr key={m.id}>
                      <td className="mono">{m.room_code}</td>
                      <td>{m.deck_title}</td>
                      <td className="mono">{m.score}</td>
                      <td>
                        {m.is_winner ? (
                          <span className="pill pill-green">WIN</span>
                        ) : (
                          <span className="pill">Played</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {profileMatches.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ color: 'var(--muted)' }}>
                        No matches played yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
