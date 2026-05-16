import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sfx } from '../../audio';

const DIRECTIONS = ['up', 'down', 'left', 'right'];
const KEY_MAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const TOTAL_ROUNDS = 10;

const DIR_ARROWS = { up: '↑', down: '↓', left: '←', right: '→' };
const DIR_LABEL  = { up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT' };

function flashStyle(dir) {
  const base = { position: 'absolute', width: 56, height: 56, borderRadius: '50%', background: '#4ade80' };
  switch (dir) {
    case 'up':    return { ...base, top: 12, left: '50%', transform: 'translateX(-50%)' };
    case 'down':  return { ...base, bottom: 12, left: '50%', transform: 'translateX(-50%)' };
    case 'left':  return { ...base, left: 12, top: '50%', transform: 'translateY(-50%)' };
    case 'right': return { ...base, right: 12, top: '50%', transform: 'translateY(-50%)' };
    default:      return base;
  }
}

export default function PeripheralVision({ onComplete }) {
  const [phase, setPhase] = useState('countdown');
  const [countDown, setCountDown] = useState(3);
  const [round, setRound] = useState(0);
  const [activeDir, setActiveDir] = useState(null);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]);
  const [lastCorrect, setLastCorrect] = useState(null);

  const g = useRef({
    round: 0,
    score: 0,
    results: [],
    dir: null,
    flashStart: null,
    processing: false,
  });

  const hideTimer = useRef(null);

  const startRound = useCallback((roundNum) => {
    const dir = DIRECTIONS[Math.floor(Math.random() * 4)];
    const flashDuration = Math.max(350, 900 - roundNum * 55);

    g.current.dir = dir;
    g.current.flashStart = performance.now();
    g.current.processing = false;

    setActiveDir(dir);
    setPhase('showing');
    setLastCorrect(null);
    sfx.flash();

    hideTimer.current = setTimeout(() => {
      setActiveDir(null);
      setPhase('waiting');
    }, flashDuration);
  }, []);

  const handleAnswer = useCallback((pressedDir) => {
    if (g.current.processing) return;
    const p = g.current;
    if (!p.dir) return;

    g.current.processing = true;
    clearTimeout(hideTimer.current);

    const correct = pressedDir === p.dir;
    if (correct) sfx.success(); else sfx.fail();

    const newScore = correct ? p.score + 10 : p.score;
    const newResults = [...p.results, correct];
    const nextRound = p.round + 1;

    g.current.score = newScore;
    g.current.results = newResults;
    g.current.round = nextRound;
    g.current.dir = null;

    setScore(newScore);
    setResults(newResults);
    setActiveDir(null);
    setLastCorrect(correct);
    setPhase('result');

    setTimeout(() => {
      if (nextRound >= TOTAL_ROUNDS) {
        sfx.complete();
        const accuracy = Math.round((newResults.filter(Boolean).length / newResults.length) * 100);
        onComplete({ score: newScore, accuracy, avgReactionMs: 0 });
      } else {
        setRound(nextRound);
        setTimeout(() => startRound(nextRound), 400);
      }
    }, 500);
  }, [startRound, onComplete]);

  // Countdown
  useEffect(() => {
    let c = 3;
    sfx.countdown();
    const interval = setInterval(() => {
      c--;
      if (c > 0) { sfx.countdown(); setCountDown(c); }
      else {
        clearInterval(interval);
        sfx.go();
        setPhase('waiting');
        setTimeout(() => startRound(0), 400);
      }
    }, 900);
    return () => clearInterval(interval);
  }, [startRound]);

  useEffect(() => {
    const handleKey = (e) => {
      const dir = KEY_MAP[e.code];
      if (!dir) return;
      e.preventDefault();
      handleAnswer(dir);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleAnswer]);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  if (phase === 'countdown') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6"
        style={{ background: '#052e16' }}>
        <div className="text-3xl font-black">👁️ Spot the Flash</div>
        <div className="text-9xl font-black" style={{ color: '#4ade80' }}>{countDown}</div>
        <div className="text-xl font-bold" style={{ color: '#6b7280' }}>Get ready!</div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6 select-none"
      style={{ background: '#052e16' }}
    >
      {/* Header */}
      <div className="text-center">
        <div className="text-base font-bold mb-1" style={{ color: '#4ade80' }}>Challenge 4 of 4</div>
        <div className="text-3xl font-black">👁️ Spot the Flash</div>
      </div>

      {/* Score + round */}
      <div className="flex gap-6 items-center">
        <div className="text-xl font-black">{score} pts</div>
        <div className="text-base font-bold" style={{ color: '#6b7280' }}>
          {Math.min(g.current.round + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
        </div>
      </div>

      {/* Flash arena */}
      <div
        className="relative rounded-3xl"
        style={{
          width: 320,
          height: 320,
          background: '#064e3b',
          border: '4px solid #065f46',
        }}
      >
        {/* Center dot + instruction */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2"
        >
          <div
            className="w-5 h-5 rounded-full"
            style={{ background: '#6b7280' }}
          />
          <div className="text-sm font-bold" style={{ color: '#374151' }}>
            look here
          </div>
        </div>

        {/* Flash */}
        <AnimatePresence>
          {activeDir && (
            <motion.div
              key={`flash-${round}`}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ duration: 0.12 }}
              style={flashStyle(activeDir)}
            />
          )}
        </AnimatePresence>

        {/* Feedback overlay in center */}
        {phase === 'result' && lastCorrect !== null && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="text-5xl font-black px-6 py-4 rounded-2xl"
              style={{
                background: lastCorrect ? '#16a34a' : '#dc2626',
                color: 'white',
              }}
            >
              {lastCorrect ? '✓' : '✗'}
            </div>
          </div>
        )}
      </div>

      {/* Arrow keys visual */}
      <div className="flex flex-col items-center gap-1">
        <div className="text-sm font-bold mb-1" style={{ color: '#6b7280' }}>
          Press the arrow key where the flash appeared
        </div>
        <div className="flex flex-col items-center gap-1">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black"
            style={{ background: '#065f46', color: '#4ade80' }}
          >
            ↑
          </div>
          <div className="flex gap-1">
            {['←', '↓', '→'].map(a => (
              <div
                key={a}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black"
                style={{ background: '#065f46', color: '#4ade80' }}
              >
                {a}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Result dots */}
      <div className="flex gap-2 flex-wrap justify-center max-w-xs">
        {results.map((r, i) => (
          <div key={i} className="w-4 h-4 rounded-full"
            style={{ background: r ? '#16a34a' : '#dc2626' }} />
        ))}
        {Array.from({ length: TOTAL_ROUNDS - results.length }, (_, i) => (
          <div key={`e-${i}`} className="w-4 h-4 rounded-full" style={{ background: '#1f2937' }} />
        ))}
      </div>
    </div>
  );
}
