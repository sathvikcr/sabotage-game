import React, { useEffect, useState } from 'react';
import { Trophy, RefreshCw, Award, Skull, Target, Flame } from 'lucide-react';
import { apiRequest } from '../api';

export default function LeaderboardAndDb() {
  const [leaderboard, setLeaderboard] = useState({
    players: [],
    awards: {},
    recentMatches: []
  });
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const lb = await apiRequest('/api/leaderboard');
      setLeaderboard(lb);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={20} color="#087e8b" />
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Global Leaderboard</h1>
        </div>
        <button type="button" className="btn btn-secondary" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} /> {loading ? 'Refreshing...' : 'Refresh Live Data'}
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Award size={20} color="#b37a16" />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Hall of Fame — Party Awards</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 12
          }}
        >
          <div
            className="submission-card"
            style={{
              borderColor: '#e4ad43',
              background: '#fff1ce'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#98601b', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
              <Trophy size={15} /> OVERALL CHAMPION
            </div>
            {leaderboard.awards?.champion ? (
              <>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {leaderboard.awards.champion.username}
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {leaderboard.awards.champion.totalScore} pts · {leaderboard.awards.champion.wins} wins
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Unclaimed yet</div>
            )}
          </div>

          <div
            className="submission-card"
            style={{
              borderColor: '#e4a5b8',
              background: '#ffe9ee'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8c3458', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
              <Skull size={15} /> SNEAKIEST SABOTEUR
            </div>
            {leaderboard.awards?.sneakiestSaboteur ? (
              <>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {leaderboard.awards.sneakiestSaboteur.username}
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {leaderboard.awards.sneakiestSaboteur.stealthWins} stealth wins
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Unclaimed yet</div>
            )}
          </div>

          <div
            className="submission-card"
            style={{
              borderColor: '#8bc8c5',
              background: '#e4f4ef'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--cyan)', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
              <Target size={15} /> SHARPEST DETECTIVE
            </div>
            {leaderboard.awards?.sharpestDetective ? (
              <>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {leaderboard.awards.sharpestDetective.username}
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {leaderboard.awards.sharpestDetective.accuracy}% ({leaderboard.awards.sharpestDetective.correctAccusations}/
                  {leaderboard.awards.sharpestDetective.totalAccusations})
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Unclaimed yet</div>
            )}
          </div>

          <div
            className="submission-card"
            style={{
              borderColor: '#80c4a8',
              background: '#d7f1df'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#11634f', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
              <Flame size={15} /> MOST ACTIVE
            </div>
            {leaderboard.awards?.mostActive ? (
              <>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {leaderboard.awards.mostActive.username}
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {leaderboard.awards.mostActive.gamesPlayed} matches played
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Unclaimed yet</div>
            )}
          </div>

          <div
            className="submission-card"
            style={{ borderColor: '#e4ad43', background: '#fff1ce' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#98601b', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
              <Flame size={15} /> HOT STREAK
            </div>
            {leaderboard.awards?.streakChampion ? (
              <>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {leaderboard.awards.streakChampion.username}
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {leaderboard.awards.streakChampion.bestAnswerStreak} Best Answers in a row
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Unclaimed yet</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem' }}>Top Agents</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Agent</th>
                  <th>Score</th>
                  <th>Wins</th>
                  <th>Detect %</th>
                  <th>Best Streak</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.players.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="mono">{idx + 1}</td>
                    <td>
                      <strong>{p.username}</strong>
                    </td>
                    <td className="mono">{p.totalScore}</td>
                    <td className="mono">{p.wins}</td>
                    <td className="mono">{p.detectionAccuracy}%</td>
                    <td className="mono">{p.bestAnswerStreak}</td>
                  </tr>
                ))}
                {leaderboard.players.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--muted)' }}>
                      No registered players yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem' }}>Recent Matches</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Deck</th>
                  <th>Winner</th>
                  <th>Rounds</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.recentMatches.map((m) => (
                  <tr key={m.id}>
                    <td className="mono">{m.room_code}</td>
                    <td>{m.deck_title}</td>
                    <td>
                      <strong>{m.winner_username || 'Tie'}</strong>
                    </td>
                    <td className="mono">{m.rounds_played}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
