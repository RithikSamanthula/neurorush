import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sfx } from '../../audio';

const RULER_CM = 30;
const PX_PER_CM = 13;
const RULER_HEIGHT = RULER_CM * PX_PER_CM;
const CONTAINER_HEIGHT = 480;

export default function RulerDrop({ onComplete }) {
  const [phase, setPhase] = useState('waiting'); // waiting | dropping | caught | tooEarly | missed
  const [rulerY, setRulerY] = useState(0);
  const [reactionMs, setReactionMs] = useState(null);

  const dropStartTime = useRef(null);
  const animFrameRef = useRef(null);
  const waitTimerRef = useRef(null);
  const hasDropped = useRef(false);
  const hasCaught = useRef(false);
  const phaseRef = useRef('waiting');

  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const startDrop = useCallback(() => {
    if (hasDropped.current) return;
    hasDropped.current = true;
    dropStartTime.current = performance.now();
    setPhase('dropping');
    sfx.drop();

    const animate = (now) => {
      const elapsed = now - dropStartTime.current;
      const fallPx = 0.5 * 9800 * (elapsed / 1000) ** 2;
      const maxFall = CONTAINER_HEIGHT - 20;
      if (fallPx >= maxFall) {
        setRulerY(maxFall);
        setPhase('missed');
        sfx.fail();
        setTimeout(() => onComplete({ reactionMs: 999, missed: true }), 2000);
        return;
      }
      setRulerY(fallPx);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, [onComplete]);

  useEffect(() => {
    const delay = 2000 + Math.random() * 3000;
    waitTimerRef.current = setTimeout(startDrop, delay);

    const handleKey = (e) => {
      if (e.code !== 'Space') return;
      e.preventDefault();

      if (!hasDropped.current) {
        clearTimeout(waitTimerRef.current);
        sfx.tooEarly();
        setPhase('tooEarly');
        setTimeout(() => onComplete({ reactionMs: -1, tooEarly: true }), 2200);
        return;
      }
      if (hasCaught.current) return;
      hasCaught.current = true;

      const ms = Math.round(performance.now() - dropStartTime.current);
      cancelAnimationFrame(animFrameRef.current);
      setReactionMs(ms);
      setPhase('caught');
      sfx.catch();
      setTimeout(() => onComplete({ reactionMs: ms }), 2200);
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearTimeout(waitTimerRef.current);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [startDrop, onComplete]);

  const ticks = Array.from({ length: RULER_CM + 1 }, (_, i) => i);

  const getLabel = () => {
    if (!reactionMs) return '';
    if (reactionMs < 150) return '⚡ Super fast!';
    if (reactionMs < 220) return '🔥 Really good!';
    if (reactionMs < 300) return '👍 Not bad!';
    return '🐢 Keep practicing!';
  };

  const getBgColor = () => {
    if (!reactionMs) return '#16a34a';
    if (reactionMs < 150) return '#b45309';
    if (reactionMs < 220) return '#15803d';
    if (reactionMs < 300) return '#0369a1';
    return '#7c3aed';
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6 px-4"
      style={{ background: '#111827' }}
    >
      {/* Header */}
      <div className="text-center">
        <div className="text-base font-bold mb-1" style={{ color: '#f59e0b' }}>Challenge 1 of 4</div>
        <div className="text-3xl font-black">📏 Ruler Drop</div>
      </div>

      {/* Status message */}
      <div
        className="text-xl font-black px-6 py-3 rounded-2xl text-center"
        style={{
          background:
            phase === 'waiting' ? '#1f2937' :
            phase === 'dropping' ? '#7c2d12' :
            phase === 'caught' ? '#14532d' :
            phase === 'tooEarly' ? '#7f1d1d' : '#1f2937',
          color:
            phase === 'waiting' ? '#9ca3af' :
            phase === 'dropping' ? '#fb923c' :
            phase === 'caught' ? '#4ade80' :
            phase === 'tooEarly' ? '#f87171' : '#9ca3af',
        }}
      >
        {phase === 'waiting' && '👀  Watch the ruler… wait for it!'}
        {phase === 'dropping' && '⬇️  Press SPACE now!'}
        {phase === 'caught' && `✅  You got it in ${reactionMs}ms!`}
        {phase === 'tooEarly' && '😬  Too early! Wait for the drop.'}
        {phase === 'missed' && '💨  You missed it!'}
      </div>

      {/* Ruler */}
      <div
        className="relative flex justify-center overflow-hidden"
        style={{ width: 100, height: CONTAINER_HEIGHT }}
      >
        <motion.div
          animate={{ y: rulerY }}
          transition={{ duration: 0 }}
          style={{ position: 'absolute', top: 0, width: 68, height: RULER_HEIGHT }}
        >
          <div
            className="relative w-full h-full rounded-b"
            style={{ background: '#fbbf24', border: '2px solid #92400e' }}
          >
            {ticks.map(i => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: i * PX_PER_CM,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div style={{
                  height: 1,
                  background: '#78350f',
                  width: i % 5 === 0 ? '55%' : i % 2 === 0 ? '35%' : '20%',
                }} />
                {i % 5 === 0 && i > 0 && (
                  <span style={{
                    position: 'absolute',
                    left: '58%',
                    fontSize: 8,
                    color: '#78350f',
                    fontWeight: 'bold',
                    fontFamily: 'monospace',
                  }}>
                    {i}
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Feedback card */}
      <AnimatePresence>
        {(phase === 'caught' || phase === 'tooEarly' || phase === 'missed') && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="text-center px-8 py-5 rounded-2xl"
            style={{ background: getBgColor() }}
          >
            {phase === 'caught' && (
              <>
                <div className="text-3xl font-black">{getLabel()}</div>
                <div className="text-lg font-bold mt-1" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  {reactionMs}ms reaction time
                </div>
              </>
            )}
            {phase === 'tooEarly' && (
              <div className="text-3xl font-black">Too early! 😬</div>
            )}
            {phase === 'missed' && (
              <div className="text-3xl font-black">Missed it! 😅</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'waiting' && (
        <div className="text-base font-bold" style={{ color: '#4b5563' }}>
          Finger on SPACE bar…
        </div>
      )}
    </div>
  );
}
