import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sfx } from '../../audio';

const COLORS = [
  { name: 'RED',    key: 'r', solid: '#dc2626' },
  { name: 'BLUE',   key: 'b', solid: '#1d4ed8' },
  { name: 'GREEN',  key: 'g', solid: '#16a34a' },
  { name: 'YELLOW', key: 'y', solid: '#ca8a04' },
];

const TOTAL_ROUNDS = 8;
const TIME_LIMIT = 3500;

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function generateQuestion() {
  const textColor = randomColor();
  let inkColor = randomColor();
  if (Math.random() < 0.65) {
    while (inkColor.name === textColor.name) inkColor = randomColor();
  }
  return { textColor, inkColor };
}

export default function StroopChallenge({ onComplete }) {
  const [round, setRound] = useState(0);
  const [question, setQuestion] = useState(() => generateQuestion());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [feedbackKey, setFeedbackKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [results, setResults] = useState([]);

  const g = useRef({
    round: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    results: [],
    reactionTimes: [],
    question: question,
    questionStart: performance.now(),
    processing: false,
  });

  const timerRaf = useRef(null);
  const timerStart = useRef(null);

  const advanceQuestion = useCallback((correct, reactionMs) => {
    const state = g.current;
    const newRound = state.round + 1;
    const newStreak = correct ? state.streak + 1 : 0;
    const newMaxStreak = Math.max(state.maxStreak, newStreak);
    const newScore = correct
      ? state.score + Math.max(10, Math.round((TIME_LIMIT - reactionMs) / 120))
      : state.score;
    const newResults = [...state.results, correct];
    const newRTs = correct ? [...state.reactionTimes, reactionMs] : state.reactionTimes;
    const newQuestion = generateQuestion();

    state.round = newRound;
    state.score = newScore;
    state.streak = newStreak;
    state.maxStreak = newMaxStreak;
    state.results = newResults;
    state.reactionTimes = newRTs;
    state.question = newQuestion;
    state.questionStart = performance.now();
    state.processing = false;

    if (newRound >= TOTAL_ROUNDS) {
      setResults(newResults);
      setScore(newScore);
      setStreak(newStreak);
      setFeedback(null);
      sfx.complete();
      const accuracy = Math.round((newResults.filter(Boolean).length / newResults.length) * 100);
      const avgRT = newRTs.length > 0
        ? Math.round(newRTs.reduce((a, b) => a + b, 0) / newRTs.length)
        : 0;
      setTimeout(() => onComplete({ score: newScore, accuracy, avgReactionMs: avgRT, maxStreak: newMaxStreak }), 800);
      return;
    }

    setRound(newRound);
    setQuestion(newQuestion);
    setScore(newScore);
    setStreak(newStreak);
    setResults(newResults);
    setTimeLeft(TIME_LIMIT);
    setFeedback(null);
  }, [onComplete]);

  // Timer per round
  useEffect(() => {
    timerStart.current = performance.now();
    setTimeLeft(TIME_LIMIT);

    const tick = () => {
      const left = Math.max(0, TIME_LIMIT - (performance.now() - timerStart.current));
      setTimeLeft(left);
      if (left <= 0) {
        if (!g.current.processing) {
          g.current.processing = true;
          setFeedback('wrong');
          setFeedbackKey(k => k + 1);
          sfx.fail();
          setTimeout(() => advanceQuestion(false, TIME_LIMIT), 500);
        }
        return;
      }
      timerRaf.current = requestAnimationFrame(tick);
    };

    timerRaf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(timerRaf.current);
  }, [round, advanceQuestion]);

  // Key handler
  useEffect(() => {
    const handleKey = (e) => {
      if (g.current.processing) return;
      const key = e.key.toLowerCase();
      const pressed = COLORS.find(c => c.key === key);
      if (!pressed) return;
      e.preventDefault();

      g.current.processing = true;
      cancelAnimationFrame(timerRaf.current);

      const reactionMs = Math.round(performance.now() - g.current.questionStart);
      const correct = pressed.name === g.current.question.inkColor.name;

      setFeedback(correct ? 'correct' : 'wrong');
      setFeedbackKey(k => k + 1);
      if (correct) sfx.success(); else sfx.fail();

      setTimeout(() => advanceQuestion(correct, reactionMs), 500);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [advanceQuestion]);

  const timerPct = (timeLeft / TIME_LIMIT) * 100;
  const timerColor = timerPct > 50 ? '#16a34a' : timerPct > 25 ? '#ca8a04' : '#dc2626';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-5 px-4"
      style={{ background: '#1e1b4b' }}
    >
      {/* Flash overlay */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            key={feedbackKey}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            exit={{}}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 pointer-events-none"
            style={{
              background: feedback === 'correct' ? '#16a34a' : '#dc2626',
              zIndex: 50,
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="text-center">
        <div className="text-base font-bold mb-1" style={{ color: '#c084fc' }}>Challenge 3 of 4</div>
        <div className="text-3xl font-black">🎨 Color Confusion</div>
      </div>

      {/* Score + streak */}
      <div className="flex items-center gap-6">
        <div className="text-xl font-black">{score} pts</div>
        {streak > 1 && (
          <div className="text-xl font-black" style={{ color: '#facc15' }}>🔥 {streak} streak!</div>
        )}
        <div className="text-base font-bold" style={{ color: '#6b7280' }}>
          {round + 1} / {TOTAL_ROUNDS}
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-72 h-4 rounded-full" style={{ background: '#374151' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${timerPct}%`,
            background: timerColor,
            transition: 'width 0.05s linear, background 0.3s',
          }}
        />
      </div>

      {/* Instruction */}
      <div
        className="text-lg font-black px-5 py-2 rounded-xl"
        style={{ background: '#312e81', color: '#c4b5fd' }}
      >
        Press the KEY for the INK COLOR — not the word!
      </div>

      {/* The stroop word */}
      <AnimatePresence mode="wait">
        <motion.div
          key={round}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="text-8xl font-black tracking-wide select-none"
          style={{ color: question.inkColor.solid }}
        >
          {question.textColor.name}
        </motion.div>
      </AnimatePresence>

      {/* Color key buttons */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {COLORS.map(c => (
          <div
            key={c.name}
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{ background: c.solid }}
          >
            <span className="text-2xl font-black">{c.key.toUpperCase()}</span>
            <span className="text-lg font-black">{c.name}</span>
          </div>
        ))}
      </div>

      {/* Result dots */}
      <div className="flex gap-2">
        {results.map((r, i) => (
          <div
            key={i}
            className="w-4 h-4 rounded-full"
            style={{ background: r ? '#16a34a' : '#dc2626' }}
          />
        ))}
        {Array.from({ length: TOTAL_ROUNDS - results.length }, (_, i) => (
          <div key={`e-${i}`} className="w-4 h-4 rounded-full" style={{ background: '#374151' }} />
        ))}
      </div>
    </div>
  );
}
