import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sfx } from '../audio';

function getLeaderboard() {
  try { return JSON.parse(localStorage.getItem('neurorush_leaderboard') || '[]'); }
  catch { return []; }
}

function saveLeaderboard(entries) {
  localStorage.setItem('neurorush_leaderboard', JSON.stringify(entries));
}

function getTier(score) {
  if (score >= 400) return '💎 Platinum';
  if (score >= 280) return '🥇 Gold';
  if (score >= 160) return '🥈 Silver';
  return '🥉 Bronze';
}

const RANK_COLORS = ['#fbbf24', '#d1d5db', '#fb923c'];

export default function Leaderboard({ playerName, newScore, brainType, onBack }) {
  const [entries, setEntries] = useState([]);
  const [newIndex, setNewIndex] = useState(-1);

  useEffect(() => {
    let board = getLeaderboard();

    if (newScore !== undefined && newScore !== null && playerName) {
      const entry = {
        name: playerName,
        score: newScore,
        brainType: brainType || 'Brain in Training!',
        ts: Date.now(),
        date: new Date().toLocaleDateString(),
      };
      board = [entry, ...board].sort((a, b) => b.score - a.score).slice(0, 30);
      saveLeaderboard(board);
      setNewIndex(board.findIndex(e => e.ts === entry.ts));
      if (board.findIndex(e => e.ts === entry.ts) < 3) sfx.complete();
    }

    setEntries(board);
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10 px-4 overflow-y-auto"
      style={{ background: '#111827' }}
    >
      <div className="w-full max-w-sm flex flex-col gap-4">
        {/* Header */}
        <div className="text-center mb-2">
          <div className="text-5xl mb-2">🏆</div>
          <div className="text-3xl font-black">High Scores</div>
        </div>

        {/* Entries */}
        {entries.length === 0 && (
          <div className="text-center py-10 text-xl font-bold" style={{ color: '#6b7280' }}>
            No scores yet! Be the first.
          </div>
        )}

        {entries.map((entry, i) => {
          const isNew = i === newIndex;
          const rankColor = i < 3 ? RANK_COLORS[i] : '#6b7280';
          return (
            <motion.div
              key={entry.ts}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 px-5 py-4 rounded-2xl"
              style={{
                background: isNew ? '#1e3a5f' : i === 0 ? '#1c1400' : '#1f2937',
                border: isNew ? '3px solid #38bdf8' : '3px solid transparent',
              }}
            >
              {/* Rank */}
              <div
                className="text-2xl font-black w-8 text-center flex-shrink-0"
                style={{ color: rankColor }}
              >
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
              </div>

              {/* Name + brain type */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black truncate">{entry.name}</span>
                  {isNew && (
                    <span
                      className="text-xs font-black px-2 py-0.5 rounded-full"
                      style={{ background: '#1d4ed8', color: 'white' }}
                    >
                      YOU!
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold" style={{ color: '#6b7280' }}>
                  {getTier(entry.score)}
                </div>
              </div>

              {/* Score */}
              <div className="text-2xl font-black flex-shrink-0" style={{ color: rankColor }}>
                {entry.score}
              </div>
            </motion.div>
          );
        })}

        <button
          onClick={() => { sfx.keyPress(); onBack(); }}
          className="w-full mt-4 py-4 rounded-2xl text-xl font-black"
          style={{ background: '#374151', color: '#d1d5db' }}
        >
          ← Back to Start
        </button>
      </div>
    </div>
  );
}
