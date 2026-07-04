// 밤빛 광안 palette — measured from the final asset images (BMP pixel probes +
// zoomed-crop observation), then curated. The assets are the QUALITY BAR the
// code rendering must match; they are not pasted at runtime.

export const PAL = {
  // sky / far
  skyTop: '#030D22',
  skyMid: '#081527',
  skyHorizon: '#16294A',
  star: '#EDF2F8',
  mountain: '#101D38',
  cityFace: '#131A2C',
  cityFace2: '#1A2338',
  cityEdge: '#242F49',
  winWarm: '#F5C97C',
  winCool: '#9FD4CE',
  winPink: '#E8A0B4',

  // bridge
  towerLit: '#E9EEF5',
  towerCore: '#B9C6D9',
  towerShade: '#8FA0BC',
  cable: '#7E8BA6',
  truss: '#3A4560',
  trussDark: '#252E45',
  bulbGold: '#FFD98F',
  bulbTeal: '#8FE8DF',
  bulbPink: '#F6AFC6',
  beaconRed: '#FF6B6B',

  // sea
  seaFar: '#0A1E3E',
  seaMid: '#0D2246',
  seaNear: '#13294E',
  waveLine: '#2E4A74',
  waveLit: '#5A7CA6',
  foam: '#C7D9E8',
  glint: '#CFE3F2',

  // beach / terrain
  sandLit: '#6E5D48',
  sand: '#54473A',
  sandShade: '#3E362C',
  sandWet: '#4A4540',
  rock: '#262A34',
  rockLit: '#3A4050',
  rockDark: '#161A22',
  moss: '#2E3A2A',

  // stone architecture (steps, walls, promenade)
  stepTop: '#7C6A50',
  stepTopLit: '#96805F',
  stepFace: '#57493A',
  stoneSeam: '#2E2822',
  pave: '#333748',
  paveLight: '#3C415466',
  paveJoint: '#252A3A',
  curb: '#454B60',
  railMetal: '#1E2433',
  railLit: '#3E465C',
};

// characters (sheet 05 probes + crops)
export const SKIN = { base: '#F4D9BC', shade: '#E0BC9A', line: '#14161F' };
export const INK = '#14161F';

export const OUTFITS = {
  player: {
    h: 172,
    hair: '#1A1D28', hairHi: '#343A4E',
    jacket: '#D9A63F', jacketSh: '#B5842C', jacketHi: '#E9BF62',
    inner: '#232838',
    pants: '#1F2432', pantsSh: '#171B27',
    shoe: '#EDEFF3', shoeSole: '#39415A',
    pack: '#38737F', packSh: '#2A5A64', packHi: '#4A8B96',
  },
  harin: {
    h: 156,
    hair: '#22273A', hairHi: '#3C4358',
    jacket: '#2F3B54', jacketSh: '#262F45',
    inner: '#E9E3D5',
    pants: '#C0B4A2', pantsSh: '#A29787',
    shoe: '#EDEFF3', shoeSole: '#39415A',
    guitar: '#B9894B', guitarDk: '#8E6531', guitarHole: '#43301B', neck: '#6E5233',
  },
  dogyeom: {
    h: 190,
    hair: '#171B28', hairHi: '#2E3549',
    jacket: '#CFC0A5', jacketSh: '#AC9C82',
    inner: '#1B1F2B',
    pants: '#20263A', pantsSh: '#181D2C',
    shoe: '#20263A', shoeSole: '#EDEFF3',
    bag: '#3D3630', camera: '#242A3B', cameraTop: '#C3CAD8',
  },
  minju: {
    h: 165,
    hair: '#1E2334', hairHi: '#383F55',
    vest: '#2B3650', vestSh: '#232C42', badge: '#D9B45A',
    inner: '#EAE8E0',
    pants: '#55688C', pantsSh: '#475877',
    shoe: '#2A3147', shoeSole: '#EDEFF3',
    cup: '#EFE9DC', cupBand: '#C24438',
  },
};

export const GLOW = {
  lamp: '#FFC97E',
  lantern: '#FFD9A0',
  string: '#FFE2AC',
  storeWarm: '#FFB65C',
  fridge: '#BFE7FF',
  lighthouse: '#7FE8DE',
};
