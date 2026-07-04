// Far scene — sky, city, Gwangan-motif bridge, open sea, boats, drones —
// all code objects on parallax layers (sky 0.12, far 0.30). Every bulb is an
// individual light with its own flicker; reflections derive from those lights,
// so water and light move together by construction.

import { WORLD_W, DESIGN_H, SHOW_DURATION } from './config.js';
import { PAL, GLOW } from './palette.js';

const TAU = Math.PI * 2;
export const F_SKY = 0.12;
export const F_FAR = 0.30;

export const HORIZON = 400;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const far = {
  stars: [],
  cityL: [], cityR: [],
  bulbs: [],        // bridge bulbs {x,y,c,ph,f,r}
  deckLights: [],
  boats: [],
  glints: [],
  drones: [],
  built: false,
  layerW: 0,
  towers: [0, 0],
};

// far-layer width depends on the viewport; rebuild lazily when it changes
function ensureBuilt(view) {
  const layerW = Math.max(0, WORLD_W - view.viewW) * F_FAR + view.viewW;
  if (far.built && Math.abs(layerW - far.layerW) < 2) return;
  far.layerW = layerW;
  far.built = true;
  const rnd = mulberry32(20260704);

  // stars (sky layer space)
  const skyW = Math.max(0, WORLD_W - view.viewW) * F_SKY + view.viewW;
  far.stars = [];
  for (let i = 0; i < 110; i++) {
    far.stars.push({
      x: rnd() * (skyW + 200) - 100,
      y: 14 + rnd() * 300 * (0.4 + rnd() * 0.6),
      r: rnd() < 0.12 ? 1.7 : 0.9 + rnd() * 0.5,
      ph: rnd() * TAU, sp: 0.4 + rnd() * 1.5,
    });
  }

  // city clusters
  const mkCity = (x0, x1, dir) => {
    const out = [];
    let x = x0;
    while (x < x1) {
      const w = 34 + rnd() * 60;
      const h = 60 + rnd() * 150 * (dir === 'L' ? (1 - (x - x0) / (x1 - x0)) * 0.7 + 0.45 : ((x - x0) / (x1 - x0)) * 0.7 + 0.45);
      const wins = [];
      const cols = Math.max(2, (w / 13) | 0), rows = Math.max(3, (h / 16) | 0);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (rnd() < 0.34) {
            wins.push([4 + c * ((w - 8) / cols), 6 + r * ((h - 10) / rows),
              rnd() < 0.6 ? PAL.winWarm : rnd() < 0.7 ? PAL.winCool : PAL.winPink,
              rnd() < 0.08]); // some windows blink
          }
        }
      }
      out.push({ x, w, h, wins, roof: rnd() < 0.3, ph: rnd() * TAU });
      x += w + 2 + rnd() * 8;
    }
    return out;
  };
  far.cityL = mkCity(-60, layerW * 0.285, 'L');
  far.cityR = mkCity(layerW * 0.775, layerW + 60, 'R');

  // bridge geometry
  const t1 = layerW * 0.392, t2 = layerW * 0.575;
  far.towers = [t1, t2];
  const deckY = HORIZON - 12;
  const topY = HORIZON - 138;
  far.bulbs = [];
  const spans = [
    [[layerW * 0.29, deckY - 4], [(layerW * 0.29 + t1) / 2, deckY - 58], [t1, topY]],
    [[t1, topY], [(t1 + t2) / 2, deckY - 34], [t2, topY]],
    [[t2, topY], [(t2 + layerW * 0.70) / 2, deckY - 62], [layerW * 0.70, deckY - 4]],
  ];
  for (const [p0, c, p1] of spans) {
    for (let i = 0; i <= 16; i++) {
      const k = i / 16;
      const u = 1 - k;
      const x = u * u * p0[0] + 2 * u * k * c[0] + k * k * p1[0];
      const y = u * u * p0[1] + 2 * u * k * c[1] + k * k * p1[1];
      far.bulbs.push({ x, y, ph: rnd() * TAU, f: 0.7 + rnd() * 0.9 });
    }
  }
  far.spans = spans;
  far.deckY = deckY;
  far.topY = topY;
  far.deckLights = [];
  for (let x = layerW * 0.245; x <= layerW * 0.755; x += 26) {
    far.deckLights.push({ x, ph: rnd() * TAU, f: 0.8 + rnd() * 0.8 });
  }

  // boats
  far.boats = [
    { kind: 'sail', x: layerW * 0.33, y: HORIZON + 96, s: 1.0, ph: rnd() * TAU },
    { kind: 'sail', x: layerW * 0.44, y: HORIZON + 82, s: 0.8, ph: rnd() * TAU },
    { kind: 'yacht', x: layerW * 0.55, y: HORIZON + 150, s: 1.05, ph: rnd() * TAU },
    { kind: 'small', x: layerW * 0.26, y: HORIZON + 132, s: 0.9, ph: rnd() * TAU },
    { kind: 'small', x: layerW * 0.68, y: HORIZON + 70, s: 0.7, ph: rnd() * TAU },
  ];

  far.glints = [];
  for (let i = 0; i < 30; i++) {
    far.glints.push({ x: rnd() * layerW, y: HORIZON + 24 + rnd() * 240, ph: rnd() * TAU, sp: 0.35 + rnd() * 0.7 });
  }

  far.drones = [];
  for (let i = 0; i < 16; i++) {
    far.drones.push({
      bx: layerW * (0.3 + rnd() * 0.42), by: 96 + rnd() * 120,
      x: 0, y: 0, ph: rnd() * TAU,
      col: i % 3 === 0 ? PAL.bulbPink : PAL.bulbTeal,
    });
  }
}

// deck light color by position (gold → teal → pink, like the reference night)
function deckColor(k) {
  return k < 0.36 ? PAL.bulbGold : k < 0.64 ? PAL.bulbTeal : PAL.bulbPink;
}

function glow(ctx, x, y, r, color, a) {
  ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = Math.min(1, a) * 0.32;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, TAU);
  ctx.fill();
}

export function drawFar(ctx, view) {
  ensureBuilt(view);
  const { t, camX, pulse, show } = view;
  const topY = view.topY ?? 0;

  // ---- sky (screen space)
  const sky = ctx.createLinearGradient(0, topY - 80, 0, HORIZON + 30);
  sky.addColorStop(0, PAL.skyTop);
  sky.addColorStop(0.7, PAL.skyMid);
  sky.addColorStop(1, PAL.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, topY - 90, view.viewW, HORIZON + 130 - topY);

  // stars
  ctx.save();
  ctx.translate(-camX * F_SKY, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const s of far.stars) {
    const sx = s.x - camX * F_SKY;
    if (sx < -20 || sx > view.viewW + 20) continue;
    ctx.globalAlpha = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
    ctx.fillStyle = PAL.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // ---- far layer
  ctx.save();
  ctx.translate(-camX * F_FAR, 0);
  const L = far.layerW;
  const vx0 = camX * F_FAR, vx1 = vx0 + view.viewW;

  // mountains behind the right city
  ctx.beginPath();
  ctx.moveTo(L * 0.62, HORIZON + 2);
  ctx.quadraticCurveTo(L * 0.74, HORIZON - 74, L * 0.86, HORIZON - 30);
  ctx.quadraticCurveTo(L * 0.95, HORIZON - 66, L * 1.04, HORIZON - 18);
  ctx.lineTo(L * 1.04, HORIZON + 4);
  ctx.closePath();
  ctx.fillStyle = PAL.mountain;
  ctx.fill();

  // sea base
  const seaBot = HORIZON + 330;
  const sg = ctx.createLinearGradient(0, HORIZON, 0, seaBot);
  sg.addColorStop(0, PAL.seaFar);
  sg.addColorStop(0.45, PAL.seaMid);
  sg.addColorStop(1, PAL.seaNear);
  ctx.fillStyle = sg;
  ctx.fillRect(vx0 - 30, HORIZON, view.viewW + 60, seaBot - HORIZON);
  // horizon shimmer
  ctx.fillStyle = 'rgba(150,190,225,0.14)';
  ctx.fillRect(vx0 - 30, HORIZON - 1, view.viewW + 60, 2);

  drawCity(ctx, view, far.cityL);
  drawCity(ctx, view, far.cityR);
  drawBridge(ctx, view);
  drawSeaFar(ctx, view, seaBot);
  drawBoats(ctx, view);
  drawDrones(ctx, view);

  ctx.restore();
}

function drawCity(ctx, view, list) {
  const { t, camX } = view;
  const vx0 = camX * F_FAR - 80, vx1 = camX * F_FAR + view.viewW + 80;
  for (const b of list) {
    if (b.x + b.w < vx0 || b.x > vx1) continue;
    const y0 = HORIZON - b.h;
    ctx.fillStyle = PAL.cityFace;
    ctx.fillRect(b.x, y0, b.w, b.h + 2);
    ctx.fillStyle = PAL.cityFace2;
    ctx.fillRect(b.x, y0, b.w * 0.28, b.h + 2);
    ctx.fillStyle = PAL.cityEdge;
    ctx.fillRect(b.x, y0, b.w, 1.6);
    if (b.roof) {
      ctx.fillStyle = '#E86A6A';
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.7 + b.ph);
      ctx.fillRect(b.x + b.w * 0.44, y0 - 5, 2.4, 5);
      ctx.globalAlpha = 1;
    }
    for (const [wx, wy, c, blink] of b.wins) {
      if (blink) ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.6 + b.ph + wx));
      else ctx.globalAlpha = 0.8;
      ctx.fillStyle = c;
      ctx.fillRect(b.x + wx, y0 + wy, 2.4, 3.2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawBridge(ctx, view) {
  const { t, show } = view;
  const L = far.layerW;
  const deckY = far.deckY, topY = far.topY;
  const x0 = L * 0.245, x1 = L * 0.755;

  // deck girder + truss (double chord, denser lattice)
  ctx.fillStyle = PAL.trussDark;
  ctx.fillRect(x0, deckY, x1 - x0, 18);
  ctx.strokeStyle = PAL.truss;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = x0; x < x1 - 10; x += 10) {
    ctx.moveTo(x, deckY + 2);
    ctx.lineTo(x + 10, deckY + 16);
    ctx.moveTo(x + 10, deckY + 2);
    ctx.lineTo(x, deckY + 16);
  }
  ctx.stroke();
  ctx.strokeStyle = '#4A5674';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, deckY + 1.5); ctx.lineTo(x1, deckY + 1.5);
  ctx.moveTo(x0, deckY + 16.5); ctx.lineTo(x1, deckY + 16.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(126,139,166,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, deckY + 9); ctx.lineTo(x1, deckY + 9);
  ctx.stroke();
  // piers
  ctx.fillStyle = PAL.trussDark;
  for (let x = x0 + 40; x < x1; x += 92) ctx.fillRect(x - 3.4, deckY + 18, 6.8, 16);

  // towers (lit white, H-frame with volume + light bloom)
  for (const tx of far.towers) {
    const g = ctx.createLinearGradient(0, topY, 0, deckY + 30);
    g.addColorStop(0, PAL.towerLit);
    g.addColorStop(0.75, PAL.towerCore);
    g.addColorStop(1, PAL.towerShade);
    ctx.fillStyle = g;
    ctx.fillRect(tx - 17, topY, 10, deckY - topY + 30);
    ctx.fillRect(tx + 7, topY, 10, deckY - topY + 30);
    ctx.fillRect(tx - 17, topY + 14, 34, 7);
    ctx.fillRect(tx - 17, topY + 66, 34, 6);
    ctx.fillStyle = 'rgba(20,26,44,0.35)';
    ctx.fillRect(tx - 9, topY, 2, deckY - topY + 30);
    ctx.fillRect(tx + 15, topY, 2, deckY - topY + 30);
    // tower glow halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(tx, (topY + deckY) / 2, 6, tx, (topY + deckY) / 2, 60);
    hg.addColorStop(0, 'rgba(210,225,245,0.10)');
    hg.addColorStop(1, 'rgba(210,225,245,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(tx - 62, topY - 20, 124, deckY - topY + 60);
    ctx.restore();
    // red beacons
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, tx - 11, topY - 3, 1.8, PAL.beaconRed, 0.4 + 0.4 * Math.sin(t * 2.2 + tx));
    glow(ctx, tx + 11, topY - 3, 1.8, PAL.beaconRed, 0.4 + 0.4 * Math.sin(t * 2.2 + tx + 1));
    ctx.restore();
  }

  // cables + hangers
  ctx.strokeStyle = PAL.cable;
  ctx.lineWidth = 1.8;
  for (const [p0, c, p1] of far.spans) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(c[0], c[1], p1[0], p1[1]);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(126,139,166,0.55)';
  ctx.lineWidth = 0.9;
  const [p0m, cm, p1m] = far.spans[1];
  ctx.beginPath();
  for (let k = 0.08; k < 1; k += 0.075) {
    const u = 1 - k;
    const hx = u * u * p0m[0] + 2 * u * k * cm[0] + k * k * p1m[0];
    const hy = u * u * p0m[1] + 2 * u * k * cm[1] + k * k * p1m[1];
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx, deckY);
  }
  ctx.stroke();

  // individual cable bulbs (flicker) + finale chase
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const chase = show.active ? t * 5 : 0;
  far.bulbs.forEach((b, i) => {
    const k = (b.x - x0) / (x1 - x0);
    let a = 0.5 + 0.3 * Math.sin(t * b.f + b.ph);
    if (show.active) a = 0.45 + 0.55 * Math.max(0, Math.sin(chase - i * 0.32)) + 0.2;
    glow(ctx, b.x, b.y, 1.6, deckColor(k), a);
  });
  // deck edge lights
  for (const d of far.deckLights) {
    const k = (d.x - x0) / (x1 - x0);
    let a = 0.45 + 0.25 * Math.sin(t * d.f + d.ph);
    if (show.active) a += 0.25 + 0.15 * Math.sin(t * 6 + d.ph);
    glow(ctx, d.x, far.deckY - 1, 1.3, deckColor(k), a);
  }
  ctx.restore();
}

// reflections + moving crest lines + glints — light and water as one system
function drawSeaFar(ctx, view, seaBot) {
  const { t, camX, pulse, show } = view;
  const vx0 = camX * F_FAR - 40, vx1 = camX * F_FAR + view.viewW + 40;

  // reflection columns under every lit thing on the bridge
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const x0 = far.layerW * 0.245, x1 = far.layerW * 0.755;
  const boost = show.active ? 1.45 : 1;
  const step = 3;
  for (let i = 0; i < far.deckLights.length; i += step) {
    const d = far.deckLights[i];
    if (d.x < vx0 || d.x > vx1) continue;
    const k = (d.x - x0) / (x1 - x0);
    reflectColumn(ctx, t, pulse, d.x, HORIZON + 4, 120 + 40 * Math.sin(d.ph), deckColor(k), 0.055 * boost);
  }
  for (const tx of far.towers) {
    if (tx < vx0 || tx > vx1) continue;
    reflectColumn(ctx, t, pulse, tx, HORIZON + 4, 225, '#DFE8F2', 0.075 * boost);
    reflectColumn(ctx, t, pulse, tx + 10, HORIZON + 4, 160, PAL.bulbTeal, 0.05 * boost);
  }
  // city reflections (sparse, dim)
  for (const b of [...far.cityL, ...far.cityR]) {
    if (b.x < vx0 || b.x > vx1 || b.wins.length < 6) continue;
    reflectColumn(ctx, t, pulse, b.x + b.w / 2, HORIZON + 3, 46, '#B9C4D8', 0.035);
  }
  ctx.restore();

  // drifting crest lines (visible swell texture)
  ctx.save();
  for (let b = 0; b < 9; b++) {
    const spacing = 34;
    const yBase = HORIZON + 18 + b * spacing + ((t * (6 + b * 0.8)) % spacing);
    if (yBase > seaBot - 8) continue;
    const deep = (yBase - HORIZON) / (seaBot - HORIZON);
    ctx.beginPath();
    let started = false;
    for (let x = vx0; x <= vx1; x += 24) {
      const yy = yBase + Math.sin(x * 0.016 + t * (0.5 + b * 0.09) + b * 2) * (1.4 + deep * 3.2);
      if (!started) { ctx.moveTo(x, yy); started = true; } else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = b % 3 === 2 ? PAL.waveLit : PAL.waveLine;
    ctx.globalAlpha = 0.2 + deep * 0.16;
    ctx.lineWidth = 1 + deep * 0.8;
    ctx.stroke();
  }
  // sparkle glints
  ctx.globalCompositeOperation = 'lighter';
  for (const gl of far.glints) {
    const a = Math.max(0, Math.sin(t * gl.sp + gl.ph)) ** 3 * 0.5;
    if (a < 0.03) continue;
    const gx = gl.x + Math.sin(t * 0.2 + gl.ph) * 6;
    if (gx < vx0 || gx > vx1) continue;
    ctx.globalAlpha = a;
    ctx.fillStyle = PAL.glint;
    ctx.fillRect(gx - 2, gl.y - 0.7, 4, 1.4);
  }
  ctx.restore();
}

function reflectColumn(ctx, t, pulse, x, yTop, len, color, alpha) {
  const segs = 6;
  for (let j = 0; j < segs; j++) {
    const yy = yTop + j * (len / segs);
    const wob = Math.sin(t * 1.35 + j * 1.8 + x * 0.013) * (1.6 + j * 2.2);
    const ww = 5 * (1 - (j / segs) * 0.5);
    ctx.globalAlpha = alpha * (1 - j / segs) * (0.55 + 0.45 * pulse);
    ctx.fillStyle = color;
    ctx.fillRect(x + wob - ww / 2, yy, ww, (len / segs) * 0.62);
  }
}

function drawBoats(ctx, view) {
  const { t, camX } = view;
  const vx0 = camX * F_FAR - 80, vx1 = camX * F_FAR + view.viewW + 80;
  for (const b of far.boats) {
    if (b.x < vx0 || b.x > vx1) continue;
    const bob = Math.sin(t * 0.5 + b.ph) * 2.2;
    const rock = Math.sin(t * 0.4 + b.ph) * 0.03;
    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.rotate(rock);
    ctx.scale(b.s, b.s);
    if (b.kind === 'sail') {
      ctx.beginPath();
      ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(11, 7); ctx.lineTo(-13, 7);
      ctx.closePath();
      ctx.fillStyle = '#C9CFDB'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(0, -34); ctx.lineTo(13, -4);
      ctx.closePath();
      ctx.fillStyle = '#E8ECF2'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.5, -6); ctx.lineTo(-11, -4); ctx.lineTo(-1.5, -26);
      ctx.closePath();
      ctx.fillStyle = '#D5DBE6'; ctx.fill();
    } else if (b.kind === 'yacht') {
      ctx.beginPath();
      ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(22, 9); ctx.lineTo(-25, 9);
      ctx.closePath();
      ctx.fillStyle = '#C9CFDB'; ctx.fill();
      ctx.fillStyle = '#E4E8EF';
      ctx.fillRect(-16, -9, 26, 9);
      ctx.fillRect(-8, -15, 15, 6);
      ctx.fillStyle = GLOW.storeWarm;
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) ctx.fillRect(-13 + i * 8, -7, 4, 3);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, -2, -20, 1.4, PAL.bulbTeal, 0.5 + 0.4 * Math.sin(t * 1.3 + b.ph));
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.lineTo(9, 5); ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fillStyle = '#B9C0CE'; ctx.fill();
      ctx.fillRect(-4, -5, 8, 5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, -7, 1.1, GLOW.lamp, 0.5);
      ctx.restore();
    }
    ctx.restore();
  }
}

// ---- drones (idle + finale formations), in far-layer space -------------------
function drawDrones(ctx, view) {
  const { t, camX, show } = view;
  const L = far.layerW;
  const cx = Math.min(L * 0.72, Math.max(L * 0.28, camX * F_FAR + view.viewW / 2));
  const N = far.drones.length;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    const d = far.drones[i];
    let tx, ty, a, col = d.col, r;
    if (show.active) {
      const st = show.t;
      let target;
      if (st < 10) target = formWave(i, N, cx, t);
      else if (st < 17.5) { target = formHeart(i, N, cx, t); col = PAL.bulbPink; }
      else if (st < 21) { target = formRing(i, N, cx, t); col = PAL.bulbGold; }
      else target = [d.bx, d.by];
      tx = target[0]; ty = target[1];
      a = 0.95; r = 2.4;
    } else {
      tx = d.bx + Math.sin(t * 0.22 + d.ph) * 14;
      ty = d.by + Math.cos(t * 0.3 + d.ph * 1.7) * 9;
      a = 0.22 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.1 + d.ph * 3));
      r = 1.6;
    }
    const ease = show.active ? 0.06 : 0.02;
    d.x = d.x === 0 ? tx : d.x + (tx - d.x) * ease * (view.dtn ?? 1);
    d.y = d.y === 0 ? ty : d.y + (ty - d.y) * ease * (view.dtn ?? 1);
    glow(ctx, d.x, d.y, r, col, a);
  }
  ctx.restore();
}

function formWave(i, N, cx, t) {
  const k = i / (N - 1);
  return [cx + (k - 0.5) * 560, 160 + Math.sin(t * 1.8 + k * 6.4) * 26];
}
function formHeart(i, N, cx, t) {
  const k = (i / N) * TAU;
  const s = 7.4 + Math.sin(t * 2.4) * 0.35;
  const hx = 16 * Math.pow(Math.sin(k), 3);
  const hy = 13 * Math.cos(k) - 5 * Math.cos(2 * k) - 2 * Math.cos(3 * k) - Math.cos(4 * k);
  return [cx + hx * s, 166 - hy * s];
}
function formRing(i, N, cx, t) {
  const k = (i / N) * TAU + t * 0.7;
  return [cx + Math.cos(k) * 92, 168 + Math.sin(k) * 54];
}
