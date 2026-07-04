// keyboard + touch input. Exposes held-direction flags and one-shot action events.

export const input = {
  left: false,
  right: false,
  up: false,       // W — gentle gaze up
  down: false,     // S — gentle gaze down
  onAction: null,  // Space/Enter — interact / advance dialogue
  onMenuMove: null, // W/S while dialogue choices open (dir: -1 | 1)
  onEscape: null,
};

const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
};

let choiceMode = false;
export function setChoiceMode(on) { choiceMode = on; }

export function initInput() {
  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      input.onAction && input.onAction();
      return;
    }
    if (e.code === 'Escape') {
      input.onEscape && input.onEscape();
      return;
    }
    const dir = KEYMAP[e.code];
    if (!dir) return;
    e.preventDefault();
    if (choiceMode && (dir === 'up' || dir === 'down')) {
      input.onMenuMove && input.onMenuMove(dir === 'up' ? -1 : 1);
      return;
    }
    input[dir] = true;
  });

  window.addEventListener('keyup', (e) => {
    const dir = KEYMAP[e.code];
    if (dir) input[dir] = false;
  });

  // avoid stuck keys when the tab loses focus
  window.addEventListener('blur', () => {
    input.left = input.right = input.up = input.down = false;
  });

  // touch zones: hold a screen edge to walk (visible only on coarse pointers)
  bindHold(document.getElementById('tz-left'), 'left');
  bindHold(document.getElementById('tz-right'), 'right');
}

function bindHold(el, dir) {
  if (!el) return;
  const on = (e) => { e.preventDefault(); input[dir] = true; el.classList.add('held'); };
  const off = () => { input[dir] = false; el.classList.remove('held'); };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('pointerleave', off);
}
