import React, { useState } from 'react';
import { UserPlus, LogIn } from 'lucide-react';
import { apiRequest } from '../api';

export default function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = { username, password };
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span className="brand-mark" />
          <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--nav-muted)' }}>
            PARTY SOCIAL DEDUCTION
          </span>
        </div>
        <h1 style={{ margin: '0 0 12px', fontSize: '2.75rem', lineHeight: 1.05, fontWeight: 700, color: 'var(--nav-text)' }}>
          Sabotage
        </h1>
        <p style={{ color: 'var(--nav-muted)', fontSize: '1.05rem', lineHeight: 1.55, margin: '0 0 24px', maxWidth: 420 }}>
          Answer the prompt, slip past the secret rule, tamper with a friend&apos;s answer, and spot the Saboteur before voting ends.
        </p>

        <div style={{ display: 'grid', gap: 10, maxWidth: 410 }}>
          <div className="player-chip" style={{ justifyContent: 'flex-start', background: 'rgba(255, 251, 246, 0.72)' }}>
            <span className="player-number-badge">01</span>
            <span style={{ fontSize: '0.9rem' }}>Everyone answers the same prompt (3–10 players)</span>
          </div>
          <div className="player-chip" style={{ justifyContent: 'flex-start', background: 'rgba(255, 251, 246, 0.72)' }}>
            <span className="player-number-badge">02</span>
            <span style={{ fontSize: '0.9rem' }}>One secret Saboteur alters someone else&apos;s text</span>
          </div>
          <div className="player-chip" style={{ justifyContent: 'flex-start', background: 'rgba(255, 251, 246, 0.72)' }}>
            <span className="player-number-badge">03</span>
            <span style={{ fontSize: '0.9rem' }}>Vote for the funniest reply and catch the impostor</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            <UserPlus size={16} /> Sign Up
          </button>
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={16} /> Log In
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 6, color: 'var(--muted)' }}>
              Agent Username
            </label>
            <input
              className="input"
              placeholder="e.g. code_ninja"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={20}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 6, color: 'var(--muted)' }}>
              Password (min 6 chars)
            </label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? 'Authenticating...'
              : mode === 'register'
              ? 'Create Agent Account'
              : 'Enter Lobby'}
          </button>
        </form>
      </div>
    </div>
  );
}
