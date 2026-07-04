// Ground plane (parallax 1.0) — beach & surf, the busking rock slope with its
// stone steps / tree / swaying string lights, the raised viewing deck, the
// store block, the breakwater + lighthouse. Structures are code; only small
// rigid props come from the 04 object sheet. Coordinates keep the gameplay
// anchors: walk 932, deck 850 [1180..1860], 하린 landing (470,842), store front.

import { WORLD_W, DESIGN_H, RAMEN_SPOT } from './config.js';
import { PAL, GLOW } from './palette.js';
import { assets, drawProp } from './assets.js';

const TAU = Math.PI * 2;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const T = { built: false, slopeRocks: [], breakRocks: [], steps: [], lanterns: [], canopy: [] };

// shoreline (waterline) across the beach span
const SHORE = [[620, 742], [800, 730], [1000, 716], [1160, 706], [1400, 694], [1700, 684], [2050, 676]];
function shoreY(x) {
  if (x <= SHORE[0][0]) return SHORE[0][1];
  for (let i = 0; i < SHORE.length - 1; i++) {
    const [x0, y0] = SHORE[i], [x1, y1] = SHORE[i + 1];
    if (x >= x0 && x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0));
  }
  return SHORE[SHORE.length - 1][1];
}

export function initTerrain() {
  if (T.built) return;
  T.built = true;
  const rnd = mulberry32(20260705);

  // busking slope boulders (dense cover, big → small toward the top-left)
  T.slopeRocks = [];
  for (let i = 0; i < 90; i++) {
    const k = i / 90;
    const x = -40 + rnd() * 680 * (1 - k * 0.3);
    const y = 878 - k * 350 - rnd() * 46;
    if (x > 680 - (878 - y) * 0.52) continue; // keep the slope profile
    T.slopeRocks.push({ x, y, r: 17 + rnd() * 24 * (1 - k * 0.35), ph: rnd() * TAU, moss: rnd() < 0.22 });
  }
  T.slopeRocks.sort((a, b) => a.y - b.y);

  // stone steps up the slope
  T.steps = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    T.steps.push({
      x: 620 - k * 520,
      y: 852 - k * 300,
      w: 118 - k * 26,
    });
  }
  T.lanterns = [2, 5, 8, 11, 14].map((i, j) => ({
    step: i, side: j % 2 ? -1 : 1, ph: rnd() * TAU,
  }));

  // tree canopy blobs
  T.canopy = [];
  for (const [ox, oy, r] of [[-70, -30, 66], [10, -64, 74], [96, -22, 60], [30, 6, 66], [-30, 14, 56]]) {
    T.canopy.push({ ox, oy, r, ph: rnd() * TAU, tone: rnd() });
  }

  // breakwater boulders
  T.breakRocks = [];
  for (let i = 0; i < 42; i++) {
    const k = rnd();
    T.breakRocks.push({
      x: 2700 + rnd() * 330,
      y: 620 + k * 250,
      r: 22 + rnd() * 26,
      ph: rnd() * TAU,
    });
  }
  T.breakRocks.sort((a, b) => a.y - b.y);

  T.couples = [[935, 806, 0], [1130, 776, 1]];
}

const glowOn = (ctx) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; };
const glowOff = (ctx) => ctx.restore();

function halo(ctx, x, y, r, color, a) {
  ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = Math.min(1, a) * 0.3;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.1, 0, TAU);
  ctx.fill();
}

function inView(view, x, pad = 300) {
  return x > view.camX - pad && x < view.camX + view.viewW + pad;
}

// ==============================================================================
export function drawTerrain(ctx, view) {
  initTerrain();
  const { t, camX } = view;
  ctx.save();
  ctx.translate(-camX, 0);

  drawBeach(ctx, view);
  drawBreakwater(ctx, view);   // behind the store
  drawLighthouse(ctx, view);
  drawWalkway(ctx, view);
  drawSlopeAndSteps(ctx, view);
  drawStringLights(ctx, view);
  drawBuskerStage(ctx, view);
  drawDeck(ctx, view);
  drawStore(ctx, view);
  drawLampPosts(ctx, view);

  ctx.restore();
}

// ---- beach + rolling surf ---------------------------------------------------
function drawBeach(ctx, view) {
  const { t, camX } = view;
  const x0 = 560, x1 = 2140;
  if (!inView(view, (x0 + x1) / 2, 1200)) { /* wide element — draw anyway */ }

  // sand body down to the walkway edge
  ctx.beginPath();
  ctx.moveTo(x0, 880);
  for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, shoreY(x));
  ctx.lineTo(x1, 880);
  ctx.closePath();
  const sg = ctx.createLinearGradient(0, 690, 0, 880);
  sg.addColorStop(0, PAL.sandWet);
  sg.addColorStop(0.28, PAL.sand);
  sg.addColorStop(1, PAL.sandShade);
  ctx.fillStyle = sg;
  ctx.fill();

  // tide: two foam lines rolling in and out over the wet band
  const roll = Math.sin(t * 0.5) * 8;
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    let started = false;
    for (let x = x0; x <= x1; x += 26) {
      const y = shoreY(x) + 4 + pass * 10 + roll * (pass ? 0.55 : 1)
        + Math.sin(x * 0.02 + t * 1.5 + pass * 1.9) * 2.6;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pass ? 'rgba(205,225,240,0.12)' : 'rgba(222,238,248,0.2)';
    ctx.lineWidth = pass ? 1.6 : 2.4;
    ctx.stroke();
  }
  // whitecap dashes sliding shoreward
  glowOn(ctx);
  ctx.fillStyle = 'rgba(226,240,250,0.6)';
  for (let x = x0 + 20; x < x1; x += 44) {
    const w = Math.max(0, Math.sin(x * 0.045 - t * 1.9)) ** 2;
    if (w < 0.45) continue;
    ctx.globalAlpha = (w - 0.45) * 0.4;
    ctx.fillRect(x - 8, shoreY(x) + 1 + roll + Math.sin(x * 0.02 + t * 1.5) * 2.6, 16, 1.6);
  }
  glowOff(ctx);

  // sitting couples, tiny phone glow
  for (const [cx, cy, v] of T.couples) {
    if (!inView(view, cx)) continue;
    ctx.fillStyle = '#0E1220';
    for (const off of [0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + off, cy - 6.4, 3.6, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + off, cy, 5.8, 5, 0, Math.PI, TAU);
      ctx.fill();
    }
    if (v) {
      glowOn(ctx);
      halo(ctx, cx + 8, cy - 3, 1.5, '#9FB6D8', 0.5);
      glowOff(ctx);
    }
  }
}

// ---- promenade walkway --------------------------------------------------------
function drawWalkway(ctx, view) {
  const { camX } = view;
  // edge face down to the sand
  ctx.fillStyle = '#23283A';
  ctx.fillRect(camX - 60, 848, view.viewW + 120, 16);
  ctx.fillStyle = 'rgba(242,244,247,0.10)';
  ctx.fillRect(camX - 60, 848, view.viewW + 120, 2);
  // slab
  const g = ctx.createLinearGradient(0, 864, 0, DESIGN_H + 60);
  g.addColorStop(0, PAL.pave);
  g.addColorStop(1, '#20243A');
  ctx.fillStyle = g;
  ctx.fillRect(camX - 60, 864, view.viewW + 120, DESIGN_H + 120 - 864);
  // joints
  ctx.strokeStyle = PAL.paveJoint;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const startX = Math.floor((camX - 60) / 56) * 56;
  for (let x = startX; x < camX + view.viewW + 60; x += 56) {
    ctx.moveTo(x, 866);
    ctx.lineTo(x - 22, DESIGN_H + 60);
  }
  for (let y = 900; y < DESIGN_H + 40; y += 44) {
    ctx.moveTo(camX - 60, y);
    ctx.lineTo(camX + view.viewW + 60, y);
  }
  ctx.stroke();
  ctx.fillStyle = PAL.curb;
  ctx.fillRect(camX - 60, 864, view.viewW + 120, 2.4);
}

// ---- busking slope: boulders, stone steps, handrail, tree ---------------------
function drawSlopeAndSteps(ctx, view) {
  const { t } = view;
  if (!inView(view, 330, 700)) return;

  // solid slope silhouette first — the boulders are detail on top of this mass
  ctx.beginPath();
  ctx.moveTo(-80, 880);
  ctx.lineTo(-80, 470);
  ctx.quadraticCurveTo(120, 430, 300, 500);
  ctx.quadraticCurveTo(480, 570, 580, 700);
  ctx.quadraticCurveTo(650, 800, 668, 880);
  ctx.closePath();
  const sg = ctx.createLinearGradient(0, 440, 0, 880);
  sg.addColorStop(0, PAL.rockLit);
  sg.addColorStop(0.45, PAL.rock);
  sg.addColorStop(1, PAL.rockDark);
  ctx.fillStyle = sg;
  ctx.fill();

  // boulder mass
  for (const r of T.slopeRocks) {
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.78, 0, 0, TAU);
    ctx.fillStyle = PAL.rock;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r.x - r.r * 0.18, r.y - r.r * 0.24, r.r * 0.62, r.r * 0.4, -0.3, 0, TAU);
    ctx.fillStyle = r.moss ? PAL.moss : PAL.rockLit;
    ctx.globalAlpha = 0.8;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.ellipse(r.x + r.r * 0.2, r.y + r.r * 0.3, r.r * 0.5, r.r * 0.3, 0.2, 0, TAU);
    ctx.fillStyle = PAL.rockDark;
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // tree behind the steps
  drawTree(ctx, view, 190, 640);

  // stone stringer under the flight (grounds the treads into the rocks)
  const s0 = T.steps[0], sN = T.steps[T.steps.length - 1];
  ctx.beginPath();
  ctx.moveTo(s0.x + s0.w / 2 + 10, s0.y + 18);
  ctx.lineTo(sN.x + sN.w / 2 + 10, sN.y + 18);
  ctx.lineTo(sN.x - sN.w / 2 - 10, sN.y + 40);
  ctx.lineTo(s0.x - s0.w / 2 - 10, s0.y + 44);
  ctx.closePath();
  ctx.fillStyle = '#20232E';
  ctx.fill();

  // stone steps (warm-lit treads with drop shadow)
  for (const s of T.steps) {
    ctx.fillStyle = 'rgba(10,12,18,0.5)';
    ctx.fillRect(s.x - s.w / 2 - 4, s.y + 15, s.w + 8, 5);
    ctx.fillStyle = PAL.stepFace;
    ctx.fillRect(s.x - s.w / 2, s.y, s.w, 15);
    ctx.fillStyle = PAL.stepTop;
    ctx.beginPath();
    ctx.moveTo(s.x - s.w / 2 - 7, s.y);
    ctx.lineTo(s.x + s.w / 2 + 7, s.y);
    ctx.lineTo(s.x + s.w / 2, s.y - 6);
    ctx.lineTo(s.x - s.w / 2, s.y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,150,0.16)';
    ctx.fillRect(s.x - s.w / 2 - 6, s.y - 6, s.w + 12, 2);
    ctx.fillStyle = PAL.stoneSeam;
    ctx.fillRect(s.x - s.w / 2 - 7, s.y + 14, s.w + 14, 1.4);
  }

  // handrail following the flight
  const first = T.steps[0], last = T.steps[T.steps.length - 1];
  ctx.strokeStyle = PAL.railMetal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(first.x + first.w / 2 + 14, first.y - 46);
  ctx.lineTo(last.x + last.w / 2 + 14, last.y - 46);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  for (let i = 0; i < T.steps.length; i += 3) {
    const s = T.steps[i];
    ctx.beginPath();
    ctx.moveTo(s.x + s.w / 2 + 14, s.y - 46);
    ctx.lineTo(s.x + s.w / 2 + 14, s.y - 4);
    ctx.stroke();
  }
  ctx.strokeStyle = PAL.railLit;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(first.x + first.w / 2 + 14, first.y - 47.5);
  ctx.lineTo(last.x + last.w / 2 + 14, last.y - 47.5);
  ctx.stroke();

  // lantern props on the steps + their light
  for (const ln of T.lanterns) {
    const s = T.steps[ln.step];
    const lx = s.x + ln.side * (s.w / 2 + 30);
    drawProp(ctx, 'lantern', lx, s.y - 2, 0.62);
    glowOn(ctx);
    halo(ctx, lx, s.y - 44, 3.4, GLOW.lantern, 0.5 + 0.12 * Math.sin(t * 0.7 + ln.ph));
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = GLOW.lantern;
    ctx.beginPath();
    ctx.ellipse(lx, s.y + 3, 40, 12, 0, 0, TAU);
    ctx.fill();
    glowOff(ctx);
  }
}

function drawTree(ctx, view, tx, baseY) {
  const { t } = view;
  // trunk
  ctx.strokeStyle = '#3A2E22';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, baseY);
  ctx.quadraticCurveTo(tx + 8, baseY - 70, tx - 4, baseY - 128);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(tx - 2, baseY - 96);
  ctx.quadraticCurveTo(tx - 40, baseY - 128, tx - 62, baseY - 122);
  ctx.moveTo(tx - 1, baseY - 110);
  ctx.quadraticCurveTo(tx + 42, baseY - 148, tx + 68, baseY - 142);
  ctx.stroke();
  // canopy blobs with wind sway (dark night foliage, warm lantern rim below)
  for (const c of T.canopy) {
    const sway = Math.sin(t * 0.7 + c.ph) * 2.2;
    const cy = baseY - 150 + c.oy;
    ctx.beginPath();
    ctx.ellipse(tx + c.ox + sway, cy, c.r, c.r * 0.82, 0, 0, TAU);
    ctx.fillStyle = c.tone < 0.4 ? '#161F14' : c.tone < 0.75 ? '#1D2A19' : '#25361F';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(tx + c.ox + sway + c.r * 0.14, cy + c.r * 0.3, c.r * 0.5, c.r * 0.26, 0.2, 0, TAU);
    ctx.fillStyle = 'rgba(255,201,126,0.07)';
    ctx.fill();
  }
}

// ---- swaying string lights ------------------------------------------------------
function drawStringLights(ctx, view) {
  const { t } = view;
  if (!inView(view, 400, 700)) return;
  const poles = [[150, 566, 706], [655, 542, 842]]; // x, topY, baseY
  for (const [px, top, base] of poles) {
    ctx.strokeStyle = '#161B2A';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, base);
    ctx.lineTo(px, top);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,150,0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px - 2.6, base);
    ctx.lineTo(px - 2.6, top);
    ctx.stroke();
  }
  const swing = Math.sin(t * 0.9) * 4 + Math.sin(t * 0.53 + 1) * 2.5;
  for (let strand = 0; strand < 2; strand++) {
    const p0 = [150, 566 + strand * 26], p1 = [655, 542 + strand * 24];
    const cx = (p0[0] + p1[0]) / 2 + swing;
    const cy = 700 + strand * 34;
    ctx.strokeStyle = 'rgba(16,20,32,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(cx, cy, p1[0], p1[1]);
    ctx.stroke();
    glowOn(ctx);
    const n = 12 - strand;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const u = 1 - k;
      const bx = u * u * p0[0] + 2 * u * k * cx + k * k * p1[0];
      const by = u * u * p0[1] + 2 * u * k * cy + k * k * p1[1] + 4;
      halo(ctx, bx, by, 2.1, GLOW.string, 0.55 + 0.16 * Math.sin(t * (1 + strand * 0.3) + i * 1.3));
    }
    glowOff(ctx);
  }
}

// ---- busker stage: stone pad + gear props ---------------------------------------
function drawBuskerStage(ctx, view) {
  if (!inView(view, 500, 500)) return;
  // pad
  ctx.fillStyle = '#2A2F44';
  ctx.fillRect(352, 842, 320, 20);
  ctx.fillStyle = PAL.stepTop;
  ctx.beginPath();
  ctx.moveTo(346, 842);
  ctx.lineTo(678, 842);
  ctx.lineTo(670, 834);
  ctx.lineTo(354, 834);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.10)';
  ctx.fillRect(346, 834, 332, 2);
  // gear (asset props)
  drawProp(ctx, 'micStand', 398, 842, 0.72);
  drawProp(ctx, 'amp', 548, 842, 0.62);
  drawProp(ctx, 'guitarCase', 612, 846, 0.62);
  glowOn(ctx);
  halo(ctx, 548, 812, 1.6, '#7CE3A8', 0.5 + 0.3 * Math.sin(view.t * 4));
  glowOff(ctx);
}

// ---- raised viewing deck ----------------------------------------------------------
function drawDeck(ctx, view) {
  const { t } = view;
  if (!inView(view, 1520, 900)) return;
  const x0 = 1160, x1 = 1880;

  // sea railing behind the deck
  ctx.strokeStyle = PAL.railMetal;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x0 - 6, 772);
  ctx.lineTo(x1 + 6, 772);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0 - 6, 796);
  ctx.lineTo(x1 + 6, 796);
  ctx.stroke();
  for (let x = x0; x <= x1; x += 42) {
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, 772);
    ctx.lineTo(x, 850);
    ctx.stroke();
  }
  ctx.strokeStyle = PAL.railLit;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x0 - 6, 770.6);
  ctx.lineTo(x1 + 6, 770.6);
  ctx.stroke();

  // platform top + face + side steps
  ctx.fillStyle = '#3A3F54';
  ctx.fillRect(x0 - 8, 850, x1 - x0 + 16, 6);
  const fg = ctx.createLinearGradient(0, 856, 0, 932);
  fg.addColorStop(0, '#2E3348');
  fg.addColorStop(1, '#232840');
  ctx.fillStyle = fg;
  ctx.fillRect(x0 - 8, 856, x1 - x0 + 16, 76);
  ctx.strokeStyle = PAL.paveJoint;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = x0; x < x1; x += 52) {
    ctx.moveTo(x, 858);
    ctx.lineTo(x, 930);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(242,244,247,0.12)';
  ctx.fillRect(x0 - 8, 850, x1 - x0 + 16, 2);
  for (const side of [-1, 1]) {
    const sx = side < 0 ? x0 - 8 : x1 + 8;
    for (let s = 0; s < 3; s++) {
      const w = 34 - s * 4;
      ctx.fillStyle = s % 2 ? '#2A2F44' : '#323752';
      ctx.fillRect(side < 0 ? sx - w : sx, 856 + s * 26, w, 26);
      ctx.fillStyle = 'rgba(242,244,247,0.1)';
      ctx.fillRect(side < 0 ? sx - w : sx, 856 + s * 26, w, 1.6);
    }
  }

  // furnishings (asset props sit on the deck floor 850)
  drawProp(ctx, 'planterBush', 1188, 862, 0.78);
  drawProp(ctx, 'telescope', 1296, 850, 0.72);
  drawProp(ctx, 'bench', 1520, 850, 0.68);
  drawProp(ctx, 'tripod', 1612, 850, 0.7);
  drawProp(ctx, 'telescope', 1752, 850, 0.72);
  drawProp(ctx, 'planterBush', 1848, 862, 0.78);
}

// ---- store block ---------------------------------------------------------------
function drawStore(ctx, view) {
  const { t } = view;
  if (!inView(view, 2440, 900)) return;
  const fa = assets.props.storeFacade;
  const x0 = 2140, w = 600;
  const scale = fa ? w / fa.w : 1.2;
  const h = fa ? fa.h * scale : 330;
  const top = 862 - h;

  // roof parapet + rail
  ctx.fillStyle = '#20263A';
  ctx.fillRect(x0 - 10, top - 26, w + 20, 30);
  ctx.fillStyle = '#2A3047';
  ctx.fillRect(x0 - 10, top - 26, w + 20, 5);
  ctx.strokeStyle = PAL.railMetal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0 + 20, top - 26);
  ctx.lineTo(x0 + 20, top - 54);
  ctx.moveTo(x0 + w - 20, top - 26);
  ctx.lineTo(x0 + w - 20, top - 54);
  ctx.moveTo(x0 + 12, top - 52);
  ctx.lineTo(x0 + w - 12, top - 52);
  ctx.stroke();

  // facade (asset object)
  if (fa) ctx.drawImage(fa.canvas, x0, top, w, h);

  // breathing interior warmth + fridge glow + spill on the walkway
  glowOn(ctx);
  ctx.globalAlpha = 0.11 + 0.035 * Math.sin(t * 0.35 + 1);
  ctx.fillStyle = GLOW.storeWarm;
  ctx.fillRect(x0 + w * 0.12, top + h * 0.42, w * 0.55, h * 0.4);
  ctx.globalAlpha = 0.05 + 0.03 * Math.sin(t * 0.52);
  ctx.fillStyle = GLOW.fridge;
  ctx.fillRect(x0 + w * 0.78, top + h * 0.4, w * 0.15, h * 0.46);
  const sp = ctx.createRadialGradient(x0 + w * 0.45, 900, 20, x0 + w * 0.45, 900, 330);
  sp.addColorStop(0, 'rgba(255,182,92,0.13)');
  sp.addColorStop(1, 'rgba(255,182,92,0)');
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.ellipse(x0 + w * 0.45, 916, 360, 76, 0, 0, TAU);
  ctx.fill();
  glowOff(ctx);

  // parasol + café table (the ramyeon spot)
  drawParasol(ctx, view, RAMEN_SPOT.cupX - 16, 900);
  drawProp(ctx, 'tableChairs', 2208, 906, 0.92);
  drawProp(ctx, 'blackboard', 2692, 914, 0.72);
  drawProp(ctx, 'bike', 2088, 926, 0.82);
  drawProp(ctx, 'planterPot', 2762, 912, 0.9);
}

function drawParasol(ctx, view, px, baseY) {
  const { t } = view;
  const sway = Math.sin(t * 0.8) * 0.012;
  ctx.save();
  ctx.translate(px, baseY);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2A3047';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -232);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-108, -196);
  ctx.quadraticCurveTo(0, -262, 108, -196);
  ctx.closePath();
  ctx.fillStyle = '#3A4056';
  ctx.fill();
  ctx.strokeStyle = '#232840';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const k of [-0.66, -0.22, 0.22, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(0, -252);
    ctx.quadraticCurveTo(k * 66, -226, k * 104, -197);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 6, 0, 0, TAU);
  ctx.fillStyle = '#20263A';
  ctx.fill();
  ctx.restore();
}

// ---- breakwater + lighthouse -----------------------------------------------------
function drawBreakwater(ctx, view) {
  if (!inView(view, 2870, 700)) return;
  for (const r of T.breakRocks) {
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.74, 0, 0, TAU);
    ctx.fillStyle = PAL.rock;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r.x - r.r * 0.2, r.y - r.r * 0.22, r.r * 0.6, r.r * 0.36, -0.3, 0, TAU);
    ctx.fillStyle = PAL.rockLit;
    ctx.globalAlpha = 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawLighthouse(ctx, view) {
  const { t } = view;
  if (!inView(view, 2895, 700)) return;
  const x = 2895, base = 618;
  // tower
  const g = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
  g.addColorStop(0, '#9BA0AC');
  g.addColorStop(0.5, '#C9C6BE');
  g.addColorStop(1, '#7E8290');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 19, base);
  ctx.lineTo(x - 13, 408);
  ctx.lineTo(x + 13, 408);
  ctx.lineTo(x + 19, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2A3047';
  ctx.fillRect(x - 16, 462, 32, 14);
  ctx.fillRect(x - 18, 540, 36, 14);
  // gallery + lamp room + dome
  ctx.fillStyle = '#232840';
  ctx.fillRect(x - 20, 394, 40, 16);
  ctx.fillStyle = '#151A2C';
  ctx.fillRect(x - 13, 370, 26, 24);
  ctx.beginPath();
  ctx.arc(x, 370, 13, Math.PI, 0);
  ctx.fillStyle = '#2E3348';
  ctx.fill();
  // rotating beam + teal lamp
  glowOn(ctx);
  const ang = Math.sin(t * 0.35) * 0.55;
  const beamG = ctx.createLinearGradient(x, 380, x + Math.cos(ang + Math.PI) * 200, 380 + Math.sin(ang) * 40);
  beamG.addColorStop(0, 'rgba(127,232,222,0.16)');
  beamG.addColorStop(1, 'rgba(127,232,222,0)');
  ctx.fillStyle = beamG;
  ctx.save();
  ctx.translate(x, 381);
  ctx.rotate(ang * 0.35);
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.lineTo(-206, -26);
  ctx.lineTo(-206, 18);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  halo(ctx, x, 381, 4.2, GLOW.lighthouse, 0.55 + 0.25 * Math.sin(t * 0.9));
  glowOff(ctx);
}

// ---- promenade lamp bollards ------------------------------------------------------
function drawLampPosts(ctx, view) {
  const { t } = view;
  for (const lx of [830, 1010, 1938, 2058, 2480, 2650]) {
    if (!inView(view, lx, 160)) continue;
    ctx.fillStyle = '#1B2032';
    ctx.fillRect(lx - 5, 812, 10, 54);
    ctx.beginPath();
    ctx.arc(lx, 810, 8, Math.PI, 0);
    ctx.fillStyle = '#232840';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,201,126,0.9)';
    ctx.fillRect(lx - 4.6, 806, 9.2, 7);
    glowOn(ctx);
    halo(ctx, lx, 809, 5, GLOW.lamp, 0.5 + 0.14 * Math.sin(t * 0.8 + lx));
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = GLOW.lamp;
    ctx.beginPath();
    ctx.ellipse(lx, 880, 78, 26, 0, 0, TAU);
    ctx.fill();
    glowOff(ctx);
  }
}
