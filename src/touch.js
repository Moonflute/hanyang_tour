const storageKey = 'paldo-touch-1';
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export function stickMotion(dx, dy, size, running = false) {
  const r = Math.hypot(dx, dy);
  const dead = Math.max(5, size * 0.058);
  const reach = size * 0.39;
  // A soft centre prevents drift and accidental cancellation of a guided walk.
  if (r <= dead) return { x: 0, z: 0, running: false };
  const amount = Math.min(1, (r - dead) / (reach - dead));
  return { x: (dx / r) * amount, z: (-dy / r) * amount, running: r > size * (running ? 0.59 : 0.69) };
}

export function touchDefaults() {
  return { right: false, tall: { size: 100 }, wide: { size: 100 } };
}
export function restoreTouch(value) {
  const settings = touchDefaults();
  if (value?.right === true) settings.right = true;
  for (const key of ['tall', 'wide']) {
    const point = value?.[key];
    if (!point) continue;
    if (Number.isFinite(point.size)) settings[key].size = clamp(5 * Math.round(point.size / 5), 85, 125);
    for (const axis of ['x', 'y'])
      if (Number.isFinite(point[axis])) settings[key][axis] = clamp(point[axis], 0, 1);
  }
  return settings;
}

// Coordinates describe the centre of the ring, measured from the chosen
// edge and the bottom. Custom offsets are fractions of the reachable area,
// so the browser toolbar can slide away without displacing the stick.
export function padBounds(width, height, gutter, bottom, preference, safeInset = 0, tools = 0) {
  const narrow = width <= 520,
    tall = height >= width;
  const { size, x, y } = tall ? preference.tall : preference.wide;
  const normal = narrow ? clamp(width * 0.29, 104, 112) : 114;
  const diameter = Math.min(
    Math.round((normal * size) / 100),
    Math.max(80, Math.floor(width * 0.397)),
    Math.max(78, Math.floor(height * 0.404))
  );
  const r = diameter / 2;
  const minX = Math.max(9, safeInset + 5) + r;
  const minY = bottom + (narrow ? 19 : 0) + r;
  const reserved = narrow ? Math.max(151 + gutter, tools + 6) : 0;
  const maxX = Math.max(minX, Math.min(width * 0.5 - r - 4, width - reserved - r, 220));
  const maxY = Math.max(minY, Math.min(height * (tall ? 0.46 : 0.53) - r, 252));
  const offsetX = x == null ? gutter + (narrow ? 13 : 15) + r : minX + (maxX - minX) * x;
  const offsetY = y == null ? bottom + (narrow ? 45 : 22) + r : minY + (maxY - minY) * y;
  const edge = clamp(offsetX, minX, maxX),
    lift = clamp(offsetY, minY, maxY);
  return { diameter, edge, lift, minX, maxX, minY, maxY, r, size, tall };
}

export function touchEditor({ hud, menu, release, view, refresh }) {
  const get = (s) => document.querySelector(s);
  const dialog = get('#reachDialog');
  const pad = get('#samplePad');
  const range = get('#padScale');
  const scale = get('#scaleValue');
  const sides = dialog.querySelectorAll('[data-side]');
  const media = matchMedia('(max-width:760px), (pointer:coarse)');
  let saved = touchDefaults(),
    draft,
    rect,
    drag;
  try {
    saved = restoreTouch(JSON.parse(localStorage.getItem(storageKey)));
  } catch {}
  const current = () => draft ?? saved;
  const active = () => current()[rect.tall ? 'tall' : 'wide'];
  const root = document.documentElement;
  const put = (k, v) => root.style.setProperty('--pad-' + k, v + 'px');
  let bounds;

  function apply() {
    if (!media.matches) {
      if (dialog.open) dialog.close('cancel');
      delete root.dataset.hand;
      return;
    }
    // Read resolved safe-area expressions once per resize. The tiny probe
    // doubles as a measurement of the current dynamic viewport height.
    const probe = get('#touchBounds');
    const css = getComputedStyle(probe);
    const gutter = parseFloat(css.marginTop);
    const bottom = parseFloat(css.paddingBottom);
    const left = parseFloat(css.paddingLeft),
      right = parseFloat(css.paddingRight);
    const width = hud.clientWidth,
      height = hud.clientHeight;
    const tools = get('.travel-tools').offsetWidth + Math.max(gutter, right, left);
    bounds = { width, height, bottom, gutter, left, right, tools };
    paint();
  }
  function paint() {
    const pref = current();
    const { width, height, bottom, gutter, left, right } = bounds;
    root.dataset.hand = pref.right ? 'right' : 'left';
    rect = padBounds(width, height, gutter, bottom, pref, pref.right ? right : left, bounds.tools);
    const { r, edge, lift, diameter, size } = rect;
    put('side', edge - r);
    put('base', lift - r);
    put('diameter', diameter);
    put('top', lift + r);
    // Centre the prompt in the space between the stick and the compass.
    const safeTools = Math.max(gutter, pref.right ? left : right) + 126;
    const side = edge + r + 10;
    const space = width - side - safeTools;
    const centre = clamp(width * 0.5, side + Math.min(90, space * 0.5), width - safeTools);
    put('centre', pref.right ? width - centre : centre);
    put('space', Math.max(0, 2 * Math.min(centre - side, width - centre - safeTools)));
    if (draft) {
      for (const button of sides)
        button.setAttribute('aria-pressed', String((button.dataset.side === 'right') === pref.right));
      range.value = size;
      scale.value = size + '%';
      pad.setAttribute(
        'aria-label',
        '이동 원 위치, ' +
          (pref.right ? '오른쪽' : '왼쪽') +
          '에서 ' +
          Math.round(edge) +
          ', 아래에서 ' +
          Math.round(lift)
      );
    }
  }
  function reposition(x, y) {
    const { minX, maxX, minY, maxY } = rect;
    active().x = clamp((x - minX) / Math.max(1, maxX - minX), 0, 1);
    active().y = clamp((y - minY) / Math.max(1, maxY - minY), 0, 1);
    paint();
  }
  get('#setPad').onclick = () => {
    release();
    draft = restoreTouch(saved);
    menu.close();
    root.classList.add('placing');
    apply();
    dialog.showModal();
  };
  for (const button of sides)
    button.onclick = () => {
      draft.right = button.dataset.side === 'right';
      paint();
    };
  range.oninput = () => {
    active().size = Number(range.value);
    paint();
  };
  get('#undoPad').onclick = () => {
    draft = touchDefaults();
    paint();
  };
  get('#cancelPad').onclick = () => dialog.close('cancel');
  get('#keepPad').onclick = () => dialog.close('save');
  dialog.oncancel = () => {
    dialog.returnValue = 'cancel';
  };
  dialog.onclose = () => {
    if (dialog.returnValue === 'save') {
      saved = restoreTouch(draft);
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch {}
    }
    dialog.returnValue = '';
    drag = draft = null;
    pad.classList.remove('held');
    root.classList.remove('placing');
    apply();
    view.focus({ preventScroll: true });
    refresh();
  };
  // Claim a drag before the browser interprets a fast lift as a fling.
  pad.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  pad.onpointerdown = (e) => {
    if (drag || e.button !== 0 || !draft) return;
    const p = pad.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      dx: e.clientX - p.left - p.width * 0.5,
      dy: e.clientY - p.top - p.height * 0.5
    };
    pad.setPointerCapture(e.pointerId);
    pad.classList.add('held');
  };
  pad.onpointermove = (e) => {
    if (e.pointerId !== drag?.id || !draft) return;
    const x = e.clientX - drag.dx;
    reposition(draft.right ? bounds.width - x : x, bounds.height - e.clientY + drag.dy);
  };
  pad.onlostpointercapture =
    pad.onpointerup =
    pad.onpointercancel =
      (e) => {
        if (e.pointerId !== drag?.id) return;
        drag = null;
        pad.classList.remove('held');
      };
  pad.onkeydown = (e) => {
    if (!draft || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) return;
    e.preventDefault();
    const dx = +(e.code === 'ArrowRight') - +(e.code === 'ArrowLeft');
    const dy = +(e.code === 'ArrowUp') - +(e.code === 'ArrowDown');
    reposition(rect.edge + dx * (draft.right ? -5 : 5), rect.lift + dy * 5);
  };
  const resize = () => {
    drag = null;
    pad.classList.remove('held');
    release();
    apply();
  };
  window.addEventListener('resize', resize);
  media.addEventListener('change', resize);
  if (document.fonts) document.fonts.ready.then(apply);
  apply();
  return dialog;
}
