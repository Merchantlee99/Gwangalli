// Quiet bottom dialogue: 1-2 line typewriter, Space to skip/advance,
// two sentence-like choices. Nodes/branches can carry `flag`s (e.g. buyRamen,
// showPhoto) which are collected and handed to onClose — that's how the small
// reward flows hook in without turning talks into quests.

import { DIALOGUE, CHARACTERS, pick } from './i18n.js';
import { drawPortraitInto } from './characters.js';
import { setChoiceMode } from './input.js';

const els = {};
const ds = {
  open: false,
  npcId: null,
  script: [],
  idx: 0,
  chosen: 0,
  choiceIdx: 0,
  inChoice: false,
  shown: 0,
  lineDone: false,
  visits: {},
  flags: [],
  firstMeeting: false,
  onClose: null,
};

export const dialogueState = ds;

export function initDialogue(onClose) {
  els.root = document.getElementById('dialogue');
  els.name = document.getElementById('d-name');
  els.text = document.getElementById('d-text');
  els.choices = document.getElementById('d-choices');
  els.adv = document.getElementById('d-adv');
  els.portrait = document.getElementById('portrait');
  els.choiceBtns = [...els.choices.querySelectorAll('.choice')];
  ds.onClose = onClose;

  els.choiceBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      ds.choiceIdx = Number(btn.dataset.i);
      confirmChoice();
    });
    btn.addEventListener('pointerenter', () => {
      if (!ds.inChoice) return;
      ds.choiceIdx = Number(btn.dataset.i);
      paintChoices();
    });
  });

  els.root.addEventListener('click', () => advanceDialogue());
}

export function isDialogueOpen() { return ds.open; }

export function openDialogue(npcId, opts = {}) {
  const data = DIALOGUE[npcId];
  const visit = ds.visits[npcId] || 0;
  ds.npcId = npcId;
  ds.idx = 0;
  ds.chosen = 0;
  ds.inChoice = false;
  ds.flags = [];
  ds.open = true;
  ds.firstMeeting = visit === 0;

  if (visit === 0) {
    ds.script = data.first;
  } else if (npcId === 'minju' && !opts.ramenBought && data.revisitBuy) {
    ds.script = data.revisitBuy;
  } else {
    const item = data.revisit[(visit - 1) % data.revisit.length];
    ds.script = [{ line: item, flag: item.flag }];
  }
  ds.visits[npcId] = visit + 1;
  els.root.classList.remove('hidden');
  els.name.textContent = pick(CHARACTERS[npcId].name);
  drawPortraitInto(els.portrait, npcId);
  startNode();
}

function currentNode() { return ds.script[ds.idx]; }

function nodeText(node) {
  if (node.line) return pick(node.line);
  if (node.branch) return pick(node.branch[ds.chosen]);
  return '';
}

function startNode() {
  const node = currentNode();
  if (!node) { closeDialogue(); return; }
  if (node.choice) {
    ds.inChoice = true;
    ds.choiceIdx = 0;
    setChoiceMode(true);
    els.adv.classList.add('hidden');
    els.choices.classList.remove('hidden');
    els.choiceBtns.forEach((btn, i) => {
      btn.querySelector('.c-text').textContent = pick(node.choice[i]);
    });
    paintChoices();
  } else {
    ds.inChoice = false;
    setChoiceMode(false);
    els.choices.classList.add('hidden');
    els.adv.classList.remove('hidden');
    ds.shown = 0;
    ds.lineDone = false;
    els.text.textContent = '';
    if (node.flag) ds.flags.push(node.flag);
    if (node.branch && node.flags && node.flags[ds.chosen]) ds.flags.push(node.flags[ds.chosen]);
  }
}

function paintChoices() {
  els.choiceBtns.forEach((btn, i) => btn.classList.toggle('sel', i === ds.choiceIdx));
}

export function moveChoice(dir) {
  if (!ds.inChoice) return;
  ds.choiceIdx = (ds.choiceIdx + dir + 2) % 2;
  paintChoices();
}

function confirmChoice() {
  ds.chosen = ds.choiceIdx;
  ds.inChoice = false;
  setChoiceMode(false);
  ds.idx += 1;
  startNode();
}

export function advanceDialogue() {
  if (!ds.open) return;
  if (ds.inChoice) { confirmChoice(); return; }
  if (!ds.lineDone) {
    // skip typing: complete the line immediately (no frame dependency)
    ds.shown = 1e5;
    ds.lineDone = true;
    const node = currentNode();
    if (node) els.text.textContent = nodeText(node);
    return;
  }
  ds.idx += 1;
  if (ds.idx >= ds.script.length) closeDialogue();
  else startNode();
}

export function closeDialogue() {
  if (!ds.open) return;
  ds.open = false;
  ds.inChoice = false;
  setChoiceMode(false);
  els.root.classList.add('hidden');
  ds.onClose && ds.onClose(ds.npcId, { firstMeeting: ds.firstMeeting, flags: [...ds.flags] });
}

export function tickDialogue(dt) {
  if (!ds.open || ds.inChoice) return;
  const node = currentNode();
  if (!node) return;
  const full = nodeText(node);
  if (ds.lineDone) return;
  ds.shown = Math.min(full.length, ds.shown + dt * 46);
  const n = Math.floor(ds.shown);
  els.text.textContent = full.slice(0, n);
  if (n >= full.length) ds.lineDone = true;
}

export function refreshDialogueLang() {
  if (!ds.open) return;
  els.name.textContent = pick(CHARACTERS[ds.npcId].name);
  const node = currentNode();
  if (!node) return;
  if (node.choice) {
    els.choiceBtns.forEach((btn, i) => {
      btn.querySelector('.c-text').textContent = pick(node.choice[i]);
    });
  } else {
    els.text.textContent = nodeText(node);
    ds.shown = 1e5;
    ds.lineDone = true;
  }
}
