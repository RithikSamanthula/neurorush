import { useState } from 'react';
import { motion } from 'framer-motion';
import { sfx } from '../audio';

export default function StartScreen({ onPlay, onLeaderboard, onHowItWorks }) {
  const [name, setName] = useState('');
  const [step, setStep] = useState('home'); // home | name

  function handlePlay() {
    if (step === 'home') { setStep('name'); return; }
    if (!name.trim()) return;
    sfx.levelUp();
    onPlay(name.trim().toUpperCase());
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-10"
      style={{ background: '#111827' }}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-8 w-full max-w-sm"
      >
        {/* Title */}
        <div className="text-center">
          <div className="text-8xl mb-3">🧠</div>
          <div
            className="text-6xl font-black tracking-tight"
            style={{ color: '#facc15' }}
          >
            NeuroRush
          </div>
          <div className="text-xl font-bold mt-2" style={{ color: '#9ca3af' }}>
            How fast is YOUR brain?
          </div>
        </div>

        {/* Name input */}
        {step === 'name' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full"
          >
            <div
              className="rounded-2xl p-5 w-full"
              style={{ background: '#1f2937' }}
            >
              <label
                className="block text-lg font-bold mb-3"
                style={{ color: '#d1d5db' }}
              >
                What's your nickname?
              </label>
              <input
                autoFocus
                maxLength={12}
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handlePlay()}
                placeholder="Type your name..."
                className="w-full text-2xl font-black outline-none rounded-xl px-4 py-3"
                style={{
                  background: '#374151',
                  color: 'white',
                  border: '3px solid #4b5563',
                }}
              />
            </div>
          </motion.div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handlePlay}
            className="w-full py-5 rounded-2xl text-2xl font-black"
            style={{
              background: step === 'name' && !name.trim() ? '#4b5563' : '#16a34a',
              color: 'white',
            }}
          >
            {step === 'home' ? '▶  Play!' : '🚀  Let\'s Go!'}
          </motion.button>

          {step === 'home' && (
            <>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => { sfx.keyPress(); onLeaderboard(); }}
                className="w-full py-4 rounded-2xl text-xl font-black"
                style={{ background: '#1d4ed8', color: 'white' }}
              >
                🏆  High Scores
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => { sfx.keyPress(); onHowItWorks(); }}
                className="w-full py-4 rounded-2xl text-xl font-black"
                style={{ background: '#374151', color: '#d1d5db' }}
              >
                ❓  How to Play
              </motion.button>
            </>
          )}

          {step === 'name' && (
            <button
              onClick={() => { setStep('home'); setName(''); }}
              className="text-base font-bold py-2"
              style={{ color: '#6b7280', background: 'none' }}
            >
              ← Back
            </button>
          )}
        </div>

        {/* 4 mini badges */}
        {step === 'home' && (
          <div className="flex gap-3 flex-wrap justify-center">
            {['⚡ Reflexes', '🎧 Hearing', '🎨 Colors', '👁️ Vision'].map(label => (
              <span
                key={label}
                className="px-3 py-1 rounded-full text-sm font-bold"
                style={{ background: '#1f2937', color: '#9ca3af' }}
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
