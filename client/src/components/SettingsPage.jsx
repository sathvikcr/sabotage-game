import React, { useEffect, useRef, useState } from 'react';
import { Palette, RotateCcw, Trash2, AlertTriangle, Check } from 'lucide-react';
import { apiRequest } from '../api';

export const DEFAULT_BG_COLOR = '#a9d9fa';

export const BG_PRESETS = [
  { name: 'Baby Blue', color: '#a9d9fa' },
  { name: 'Ice Sky', color: '#d4ebfc' },
  { name: 'Soft Mint', color: '#b7e3cb' },
  { name: 'Warm Orange', color: '#e78d43' },
  { name: 'Blush Coral', color: '#f6bfb4' },
  { name: 'Deep Slate', color: '#1e324a' }
];

function isDarkHex(hex) {
  const clean = typeof hex === 'string' ? hex.replace('#', '') : '';
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.36;
}

export function applyBackgroundColor(color) {
  const chosen = /^#[0-9a-fA-F]{6}$/.test(color) ? color : DEFAULT_BG_COLOR;
  const root = document.documentElement.style;
  root.setProperty('--bg', chosen);

  if (isDarkHex(chosen)) {
    root.setProperty('--nav-text', '#f8fcff');
    root.setProperty('--nav-muted', '#cce2f5');
    root.setProperty('--nav-border', 'rgba(248, 252, 255, 0.28)');
  } else {
    root.setProperty('--nav-text', '#0d2236');
    root.setProperty('--nav-muted', '#45627e');
    root.setProperty('--nav-border', '#6ea9d8');
  }
  return chosen;
}

export default function SettingsPage({ user, bgColor, onSaveSettings, onAccountDeleted }) {
  const [draftColor, setDraftColor] = useState(bgColor);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef(null);

  useEffect(() => {
    setDraftColor(bgColor);
  }, [bgColor]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  async function persistBgColor(color) {
    setError('');
    setSavedNotice('');
    setSavingSettings(true);
    try {
      await onSaveSettings({ bgColor: color });
      setSavedNotice('Saved to your account');
    } catch (err) {
      setError(err.message);
      applyBackgroundColor(bgColor);
      setDraftColor(bgColor);
    } finally {
      setSavingSettings(false);
    }
  }

  function handlePresetOrReset(color) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setDraftColor(color);
    applyBackgroundColor(color);
    persistBgColor(color);
  }

  function handleCustomPickerChange(color) {
    setDraftColor(color);
    applyBackgroundColor(color);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      persistBgColor(color);
    }, 220);
  }

  async function handleDeleteAccount() {
    setError('');
    setDeleting(true);
    try {
      await apiRequest('/api/auth/me', { method: 'DELETE' });
      onAccountDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="layout-split">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={20} color="var(--primary)" />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Appearance</h2>
          </div>
          {savingSettings && (
            <span className="pill">Saving...</span>
          )}
          {!savingSettings && savedNotice && (
            <span className="pill pill-green">
              <Check size={12} /> {savedNotice}
            </span>
          )}
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
          Choose a preset backdrop or custom background color. Saved directly to{' '}
          <strong>{user.username}</strong>&apos;s account.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
            gap: 10,
            marginBottom: 18
          }}
        >
          {BG_PRESETS.map((preset) => {
            const selected = draftColor.toLowerCase() === preset.color.toLowerCase();
            return (
              <button
                key={preset.color}
                type="button"
                className="btn btn-secondary"
                onClick={() => handlePresetOrReset(preset.color)}
                style={{
                  justifyContent: 'flex-start',
                  padding: '9px 11px',
                  borderColor: selected ? 'var(--primary)' : 'var(--border)',
                  boxShadow: selected ? '0 0 0 2px rgba(21, 103, 173, 0.2)' : undefined
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
                    background: preset.color,
                    border: '1px solid rgba(13, 34, 54, 0.25)',
                    flexShrink: 0
                  }}
                />
                <span style={{ fontSize: '0.85rem' }}>{preset.name}</span>
              </button>
            );
          })}
        </div>

        <div
          className="player-chip"
          style={{ flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}
        >
          <label
            htmlFor="bg-color-picker"
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          >
            <input
              id="bg-color-picker"
              type="color"
              value={draftColor}
              onChange={(e) => handleCustomPickerChange(e.target.value)}
              style={{
                width: 38,
                height: 32,
                padding: 0,
                border: '1px solid var(--border-strong)',
                borderRadius: 6,
                background: 'transparent',
                cursor: 'pointer'
              }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Custom Color</div>
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                {draftColor.toUpperCase()}
              </div>
            </div>
          </label>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handlePresetOrReset(DEFAULT_BG_COLOR)}
            disabled={draftColor.toLowerCase() === DEFAULT_BG_COLOR}
          >
            <RotateCcw size={15} /> Reset Default
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <AlertTriangle size={20} color="var(--danger)" />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Account Settings</h2>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: 0 }}>
          Signed in as <strong>{user.username}</strong> ({user.gamesPlayed} matches played).
        </p>

        {error && <div className="error-banner">{error}</div>}

        <div
          style={{
            padding: 14,
            borderRadius: 10,
            border: '1px solid #eab3b7',
            background: '#fff6f6'
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: 4 }}>
            Delete Account
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.86rem', margin: '0 0 12px', lineHeight: 1.45 }}>
            Permanently remove your account, credentials, and personal stats. Any public decks you
            created remain playable without your username attached.
          </p>

          {!confirmingDelete ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 size={15} /> Delete My Account
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-accent"
                onClick={handleDeleteAccount}
                disabled={deleting}
              >
                <Trash2 size={15} /> {deleting ? 'Deleting...' : 'Confirm Delete Forever'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setConfirmingDelete(false);
                  setError('');
                }}
                disabled={deleting}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
