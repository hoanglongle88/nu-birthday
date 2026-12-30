// Tiny WebAudio sound effects synthesised on the fly (no audio files needed).
// The AudioContext is created lazily on the first sound, after a user gesture.

let context = null;
let master = null;
let noiseBuffer = null;
let muted = false;

export function setSfxMuted(value) {
  muted = Boolean(value);
}

function audioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext ?? window.webkitAudioContext ?? null;
}

function ensureContext() {
  if (muted) return null;
  const AudioCtor = audioContextClass();
  if (!AudioCtor) return null;
  try {
    if (!context) {
      context = new AudioCtor();
      master = context.createGain();
      master.gain.value = 0.6;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') void context.resume().catch(() => {});
    return context;
  } catch {
    context = null;
    master = null;
    return null;
  }
}

function tone(ctx, { freq, endFreq = freq, type = 'sine', start = 0, duration = 0.2, gain = 0.1, attack = 0.006 }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.03);
}

function noise(ctx, { start = 0, duration = 0.15, gain = 0.08, type = 'bandpass', freq = 800, endFreq = freq, q = 0.8 }) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const t0 = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t0);
  if (endFreq !== freq) filter.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter).connect(amp).connect(master);
  src.start(t0);
  src.stop(t0 + duration + 0.03);
}

function chime(ctx, notes, { type = 'triangle', gain = 0.08, stagger = 0.055, duration = 0.35, start = 0 } = {}) {
  notes.forEach((freq, index) => {
    tone(ctx, { freq, type, start: start + index * stagger, duration, gain });
  });
}

function vibrate(pattern) {
  try { navigator.vibrate?.(pattern); } catch { /* Haptics are optional. */ }
}

export const sfx = {
  collect() {
    const ctx = ensureContext();
    if (!ctx) return;
    chime(ctx, [1046.5, 1318.5, 1568], { gain: 0.075, stagger: 0.05, duration: 0.26 });
  },
  trial() {
    const ctx = ensureContext();
    if (!ctx) return;
    tone(ctx, { freq: 587.3, endFreq: 880, duration: 0.11, gain: 0.05 });
  },
  hit() {
    const ctx = ensureContext();
    if (!ctx) return;
    tone(ctx, { freq: 170, endFreq: 55, duration: 0.26, gain: 0.22 });
    noise(ctx, { duration: 0.12, gain: 0.06, type: 'lowpass', freq: 600 });
    vibrate(35);
  },
  fail() {
    const ctx = ensureContext();
    if (!ctx) return;
    tone(ctx, { freq: 392, type: 'triangle', start: 0.16, duration: 0.2, gain: 0.075 });
    tone(ctx, { freq: 293.7, type: 'triangle', start: 0.3, duration: 0.32, gain: 0.075 });
  },
  pass() {
    const ctx = ensureContext();
    if (!ctx) return;
    noise(ctx, { duration: 0.32, gain: 0.045, type: 'bandpass', freq: 360, endFreq: 1600, q: 0.7 });
    chime(ctx, [784, 987.8, 1174.7, 1568], { gain: 0.075, stagger: 0.07, duration: 0.34, start: 0.04 });
  },
  finish() {
    const ctx = ensureContext();
    if (!ctx) return;
    noise(ctx, { duration: 0.2, gain: 0.06, type: 'highpass', freq: 900 });
    chime(ctx, [1174.7, 1568, 1975.5, 2349.3], { gain: 0.065, stagger: 0.06, duration: 0.4, start: 0.03 });
  },
  party() {
    const ctx = ensureContext();
    if (!ctx) return;
    noise(ctx, { duration: 0.22, gain: 0.09, type: 'bandpass', freq: 1800, endFreq: 500, q: 0.5 });
    chime(ctx, [784, 987.8, 1174.7, 1568, 1975.5], { gain: 0.07, stagger: 0.055, duration: 0.38, start: 0.04 });
    tone(ctx, { freq: 2093, type: 'sine', start: 0.34, duration: 0.3, gain: 0.035 });
    vibrate([12, 28, 12]);
  },
};
