let ctx = null;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function resume() {
  const c = getCtx();
  if (c.state === 'suspended') c.resume();
  return c;
}

function beep(freq = 440, type = 'sine', duration = 0.1, vol = 0.3, delay = 0) {
  const c = resume();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + delay);
  gain.gain.setValueAtTime(vol, c.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + duration);
  osc.start(c.currentTime + delay);
  osc.stop(c.currentTime + delay + duration + 0.05);
}

function noise(duration = 0.05, vol = 0.15) {
  const c = resume();
  const bufSize = c.sampleRate * duration;
  const buf = c.createBuffer(1, bufSize, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  src.connect(gain);
  gain.connect(c.destination);
  src.start();
}

export const sfx = {
  countdown() {
    beep(880, 'square', 0.08, 0.2);
  },
  go() {
    beep(1200, 'square', 0.05, 0.3);
    beep(1600, 'square', 0.08, 0.3, 0.06);
  },
  drop() {
    beep(200, 'sawtooth', 0.3, 0.4);
    beep(150, 'sawtooth', 0.2, 0.3, 0.1);
  },
  catch() {
    beep(600, 'sine', 0.05, 0.3);
    beep(900, 'sine', 0.05, 0.3, 0.05);
    beep(1200, 'sine', 0.1, 0.3, 0.1);
  },
  tooEarly() {
    beep(220, 'sawtooth', 0.15, 0.4);
    beep(180, 'sawtooth', 0.1, 0.3, 0.12);
  },
  success() {
    [0, 0.08, 0.16, 0.24].forEach((d, i) => {
      beep(500 + i * 150, 'sine', 0.08, 0.3, d);
    });
  },
  fail() {
    beep(300, 'sawtooth', 0.1, 0.3);
    beep(200, 'sawtooth', 0.15, 0.3, 0.12);
  },
  keyPress() {
    beep(700, 'square', 0.04, 0.15);
  },
  flash() {
    noise(0.06, 0.12);
    beep(800, 'square', 0.04, 0.1);
  },
  levelUp() {
    [0, 0.1, 0.2, 0.32].forEach((d, i) => {
      beep(400 + i * 200, 'square', 0.07, 0.25, d);
    });
  },
  complete() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => beep(f, 'sine', 0.15, 0.35, i * 0.12));
  },
  audioDropCue() {
    // Spoken-style "DROP!" simulation with synth
    beep(260, 'square', 0.08, 0.5);
    beep(340, 'square', 0.06, 0.4, 0.06);
    beep(200, 'sawtooth', 0.12, 0.35, 0.1);
  },
  ambient() {
    // Subtle background pulse
    beep(55, 'sine', 0.5, 0.05);
    beep(110, 'sine', 0.4, 0.04, 0.25);
  },
  hover() {
    beep(1000, 'sine', 0.03, 0.08);
  },
};

export function speakDrop() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('DROP!');
    u.rate = 1.4;
    u.pitch = 0.8;
    u.volume = 1;
    window.speechSynthesis.speak(u);
  } else {
    sfx.audioDropCue();
  }
}
