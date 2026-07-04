// 밤빛 광안 — boot, game state, update/render loop.
// The homepage IS the experience; the world plate is the final art itself.

import {
  WORLD_W, DESIGN_H, COLORS, NPCS, PLAYER, SHOW_DURATION,
  baselineAt, RAMEN_SPOT,
} from './config.js';
import { loadAssets, assets, drawProp } from './assets.js';
import { initWorld, drawWorld, drawForeground, drawFlash } from './world.js';
import { drawPlayer, drawHarin, drawDogyeom, drawMinju, spriteH, charWidth } from './characters.js';
import { input, initInput } from './input.js';
import { loadAudio, startAudio, updateBusker, musicPulse, audio, sfxShutter, sfxChime } from './audio.js';
import {
  initDialogue, openDialogue, advanceDialogue, closeDialogue,
  isDialogueOpen, moveChoice, tickDialogue, dialogueState,
} from './dialogue.js';
import {
  initUI, loadingDone, onEnterClick, enterWorld, showHint, setNodeLit,
  updatePrompt, refreshPromptLang, showReplay, setUIDimmed, applyLang,
  openReward, closeReward, isRewardOpen,
} from './ui.js';

const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const URL_FLAGS = new URLSearchParams(location.search);
const DEBUG_SLICES = URL_FLAGS.has('slices');
const COMPARE = URL_FLAGS.has('compare'); // ghost the reference panorama for QA

const state = {
  mode: 'loading',                    // loading → enter → play
  t: 0,
  player: { x: PLAYER.startX, vel: 0, facing: 1, walkPhase: 0, pose: 'idle' },
  camX: 0,
  gaze: 0,
  nearest: null,                      // npc within interact radius
  autoWalk: null,                     // { targetX, npcId?, then? }
  met: { harin: false, dogyeom: false, minju: false },
  show: { active: false, t: 0, done: false, pendingAt: 0 },
  dg: { timer: 0, flash: 0, shotFired: false },
  vignette: null,                     // { phase: 'eat', t0 }
  ramenBought: false,
  talkT: 0,                           // time since dialogue opened (greet pose)
  isTouch: window.matchMedia('(pointer: coarse)').matches,
};

let cssScale = 1, viewW = DESIGN_H, viewH = DESIGN_H, viewYOff = 0, dpr = 1;
let lastT = 0, lastDt = 0.016;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- boot

function resize() {
  // a hidden/collapsing tab can report 0×0 — fall back so no NaN reaches canvas
  const iw = window.innerWidth || 1600;
  const ih = window.innerHeight || 1000;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(iw * dpr);
  canvas.height = Math.round(ih * dpr);
  // cover-fit: the world always fills the window (very wide windows zoom in
  // instead of exposing void beyond the world edge); crop eats the sky, the
  // ground stays anchored to the bottom
  cssScale = Math.max(ih / DESIGN_H, iw / WORLD_W);
  viewW = iw / cssScale;
  viewH = ih / cssScale;
  viewYOff = viewH - DESIGN_H; // ≤ 0 — shifts the world up so y=1000 hits the bottom
}

async function boot() {
  resize();
  window.addEventListener('resize', resize);
  initInput();
  initDialogue(onDialogueClose);
  initUI({
    onLangChange: () => refreshPromptLang(),
    onReplay: () => startShow(),
    onPromptTap: () => doAction(),
  });

  input.onAction = doAction;
  input.onMenuMove = (dir) => moveChoice(dir);
  input.onEscape = () => { if (isRewardOpen()) closeReward(); else closeDialogue(); };

  canvas.addEventListener('pointerdown', onCanvasTap);
  canvas.addEventListener('mousemove', onCanvasHover);

  requestAnimationFrame(frame);

  try {
    await Promise.all([loadAssets(), loadAudio()]);
  } catch (err) {
    console.error('[밤빛 광안] asset/audio load failed', err);
  }
  initWorld();
  state.mode = 'enter';
  loadingDone();
  onEnterClick(enter);
}

function enter() {
  if (state.mode === 'play') return;
  state.mode = 'play';
  startAudio();
  enterWorld();
  showHint(state.isTouch);
}

// ---------------------------------------------------------------- actions

function doAction() {
  if (isRewardOpen()) { closeReward(); return; }
  if (state.mode === 'enter') { enter(); return; }
  if (state.mode !== 'play') return;
  if (state.vignette) { trySkipVignette(); return; }
  if (isDialogueOpen()) { advanceDialogue(); return; }
  if (state.nearest) startTalk(state.nearest);
}

function startTalk(npc) {
  state.autoWalk = null;
  state.player.vel = 0;
  state.talkT = 0;
  openDialogue(npc.id, { ramenBought: state.ramenBought });
}

function onDialogueClose(npcId, { firstMeeting, flags }) {
  if (firstMeeting && !state.met[npcId]) {
    state.met[npcId] = true;
    setNodeLit(npcId);
    const metAll = state.met.harin && state.met.dogyeom && state.met.minju;
    if (metAll && !state.show.done && !state.show.active) {
      state.show.pendingAt = state.t + 1.8;
    }
  }
  if (flags.includes('showPhoto')) {
    sfxShutter(0.7);
    openReward('photo', assets.rewards.photo);
  } else if (flags.includes('buyRamen')) {
    state.ramenBought = true;
    sfxChime();
    openReward('ramen', assets.rewards.ramen, startRamenVignette);
  }
}

// ---- 컵라면 vignette: walk to the store table, eat while watching the sea
function startRamenVignette() {
  state.autoWalk = { targetX: RAMEN_SPOT.standX, then: 'eat' };
}

function trySkipVignette() {
  const v = state.vignette;
  if (v && v.phase === 'eat' && state.t - v.t0 > 2.5) endVignette();
}

function endVignette() {
  state.vignette = null;
}

function startShow() {
  state.show.active = true;
  state.show.t = 0;
  state.show.pendingAt = 0;
  setUIDimmed(true);
  if (isDialogueOpen()) closeDialogue();
}

// ---- pointer: tap an NPC to walk over and talk -----------------------------
const NPC_IDLE_SPRITE = { harin: 'harinPlay', dogyeom: 'dogyeomIdle', minju: 'minjuIdle' };

function npcAtPoint(clientX, clientY) {
  const wx = clientX / cssScale + state.camX;
  const wy = clientY / cssScale - state.gaze - viewYOff;
  for (const npc of NPCS) {
    const h = spriteH(NPC_IDLE_SPRITE[npc.id]);
    const w = charWidth(NPC_IDLE_SPRITE[npc.id]);
    if (Math.abs(wx - npc.x) < w * 0.5 + 20 && wy > npc.baseY - h - 24 && wy < npc.baseY + 14) {
      return npc;
    }
  }
  return null;
}

function onCanvasTap(e) {
  if (state.mode !== 'play' || isRewardOpen()) return;
  if (isDialogueOpen()) { advanceDialogue(); return; }
  if (state.vignette) { trySkipVignette(); return; }
  const npc = npcAtPoint(e.clientX, e.clientY);
  if (!npc) return;
  if (Math.abs(state.player.x - npc.x) <= npc.interactRadius) {
    startTalk(npc);
  } else {
    state.autoWalk = { targetX: npc.x, npcId: npc.id };
  }
}

function onCanvasHover(e) {
  if (state.mode !== 'play' || isDialogueOpen() || isRewardOpen()) {
    canvas.style.cursor = 'default';
    return;
  }
  canvas.style.cursor = npcAtPoint(e.clientX, e.clientY) ? 'pointer' : 'default';
}

// ---------------------------------------------------------------- update

function update(dt) {
  const p = state.player;
  const talking = isDialogueOpen();
  const frozen = isRewardOpen() || (state.vignette && state.vignette.phase === 'eat');

  if (talking) state.talkT += dt;

  // manual input cancels autowalk
  if ((input.left || input.right) && state.autoWalk) state.autoWalk = null;

  // direction: manual, or autowalk toward a target
  let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (state.autoWalk && !talking && !frozen) {
    const aw = state.autoWalk;
    const npc = aw.npcId ? NPCS.find((n) => n.id === aw.npcId) : null;
    const arrived = npc
      ? Math.abs(p.x - npc.x) <= npc.standoff + 8
      : Math.abs(p.x - aw.targetX) <= 8;
    if (arrived) {
      state.autoWalk = null;
      if (npc) startTalk(npc);
      else if (aw.then === 'eat') {
        state.vignette = { phase: 'eat', t0: state.t };
        p.facing = 1;
      }
    } else {
      dir = Math.sign((npc ? npc.x : aw.targetX) - p.x);
    }
  }
  if (talking || frozen || state.mode !== 'play') dir = 0;

  const target = dir * PLAYER.speed;
  p.vel += (target - p.vel) * Math.min(1, dt * 9);
  if (dir === 0 && Math.abs(p.vel) < 6) p.vel = 0;
  p.x = clamp(p.x + p.vel * dt, PLAYER.minX, PLAYER.maxX);
  if (dir !== 0) p.facing = dir;
  p.walkPhase += Math.abs(p.vel) * dt * 0.021;

  if (talking) {
    p.pose = state.talkT < 1.6 ? 'greet' : 'idle';
  } else if (state.vignette && state.vignette.phase === 'eat') {
    p.pose = 'idle'; // back view, facing the table and the sea
  } else {
    p.pose = Math.abs(p.vel) > 24 ? 'walk' : 'idle';
  }

  // W/S — gentle gaze only (the world is horizontal by design)
  const gazeTarget = input.up ? 30 : input.down ? -20 : 0;
  state.gaze += (gazeTarget - state.gaze) * Math.min(1, dt * 4);

  // camera
  let focus = p.x + p.facing * 42;
  if (talking && dialogueState.npcId) {
    const npc = NPCS.find((n) => n.id === dialogueState.npcId);
    if (npc) {
      focus = (p.x + npc.x) / 2;
      // polite conversational distance if overlapping
      const off = p.x - npc.x;
      if (Math.abs(off) < npc.standoff - 20) {
        const side = off === 0 ? -1 : Math.sign(off);
        p.x += (npc.x + side * npc.standoff - p.x) * Math.min(1, dt * 5);
        p.facing = -side;
      }
    }
  } else if (state.vignette && state.vignette.phase === 'eat') {
    focus = RAMEN_SPOT.standX - 30;
  }
  const camTarget = clamp(focus - viewW / 2, 0, Math.max(0, WORLD_W - viewW));
  state.camX += (camTarget - state.camX) * Math.min(1, dt * 4.2);

  // nearest interactable
  state.nearest = null;
  if (state.mode === 'play' && !talking && !frozen && !state.show.active && !state.autoWalk) {
    for (const npc of NPCS) {
      if (Math.abs(p.x - npc.x) < npc.interactRadius) { state.nearest = npc; break; }
    }
  }

  // busker distance → song presence
  updateBusker(Math.abs(p.x - NPCS[0].x), dt);

  // 도겸 photo cycle (paused while talking with him); poses crossfade
  const dg = state.dg;
  if (talking && dialogueState.npcId === 'dogyeom') {
    dg.timer = 0;
    dg.flash = Math.max(0, dg.flash - dt * 3);
  } else {
    dg.timer = (dg.timer + dt) % 13;
    if (dg.timer > 9.7 && dg.timer < 9.95) {
      if (!dg.shotFired) {
        dg.shotFired = true;
        dg.flash = 1;
        sfxShutter(clamp(1 - Math.abs(p.x - NPCS[1].x) / 800, 0, 1));
      }
    } else {
      dg.shotFired = false;
    }
    dg.flash = Math.max(0, dg.flash - dt * 3);
  }
  const dgShooting = dg.timer > 9.1 && dg.timer < 10.9 && !(talking && dialogueState.npcId === 'dogyeom');
  dg.blend = (dg.blend ?? 0) + ((dgShooting ? 1 : 0) - (dg.blend ?? 0)) * Math.min(1, dt * 8);

  // vignette timeout
  if (state.vignette && state.vignette.phase === 'eat' && state.t - state.vignette.t0 > 8) {
    endVignette();
  }

  // finale scheduling (waits for reward cards to be closed)
  if (state.show.pendingAt && state.t >= state.show.pendingAt && !state.show.active && !isRewardOpen()) {
    startShow();
  }
  if (state.show.active) {
    state.show.t += dt;
    if (state.show.t >= SHOW_DURATION) {
      state.show.active = false;
      state.show.done = true;
      setUIDimmed(false);
      showReplay();
    }
  }

  tickDialogue(dt);
}

// ---------------------------------------------------------------- render

function render() {
  const pixScale = cssScale * dpr;
  ctx.setTransform(pixScale, 0, 0, pixScale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = COLORS.navyBase;
  ctx.fillRect(-2, -2, viewW + 4, DESIGN_H + 4);

  if (DEBUG_SLICES) { renderSlicesDebug(); return; }
  if (!assets.panorama) return;

  ctx.save();
  ctx.translate(0, viewYOff + state.gaze);

  const view = {
    t: state.t,
    dt: lastDt,
    dtn: lastDt * 60,
    camX: state.camX,
    viewW,
    topY: -viewYOff - state.gaze, // screen top in world y (for fades)
    pulse: musicPulse(),
    show: state.show,
  };

  drawWorld(ctx, view);

  // characters, far → near by baseline
  ctx.save();
  ctx.translate(-state.camX, 0);

  const talkingWith = isDialogueOpen() ? dialogueState.npcId : null;
  const pBase = baselineAt(state.player.x);
  const drawables = [
    { y: NPCS[1].baseY, fn: () => drawDogyeom(ctx, NPCS[1].x, NPCS[1].baseY, state.t, { blend: state.dg.blend ?? 0, flash: state.dg.flash }) },
    { y: NPCS[0].baseY, fn: () => drawHarin(ctx, NPCS[0].x, NPCS[0].baseY, state.t, { talking: talkingWith === 'harin', groove: 0.35 + audio.buskerLevel * 0.65 }) },
    { y: NPCS[2].baseY, fn: () => drawMinju(ctx, NPCS[2].x, NPCS[2].baseY, state.t, { talking: talkingWith === 'minju' }) },
    { y: pBase + 0.1, fn: () => drawPlayer(ctx, state.player.x, pBase, state.t, state.player.pose, state.player.facing, state.player.walkPhase) },
  ];
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  // cup ramyeon on the store table while eating
  if (state.vignette) drawCupOnTable(ctx, state.t);
  ctx.restore();

  if (state.dg.flash > 0) drawFlash(ctx, view, NPCS[1].x, NPCS[1].baseY, state.dg.flash);

  drawForeground(ctx, view);

  if (COMPARE && assets.panorama) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.translate(-state.camX, 0);
    ctx.drawImage(assets.panorama, 0, 0, assets.panorama.naturalWidth, assets.panorama.naturalHeight, 0, 0, WORLD_W, DESIGN_H);
    ctx.restore();
  }
  ctx.restore();

  // prompt pill
  if (state.nearest && state.mode === 'play') {
    const npc = state.nearest;
    const wy = npc.baseY - spriteH(NPC_IDLE_SPRITE[npc.id]) - 30;
    updatePrompt(true, (npc.x - state.camX) * cssScale, (wy + state.gaze + viewYOff) * cssScale);
  } else {
    updatePrompt(false);
  }
}

function drawCupOnTable(ctx, t) {
  drawProp(ctx, 'cupNoodle', RAMEN_SPOT.cupX, RAMEN_SPOT.cupY, 0.62);
  // living steam over the baked puffs
  ctx.save();
  ctx.strokeStyle = 'rgba(242,244,247,0.35)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = t * 1.1 + i * 2.4;
    const sx = RAMEN_SPOT.cupX - 4 + i * 9;
    const rise = (ph % 1.6) / 1.6;
    ctx.globalAlpha = 0.32 * (1 - rise);
    ctx.beginPath();
    ctx.moveTo(sx, RAMEN_SPOT.cupY - 46 - rise * 6);
    ctx.quadraticCurveTo(
      sx + Math.sin(ph * 2) * 6, RAMEN_SPOT.cupY - 62 - rise * 14,
      sx + Math.sin(ph * 2 + 1.3) * 8, RAMEN_SPOT.cupY - 78 - rise * 22);
    ctx.stroke();
  }
  ctx.restore();
}

// asset QA view: ?slices — sheet sprites (the quality bar) vs the live vector
// rigs, side by side at matched heights, plus the prop cuts
function renderSlicesDebug() {
  ctx.fillStyle = '#243049';
  for (let y = 0; y < DESIGN_H; y += 40) {
    for (let x = (y / 40) % 2 * 40; x < viewW; x += 80) ctx.fillRect(x, y, 40, 40);
  }
  ctx.font = '12px sans-serif';
  // row 1: the asset sheet (bar)
  let x = 30;
  for (const [name, sp] of Object.entries(assets.chars)) {
    ctx.drawImage(sp.canvas, x, 350 - sp.h * 0.62, sp.w * 0.62, sp.h * 0.62);
    ctx.fillStyle = '#FFD166';
    ctx.fillText(name, x, 366);
    x += sp.w * 0.62 + 22;
  }
  // row 2: live vector rigs at the same poses
  const t = state.t;
  const rigs = [
    ['idle', () => drawPlayer(ctx, 0, 0, t, 'idle', 1, 0)],
    ['walkA', () => drawPlayer(ctx, 0, 0, 2.1, 'walk', 1, 0.25)],
    ['walkB', () => drawPlayer(ctx, 0, 0, 2.1, 'walk', 1, 0.75)],
    ['greet', () => drawPlayer(ctx, 0, 0, t, 'greet', 1, 0)],
    ['하린Idle', () => drawHarin(ctx, 0, 0, t, { talking: true })],
    ['하린Play', () => drawHarin(ctx, 0, 0, t, { talking: false, groove: 0.8 })],
    ['도겸Idle', () => drawDogyeom(ctx, 0, 0, t, { blend: 0 })],
    ['도겸Shoot', () => drawDogyeom(ctx, 0, 0, t, { blend: 1 })],
    ['민주Idle', () => drawMinju(ctx, 0, 0, t, { talking: false })],
    ['민주Talk', () => drawMinju(ctx, 0, 0, t, { talking: true })],
  ];
  x = 90;
  for (const [label, fn] of rigs) {
    ctx.save();
    ctx.translate(x, 640);
    ctx.scale(0.9, 0.9);
    fn();
    ctx.restore();
    ctx.fillStyle = '#8FE8DF';
    ctx.fillText(label, x - 28, 660);
    x += 128;
  }
  // row 3: prop cuts
  x = 30;
  for (const [name, sp] of Object.entries(assets.props)) {
    const s = Math.min(0.5, 90 / sp.h);
    ctx.drawImage(sp.canvas, x, 920 - sp.h * s, sp.w * s, sp.h * s);
    ctx.fillStyle = '#4EC9C4';
    ctx.fillText(name, x, 936);
    x += sp.w * s + 24;
  }
}

function frame(now) {
  if (!lastT) lastT = now;
  const dt = clamp((now - lastT) / 1000, 0, 0.05);
  lastT = now;
  lastDt = dt;
  state.t += dt;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// debug/inspection hook (used by automated verification)
window.__gwangan = {
  state,
  audio,
  assets,
  teleport(x) {
    state.player.x = clamp(x, PLAYER.minX, PLAYER.maxX);
    state.camX = clamp(x - viewW / 2, 0, Math.max(0, WORLD_W - viewW));
  },
  enter,
  talkNearest() { doAction(); },
  tapNpc(id) { const npc = NPCS.find((n) => n.id === id); if (npc) state.autoWalk = { targetX: npc.x, npcId: id }; },
  meetAll() {
    ['harin', 'dogyeom', 'minju'].forEach((id) => { state.met[id] = true; setNodeLit(id); });
    state.show.pendingAt = state.t + 0.5;
  },
  startShow,
  buskerLevel: () => audio.buskerLevel,
  // throttle-immune manual stepping for automated verification
  step(frames = 1, dt = 1 / 60) {
    for (let i = 0; i < frames; i++) { state.t += dt; lastDt = dt; update(dt); }
    render();
  },
};

boot();
