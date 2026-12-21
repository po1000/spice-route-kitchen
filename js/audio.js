// Tiny synthesised sound effects (no audio files needed).
import { state, save } from './state.js';

let ctx = null;
function ac() {
  if (!state.sound) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.18, slide = 0, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur = 0.1, vol = 0.2, freq = 2000, q = 1, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}

export const sfx = {
  tap: () => tone(660, 0.06, 'triangle', 0.12),
  pop: () => tone(520, 0.12, 'sine', 0.2, 500),
  door: () => tone(180, 0.18, 'triangle', 0.12, 80),
  chop: () => { noise(0.06, 0.35, 3000, 2); tone(140, 0.05, 'square', 0.05); },
  splash: () => noise(0.3, 0.25, 900, 0.7),
  sizzle: () => noise(0.5, 0.12, 5000, 0.5),
  whir: () => tone(110, 0.25, 'sawtooth', 0.05, 40),
  good: () => { tone(660, 0.1, 'triangle', 0.15); tone(880, 0.14, 'triangle', 0.15, 0, 0.09); },
  bad: () => tone(200, 0.25, 'square', 0.08, -80),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, 0, i * 0.1)),
  coin: () => { tone(988, 0.08, 'square', 0.07); tone(1319, 0.2, 'square', 0.07, 0, 0.07); },
};

export function toggleSound() { state.sound = !state.sound; save(); if (state.sound) sfx.tap(); return state.sound; }
