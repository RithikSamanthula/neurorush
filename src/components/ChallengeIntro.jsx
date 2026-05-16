import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sfx } from '../audio';

const CHALLENGES = [
  {
    num: 1, title: 'Ruler Drop', icon: '📏', color: '#f59e0b', bg: '#78350f',
    desc: 'Press SPACE the moment the ruler falls!',
    tip: 'Keep your finger ready on the spacebar.',
  },
  {
    num: 2, title: 'Sound Test', icon: '🎧', color: '#38bdf8', bg: '#0c4a6e',
    desc: 'Press SPACE when you hear "DROP!"',
    tip: 'Close your eyes for an extra challenge!',
  },
  {
    num: 3, title: 'Color Confusion', icon: '🎨', color: '#c084fc', bg: '#4a1d96',
    desc: 'Press the key for the COLOR OF THE INK — not the word!',
    tip: 'R = Red   B = Blue   G = Green   Y = Yellow',
  },
  {
    num: 4, title: 'Spot the Flash', icon: '👁️', color: '#4ade80', bg: '#14532d',
    desc: 'Press the arrow key showing where the flash appeared!',
    tip: 'Keep your eyes on the center dot.',
  },
];

export default function ChallengeIntro({ challengeIndex, onReady }) {
  const [count, setCount] = useState(3);
  const c = CHALLENGES[challengeIndex];

  useEffect(() => {
    sfx.countdown();
    let n = 3;
    const interval = setInterval(() => {
      n--;
      if (n > 0) { sfx.countdown(); setCount(n); }
      else { sfx.go(); clearInterval(interval); setTimeout(onReady, 300); }
    }, 900);
    return () => clearInterval(interval);
  }, [challengeIndex]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 gap-8"
      style={{ background: '#111827' }}
    >
      {/* Challenge card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm rounded-3xl p-8 text-center"
        style={{ background: c.bg }}
      >
        <div className="text-2xl font-bold mb-1" style={{ color: c.color }}>
          Round {c.num} of 4
        </div>
        <div className="text-7xl my-4">{c.icon}</div>
        <div className="text-3xl font-black mb-4" style={{ color: 'white' }}>
          {c.title}
        </div>
        <div className="text-xl font-bold mb-3" style={{ color: 'white' }}>
          {c.desc}
        </div>
        <div
          className="text-base font-bold px-3 py-2 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.3)', color: c.color }}
        >
          {c.tip}
        </div>
      </motion.div>

      {/* Countdown */}
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="text-9xl font-black"
          style={{ color: count === 1 ? '#ef4444' : count === 2 ? '#f59e0b' : '#4ade80' }}
        >
          {count}
        </motion.div>
      </AnimatePresence>

      <div className="text-xl font-bold" style={{ color: '#6b7280' }}>
        Get ready!
      </div>
    </div>
  );
}
