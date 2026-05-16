import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StartScreen from './components/StartScreen';
import ChallengeIntro from './components/ChallengeIntro';
import RulerDrop from './components/challenges/RulerDrop';
import AudioReaction from './components/challenges/AudioReaction';
import StroopChallenge from './components/challenges/StroopChallenge';
import PeripheralVision from './components/challenges/PeripheralVision';
import ResultsScreen from './components/ResultsScreen';
import Leaderboard from './components/Leaderboard';
import HowItWorks from './components/HowItWorks';
import './index.css';

const CHALLENGE_KEYS = ['reflex', 'audio', 'stroop', 'peripheral'];
const CHALLENGE_COMPONENTS = [RulerDrop, AudioReaction, StroopChallenge, PeripheralVision];

export default function App() {
  const [screen, setScreen] = useState('start');
  const [playerName, setPlayerName] = useState('');
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [scores, setScores] = useState({});
  const [lastScore, setLastScore] = useState(null);
  const [lastBrainType, setLastBrainType] = useState(null);

  const handlePlay = useCallback((name) => {
    setPlayerName(name);
    setChallengeIndex(0);
    setScores({});
    setLastScore(null);
    setLastBrainType(null);
    setScreen('intro');
  }, []);

  const handleIntroReady = useCallback(() => {
    setScreen('challenge');
  }, []);

  const handleChallengeComplete = useCallback((result) => {
    const key = CHALLENGE_KEYS[challengeIndex];
    setScores(prev => {
      const newScores = { ...prev, [key]: result };
      const nextIndex = challengeIndex + 1;
      if (nextIndex >= CHALLENGE_KEYS.length) {
        setTimeout(() => setScreen('results'), 0);
      } else {
        setChallengeIndex(nextIndex);
        setTimeout(() => setScreen('intro'), 0);
      }
      return newScores;
    });
  }, [challengeIndex]);

  const handleGoLeaderboard = useCallback((score, brainType) => {
    setLastScore(score);
    setLastBrainType(brainType);
    setScreen('leaderboard');
  }, []);

  const handleBack = useCallback(() => {
    setScreen('start');
    setLastScore(null);
    setLastBrainType(null);
  }, []);

  const ChallengeComponent = CHALLENGE_COMPONENTS[challengeIndex];

  const pageVariants = {
    initial: { opacity: 0, scale: 0.97 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.02 },
  };

  const pageTransition = { duration: 0.25, ease: 'easeInOut' };

  return (
    <div className="min-h-screen" style={{ background: '#050510' }}>
      <AnimatePresence mode="wait">
        {screen === 'start' && (
          <motion.div key="start" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <StartScreen
              onPlay={handlePlay}
              onLeaderboard={() => setScreen('leaderboard')}
              onHowItWorks={() => setScreen('howItWorks')}
            />
          </motion.div>
        )}

        {screen === 'intro' && (
          <motion.div key={`intro-${challengeIndex}`} variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <ChallengeIntro challengeIndex={challengeIndex} onReady={handleIntroReady} />
          </motion.div>
        )}

        {screen === 'challenge' && (
          <motion.div key={`challenge-${challengeIndex}`} variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <ChallengeComponent onComplete={handleChallengeComplete} />
          </motion.div>
        )}

        {screen === 'results' && (
          <motion.div key="results" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <ResultsScreen
              playerName={playerName}
              scores={scores}
              onPlayAgain={handleBack}
              onLeaderboard={handleGoLeaderboard}
            />
          </motion.div>
        )}

        {screen === 'leaderboard' && (
          <motion.div key="leaderboard" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <Leaderboard
              playerName={lastScore !== null ? playerName : null}
              newScore={lastScore}
              brainType={lastBrainType}
              onBack={handleBack}
            />
          </motion.div>
        )}

        {screen === 'howItWorks' && (
          <motion.div key="how" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <HowItWorks onBack={handleBack} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
