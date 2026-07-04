// World orchestrator — everything on screen is a code object now:
// far scene (sky/city/bridge/sea/drones) + ground terrain + asset-prop
// foreground. The reference panorama is never drawn in play; use ?compare
// to ghost it over the build for alignment QA.

import { DESIGN_H, WORLD_W } from './config.js';
import { PAL } from './palette.js';
import { assets } from './assets.js';
import { drawFar } from './scene-far.js';
import { initTerrain, drawTerrain } from './terrain.js';

const TAU = Math.PI * 2;

export function initWorld() {
  initTerrain();
}

export function drawWorld(ctx, view) {
  ctx.fillStyle = PAL.skyTop;
  ctx.fillRect(0, (view.topY ?? 0) - 90, view.viewW, DESIGN_H + 220);
  drawFar(ctx, view);
  drawTerrain(ctx, view);
}

// camera flash burst for 도겸 (world space)
export function drawFlash(ctx, view, x, baseY, amount) {
  if (amount <= 0) return;
  ctx.save();
  ctx.translate(-view.camX, 0);
  ctx.globalCompositeOperation = 'lighter';
  const cy = baseY - 150;
  const g = ctx.createRadialGradient(x, cy, 4, x, cy, 210);
  g.addColorStop(0, `rgba(242,246,255,${0.5 * amount})`);
  g.addColorStop(1, 'rgba(242,246,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 230, cy - 220, 460, 440);
  ctx.restore();
}

// ---- foreground: asset props at parallax 1.15 + vignette ----------------------
const FG = [];
{
  for (let x = -100; x < WORLD_W * 1.25 + 300; x += 372) FG.push({ kind: 'bollardChain', x, scale: 1.32 });
  for (const x of [640, 1830, 2660]) FG.push({ kind: 'lampTall', x, scale: 1.3 });
  for (const x of [300, 1240, 2350, 2980]) FG.push({ kind: 'planterBush', x, scale: 1.35 });
  FG.sort((a, b) => a.x - b.x);
}

export function drawForeground(ctx, view) {
  const { camX } = view;
  const f = 1.15;
  ctx.save();
  ctx.translate(-camX * f, 0);
  for (const it of FG) {
    const sx = it.x - camX * f;
    if (sx < -320 || sx > view.viewW + 320) continue;
    const p = assets.props[it.kind];
    if (!p) continue;
    const w = p.w * it.scale, h = p.h * it.scale;
    ctx.save();
    ctx.filter = 'brightness(0.6) saturate(0.85)';
    ctx.drawImage(p.canvas, it.x - w / 2, 1004 - h, w, h);
    ctx.restore();
    if (it.kind === 'lampTall') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.14 + 0.08 * Math.sin(view.t * 1.1 + it.x);
      ctx.fillStyle = '#FFC97E';
      ctx.beginPath();
      ctx.arc(it.x + w * 0.02, 1004 - h + w * 0.2, w * 0.16, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  const topY = view.topY ?? 0;
  const vg = ctx.createRadialGradient(view.viewW / 2, 470, view.viewW * 0.34, view.viewW / 2, 500, view.viewW * 0.8);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(4,7,15,0.4)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, topY - 40, view.viewW, DESIGN_H + 80);

  const tf = ctx.createLinearGradient(0, topY, 0, topY + 88);
  tf.addColorStop(0, 'rgba(5,9,20,0.5)');
  tf.addColorStop(1, 'rgba(5,9,20,0)');
  ctx.fillStyle = tf;
  ctx.fillRect(0, topY, view.viewW, 88);
}
