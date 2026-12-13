import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Eye, MessageSquare, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../api';

export default function DeckStudio({ user }) {
  const [decks, setDecks] = useState([]);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [selectedPrompts, setSelectedPrompts] = useState([]);
  const [selectedConstraints, setSelectedConstraints] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Custom');
  const [prompts, setPrompts] = useState([
    { type: 'text', text: '' },
    { type: 'text', text: '' }
  ]);
  const [constraints, setConstraints] = useState([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  async function loadDecks() {
    try {
      const data = await apiRequest('/api/decks');
      setDecks(data.decks);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadDecks();
  }, []);

  async function inspectDeck(id) {
    try {
      const data = await apiRequest(`/api/decks/${id}`);
      setSelectedDeck(data.deck);
      setSelectedPrompts(data.prompts || []);
      setSelectedConstraints(data.constraints || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateDeck(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const cleaned = prompts.filter((p) => p.text.trim().length > 0);
      const cleanedConstraints = constraints
        .map((c) => ({ instruction: c.instruction.trim(), clue: c.clue.trim() }))
        .filter((c) => c.instruction.length > 0 || c.clue.length > 0);
      await apiRequest('/api/decks', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          category,
          prompts: cleaned,
          constraints: cleanedConstraints
        })
      });
      setTitle('');
      setDescription('');
      setPrompts([
        { type: 'text', text: '' },
        { type: 'text', text: '' }
      ]);
      setConstraints([]);
      setStatus('Custom deck published!');
      loadDecks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteDeck(id) {
    setError('');
    setStatus('');
    try {
      await apiRequest(`/api/decks/${id}`, { method: 'DELETE' });
      if (selectedDeck && selectedDeck.id === id) {
        setSelectedDeck(null);
        setSelectedPrompts([]);
        setSelectedConstraints([]);
      }
      setStatus('Deck deleted.');
      loadDecks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <BookOpen size={20} color="#22d3ee" />
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Prompt Decks ({decks.length})</h2>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {decks.map((d) => (
            <div key={d.id} className="player-chip" style={{ alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{d.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 2 }}>
                  {d.description}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  <span className="pill pill-cyan">{d.category}</span>
                  <span className="pill">{d.prompt_count} prompts</span>
                  {d.constraint_count > 0 && (
                    <span className="pill">{d.constraint_count} constraints</span>
                  )}
                  <span className="pill">by {d.creator_name}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 10px' }}
                  onClick={() => inspectDeck(d.id)}
                  title="Preview deck"
                >
                  <Eye size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '6px 10px' }}
                  onClick={() => handleDeleteDeck(d.id)}
                  disabled={decks.length <= 1}
                  title={decks.length <= 1 ? 'At least one deck must remain' : 'Delete deck'}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {selectedDeck && (
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>
              Preview: {selectedDeck.title}
            </h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {selectedPrompts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '8px 10px',
                    background: '#0b1120',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.88rem'
                  }}
                >
                  <span className="pill pill-cyan">
                    <MessageSquare size={12} />
                    prompt
                  </span>
                  <span>{p.text}</span>
                </div>
              ))}
            </div>

            {selectedConstraints.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8, color: '#f9a8d4' }}>
                  Custom Saboteur Constraints ({selectedConstraints.length})
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {selectedConstraints.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: '8px 10px',
                        background: '#0b1120',
                        borderRadius: 8,
                        border: '1px solid rgba(236, 72, 153, 0.3)',
                        fontSize: '0.85rem',
                        display: 'grid',
                        gap: 4
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <ShieldAlert size={13} color="#ec4899" />
                        <span>
                          <strong>Rule:</strong> {c.instruction}
                        </span>
                      </div>
                      <div style={{ color: '#bae6fd', fontSize: '0.82rem' }}>
                        <strong>Hint:</strong> {c.clue}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Plus size={20} color="#ec4899" />
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Create Custom Deck</h2>
        </div>

        {error && <div className="error-banner">{error}</div>}
        {status && (
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: '#a7f3d0',
              padding: '10px 14px',
              borderRadius: 10,
              marginBottom: 12,
              fontSize: '0.9rem'
            }}
          >
            {status}
          </div>
        )}

        <form onSubmit={handleCreateDeck} style={{ display: 'grid', gap: 12 }}>
          <input
            className="input"
            placeholder="Deck title (e.g. CSE 106 Finals Chaos)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            className="input"
            placeholder="Category (e.g. Campus, Coding, Chaos)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 4 }}>
            Prompts
          </div>

          {prompts.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                className="input"
                placeholder={`Prompt #${idx + 1}`}
                value={item.text}
                onChange={(e) => {
                  const next = [...prompts];
                  next[idx].text = e.target.value;
                  setPrompts(next);
                }}
                required
              />
              {prompts.length > 2 && (
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '8px 10px' }}
                  onClick={() => setPrompts(prompts.filter((_, i) => i !== idx))}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}

          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 6 }}>
            Saboteur Constraints & Hints (Optional)
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: -6 }}>
            Add secret rules for the Saboteur and indirect hints for voters. Empty decks use the built-in constraints.
          </div>

          {constraints.map((item, idx) => (
            <div
              key={idx}
              style={{
                padding: 10,
                background: '#0b1120',
                borderRadius: 10,
                border: '1px solid var(--border)',
                display: 'grid',
                gap: 8
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f9a8d4' }}>
                  Constraint #{idx + 1}
                </span>
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: '4px 8px' }}
                  onClick={() => setConstraints(constraints.filter((_, i) => i !== idx))}
                  title="Remove constraint"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <input
                className="input"
                placeholder="Saboteur rule (e.g. Mention a movie title naturally)"
                value={item.instruction}
                onChange={(e) => {
                  const next = [...constraints];
                  next[idx].instruction = e.target.value;
                  setConstraints(next);
                }}
                required
              />
              <input
                className="input"
                placeholder="Voter hint (e.g. Intel Leak: One answer nodded to pop culture)"
                value={item.clue}
                onChange={(e) => {
                  const next = [...constraints];
                  next[idx].clue = e.target.value;
                  setConstraints(next);
                }}
                required
              />
            </div>
          ))}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPrompts([...prompts, { type: 'text', text: '' }])}
            >
              <Plus size={15} /> Add Prompt
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConstraints([...constraints, { instruction: '', clue: '' }])}
            >
              <ShieldAlert size={15} /> Add Constraint
            </button>
            <button type="submit" className="btn btn-primary">
              Publish Custom Deck
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
