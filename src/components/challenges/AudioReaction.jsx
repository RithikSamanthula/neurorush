import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sfx, speakDrop } from '../../audio';

const ROUNDS = 3;

export default function AudioReaction({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro | waiting | signal | result
  const [round, setRound] = useState(0);
  const [times, setTimes] = useState([]);
  const [lastMs, setLastMs] = useState(null);
  const [tooEarly, setTooEarly] = useState(false);

  const signalTime = useRef(null);
  const waitTimer = useRef(null);
  const hasSignaled = useRef(false);
  const phaseRef = useRef('intro');
  const timesRef = useRef([]);
  const roundRef = useRef(0);
  const processing = useRef(false);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { timesRef.current = times; }, [times]);
  useEffect(() => { roundRef.current = round; }, [round]);

  function startRound() {
    hasSignaled.current = false;
    processing.current = false;
    setTooEarly(false);
    setLastMs(null);
    setPhase('waiting');

    const delay = 2000 + Math.random() * 3000;
    waitTimer.current = setTimeout(() => {
      if (processing.current) return;
      hasSignaled.current = true;
      signalTime.current = performance.now();
      setPhase('signal');
      speakDrop();
      sfx.drop();
    }, delay);
  }

  useEffect(() => {
    const handleKey = (e) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (processing.current) return;

      const p = phaseRef.current;

      if (p === 'intro') {
        setRound(1);
        startRound();
        return;
      }

      if (p === 'waiting') {
        processing.current = true;
        clearTimeout(waitTimer.current);
        setTooEarly(true);
        setPhase('result');
        sfx.tooEarly();
        const newTimes = [...timesRef.current, 999];
        setTimes(newTimes);
        timesRef.current = newTimes;
        const nextRound = roundRef.current + 1;
        setTimeout(() => {
          if (nextRound > ROUNDS) {
            onComplete({ times: newTimes });
          } else {
            setRound(nextRound);
            roundRef.current = nextRound;
            startRound();
          }
        }, 1800);
        return;
      }

      if (p === 'signal') {
        processing.current = true;
        const ms = Math.round(performance.now() - signalTime.current);
        setLastMs(ms);
        setPhase('result');
        sfx.catch();
        const newTimes = [...timesRef.current, ms];
        setTimes(newTimes);
        timesRef.current = newTimes;
        const nextRound = roundRef.current + 1;
        setTimeout(() => {
          if (nextRound > ROUNDS) {
            onComplete({ times: newTimes });
          } else {
            setRound(nextRound);
            roundRef.current = nextRound;
            startRound();
          }
        }, 1800);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearTimeout(waitTimer.current);
    };
  }, [onComplete]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-8 px-4"
      style={{ background: '#0c4a6e' }}
    >
      {/* Header */}
      <div className="text-center">
        <div className="text-base font-bold mb-1" style={{ color: '#38bdf8' }}>Challenge 2 of 4</div>
        <div className="text-3xl font-black">🎧 Sound Test</div>
      </div>

      {/* Round dots */}
      <div className="flex gap-4">
        {Array.from({ length: ROUNDS }, (_, i) => (
          <div
            key={i}
            className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-black"
            style={{
              background: i < times.length
                ? (times[i] < 999 ? '#16a34a' : '#dc2626')
                : i === round - 1 ? '#1d4ed8' : '#1e3a5f',
              color: 'white',
            }}
          >
            {i < times.length
              ? (times[i] < 999 ? '✓' : '✗')
              : i + 1}
          </div>
        ))}
      </div>

      {/* Main display */}
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center"
          >
            <div className="text-8xl mb-6">🔇</div>
            <div className="text-2xl font-bold mb-2" style={{ color: '#bae6fd' }}>
              The screen goes dark.
            </div>
            <div className="text-2xl font-bold mb-8" style={{ color: '#bae6fd' }}>
              Press SPACE when you hear "DROP!"
            </div>
            <div
              className="text-xl font-black px-6 py-4 rounded-2xl"
              style={{ background: '#1d4ed8' }}
            >
              Press SPACE to start →
            </div>
          </motion.div>
        )}

        {phase === 'waiting' && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="text-9xl mb-6"
            >
              👂
            </motion.div>
            <div className="text-2xl font-black" style={{ color: '#bae6fd' }}>
              Listening…
            </div>
          </motion.div>
        )}

        {phase === 'signal' && (
          <motion.div
            key="signal"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="text-center"
          >
            <div className="text-9xl mb-4">🔊</div>
            <div className="text-5xl font-black mb-4" style={{ color: '#facc15' }}>
              DROP!
            </div>
            <div className="text-2xl font-black" style={{ color: 'white' }}>
              Press SPACE!
            </div>
          </motion.div>
        )}

        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            {tooEarly ? (
              <>
                <div className="text-7xl mb-4">😬</div>
                <div className="text-3xl font-black" style={{ color: '#f87171' }}>
                  Too early!
                </div>
              </>
            ) : (
              <>
                <div className="text-7xl mb-4">✅</div>
                <div className="text-4xl font-black" style={{ color: '#4ade80' }}>
                  {lastMs}ms!
                </div>
                <div className="text-xl font-bold mt-2" style={{ color: '#bae6fd' }}>
                  {lastMs < 180 ? '⚡ Amazing!' : lastMs < 280 ? '👍 Great!' : 'Not bad!'}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
