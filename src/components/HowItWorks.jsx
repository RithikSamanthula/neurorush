import { motion } from 'framer-motion';
import { sfx } from '../audio';

const CHALLENGES = [
  {
    icon: '📏', title: 'Ruler Drop', color: '#f59e0b', bg: '#78350f',
    desc: 'A ruler drops at a random time. Press SPACE the instant it falls to measure your reaction speed!',
    keys: 'SPACE',
  },
  {
    icon: '🎧', title: 'Sound Test', color: '#38bdf8', bg: '#0c4a6e',
    desc: 'The screen goes dark. Listen carefully — press SPACE as soon as you hear "DROP!"',
    keys: 'SPACE',
  },
  {
    icon: '🎨', title: 'Color Confusion', color: '#c084fc', bg: '#4a1d96',
    desc: 'A word appears in a different color ink. Press the KEY for the ink color — not the word!',
    keys: 'R  B  G  Y',
  },
  {
    icon: '👁️', title: 'Spot the Flash', color: '#4ade80', bg: '#14532d',
    desc: 'A circle flashes at the edge of the screen. Press the arrow key for the direction it appeared!',
    keys: '↑  ↓  ←  →',
  },
];

export default function HowItWorks({ onBack }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center py-10 px-4 overflow-y-auto"
      style={{ background: '#111827' }}
    >
      <div className="w-full max-w-sm flex flex-col gap-5">
        <div className="text-center mb-2">
          <div className="text-3xl font-black">❓ How to Play</div>
          <div className="text-base font-bold mt-1" style={{ color: '#6b7280' }}>
            4 challenges · about 2 minutes
          </div>
        </div>

        {CHALLENGES.map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl p-5"
            style={{ background: c.bg }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">{c.icon}</span>
              <div>
                <div className="text-xs font-bold" style={{ color: c.color }}>CHALLENGE {i + 1}</div>
                <div className="text-xl font-black">{c.title}</div>
              </div>
            </div>
            <p className="text-base font-bold mb-3" style={{ color: 'rgba(255,255,255,0.85)' }}>
              {c.desc}
            </p>
            <div
              className="text-sm font-black px-3 py-2 rounded-xl inline-block"
              style={{ background: 'rgba(0,0,0,0.3)', color: c.color }}
            >
              Keys: {c.keys}
            </div>
          </motion.div>
        ))}

        {/* Scoring */}
        <div className="rounded-2xl p-5" style={{ background: '#1f2937' }}>
          <div className="text-xl font-black mb-3">Score Tiers</div>
          <div className="flex flex-col gap-2">
            {[
              { t: '💎 Platinum', s: '400+', c: '#e2e8f0' },
              { t: '🥇 Gold', s: '280–399', c: '#fbbf24' },
              { t: '🥈 Silver', s: '160–279', c: '#d1d5db' },
              { t: '🥉 Bronze', s: '0–159', c: '#fb923c' },
            ].map(t => (
              <div key={t.t} className="flex justify-between items-center">
                <span className="text-lg font-black" style={{ color: t.c }}>{t.t}</span>
                <span className="text-base font-bold" style={{ color: '#6b7280' }}>{t.s} pts</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => { sfx.keyPress(); onBack(); }}
          className="w-full py-4 rounded-2xl text-xl font-black"
          style={{ background: '#374151', color: '#d1d5db' }}
        >
          ← Back to Start
        </button>
      </div>
    </div>
  );
}
