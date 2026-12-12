// Synthesized sound: no audio files. Short WebAudio envelopes for cards,
// hits and coins, plus a slow two-oscillator drone under the tower.
// Everything is created on the first user gesture, as browsers require.

import { G } from './state.js';

let ctx = null, drone = null;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur = 0.14, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (G.muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card: () => tone(520, 0.09, 'triangle', 0.07, 760),
  hit: () => { tone(160, 0.16, 'square', 0.10, 70); tone(90, 0.2, 'sine', 0.14, 45); },
  block: () => tone(240, 0.12, 'triangle', 0.10, 180),
  hurt: () => tone(300, 0.2, 'sawtooth', 0.07, 140),
  coin: () => { tone(1180, 0.09, 'sine', 0.08); tone(1560, 0.14, 'sine', 0.08, null, 0.07); },
  potion: () => tone(420, 0.22, 'sine', 0.09, 840),
  death: () => tone(220, 0.5, 'triangle', 0.12, 55),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)),
  click: () => tone(700, 0.05, 'triangle', 0.05),
  bell: () => { tone(196, 1.1, 'sine', 0.14); tone(294, 0.9, 'sine', 0.06); },
};

export function startDrone() {
  if (drone || G.muted) return;
  const ac = ensure(); if (!ac) return;
  const g = ac.createGain(); g.gain.value = 0.028; g.connect(ac.destination);
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain();
  o1.type = 'sine'; o1.frequency.value = 73.4;   // D2, the tower's hum
  o2.type = 'sine'; o2.frequency.value = 110;    // A2
  lfo.frequency.value = 0.07; lg.gain.value = 0.012;
  lfo.connect(lg).connect(g.gain);
  o1.connect(g); o2.connect(g);
  o1.start(); o2.start(); lfo.start();
  drone = { g, o1, o2, lfo };
}

export function stopDrone() {
  if (!drone) return;
  try { drone.o1.stop(); drone.o2.stop(); drone.lfo.stop(); drone.g.disconnect(); } catch { /* already gone */ }
  drone = null;
}
