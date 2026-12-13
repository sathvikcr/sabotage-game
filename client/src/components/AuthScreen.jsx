import React, { useState } from 'react';
import { Sparkles, UserPlus, LogIn } from 'lucide-react';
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
    <div style={{ maxWidth: 480, margin: '36px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div className="pill pill-pink" style={{ marginBottom: 10 }}>
          <Sparkles size={14} /> LIVE MULTIPLAYER PARTY GAME
        </div>
        <h1 style={{ margin: '6px 0', fontSize: '2.1rem', fontWeight: 800 }}>
          Sabotage
        </h1>
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          Answer prompts, secretly sabotage friends, and expose the impostor.
        </p>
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
