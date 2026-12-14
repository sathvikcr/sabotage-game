import React, { useCallback, useEffect, useState } from 'react';
import { Gamepad2, BookOpen, Trophy, User, LogOut, Settings } from 'lucide-react';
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
import SettingsPage, {
  DEFAULT_BG_COLOR,
  applyBackgroundColor
} from './components/SettingsPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [profileMatches, setProfileMatches] = useState([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [socket, setSocket] = useState(null);
  const [tab, setTab] = useState('play');

  const bgColor = (user && user.settings && user.settings.bgColor) || DEFAULT_BG_COLOR;

  useEffect(() => {
    applyBackgroundColor(bgColor);
  }, [bgColor]);

  async function handleSaveSettings(nextSettings) {
    if (nextSettings && nextSettings.bgColor) {
      applyBackgroundColor(nextSettings.bgColor);
    }
    const data = await apiRequest('/api/auth/settings', {
      method: 'PATCH',
      body: JSON.stringify(nextSettings)
    });
    if (data && data.user) {
      setUser(data.user);
    }
    return data;
  }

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
    setTab('play');
    refreshProfile();
  }

  function handleLogout() {
    if (socket) socket.disconnect();
    setStoredToken(null);
    setUser(null);
    setProfileMatches([]);
    setSocket(null);
    setTab('play');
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
          <span className="brand-mark" />
          <span className="brand-title">Sabotage</span>
        </div>

        <div className="nav-tabs">
          <button
            type="button"
            className={`nav-btn ${tab === 'play' ? 'active' : ''}`}
            onClick={() => {
              refreshProfile();
              setTab('play');
            }}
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
            className={`nav-btn ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <Settings size={16} /> Settings
          </button>
          <span
            className="pill"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
              padding: '6px 11px',
              fontSize: '0.84rem'
            }}
          >
            <User size={14} /> {user.username}
          </span>
          <button type="button" className="nav-btn" onClick={handleLogout} title="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      {tab === 'play' && (
        <GameArena
          socket={socket}
          user={user}
          profileMatches={profileMatches}
          onMatchFinished={refreshProfile}
        />
      )}

      {tab === 'decks' && <DeckStudio user={user} />}

      {tab === 'leaderboard' && <LeaderboardAndDb />}

      {tab === 'settings' && (
        <SettingsPage
          user={user}
          bgColor={bgColor}
          onSaveSettings={handleSaveSettings}
          onAccountDeleted={handleLogout}
        />
      )}
    </div>
  );
}
