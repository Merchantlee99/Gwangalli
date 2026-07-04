// WebAudio: decoded-buffer loops for gapless BGM + busker song,
// distance-driven busker gain/filter, synth ambience and SFX,
// and an analyser that lets the sea reflections shimmer with the music.

import { BUSKER_AUDIO } from './config.js';

const state = {
  ctx: null,
  master: null,
  bgmGain: null,
  buskerGain: null,
  buskerFilter: null,
  wavesGain: null,
  analyser: null,
  analyserData: null,
  buffers: { bgm: null, busker: null },
  started: false,
  musicOn: true,
  bgmBase: 0.5,
  duck: 1,           // BGM ducking factor while busker is close
  buskerLevel: 0,    // 0..1 proximity (exposed for visuals/debug)
};

export const audio = state;

export async function loadAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  state.ctx = new AC();

  const [bgm, busker] = await Promise.all([
    fetchBuffer('audio/night-loop.mp3'),
    fetchBuffer('audio/sea-end.mp3'),
  ]);
  state.buffers.bgm = bgm;
  state.buffers.busker = busker;
}

async function fetchBuffer(url) {
  const res = await fetch(url);
  const raw = await res.arrayBuffer();
  return await state.ctx.decodeAudioData(raw);
}

// call from the enter-click gesture
export function startAudio() {
  if (state.started || !state.ctx) return;
  state.started = true;
  const ctx = state.ctx;
  ctx.resume();

  state.master = ctx.createGain();
  state.master.gain.value = 1;
  state.master.connect(ctx.destination);

  // BGM: gapless buffer loop → gain → analyser → master
  state.bgmGain = ctx.createGain();
  state.bgmGain.gain.value = 0;
  state.analyser = ctx.createAnalyser();
  state.analyser.fftSize = 256;
  state.analyserData = new Uint8Array(state.analyser.frequencyBinCount);
  const bgmSrc = ctx.createBufferSource();
  bgmSrc.buffer = state.buffers.bgm;
  bgmSrc.loop = true;
  bgmSrc.connect(state.bgmGain);
  state.bgmGain.connect(state.analyser);
  state.analyser.connect(state.master);
  bgmSrc.start();
  state.bgmGain.gain.linearRampToValueAtTime(state.bgmBase, ctx.currentTime + 2.5);

  // busker song: keeps playing in world time; proximity opens gain + filter
  state.buskerFilter = ctx.createBiquadFilter();
  state.buskerFilter.type = 'lowpass';
  state.buskerFilter.frequency.value = 700;
  state.buskerGain = ctx.createGain();
  state.buskerGain.gain.value = 0;
  const buskerSrc = ctx.createBufferSource();
  buskerSrc.buffer = state.buffers.busker;
  buskerSrc.loop = true;
  buskerSrc.connect(state.buskerFilter);
  state.buskerFilter.connect(state.buskerGain);
  state.buskerGain.connect(state.master);
  buskerSrc.start();

  // soft shore noise (brown-ish) with a slow swell
  const wavesBuf = makeNoiseBuffer(ctx, 4);
  const wavesSrc = ctx.createBufferSource();
  wavesSrc.buffer = wavesBuf;
  wavesSrc.loop = true;
  const wavesLP = ctx.createBiquadFilter();
  wavesLP.type = 'lowpass';
  wavesLP.frequency.value = 420;
  state.wavesGain = ctx.createGain();
  state.wavesGain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(state.wavesGain.gain);
  wavesSrc.connect(wavesLP);
  wavesLP.connect(state.wavesGain);
  state.wavesGain.connect(state.master);
  wavesSrc.start();
  lfo.start();
}

function makeNoiseBuffer(ctx, seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown noise walk
    d[i] = last * 3.2;
  }
  return buf;
}

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// per-frame: distance from the player to 하린 drives song presence
export function updateBusker(distance, dt) {
  if (!state.started) { state.buskerLevel = 0; return; }
  // proximity: 0 at `far`, 1 at `near`
  const prox = smoothstep(-BUSKER_AUDIO.far, -BUSKER_AUDIO.near, -distance);
  state.buskerLevel += (prox - state.buskerLevel) * Math.min(1, dt * 4);

  const lvl = state.buskerLevel;
  const gain = lvl * lvl * 0.85;                 // full presence when standing by her
  const freq = 700 + lvl * lvl * 15300;          // muffled far away → clear up close
  setParam(state.buskerGain.gain, gain * (state.musicOn ? 1 : 0));
  setParam(state.buskerFilter.frequency, freq, 0.15);

  // duck the BGM so both tracks together stay easy on the ears
  const duckTarget = 1 - lvl * 0.5;
  state.duck += (duckTarget - state.duck) * Math.min(1, dt * 3);
  if (state.musicOn) setParam(state.bgmGain.gain, state.bgmBase * state.duck);
}

function setParam(param, value, smooth = 0.08) {
  const t = state.ctx.currentTime;
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value, t, smooth);
}

export function setMusicOn(on) {
  state.musicOn = on;
  if (!state.started) return;
  const t = state.ctx.currentTime;
  state.master.gain.cancelScheduledValues(t);
  state.master.gain.setTargetAtTime(on ? 1 : 0, t, 0.2);
}

// 0..1 low-band energy of the BGM — reflections + string lights breathe with it
export function musicPulse() {
  if (!state.started || !state.analyser || !state.musicOn) return 0;
  state.analyser.getByteFrequencyData(state.analyserData);
  let sum = 0;
  const n = 10; // low bins
  for (let i = 1; i <= n; i++) sum += state.analyserData[i];
  return Math.min(1, (sum / n / 255) * 1.5);
}

// ---- tiny synth SFX ----

export function sfxShutter(volume = 0.5) {
  if (!state.started || !state.musicOn || volume <= 0.01) return;
  const ctx = state.ctx;
  const t = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = makeClickBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2400;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.18 * volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  noise.connect(hp); hp.connect(g); g.connect(state.master);
  noise.start(t);
}

let clickBuf = null;
function makeClickBuffer(ctx) {
  if (clickBuf) return clickBuf;
  const len = Math.floor(ctx.sampleRate * 0.1);
  clickBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = clickBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  return clickBuf;
}

export function sfxChime() {
  if (!state.started || !state.musicOn) return;
  const ctx = state.ctx;
  const t = ctx.currentTime;
  [659.25, 987.77].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t + i * 0.12);
    g.gain.linearRampToValueAtTime(0.07, t + i * 0.12 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.9);
    o.connect(g); g.connect(state.master);
    o.start(t + i * 0.12);
    o.stop(t + i * 0.12 + 1);
  });
}
