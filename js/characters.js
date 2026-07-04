// Vector-rig characters, rebuilt against sheet 05 after an A/B pass:
// heads are a wide rounded hair MASS with a jawed face plate (not a circle),
// eyes are tall ovals, shoulders/hem/collars give the outfit its silhouette.
// Real joints throughout — walking, strumming, camera-raising, cup-sipping.

import { SKIN, INK, OUTFITS } from './palette.js';

const TAU = Math.PI * 2;

export const CHAR_H = {
  player: OUTFITS.player.h,
  harin: OUTFITS.harin.h,
  dogyeom: OUTFITS.dogyeom.h,
  minju: OUTFITS.minju.h,
};

const NAME2ID = {
  playerBack: 'player', playerWalkA: 'player', playerWalkB: 'player', playerWave: 'player',
  harinIdle: 'harin', harinPlay: 'harin',
  dogyeomIdle: 'dogyeom', dogyeomShoot: 'dogyeom',
  minjuIdle: 'minju', minjuGesture: 'minju',
};
export function spriteH(name) { return CHAR_H[NAME2ID[name] || name] || 160; }
export function charWidth(name) { return spriteH(name) * 0.55; }

// ---------- primitives -------------------------------------------------------

function lw(H) { return Math.max(1.8, H * 0.015); }

function stroke(ctx, H, alpha = 0.92) {
  ctx.lineWidth = lw(H);
  ctx.strokeStyle = `rgba(20,22,31,${alpha})`;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function capsulePath(ctx, x, y, len, w, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.arc(0, 0, r, Math.PI, 0);
  ctx.lineTo(r, len);
  ctx.arc(0, len, r, 0, Math.PI);
  ctx.closePath();
  ctx.restore();
}

function capsule(ctx, H, x, y, len, w, rot, base, sh) {
  capsulePath(ctx, x, y, len, w, rot);
  ctx.fillStyle = base;
  ctx.fill();
  if (sh) {
    ctx.save();
    capsulePath(ctx, x, y, len, w, rot);
    ctx.clip();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = sh;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-w, len * 0.58, w * 2, len);
    ctx.restore();
    ctx.restore();
  }
  capsulePath(ctx, x, y, len, w, rot);
  stroke(ctx, H);
}

const endOf = (x, y, len, rot) => [x - Math.sin(rot) * len, y + Math.cos(rot) * len];

function limb2(ctx, H, x, y, a1, l1, a2, l2, w, c1, c1sh, c2, c2sh) {
  capsule(ctx, H, x, y, l1, w, a1, c1, c1sh);
  const [jx, jy] = endOf(x, y, l1, a1);
  capsule(ctx, H, jx, jy, l2, w * 0.92, a1 + a2, c2 ?? c1, c2sh ?? c1sh);
  const [ex, ey] = endOf(jx, jy, l2, a1 + a2);
  return [jx, jy, ex, ey];
}

function armTo(ctx, H, sx, sy, tx, ty, bend, w, c1, c1sh) {
  const mx = (sx + tx) / 2, my = (sy + ty) / 2;
  const dx = tx - sx, dy = ty - sy;
  const dl = Math.hypot(dx, dy) || 1;
  const ex = mx + (-dy / dl) * bend, ey = my + (dx / dl) * bend;
  seg(ctx, H, sx, sy, ex, ey, w, c1, c1sh);
  seg(ctx, H, ex, ey, tx, ty, w * 0.92, c1, c1sh);
}

function seg(ctx, H, x0, y0, x1, y1, w, base, sh) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const rot = Math.atan2(-(x1 - x0), y1 - y0);
  capsule(ctx, H, x0, y0, len, w, rot, base, sh);
}

function hand(ctx, H, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = SKIN.base;
  ctx.fill();
  stroke(ctx, H);
}

function contactShadow(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y + 3, w, w * 0.15, 0, 0, TAU);
  ctx.fillStyle = 'rgba(2,5,11,0.25)';
  ctx.fill();
}

const blinkAt = (t, seed) => ((t + seed) % (3.2 + (seed % 1.9))) < 0.11;

// ---------- head: wide hair mass + jawed face plate ---------------------------
// style: short | bob | tousled | bun     view: front | back | side
function head(ctx, H, spec, cx, cy, view, opts = {}) {
  const R = H * 0.185;               // base unit; total head ≈ 2.3R wide
  const o = { tilt: 0, blink: false, mouth: 0.1, sing: 0, ...opts };
  const side = view === 'side';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(o.tilt);

  const hw = R * 1.06;               // hair half-width (thin margin around the face)
  const hTop = -R * 1.0;
  const sideBot = R * 0.62;          // hair sides frame the face down to here
  const fx = side ? R * 0.3 : 0;     // side profile: face protrudes past the hair

  // 1) full hair mass (rounded-square helmet)
  ctx.beginPath();
  ctx.moveTo(-hw, sideBot);
  ctx.lineTo(-hw, hTop + R * 0.72);
  ctx.quadraticCurveTo(-hw, hTop, -hw + R * 0.8, hTop);
  ctx.lineTo(hw - R * 0.8, hTop);
  ctx.quadraticCurveTo(hw, hTop, hw, hTop + R * 0.72);
  ctx.lineTo(hw, sideBot);
  ctx.quadraticCurveTo(0, sideBot + R * 0.3, -hw, sideBot);
  ctx.closePath();
  ctx.fillStyle = spec.hair;
  ctx.fill();
  stroke(ctx, H);

  if (view === 'back') {
    // nape notch + shine, done
    ctx.beginPath();
    ctx.moveTo(-R * 0.34, sideBot + R * 0.16);
    ctx.quadraticCurveTo(0, sideBot - R * 0.06, R * 0.34, sideBot + R * 0.16);
    ctx.fillStyle = spec.hair;
    ctx.fill();
    hairExtras(ctx, H, spec, R, hw, side, view);
    hairShine(ctx, spec, R);
    ctx.restore();
    return;
  }

  // 2) face plate ON TOP of the mass — fills most of the head under a high fringe
  const fw = R * 0.88;
  ctx.beginPath();
  ctx.moveTo(fx - fw, -R * 0.6);
  ctx.lineTo(fx - fw, R * 0.38);
  ctx.quadraticCurveTo(fx - fw * 0.94, R * 1.0, fx, R * 1.04);
  ctx.quadraticCurveTo(fx + fw * 0.94, R * 1.0, fx + fw, R * 0.38);
  ctx.lineTo(fx + fw, -R * 0.6);
  ctx.closePath();
  ctx.fillStyle = SKIN.base;
  ctx.fill();
  stroke(ctx, H);

  // 3) high fringe scallops (thin hair band over the forehead)
  ctx.beginPath();
  ctx.moveTo(fx - fw - 1, -R * 0.66);
  const fringeDip = -R * 0.24;
  const lobes = 3;
  for (let i = 0; i <= lobes; i++) {
    const x0 = fx - fw + (2 * fw * i) / lobes;
    if (i === 0) ctx.lineTo(x0, -R * 0.44);
    else {
      const xPrev = fx - fw + (2 * fw * (i - 1)) / lobes;
      ctx.quadraticCurveTo((xPrev + x0) / 2, fringeDip, x0, -R * 0.44);
    }
  }
  ctx.lineTo(fx + fw + 1, -R * 0.66);
  ctx.closePath();
  ctx.fillStyle = spec.hair;
  ctx.fill();
  ctx.lineWidth = lw(H) * 0.8;
  ctx.strokeStyle = 'rgba(20,22,31,0.5)';
  ctx.stroke();

  hairExtras(ctx, H, spec, R, hw, side, view);
  hairShine(ctx, spec, R);

  // 4) features — large oval eyes, tiny mouth
  const eyeY = R * 0.14;
  const eyeH = R * 0.26 * (o.blink ? 0.14 : 1);
  ctx.fillStyle = INK;
  if (side) {
    ctx.beginPath();
    ctx.ellipse(fx + R * 0.42, eyeY, R * 0.13, eyeH, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(fx + fw * 0.98, R * 0.36, R * 0.075, -0.7, 1.1);
    ctx.lineWidth = lw(H) * 0.85;
    ctx.strokeStyle = 'rgba(20,22,31,0.8)';
    ctx.stroke();
    mouth(ctx, H, fx + R * 0.5, R * 0.6, R, o);
  } else {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(fx + s * R * 0.42, eyeY, R * 0.135, eyeH, 0, 0, TAU);
      ctx.fill();
    }
    mouth(ctx, H, fx, R * 0.62, R, o);
  }
  ctx.restore();
}

function hairExtras(ctx, H, spec, R, hw, side, view) {
  if (spec.style === 'bob' && view !== 'back') {
    for (const s of side ? [-1] : [-1, 1]) {
      const bx = s * (hw - R * 0.04);
      ctx.beginPath();
      ctx.moveTo(bx, -R * 0.3);
      ctx.quadraticCurveTo(bx + s * R * 0.24, R * 0.36, bx + s * R * 0.06, R * 0.92);
      ctx.quadraticCurveTo(bx - s * R * 0.24, R * 0.98, bx - s * R * 0.26, R * 0.42);
      ctx.lineTo(bx - s * R * 0.26, -R * 0.3);
      ctx.closePath();
      ctx.fillStyle = spec.hair;
      ctx.fill();
      stroke(ctx, H, 0.75);
    }
  }
  if (spec.style === 'tousled') {
    for (const [bx, by, br] of [[-0.6, -0.88, 0.26], [0.05, -1.02, 0.3], [0.66, -0.84, 0.24]]) {
      ctx.beginPath();
      ctx.arc(bx * R, by * R, br * R, 0, TAU);
      ctx.fillStyle = spec.hair;
      ctx.fill();
      stroke(ctx, H, 0.8);
    }
  }
  if (spec.style === 'bun') {
    ctx.beginPath();
    ctx.arc(side ? -R * 0.7 : 0, -R * 1.12, R * 0.34, 0, TAU);
    ctx.fillStyle = spec.hair;
    ctx.fill();
    stroke(ctx, H, 0.85);
  }
}

function hairShine(ctx, spec, R) {
  ctx.beginPath();
  ctx.ellipse(-R * 0.4, -R * 0.84, R * 0.34, R * 0.1, -0.42, 0, TAU);
  ctx.fillStyle = spec.hairHi;
  ctx.globalAlpha = 0.5;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function mouth(ctx, H, mx, my, R, o) {
  ctx.beginPath();
  if (o.sing > 0.03) {
    ctx.ellipse(mx, my, R * 0.09, R * (0.045 + 0.075 * o.sing), 0, 0, TAU);
    ctx.fillStyle = '#5A3038';
    ctx.fill();
  } else {
    ctx.moveTo(mx - R * 0.1, my);
    ctx.quadraticCurveTo(mx, my + R * o.mouth, mx + R * 0.1, my);
    ctx.lineWidth = lw(H) * 0.85;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(20,22,31,0.85)';
    ctx.stroke();
  }
}

// ---------- shared body bits ----------------------------------------------------

function shoeFront(ctx, H, x, y, w, spec) {
  rr(ctx, x - w * 0.68, y - w * 0.5, w * 1.36, w * 0.62, w * 0.3);
  ctx.fillStyle = spec.shoe;
  ctx.fill();
  stroke(ctx, H);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y + w * 0.02);
  ctx.lineTo(x + w * 0.62, y + w * 0.02);
  ctx.lineWidth = lw(H) * 0.9;
  ctx.strokeStyle = spec.shoeSole;
  ctx.stroke();
}

function shoeSide(ctx, H, x, y, rot, w, spec, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  rr(ctx, -w * 0.55, -w * 0.42, w * 1.75, w * 0.72, w * 0.34);
  ctx.fillStyle = spec.shoe;
  ctx.fill();
  stroke(ctx, H);
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, w * 0.14);
  ctx.lineTo(w * 1.14 * dir, w * 0.12);
  ctx.lineWidth = lw(H) * 0.9;
  ctx.strokeStyle = spec.shoeSole;
  ctx.stroke();
  ctx.restore();
}

function legFront(ctx, H, px, hipY, thL, shL, w, S, splay) {
  const [, , fx, fy] = limb2(ctx, H, px, hipY, splay, thL, -splay * 0.5, shL, w, S.pants, S.pantsSh);
  shoeFront(ctx, H, fx, fy + w * 0.12, w * 0.95, S);
}

// torso capsule + collar + hem
function torso(ctx, H, w, top, bottom, base, sh) {
  capsule(ctx, H, 0, top, bottom - top, w, 0, base, sh);
}

// ================================================================================
// PLAYER
// ================================================================================

export function drawPlayer(ctx, x, baseY, t, pose, facing, walkPhase) {
  const S = OUTFITS.player;
  const H = S.h;
  const R = H * 0.185;
  const shY = -H * 0.56, hipY = -H * 0.285;
  const headC = shY - R * 1.02;
  const armW = H * 0.078, legW = H * 0.095;
  const upA = H * 0.135, loA = H * 0.125, thL = H * 0.15, shL = H * 0.135;
  const torsoW = H * 0.335;
  const spec = { ...S, style: 'short' };

  ctx.save();
  ctx.translate(x, baseY);
  contactShadow(ctx, 0, 0, H * 0.175);

  if (pose === 'walk') {
    const p = walkPhase * TAU * 0.5;
    const bob = Math.abs(Math.sin(p)) * H * 0.02;
    const lean = 0.08 + Math.sin(p * 2) * 0.012;
    ctx.translate(0, -bob);
    ctx.scale(facing, 1);

    const thA = Math.sin(p) * 0.5;
    const thB = Math.sin(p + Math.PI) * 0.5;
    const knA = Math.max(0, Math.sin(p - 1.1)) * 0.7;
    const knB = Math.max(0, Math.sin(p + Math.PI - 1.1)) * 0.7;
    const armA = -Math.sin(p) * 0.36;
    const armB = -Math.sin(p + Math.PI) * 0.36;

    limb2(ctx, H, -H * 0.02, shY + 3, armB + lean, upA, -0.3, loA, armW, S.jacketSh, null);
    {
      const [, , fx1, fy1] = limb2(ctx, H, -H * 0.01, hipY, thB, thL, knB, shL, legW, S.pantsSh, null);
      shoeSide(ctx, H, fx1, fy1, (thB + knB) * 0.25, legW * 0.9, S, 1);
    }

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);
    ctx.translate(0, -hipY);
    // backpack behind
    rr(ctx, -torsoW * 0.5 - H * 0.06, shY + H * 0.03, H * 0.115, H * 0.225, H * 0.045);
    ctx.fillStyle = S.pack; ctx.fill(); stroke(ctx, H);
    rr(ctx, -torsoW * 0.5 - H * 0.043, shY + H * 0.155, H * 0.082, H * 0.08, H * 0.028);
    ctx.fillStyle = S.packSh; ctx.fill(); stroke(ctx, H);
    torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.jacket, S.jacketSh);
    // hood bump at the neck
    ctx.beginPath();
    ctx.ellipse(-torsoW * 0.18, shY + H * 0.005, H * 0.075, H * 0.045, -0.2, Math.PI, TAU);
    ctx.fillStyle = S.inner; ctx.fill(); stroke(ctx, H, 0.7);
    ctx.restore();

    {
      const [, , fx2, fy2] = limb2(ctx, H, H * 0.01, hipY, thA, thL, knA, shL, legW, S.pants, S.pantsSh);
      shoeSide(ctx, H, fx2, fy2, (thA + knA) * 0.25, legW * 0.95, S, 1);
    }
    const [, , hx, hy] = limb2(ctx, H, H * 0.02, shY + 3, armA + lean, upA, -0.32, loA, armW, S.jacket, S.jacketSh);
    hand(ctx, H, hx, hy, armW * 0.5);

    head(ctx, H, spec, H * 0.035, headC - bob * 0.15, 'side', { tilt: lean * -0.5, blink: blinkAt(t, 1.3) });
  } else if (pose === 'greet') {
    const sway = Math.sin(t * 2.1) * 0.014;
    legFront(ctx, H, -H * 0.075, hipY, thL, shL, legW, S, -0.04);
    legFront(ctx, H, H * 0.075, hipY, thL, shL, legW, S, 0.04);
    torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.jacket, S.jacketSh);
    collarZip(ctx, H, S, torsoW, shY, hipY);
    packStraps(ctx, H, S, torsoW, shY);
    const [, , lxh, lyh] = limb2(ctx, H, -torsoW * 0.46, shY + 4, 0.14 + sway, upA, 0.1, loA, armW, S.jacket, S.jacketSh);
    hand(ctx, H, lxh, lyh, armW * 0.5);
    const wavA2 = 0.55 + Math.sin(t * 7) * 0.38;
    const [, , rxh, ryh] = limb2(ctx, H, torsoW * 0.46, shY + 4, -Math.PI * 0.8, upA, -wavA2, loA, armW, S.jacket, S.jacketSh);
    hand(ctx, H, rxh, ryh, armW * 0.54);
    head(ctx, H, spec, 0, headC, 'front', { tilt: sway, blink: blinkAt(t, 1.3), mouth: 0.16 });
  } else {
    const shift = Math.sin(t * 0.4) * H * 0.008;
    const breathe = Math.sin(t * 2.2) * 0.005;
    ctx.translate(shift, 0);
    ctx.scale(1, 1 + breathe);
    legFront(ctx, H, -H * 0.075, hipY, thL, shL, legW, S, -0.05);
    legFront(ctx, H, H * 0.075, hipY, thL, shL, legW, S, 0.05);
    torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.jacket, S.jacketSh);
    const swy = Math.sin(t * 2.2) * 0.02;
    limb2(ctx, H, -torsoW * 0.47, shY + 4, 0.15 + swy, upA, 0.05, loA, armW, S.jacket, S.jacketSh);
    limb2(ctx, H, torsoW * 0.47, shY + 4, -0.15 - swy, upA, -0.05, loA, armW, S.jacket, S.jacketSh);
    // backpack over the back
    rr(ctx, -H * 0.125, shY + H * 0.02, H * 0.25, H * 0.27, H * 0.06);
    ctx.fillStyle = S.pack; ctx.fill(); stroke(ctx, H);
    rr(ctx, -H * 0.09, shY + H * 0.165, H * 0.18, H * 0.1, H * 0.035);
    ctx.fillStyle = S.packSh; ctx.fill(); stroke(ctx, H);
    ctx.lineWidth = lw(H) * 1.5;
    ctx.strokeStyle = S.packSh;
    ctx.beginPath();
    ctx.moveTo(-H * 0.09, shY + H * 0.026);
    ctx.lineTo(-H * 0.09, shY - H * 0.002);
    ctx.moveTo(H * 0.09, shY + H * 0.026);
    ctx.lineTo(H * 0.09, shY - H * 0.002);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-H * 0.034, shY + H * 0.02);
    ctx.quadraticCurveTo(0, shY - H * 0.006, H * 0.034, shY + H * 0.02);
    ctx.lineWidth = lw(H);
    ctx.strokeStyle = 'rgba(20,22,31,0.9)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-H * 0.1, shY + H * 0.06);
    ctx.lineTo(-H * 0.1, shY + H * 0.22);
    ctx.strokeStyle = S.packHi;
    ctx.lineWidth = lw(H) * 0.8;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;
    head(ctx, H, spec, 0, headC, 'back', { tilt: Math.sin(t * 0.31) * 0.02 });
  }
  ctx.restore();
}

function collarZip(ctx, H, S, torsoW, shY, hipY) {
  ctx.beginPath();
  ctx.moveTo(-H * 0.05, shY - H * 0.005);
  ctx.lineTo(H * 0.05, shY - H * 0.005);
  ctx.lineTo(0, shY + H * 0.055);
  ctx.closePath();
  ctx.fillStyle = S.inner;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, shY + H * 0.055);
  ctx.lineTo(0, hipY + H * 0.03);
  ctx.lineWidth = lw(H) * 0.75;
  ctx.strokeStyle = 'rgba(20,22,31,0.5)';
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * torsoW * 0.28, hipY - H * 0.02);
    ctx.lineTo(s * torsoW * 0.37, hipY - H * 0.048);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.48, hipY + H * 0.026);
  ctx.lineTo(torsoW * 0.48, hipY + H * 0.026);
  ctx.lineWidth = lw(H) * 0.8;
  ctx.strokeStyle = 'rgba(20,22,31,0.45)';
  ctx.stroke();
}

function packStraps(ctx, H, S, torsoW, shY) {
  ctx.lineWidth = lw(H) * 1.6;
  ctx.strokeStyle = S.packSh;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * torsoW * 0.26, shY);
    ctx.lineTo(s * torsoW * 0.24, shY + H * 0.16);
    ctx.stroke();
  }
}

// ================================================================================
// 하린 — navy overshirt open over cream, wide pants, guitar
// ================================================================================

export function drawHarin(ctx, x, baseY, t, opts = {}) {
  const S = OUTFITS.harin;
  const H = S.h;
  const R = H * 0.185;
  const talking = opts.talking;
  const groove = talking ? 0.12 : Math.min(1, 0.4 + (opts.groove ?? 0.5) * 0.7);
  const shY = -H * 0.56, hipY = -H * 0.285;
  const headC = shY - R * 1.02;
  const armW = H * 0.074, legW = H * 0.12;
  const upA = H * 0.13, loA = H * 0.12, thL = H * 0.15, shL = H * 0.135;
  const torsoW = H * 0.325;
  const spec = { ...S, style: 'bob' };
  const beat = t * TAU * 0.74;
  const sway = Math.sin(beat) * 0.05 * groove;
  const nod = Math.sin(beat - 1.0) * 0.06 * groove;

  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(-1, 1); // faces the promenade
  contactShadow(ctx, 0, 0, H * 0.17);

  legFront(ctx, H, -H * 0.068 + Math.sin(beat) * 1.1 * groove, hipY, thL, shL, legW, S, -0.03);
  legFront(ctx, H, H * 0.068 + Math.sin(beat) * 1.1 * groove, hipY, thL, shL, legW, S, 0.03);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(sway);
  ctx.translate(0, -hipY);

  // navy overshirt dominates; cream shows as a center strip
  torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.jacket, S.jacketSh);
  ctx.beginPath();
  ctx.moveTo(-H * 0.032, shY + H * 0.005);
  ctx.lineTo(H * 0.032, shY + H * 0.005);
  ctx.lineTo(H * 0.024, hipY + H * 0.035);
  ctx.lineTo(-H * 0.024, hipY + H * 0.035);
  ctx.closePath();
  ctx.fillStyle = S.inner;
  ctx.fill();
  // strap
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.3, shY + 3);
  ctx.lineTo(torsoW * 0.34, hipY - H * 0.01);
  ctx.lineWidth = lw(H) * 1.2;
  ctx.strokeStyle = '#4A3A2C';
  ctx.stroke();

  // guitar
  const gx = H * 0.015, gy = shY + H * 0.225;
  const NECK = -2.03;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.save();
  ctx.rotate(NECK);
  capsule(ctx, H, 0, -H * 0.01, H * 0.33, H * 0.035, 0, S.neck, null);
  rr(ctx, -H * 0.028, H * 0.315, H * 0.056, H * 0.06, H * 0.014);
  ctx.fillStyle = '#4E3A22'; ctx.fill(); stroke(ctx, H);
  ctx.beginPath();
  for (const k of [-0.008, 0.008]) {
    ctx.moveTo(k * H, 0);
    ctx.lineTo(k * H, H * 0.31);
  }
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(242,244,247,0.6)';
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(-H * 0.02, H * 0.012, H * 0.112, H * 0.1, 0.12, 0, TAU);
  ctx.fillStyle = S.guitar; ctx.fill(); stroke(ctx, H);
  ctx.beginPath();
  ctx.ellipse(H * 0.052, -H * 0.026, H * 0.086, H * 0.078, 0.12, 0, TAU);
  ctx.fillStyle = S.guitar; ctx.fill(); stroke(ctx, H);
  ctx.beginPath();
  ctx.ellipse(-H * 0.01, H * 0.03, H * 0.098, H * 0.058, 0.12, 0.2, Math.PI - 0.2);
  ctx.fillStyle = S.guitarDk; ctx.fill();
  ctx.beginPath();
  ctx.arc(H * 0.028, -H * 0.01, H * 0.035, 0, TAU);
  ctx.fillStyle = S.guitarHole; ctx.fill(); stroke(ctx, H);
  ctx.fillStyle = '#4E3A22';
  rr(ctx, -H * 0.054, H * 0.002, H * 0.048, H * 0.015, H * 0.006);
  ctx.fill();
  ctx.restore();

  ctx.restore(); // torso pivot

  const swayDx = Math.sin(sway) * (gy - hipY);
  const slide = H * (0.19 + 0.02 * Math.sin(beat * 0.5 + 0.6) * groove);
  const fretHx = gx + swayDx - Math.sin(NECK) * slide;
  const fretHy = gy + Math.cos(NECK) * slide;
  armTo(ctx, H, torsoW * 0.42, shY + 5, fretHx, fretHy, -H * 0.05, armW, S.jacket, S.jacketSh);
  hand(ctx, H, fretHx, fretHy, armW * 0.52);
  const strum = talking ? Math.sin(t * 1.2) * H * 0.006 : Math.sin(beat * 2) * H * 0.02 * (0.5 + groove * 0.5);
  const strumHx = gx + swayDx - H * 0.055;
  const strumHy = gy + H * 0.015 + strum;
  armTo(ctx, H, -torsoW * 0.44, shY + 5, strumHx, strumHy, H * 0.055, armW, S.jacket, S.jacketSh);
  hand(ctx, H, strumHx, strumHy, armW * 0.52);

  head(ctx, H, spec, Math.sin(beat) * 1.4 * groove, headC + Math.abs(Math.sin(beat)) * 1.2 * groove, 'front', {
    tilt: -sway * 0.8 + nod * 0.4,
    blink: blinkAt(t, 4.1),
    sing: talking ? 0 : Math.max(0, Math.sin(t * 4.6)) * groove * 0.45,
    mouth: 0.12,
  });
  ctx.restore();
}

// ================================================================================
// 도겸
// ================================================================================

export function drawDogyeom(ctx, x, baseY, t, opts = {}) {
  const S = OUTFITS.dogyeom;
  const H = S.h;
  const R = H * 0.185;
  const raise = opts.blend ?? 0;
  const shY = -H * 0.56, hipY = -H * 0.285;
  const headC = shY - R * 1.02;
  const armW = H * 0.074, legW = H * 0.092;
  const upA = H * 0.135, loA = H * 0.125, thL = H * 0.155, shL = H * 0.14;
  const torsoW = H * 0.33;
  const spec = { ...S, style: 'tousled' };
  const breathe = (1 - raise) * Math.sin(t * 1.4) * 0.004;
  const scan = (1 - raise) * Math.sin(t * 0.24) * 0.05;

  ctx.save();
  ctx.translate(x, baseY);
  contactShadow(ctx, 0, 0, H * 0.18);
  ctx.scale(1, 1 + breathe);

  legFront(ctx, H, -H * 0.072, hipY, thL, shL, legW, S, -0.045);
  legFront(ctx, H, H * 0.072, hipY, thL, shL, legW, S, 0.045);

  torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.jacket, S.jacketSh);
  // open front → dark tee
  ctx.beginPath();
  ctx.moveTo(-H * 0.045, shY);
  ctx.lineTo(H * 0.045, shY);
  ctx.lineTo(H * 0.028, hipY + H * 0.02);
  ctx.lineTo(-H * 0.028, hipY + H * 0.02);
  ctx.closePath();
  ctx.fillStyle = S.inner;
  ctx.fill();
  // chest pockets (field jacket)
  ctx.lineWidth = lw(H) * 0.7;
  ctx.strokeStyle = 'rgba(20,22,31,0.45)';
  for (const s of [-1, 1]) {
    ctx.strokeRect(s * torsoW * 0.3 - H * 0.028, shY + H * 0.06, H * 0.056, H * 0.05);
  }
  // crossbody bag
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.32, shY + 3);
  ctx.lineTo(torsoW * 0.36, hipY - H * 0.015);
  ctx.lineWidth = lw(H) * 1.4;
  ctx.strokeStyle = S.bag;
  ctx.stroke();
  rr(ctx, torsoW * 0.2, hipY - H * 0.05, H * 0.12, H * 0.09, H * 0.02);
  ctx.fillStyle = S.bag;
  ctx.fill();
  stroke(ctx, H);

  const restY = shY + H * 0.165;
  const faceY = headC + R * 0.5;
  const camY = restY + (faceY - restY) * raise;
  const camX = raise * H * 0.005;
  ctx.beginPath();
  ctx.moveTo(-H * 0.05, shY + 2);
  ctx.quadraticCurveTo(camX - H * 0.062, (shY + camY) / 2, camX - H * 0.058, camY);
  ctx.moveTo(H * 0.05, shY + 2);
  ctx.quadraticCurveTo(camX + H * 0.062, (shY + camY) / 2, camX + H * 0.058, camY);
  ctx.lineWidth = lw(H) * 0.9;
  ctx.strokeStyle = '#3A332C';
  ctx.stroke();

  armTo(ctx, H, -torsoW * 0.46, shY + 4, camX - H * 0.08, camY + H * 0.02, -H * 0.05 - raise * H * 0.02, armW, S.jacketSh, null);
  armTo(ctx, H, torsoW * 0.46, shY + 4, camX + H * 0.08, camY + H * 0.02, H * 0.05 + raise * H * 0.02, armW, S.jacket, S.jacketSh);

  ctx.save();
  ctx.translate(camX, camY);
  ctx.rotate(-(opts.flash ?? 0) * 0.05);
  rr(ctx, -H * 0.075, -H * 0.047, H * 0.15, H * 0.094, H * 0.015);
  ctx.fillStyle = S.camera; ctx.fill(); stroke(ctx, H);
  ctx.fillStyle = S.cameraTop;
  ctx.fillRect(-H * 0.075, -H * 0.047, H * 0.15, H * 0.025);
  ctx.beginPath();
  ctx.arc(0, H * 0.004, H * 0.031, 0, TAU);
  ctx.fillStyle = '#151A28'; ctx.fill(); stroke(ctx, H);
  ctx.beginPath();
  ctx.arc(0, H * 0.004, H * 0.014, 0, TAU);
  ctx.fillStyle = 'rgba(143,232,223,0.8)';
  ctx.fill();
  ctx.restore();
  hand(ctx, H, camX - H * 0.082, camY + H * 0.022, armW * 0.5);
  hand(ctx, H, camX + H * 0.082, camY + H * 0.022, armW * 0.5);

  head(ctx, H, spec, 0, headC, 'front', {
    tilt: scan + raise * 0.08,
    blink: raise > 0.6 ? false : blinkAt(t, 7.7),
    mouth: 0.07,
  });
  ctx.restore();
}

// ================================================================================
// 민주
// ================================================================================

export function drawMinju(ctx, x, baseY, t, opts = {}) {
  const S = OUTFITS.minju;
  const H = S.h;
  const R = H * 0.185;
  const talking = opts.talking;
  const shY = -H * 0.56, hipY = -H * 0.285;
  const headC = shY - R * 1.02;
  const armW = H * 0.07, legW = H * 0.1;
  const upA = H * 0.125, loA = H * 0.115, thL = H * 0.15, shL = H * 0.135;
  const torsoW = H * 0.315;
  const spec = { ...S, style: 'bun' };
  const breathe = Math.sin(t * 1.6 + 4) * 0.005;
  const sipK = talking ? 0 : smooth01(((t + 3) % 9.2) / 1.4) * smooth01((1.9 - ((t + 3) % 9.2)) / 0.5);
  const glance = talking ? 0 : Math.sin(t * 0.19) * 0.05;

  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(-1, 1);
  contactShadow(ctx, 0, 0, H * 0.165);
  ctx.scale(1, 1 + breathe);

  legFront(ctx, H, -H * 0.066, hipY, thL, shL, legW, S, -0.04);
  legFront(ctx, H, H * 0.066, hipY, thL, shL, legW, S, 0.04);

  // navy vest as the torso mass; ivory sleeves live on the arms
  torso(ctx, H, torsoW, shY - H * 0.015, hipY + H * 0.05, S.vest, S.vestSh);
  ctx.beginPath();
  ctx.moveTo(-H * 0.026, shY);
  ctx.lineTo(H * 0.026, shY);
  ctx.lineTo(H * 0.016, hipY + H * 0.03);
  ctx.lineTo(-H * 0.016, hipY + H * 0.03);
  ctx.closePath();
  ctx.fillStyle = S.inner;
  ctx.fill();
  ctx.fillStyle = S.badge;
  ctx.fillRect(-torsoW * 0.32, shY + H * 0.055, torsoW * 0.18, H * 0.017);
  ctx.lineWidth = lw(H) * 0.7;
  ctx.strokeStyle = 'rgba(20,22,31,0.45)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * torsoW * 0.36, shY + H * 0.02);
    ctx.quadraticCurveTo(s * torsoW * 0.2, shY + H * 0.05, s * torsoW * 0.14, shY + H * 0.005);
    ctx.stroke();
  }

  if (talking) {
    const g = Math.sin(t * 1.9) * 0.1;
    const [, , cx2, cy2] = limb2(ctx, H, torsoW * 0.44, shY + 4, 0.95, upA, 1.15, loA, armW, S.inner, '#D8D6CC');
    cup(ctx, H, S, cx2, cy2 - H * 0.035, t);
    const [, , px2, py2] = limb2(ctx, H, -torsoW * 0.44, shY + 4, -1.15 + g, upA, -0.25 + g * 0.5, loA, armW, S.inner, '#D8D6CC');
    hand(ctx, H, px2, py2, armW * 0.55);
  } else {
    const a1 = 0.55, a2 = 1.3 + sipK * 0.85;
    const [, , lx2, ly2] = limb2(ctx, H, -torsoW * 0.44, shY + 4, -a1, upA, -a2, loA, armW, S.inner, '#D8D6CC');
    const [, , rx2, ry2] = limb2(ctx, H, torsoW * 0.44, shY + 4, a1, upA, a2, loA, armW, S.inner, '#D8D6CC');
    const cupX = (lx2 + rx2) / 2, cupY = (ly2 + ry2) / 2 - H * 0.02;
    cup(ctx, H, S, cupX, cupY, t);
    hand(ctx, H, lx2, ly2, armW * 0.5);
    hand(ctx, H, rx2, ry2, armW * 0.5);
  }

  head(ctx, H, spec, 0, headC + sipK * H * 0.012, 'front', {
    tilt: glance + sipK * 0.14 + (talking ? Math.sin(t * 1.9) * 0.02 : 0),
    blink: blinkAt(t, 2.6),
    mouth: talking ? 0.14 : 0.1,
  });
  ctx.restore();
}

function cup(ctx, H, S, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-H * 0.042, -H * 0.045);
  ctx.lineTo(H * 0.042, -H * 0.045);
  ctx.lineTo(H * 0.034, H * 0.038);
  ctx.lineTo(-H * 0.034, H * 0.038);
  ctx.closePath();
  ctx.fillStyle = S.cup;
  ctx.fill();
  stroke(ctx, H);
  ctx.fillStyle = S.cupBand;
  ctx.fillRect(-H * 0.039, -H * 0.02, H * 0.078, H * 0.018);
  ctx.strokeStyle = 'rgba(242,244,247,0.4)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = t * 1.3 + i * 2.1;
    const sx = (i - 0.5) * H * 0.032;
    ctx.globalAlpha = 0.3 + 0.18 * Math.sin(ph * 2);
    ctx.beginPath();
    ctx.moveTo(sx, -H * 0.05);
    ctx.quadraticCurveTo(sx + Math.sin(ph) * 4, -H * 0.085, sx + Math.sin(ph + 1.2) * 5, -H * 0.12);
    ctx.stroke();
  }
  ctx.restore();
}

function smooth01(v) {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
}

// ---------- dialogue portraits ---------------------------------------------------
const PORTRAIT_BG = { harin: '#3A3424', dogyeom: '#1F3A3C', minju: '#3A2733' };

export function drawPortraitInto(canvas, id) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, Hc = canvas.height;
  ctx.clearRect(0, 0, W, Hc);
  ctx.fillStyle = PORTRAIT_BG[id] || '#243149';
  ctx.fillRect(0, 0, W, Hc);
  const g = ctx.createRadialGradient(W / 2, Hc * 0.4, 8, W / 2, Hc * 0.4, W * 0.72);
  g.addColorStop(0, 'rgba(255,209,102,0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, Hc);

  const S = OUTFITS[id];
  if (!S) return;
  const style = id === 'harin' ? 'bob' : id === 'minju' ? 'bun' : id === 'dogyeom' ? 'tousled' : 'short';
  ctx.save();
  ctx.translate(W / 2, Hc * 0.96);
  ctx.beginPath();
  ctx.ellipse(0, 0, W * 0.36, Hc * 0.3, 0, Math.PI, TAU);
  ctx.fillStyle = id === 'minju' ? S.vest : S.jacket;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(20,22,31,0.9)';
  ctx.stroke();
  head(ctx, 235, { ...S, style }, 0, -Hc * 0.44, 'front', { mouth: 0.12 });
  ctx.restore();
}
