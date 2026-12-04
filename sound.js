// Lightweight Web Audio API sound effects (no external audio assets required)
let audioCtx = null;
let soundEnabled = true;

function getCtx() {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCardFlip() {
  playTone(520, 0.06, 'triangle', 0.06);
  playTone(760, 0.05, 'sine', 0.04, 0.03);
}

export function playCardDiscard() {
  playTone(300, 0.07, 'triangle', 0.08);
  playTone(210, 0.06, 'sine', 0.05, 0.02);
}

export function playFlow() {
  playTone(587.33, 0.09, 'sine', 0.08, 0);
  playTone(880, 0.12, 'triangle', 0.09, 0.06);
  playTone(1174.66, 0.16, 'sine', 0.07, 0.12);
}

export function playKaengCall() {
  // Hand sweep whoosh + bold royal fanfare
  playTone(320, 0.08, 'triangle', 0.05, 0);
  playTone(460, 0.08, 'triangle', 0.06, 0.05);
  playTone(620, 0.09, 'triangle', 0.07, 0.1);
  playTone(523.25, 0.18, 'sawtooth', 0.06, 0.18);
  playTone(659.25, 0.18, 'sawtooth', 0.06, 0.27);
  playTone(783.99, 0.3, 'triangle', 0.09, 0.36);
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.09, i * 0.09));
}

export function playLose() {
  playTone(392, 0.16, 'sawtooth', 0.05, 0);
  playTone(349.23, 0.16, 'sawtooth', 0.05, 0.14);
  playTone(293.66, 0.28, 'triangle', 0.06, 0.28);
}

export function playClick() {
  playTone(660, 0.04, 'sine', 0.05);
}

export function playDealTick() {
  playTone(420 + Math.random() * 90, 0.035, 'triangle', 0.045);
}

export function playShuffleRiffle() {
  // Rapid percussive riffle flutter
  for (let i = 0; i < 10; i++) {
    playTone(260 + i * 28, 0.028, 'triangle', 0.04, i * 0.032);
  }
  for (let i = 0; i < 10; i++) {
    playTone(300 + i * 26, 0.028, 'triangle', 0.038, 0.44 + i * 0.03);
  }
}

export function playEnterPalace() {
  // Grand warm casino entrance chord sweep
  const chord = [392.0, 493.88, 587.33, 783.99, 987.77];
  chord.forEach((freq, i) => {
    playTone(freq, 0.45, 'triangle', 0.06, i * 0.08);
  });
}


