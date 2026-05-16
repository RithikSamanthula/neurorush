import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sfx } from '../audio';

function getBrainType(scores) {
  const reflexMs = scores.reflex?.reactionMs ?? 999;
  const audioTimes = (scores.audio?.times ?? []).filter(t => t < 999);
  const audioAvg = audioTimes.length > 0
    ? audioTimes.reduce((a, b) => a + b, 0) / audioTimes.length
    : 999;
  const stroopAcc = scores.stroop?.accuracy ?? 0;
  const periphAcc = scores.peripheral?.accuracy ?? 0;

  if (reflexMs < 150 && audioAvg < 200 && stroopAcc > 85 && periphAcc > 85)
    return { type: 'Elite Brain! 🏆', color: '#f59e0b', bg: '#78350f' };
  if (reflexMs < 180 && stroopAcc > 75)
    return { type: 'Speed Machine! ⚡', color: '#c084fc', bg: '#4a1d96' };
  if (audioAvg < 200 && periphAcc > 80)
    return { type: 'Super Senses! 👁️', color: '#38bdf8', bg: '#0c4a6e' };
  if (stroopAcc > 85)
    return { type: 'Focus Champion! 🎯', color: '#4ade80', bg: '#14532d' };
  if (periphAcc > 75)
    return { type: 'Eagle Eyes! 🦅', color: '#4ade80', bg: '#14532d' };
  return { type: 'Brain in Training! 💪', color: '#fb923c', bg: '#7c2d12' };
}

function getTier(score) {
  if (score >= 400) return { name: 'Platinum! 💎', color: '#e2e8f0', bg: '#1e293b' };
  if (score >= 280) return { name: 'Gold! 🥇', color: '#fbbf24', bg: '#78350f' };
  if (score >= 160) return { name: 'Silver! 🥈', color: '#d1d5db', bg: '#374151' };
  return { name: 'Bronze! 🥉', color: '#fb923c', bg: '#7c2d12' };
}

export default function ResultsScreen({ playerName, scores, onPlayAgain, onLeaderboard }) {
  const [visible, setVisible] = useState(0);

  const reflexMs = scores.reflex?.reactionMs;
  const reflexLabel =
    reflexMs === -1 ? 'Too early 😬' :
    reflexMs === 999 ? 'Missed 💨' :
    `${reflexMs}ms`;
  const reflexColor =
    !reflexMs || reflexMs > 300 ? '#ef4444' :
    reflexMs < 180 ? '#fbbf24' : '#4ade80';

  const audioTimes = scores.audio?.times ?? [];
  const validAudio = audioTimes.filter(t => t < 999);
  const audioAvg = validAudio.length > 0
    ? Math.round(validAudio.reduce((a, b) => a + b, 0) / validAudio.length)
    : 999;
  const audioLabel = audioAvg < 999 ? `${audioAvg}ms avg` : 'Missed 💨';
  const audioColor = audioAvg < 200 ? '#fbbf24' : audioAvg < 300 ? '#4ade80' : '#ef4444';

  const stroopAcc = scores.stroop?.accuracy ?? 0;
  const stroopColor = stroopAcc > 80 ? '#fbbf24' : stroopAcc > 60 ? '#4ade80' : '#ef4444';

  const periphAcc = scores.peripheral?.accuracy ?? 0;
  const periphColor = periphAcc > 80 ? '#fbbf24' : periphAcc > 60 ? '#4ade80' : '#ef4444';

  const totalScore =
    (scores.stroop?.score ?? 0) +
    (scores.peripheral?.score ?? 0) +
    (reflexMs && reflexMs < 500 ? Math.round((500 - reflexMs) / 5) : 0) +
    (audioAvg < 500 ? Math.round((500 - audioAvg) / 5) : 0);

  const brainType = getBrainType(scores);
  const tier = getTier(totalScore);

  const audioVsVisual =
    reflexMs && reflexMs > 0 && reflexMs < 999 && audioAvg < 999
      ? reflexMs - audioAvg
      : null;

  useEffect(() => {
    sfx.complete();
    const timers = [
      setTimeout(() => setVisible(1), 300),
      setTimeout(() => setVisible(2), 700),
      setTimeout(() => setVisible(3), 1100),
      setTimeout(() => { setVisible(4); sfx.levelUp(); }, 1500),
      setTimeout(() => setVisible(5), 2000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const stats = [
    { icon: '⚡', label: 'Reflex Speed', value: reflexLabel, color: reflexColor },
    { icon: '🎧', label: 'Sound Reaction', value: audioLabel, color: audioColor },
    { icon: '🎨', label: 'Color Accuracy', value: `${stroopAcc}%`, color: stroopColor },
    { icon: '👁️', label: 'Vision Score', value: `${periphAcc}%`, color: periphColor },
  ];

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10 px-4 overflow-y-auto gap-5"
      style={{ background: '#111827' }}
    >
      {/* Header */}
      {visible >= 1 && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="text-4xl mb-1">🧠</div>
          <div className="text-3xl font-black">{playerName}'s Brain Report</div>
        </motion.div>
      )}

      {/* Stat cards */}
      <div className="w-full max-w-sm flex flex-col gap-3">
        {stats.map((s, i) => (
          visible >= i + 2 ? (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between px-5 py-4 rounded-2xl"
              style={{ background: '#1f2937' }}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{s.icon}</span>
                <span className="text-lg font-bold" style={{ color: '#d1d5db' }}>{s.label}</span>
              </div>
              <span className="text-xl font-black" style={{ color: s.color }}>{s.value}</span>
            </motion.div>
          ) : null
        ))}
      </div>

      {/* Audio vs Visual */}
      {visible >= 4 && audioVsVisual !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full max-w-sm px-5 py-4 rounded-2xl text-center"
          style={{ background: '#1e3a5f' }}
        >
          <div className="text-base font-black" style={{ color: '#bae6fd' }}>
            {Math.abs(audioVsVisual) < 20
              ? '🎯 Your eyes and ears are perfectly matched!'
              : audioVsVisual > 0
                ? `🎧 Your ears were ${audioVsVisual}ms faster than your eyes!`
                : `👁️ Your eyes were ${Math.abs(audioVsVisual)}ms faster than your ears!`}
          </div>
        </motion.div>
      )}

      {/* Brain Type + Tier */}
      {visible >= 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-full max-w-sm flex flex-col gap-3"
        >
          <div
            className="px-5 py-5 rounded-2xl text-center"
            style={{ background: brainType.bg }}
          >
            <div className="text-sm font-bold mb-1" style={{ color: brainType.color }}>
              YOUR BRAIN TYPE
            </div>
            <div className="text-3xl font-black" style={{ color: 'white' }}>
              {brainType.type}
            </div>
          </div>

          <div
            className="px-5 py-5 rounded-2xl flex items-center justify-between"
            style={{ background: tier.bg }}
          >
            <div>
              <div className="text-sm font-bold" style={{ color: tier.color }}>FINAL SCORE</div>
              <div className="text-5xl font-black" style={{ color: 'white' }}>{totalScore}</div>
            </div>
            <div className="text-4xl font-black" style={{ color: tier.color }}>{tier.name}</div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 mt-2">
            <button
              onClick={() => { sfx.levelUp(); onPlayAgain(); }}
              className="w-full py-5 rounded-2xl text-2xl font-black"
              style={{ background: '#16a34a', color: 'white' }}
            >
              ▶ Play Again
            </button>
            <button
              onClick={() => { sfx.keyPress(); onLeaderboard(totalScore, brainType.type); }}
              className="w-full py-4 rounded-2xl text-xl font-black"
              style={{ background: '#1d4ed8', color: 'white' }}
            >
              🏆 High Scores
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
