import React from 'react';

export default function PlayerOverview({ user, recentMatches = [] }) {
  const stats = [
    { label: 'Games Played', value: user.gamesPlayed },
    { label: 'Lifetime Wins', value: user.wins },
    { label: 'Total Score', value: user.totalScore },
    { label: 'Detection Accuracy', value: `${user.detectionAccuracy}%` },
    { label: 'Saboteur Rounds', value: user.saboteurRounds },
    { label: 'Stealth Wins', value: user.saboteurStealthWins },
    { label: 'Best Answer Streak', value: user.bestAnswerStreak }
  ];

  return (
    <div className="grid-2">
      <div className="card">
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0 }}>{user.username}</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 10
          }}
        >
          {stats.map((s) => (
            <div key={s.label} className="player-chip">
              <span>{s.label}</span>
              <strong className="mono">{s.value}</strong>
            </div>
          ))}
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
              {recentMatches.map((m) => (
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
              {recentMatches.length === 0 && (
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
  );
}
