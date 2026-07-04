// 밤빛 광안 — world constants.
// The world IS the panorama plate: 2172x724 art → 3000x1000 design units (exact 3:1).
// All landmark coordinates below were measured from the panorama pixels (×1000/724, ×3000/2172).

export const WORLD_W = 3000;
export const DESIGN_H = 1000;

export const PAN = { w: 2172, h: 724 };

// ground: the front walkway, the raised viewing deck, and the busking-step landing
export const BASE_WALK = 932;
export const BASE_DECK = 850;
export const DECK_X0 = 1180;
export const DECK_X1 = 1860;
export const DECK_RAMP = 90;

// player walk baseline as a function of x (steps up onto the deck)
export function baselineAt(x) {
  if (x <= DECK_X0 - DECK_RAMP || x >= DECK_X1 + DECK_RAMP) return BASE_WALK;
  if (x >= DECK_X0 && x <= DECK_X1) return BASE_DECK;
  const t = x < DECK_X0
    ? (x - (DECK_X0 - DECK_RAMP)) / DECK_RAMP
    : ((DECK_X1 + DECK_RAMP) - x) / DECK_RAMP;
  const s = t * t * (3 - 2 * t);
  return BASE_WALK + (BASE_DECK - BASE_WALK) * s;
}

export const COLORS = {
  inkDeep: '#070D1E',
  navyBase: '#0B1220',
  navyPanel: '#1B2638',
  tealBright: '#4EC9C4',
  lavender: '#B9A7E6',
  pink: '#E88AA0',
  gold: '#FFD166',
  lampWarm: '#FFC97E',
  paper: '#F2F4F7',
  muted: '#8B94A7',
};

// zones per the reference table (A busking steps / B deck / C store)
export const ZONES = {
  A: { x0: 0, x1: 900 },
  B: { x0: 900, x1: 2000 },
  C: { x0: 2000, x1: 3000 },
};

export const NPCS = [
  { id: 'harin', x: 470, baseY: 842, interactRadius: 200, standoff: 96 },   // on the step landing between the baked mic and case
  { id: 'dogyeom', x: 1490, baseY: 850, interactRadius: 200, standoff: 100 }, // viewing deck, in front of the bench
  { id: 'minju', x: 2555, baseY: 932, interactRadius: 200, standoff: 96 },  // in front of the store window
];

export const PLAYER = {
  startX: 130,
  minX: 60,
  maxX: 2940,
  speed: 290,
};

export const BUSKER_AUDIO = { far: 860, near: 250 };

// baked bridge geometry (for light pulse + reflections + drone band)
// x-range = where the lit deck is actually visible between the city masses
export const BRIDGE = {
  x0: 825, x1: 2520,
  deckY: 389,
  towers: [1181, 1706],
};

// ramen vignette: the store's outside table (baked into the plate)
export const RAMEN_SPOT = { cupX: 2186, cupY: 812, standX: 2262 };

export const SHOW_DURATION = 24;
