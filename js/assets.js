// Runtime asset pipeline for the horizontal-scroll art set.
// The sheets are opaque on a very uniform navy (rgb(1,15,37), ±3 noise;
// character outlines sit ~39 manhattan away, the sheet ground line ~42) —
// measured from the actual PNGs, so:
//   CONTENT_THR = 60  → finds sprites, ignores bg noise + the ground line
//   KEY_TOL     = 24  → flood-removes bg without eating outlines
const CONTENT_THR = 60;
const KEY_TOL = 24;

const BASE = 'assets/generated/horizontal-scroll/';

export const assets = {
  panorama: null,          // HTMLImageElement 2172x724
  chars: {},               // name -> {canvas, w, h}
  props: {},               // name -> {canvas, w, h}
  rewards: { photo: null, ramen: null },
  charScale: 1,            // sheet px -> design units (uniform, from player height)
};

const CHAR_NAMES = [
  'playerBack', 'playerWalkA', 'playerWalkB', 'playerWave',
  'harinIdle', 'harinPlay',
  'dogyeomIdle', 'dogyeomShoot',
  'minjuIdle', 'minjuGesture',
];

// prop boxes measured offline from the 04 sheet (1774x887 px, verified
// against the decoded bitmap — blob detection was too shadow-sensitive)
const PROP_BOXES_1774 = {
  bollardChain: [375, 720, 555, 823],
  lampTall: [602, 628, 657, 822],
  tripod: [1067, 161, 1172, 341],
  stool: [524, 210, 612, 331],
  lantern: [532, 383, 611, 476],
  cupNoodle: [1612, 374, 1697, 516],
  planterBush: [1033, 370, 1200, 514],
  planterPot: [1481, 531, 1559, 650],
  amp: [46, 188, 170, 302],
  micStand: [194, 138, 288, 312],
  guitarCase: [298, 188, 507, 317],
  bench: [693, 203, 924, 314],
  telescope: [953, 153, 1057, 332],
  storeFacade: [1225, 55, 1725, 335],
  tableChairs: [1348, 373, 1532, 507],
  blackboard: [1216, 371, 1327, 507],
  bike: [1193, 498, 1422, 667],
};

const PLAYER_DESIGN_H = 172; // design units for the tourist → everyone scales off the sheet

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image load failed: ' + src));
    img.src = src;
  });
}

export async function loadAssets() {
  const [pan, charSheet, propSheet, photo, ramen] = await Promise.all([
    loadImage(BASE + '01-clean-world-panorama.png'),
    loadImage(BASE + '05-runtime-character-scale.png'),
    loadImage(BASE + '04-zone-object-sheet.png'),
    loadImage(BASE + 'rewards/reward-photographer-photo.png'),
    loadImage(BASE + 'rewards/reward-hangang-ramyeon.png'),
  ]);
  assets.panorama = pan;
  assets.rewards.photo = photo;
  assets.rewards.ramen = ramen;
  sliceCharacters(charSheet);
  sliceProps(propSheet);
  buildParts();
}

function imageData(img) {
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  return { cx, data: cx.getImageData(0, 0, cv.width, cv.height), w: cv.width, h: cv.height };
}

function bgColorOf(data, w, h) {
  // mean of four in-bounds corner patches
  let r = 0, g = 0, b = 0, n = 0;
  for (const [cx, cy] of [[4, 4], [w - 12, 4], [4, h - 12], [w - 12, h - 12]]) {
    for (let dy = 0; dy < 8; dy++) {
      for (let dx = 0; dx < 8; dx++) {
        const o = ((cy + dy) * w + (cx + dx)) * 4;
        r += data.data[o]; g += data.data[o + 1]; b += data.data[o + 2]; n++;
      }
    }
  }
  return [r / n, g / n, b / n];
}

const dist = (d, o, bg) => Math.abs(d[o] - bg[0]) + Math.abs(d[o + 1] - bg[1]) + Math.abs(d[o + 2] - bg[2]);

// ---- character sheet: column-occupancy segmentation --------------------
function sliceCharacters(img) {
  const { data, w, h } = imageData(img);
  const bg = bgColorOf(data, w, h);
  const d = data.data;

  const colHas = new Uint8Array(w);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (dist(d, (y * w + x) * 4, bg) > CONTENT_THR) { colHas[x] = 1; break; }
    }
  }
  // segments separated by >=12px gaps, min 26px wide
  const segs = [];
  let start = -1, gap = 0;
  for (let x = 0; x <= w; x++) {
    const on = x < w && colHas[x];
    if (on) {
      if (start < 0) start = x;
      gap = 0;
    } else if (start >= 0) {
      gap++;
      if (gap >= 12 || x === w) {
        const end = x - gap;
        if (end - start >= 26) segs.push([start, end]);
        start = -1; gap = 0;
      }
    }
  }
  if (segs.length !== CHAR_NAMES.length) {
    console.warn('[assets] char segments:', segs.length, 'expected', CHAR_NAMES.length, segs);
  }
  segs.sort((a, b) => a[0] - b[0]);

  segs.slice(0, CHAR_NAMES.length).forEach(([x0, x1], i) => {
    // vertical extent within the segment
    let top = h, bot = 0;
    for (let y = 0; y < h; y++) {
      for (let x = x0; x <= x1; x++) {
        if (dist(d, (y * w + x) * 4, bg) > CONTENT_THR) {
          if (y < top) top = y;
          if (y > bot) bot = y;
          break;
        }
      }
    }
    const pad = 4;
    const sx = Math.max(0, x0 - pad), sy = Math.max(0, top - pad);
    const sw = Math.min(w, x1 + pad) - sx, sh = Math.min(h, bot + pad) - sy;
    assets.chars[CHAR_NAMES[i]] = keyedCanvas(data, w, sx, sy, sw, sh, bg);
  });

  const ref = assets.chars.playerBack;
  assets.charScale = ref ? PLAYER_DESIGN_H / ref.h : 1;
  console.info('[assets] chars sliced:', Object.keys(assets.chars).map(
    (k) => `${k}:${Math.round(assets.chars[k].h * assets.charScale)}u`).join(' '));
}

// ---- prop sheet: fixed, offline-verified boxes ---------------------------
function sliceProps(img) {
  const { data, w, h } = imageData(img);
  const bg = bgColorOf(data, w, h);
  const kx = w / 1774, ky = h / 887;
  for (const [name, [x0, y0, x1, y1]] of Object.entries(PROP_BOXES_1774)) {
    const sx = Math.max(0, Math.round(x0 * kx) - 2);
    const sy = Math.max(0, Math.round(y0 * ky) - 2);
    const sw = Math.min(w, Math.round(x1 * kx) + 2) - sx;
    const sh = Math.min(h, Math.round(y1 * ky) + 2) - sy;
    assets.props[name] = keyedCanvas(data, w, sx, sy, sw, sh, bg);
  }
  console.info('[assets] props sliced:', Object.keys(assets.props).join(', '));
}

// ---- extraction + border flood keying -----------------------------------
function keyedCanvas(srcData, srcW, sx, sy, sw, sh, bg) {
  const out = document.createElement('canvas');
  out.width = sw; out.height = sh;
  const octx = out.getContext('2d');
  const od = octx.createImageData(sw, sh);
  const S = srcData.data, O = od.data;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const so = (((sy + y) * srcW) + (sx + x)) * 4;
      const oo = (y * sw + x) * 4;
      O[oo] = S[so]; O[oo + 1] = S[so + 1]; O[oo + 2] = S[so + 2]; O[oo + 3] = 255;
    }
  }
  // flood transparent from every border pixel that looks like bg
  const seen = new Uint8Array(sw * sh);
  const stack = [];
  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= sw || y >= sh) return;
    const i = y * sw + x;
    if (seen[i]) return;
    const o = i * 4;
    if (Math.abs(O[o] - bg[0]) + Math.abs(O[o + 1] - bg[1]) + Math.abs(O[o + 2] - bg[2]) <= KEY_TOL) {
      seen[i] = 1;
      stack.push(i);
    } else {
      seen[i] = 1; // opaque boundary — don't revisit
    }
  };
  for (let x = 0; x < sw; x++) { tryPush(x, 0); tryPush(x, sh - 1); }
  for (let y = 0; y < sh; y++) { tryPush(0, y); tryPush(sw - 1, y); }
  while (stack.length) {
    const i = stack.pop();
    const o = i * 4;
    O[o + 3] = 0;
    const x = i % sw, y = (i / sw) | 0;
    tryPush(x - 1, y); tryPush(x + 1, y); tryPush(x, y - 1); tryPush(x, y + 1);
  }
  // soften the cut edge: half-fade opaque pixels that touch transparency
  const alphaCopy = new Uint8Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) alphaCopy[i] = O[i * 4 + 3];
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = y * sw + x;
      if (!alphaCopy[i]) continue;
      const t = (x > 0 && !alphaCopy[i - 1]) || (x < sw - 1 && !alphaCopy[i + 1]) ||
        (y > 0 && !alphaCopy[i - sw]) || (y < sh - 1 && !alphaCopy[i + sw]);
      if (t) O[i * 4 + 3] = 165;
    }
  }
  octx.putImageData(od, 0, 0);
  return { canvas: out, w: sw, h: sh };
}

// ---- banded cutout parts (head / torso / legs) for joint-like motion ------
// Bands are full-size canvases with feathered alpha windows; adjacent bands
// crossfade over ±F px so small pivot rotations stay seamless.
const BAND_DEFS = {
  playerBack: { head: 0.37, hip: 0.66 },
  playerWalkA: { head: 0.37, hip: 1 },     // legs carried by the walk frames
  playerWalkB: { head: 0.37, hip: 1 },
  playerWave: { head: 0.44, hip: 0.7, calm: true }, // raised arm crosses bands
  harinIdle: { head: 0.36, hip: 0.68 },
  harinPlay: { head: 0.36, hip: 0.74 },    // torso band carries guitar + arms
  dogyeomIdle: { head: 0.34, hip: 0.66 },
  dogyeomShoot: { rigid: true },           // hands at face — hold steady
  minjuIdle: { head: 0.36, hip: 0.66 },
  minjuGesture: { head: 0.36, hip: 0.7 },
};
const FEATHER = 7;

function bandCanvas(src, y0, y1) {
  // keep [y0,y1] with FEATHER-soft edges (y in px; ±Infinity = open end)
  const cv = document.createElement('canvas');
  cv.width = src.width; cv.height = src.height;
  const cx = cv.getContext('2d');
  cx.drawImage(src, 0, 0);
  cx.globalCompositeOperation = 'destination-out';
  if (y0 > -1e8) {
    const g = cx.createLinearGradient(0, y0 - FEATHER, 0, y0 + FEATHER);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g;
    cx.fillRect(0, 0, cv.width, y0 + FEATHER);
  }
  if (y1 < 1e8) {
    const g = cx.createLinearGradient(0, y1 - FEATHER, 0, y1 + FEATHER);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    cx.fillStyle = g;
    cx.fillRect(0, y1 - FEATHER, cv.width, cv.height - (y1 - FEATHER));
  }
  return cv;
}

export function buildParts() {
  for (const [name, def] of Object.entries(BAND_DEFS)) {
    const sp = assets.chars[name];
    if (!sp) continue;
    if (def.rigid) { sp.parts = null; continue; }
    const h = sp.h;
    const neckY = def.head * h;
    const hipY = Math.min(def.hip, 0.999) * h;
    sp.parts = {
      head: bandCanvas(sp.canvas, -1e9, neckY),
      torso: bandCanvas(sp.canvas, neckY, def.hip >= 1 ? 1e9 : hipY),
      legs: def.hip >= 1 ? null : bandCanvas(sp.canvas, hipY, 1e9),
      neckY, hipY,
      calm: !!def.calm,
    };
  }
}

// articulated draw: legs stay grounded, torso pivots at the hips,
// head pivots at the neck (angles in radians, small)
export function drawArticulated(ctx, sprite, x, baselineY, opts = {}) {
  if (!sprite) return;
  const s = (opts.scale ?? 1) * assets.charScale;
  const w = sprite.w * s, h = sprite.h * s;
  const p = sprite.parts;
  ctx.save();
  ctx.translate(x, baselineY + (opts.dy ?? 0));
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
  if (!p) {
    if (opts.rot) ctx.rotate(opts.rot);
    ctx.drawImage(sprite.canvas, -w / 2, -h, w, h);
    ctx.restore();
    return;
  }
  const calmK = p.calm ? 0.45 : 1;
  const torsoRot = (opts.torsoRot ?? 0) * calmK;
  const headRot = (opts.headRot ?? 0) * calmK;
  const hipPivY = -h + p.hipY * s;
  const neckPivY = -h + p.neckY * s;
  // legs
  if (p.legs) ctx.drawImage(p.legs, -w / 2, -h, w, h);
  // torso around hips
  ctx.save();
  ctx.translate(0, hipPivY);
  ctx.rotate(torsoRot);
  if (opts.breathe) ctx.scale(1, 1 + opts.breathe);
  ctx.drawImage(p.torso, -w / 2, -h - hipPivY, w, h);
  ctx.restore();
  // head around neck (inherits torso lean)
  ctx.save();
  ctx.translate(Math.sin(-torsoRot) * (hipPivY - neckPivY) * -1, neckPivY);
  ctx.rotate(torsoRot + headRot);
  ctx.drawImage(p.head, -w / 2, -h - neckPivY, w, h);
  ctx.restore();
  ctx.restore();
}

// bottom-center anchored sprite draw in design units
export function drawSprite(ctx, sprite, x, baselineY, opts = {}) {
  if (!sprite) return;
  const s = (opts.scale ?? 1) * assets.charScale;
  const w = sprite.w * s, h = sprite.h * s;
  ctx.save();
  ctx.translate(x, baselineY);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
  const squashY = opts.squashY ?? 1;
  ctx.drawImage(sprite.canvas, -w / 2, -h * squashY, w, h * squashY);
  ctx.restore();
}

// props keep their own pixel scale relative to the prop sheet vs world
export function drawProp(ctx, name, x, baselineY, scale = 1, alpha = 1) {
  const p = assets.props[name];
  if (!p) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(p.canvas, x - (p.w * scale) / 2, baselineY - p.h * scale, p.w * scale, p.h * scale);
  ctx.restore();
}
