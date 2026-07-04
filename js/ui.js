// DOM chrome: top bar, light nodes, prompt pill, hint, overlays, replay,
// and the quiet reward card (photographer's photo / cup ramyeon).

import { UI, pick, getLang, setLang } from './i18n.js';
import { setMusicOn, audio } from './audio.js';
import { refreshDialogueLang } from './dialogue.js';

const els = {};
let onLangChange = null;
let rewardType = null;   // 'photo' | 'ramen' | null
let onRewardClose = null;

export function initUI(handlers) {
  onLangChange = handlers.onLangChange;
  els.topbar = document.getElementById('topbar');
  els.nodes = document.getElementById('nodes');
  els.nodeEls = {
    harin: document.querySelector('.node[data-npc="harin"]'),
    dogyeom: document.querySelector('.node[data-npc="dogyeom"]'),
    minju: document.querySelector('.node[data-npc="minju"]'),
  };
  els.prompt = document.getElementById('prompt');
  els.promptText = document.getElementById('prompt-text');
  els.hint = document.getElementById('hint');
  els.enter = document.getElementById('enter-overlay');
  els.enterSub = document.getElementById('enter-sub');
  els.enterCta = document.getElementById('enter-cta-text');
  els.loading = document.getElementById('loading-overlay');
  els.loadingText = document.getElementById('loading-text');
  els.replay = document.getElementById('replay');
  els.musicBtn = document.getElementById('btn-music');
  els.musicLabel = document.getElementById('music-label');
  els.langBtn = document.getElementById('btn-lang');
  els.langKo = document.getElementById('lang-ko');
  els.langEn = document.getElementById('lang-en');
  els.touch = document.getElementById('touch-controls');
  els.reward = document.getElementById('reward');
  els.rewardImg = document.getElementById('reward-img');
  els.rewardCaption = document.getElementById('reward-caption');
  els.rewardHint = document.getElementById('reward-close-hint');

  els.musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const on = !audio.musicOn;
    setMusicOn(on);
    els.musicBtn.classList.toggle('off', !on);
    els.musicBtn.setAttribute('aria-pressed', String(on));
    els.musicLabel.textContent = on ? UI.musicOn : UI.musicOff;
  });

  els.langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setLang(getLang() === 'ko' ? 'en' : 'ko');
    applyLang();
  });

  els.replay.addEventListener('click', (e) => {
    e.stopPropagation();
    handlers.onReplay && handlers.onReplay();
  });

  els.prompt.addEventListener('click', (e) => {
    e.stopPropagation();
    handlers.onPromptTap && handlers.onPromptTap();
  });

  els.reward.addEventListener('click', () => closeReward());

  if (window.matchMedia('(pointer: coarse)').matches) {
    els.touch.classList.remove('hidden');
  }

  applyLang();
}

export function applyLang() {
  document.documentElement.lang = getLang();
  els.enterSub.textContent = pick(UI.enterSub);
  els.enterCta.textContent = pick(UI.enterCta);
  els.loadingText.textContent = pick(UI.loading);
  els.replay.textContent = pick(UI.replay);
  els.langKo.classList.toggle('on', getLang() === 'ko');
  els.langEn.classList.toggle('on', getLang() === 'en');
  if (rewardType) {
    els.rewardCaption.textContent = pick(rewardType === 'photo' ? UI.photoCaption : UI.ramenCaption);
    els.rewardHint.textContent = pick(UI.cardClose);
  }
  refreshDialogueLang();
  onLangChange && onLangChange();
}

export function loadingDone() {
  els.loading.classList.add('leaving');
  els.enter.classList.remove('hidden');
  setTimeout(() => els.loading.classList.add('hidden'), 800);
}

export function onEnterClick(fn) {
  els.enter.addEventListener('click', fn, { once: true });
}

export function enterWorld() {
  els.enter.classList.add('leaving');
  setTimeout(() => els.enter.classList.add('hidden'), 950);
  els.topbar.classList.remove('hidden');
  els.nodes.classList.remove('hidden');
  els.topbar.setAttribute('aria-hidden', 'false');
}

let hintTimer = null;
export function showHint(touch) {
  els.hint.textContent = pick(touch ? UI.hintMoveTouch : UI.hintMove);
  els.hint.classList.remove('hidden');
  els.hint.style.opacity = '1';
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    els.hint.style.opacity = '0';
    setTimeout(() => els.hint.classList.add('hidden'), 1300);
  }, 6500);
}

export function setNodeLit(npcId) {
  els.nodeEls[npcId]?.classList.add('lit');
}

let promptVisible = false;
export function updatePrompt(show, cssX, cssY) {
  if (show) {
    if (!promptVisible) {
      els.promptText.textContent = pick(UI.promptTalk);
    }
    els.prompt.classList.remove('hidden');
    els.prompt.style.left = `${cssX}px`;
    els.prompt.style.top = `${cssY}px`;
    promptVisible = true;
  } else if (promptVisible) {
    els.prompt.classList.add('hidden');
    promptVisible = false;
  }
}

export function refreshPromptLang() {
  if (promptVisible) els.promptText.textContent = pick(UI.promptTalk);
}

export function showReplay() {
  els.replay.classList.remove('hidden');
}

export function setUIDimmed(dim) {
  els.nodes.classList.toggle('ui-dim', dim);
  els.replay.classList.toggle('ui-dim', dim);
}

// ---- reward card -----------------------------------------------------------
export function openReward(type, imgSrcCanvasOrImage, onClose) {
  rewardType = type;
  onRewardClose = onClose || null;
  els.rewardImg.src = imgSrcCanvasOrImage.src ?? imgSrcCanvasOrImage;
  els.rewardCaption.textContent = pick(type === 'photo' ? UI.photoCaption : UI.ramenCaption);
  els.rewardHint.textContent = pick(UI.cardClose);
  els.reward.classList.remove('hidden');
}

export function closeReward() {
  if (!rewardType) return;
  rewardType = null;
  els.reward.classList.add('hidden');
  const cb = onRewardClose;
  onRewardClose = null;
  cb && cb();
}

export function isRewardOpen() { return rewardType !== null; }
