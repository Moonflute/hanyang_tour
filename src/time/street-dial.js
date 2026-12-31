import { movement, winding } from './winder.js';
import { dateLabel, validYear } from './calendar.js';
import { dialStops, dialStart, choice, viewpoint } from './turns.js';
import { site } from './sites.js';

const markup = `<div class="dial-caption">
    <small></small><strong aria-live="polite"></strong>
    <button class="cancel-time" aria-label="되돌아가기" title="되돌아가기 (Esc)">×</button>
  </div>
  <div class="dial-bottom">
    <div class="dial-case">${movement}</div>
    <div class="dial-controls">
      <div class="turn-stops" aria-label="이곳의 주요 시점"></div>
      <div class="dial-action">
        <button class="dial-map">시대 지도</button>
        <button class="confirm-time">이때 걷기 <span>〉</span></button>
      </div>
    </div>
  </div>
  <form class="dial-date" hidden novalidate>
    <label for="streetYear">연도 입력</label>
    <div><select aria-label="기원 전후"><option value="1">서기</option><option value="-1">기원전</option></select>
      <input id="streetYear" aria-label="연도" aria-describedby="dateRange" inputmode="numeric" required maxlength="4" pattern="[0-9]{1,4}"> 년</div>
    <small id="dateRange" aria-live="polite">기원전 300년부터 서기 1944년까지</small>
    <div><button type="button">취소</button><button>보기</button></div>
  </form>`;

// A low-res imprint of the outgoing ink is lifted in irregular, tapered
// horizontal strokes. Only the actual next street is rendered in 3D.
function brush(reduce) {
  if (reduce) return { print() {}, wipe() {}, remove() {} };
  // WebGL may discard its surface after compositing. Capture once
  // while the new street is fresh, then reuse the imprint on the next
  // turn. Keep at most the still street and the departing brushstroke.
  let ready = null,
    sheet = null,
    frame = 0;
  function remove() {
    cancelAnimationFrame(frame);
    if (sheet) {
      sheet.remove();
      sheet.width = sheet.height = 1;
      sheet = null;
    }
  }
  function print(source) {
    if (!source?.width) return;
    const page = ready ?? document.createElement('canvas');
    const c = page.getContext('2d');
    if (!c) return;
    const ratio = Math.min(1, 900 / Math.max(source.width, source.height));
    page.width = Math.max(1, Math.round(source.width * ratio));
    page.height = Math.max(1, Math.round(source.height * ratio));
    c.drawImage(source, 0, 0, page.width, page.height);
    ready = page;
  }
  function wipe(dir) {
    remove();
    if (!ready) return;
    sheet = ready;
    ready = null;
    sheet.id = 'inkLift';
    sheet.setAttribute('aria-hidden', 'true');
    const c = sheet.getContext('2d');
    document.querySelector('#simulation').append(sheet);
    const { width: w, height: h } = sheet;
    let first;
    if (dir < 0) c.setTransform(-1, 0, 0, 1, w, 0);
    c.globalCompositeOperation = 'destination-out';
    const fade = c.createLinearGradient(-0.19 * w, 0, 0.11 * w, 0);
    fade.addColorStop(0, '#000');
    fade.addColorStop(0.55, '#0007');
    fade.addColorStop(1, '#0000');
    function lift(now) {
      first ??= now;
      const age = Math.min(1, (now - first) / 470);
      if (age === 1) {
        remove();
        return;
      }
      const offset = (age * (1.81 - age * 0.33) - 0.18) * w;
      for (let row = 0; row < h; row += 3) {
        const x =
          offset + w * (0.055 * Math.sin(row * 0.032) + 0.041 * Math.sin(row * 2.47) + (0.064 * row) / h);
        c.clearRect(0, row, Math.max(0, x - 0.18 * w), 3);
        c.save();
        c.translate(x, row);
        c.fillStyle = fade;
        c.fillRect(-0.2 * w, 0, 0.32 * w, 3);
        c.restore();
      }
      frame = requestAnimationFrame(lift);
    }
    frame = requestAnimationFrame(lift);
  }
  return { print, wipe, remove };
}

export function streetDial({
  root,
  scene,
  town,
  player,
  ambience,
  ui,
  reduce,
  reframe,
  prepare,
  display,
  finish,
  fail
}) {
  const home = town.stop;
  const anchor = { ...player };
  const original = { scene: scene.scene, lamps: scene.lamps, town: { ...town }, point: anchor };
  let current = home,
    lastLabel = '같은 자리',
    target = dialStart(home),
    timer,
    closed = false;
  const options = dialStops(home);
  const ink = brush(reduce);
  const $ = (s) => root.querySelector(s);
  root.innerHTML = markup;
  const stops = $('.turn-stops'),
    form = $('form'),
    number = $('input'),
    sign = $('select');
  const ok = $('.confirm-time');
  const description = $('.dial-caption small');
  const range = $('#dateRange'),
    hint = range.textContent;
  function clearDateError() {
    number.setCustomValidity('');
    number.removeAttribute('aria-invalid');
    range.textContent = hint;
  }
  const showForm = (visible) => {
    form.hidden = !visible;
    $('.dial-bottom').inert = visible;
    $('.dial-caption').inert = visible;
    if (visible) {
      number.value = Math.abs(target.year);
      sign.value = target.year < 0 ? '-1' : '1';
      clearDateError();
      number.focus();
      number.select();
    } else $('.year-set').focus({ preventScroll: true });
  };
  function update(label) {
    const item = options.find((v) => v.stop.id === target.id);
    const local = item?.label;
    const story = site(target);
    $('.dial-caption strong').textContent =
      target.name + ' · ' + (local && local !== target.name ? local : story.title);
    description.textContent = dateLabel(target.year) + '  〡  ' + label;
    for (const b of stops.children) b.setAttribute('aria-pressed', b.dataset.id === target.id);
    ok.disabled = false;
  }
  function paint() {
    clearTimeout(timer);
    if (closed) return false;
    if (target.id === current.id) {
      update(lastLabel);
      return true;
    }
    let draft;
    const restore = target.id === home.id;
    try {
      draft = restore ? original : prepare(target);
      const view = restore ? { point: anchor, label: '처음 자리' } : viewpoint(home, anchor, draft.town);
      const dir = target.year - (current.year ?? target.year) || 1;
      const old = scene.scene;
      const fresh = display(draft, view.point);
      if (old !== original.scene) scene.release(old);
      current = target;
      ink.wipe(dir);
      ink.print(fresh);
      lastLabel = view.label;
      update(view.label);
      return true;
    } catch (error) {
      if (draft && !restore && draft.scene !== scene.scene) scene.release(draft.scene);
      console.error(error);
      description.textContent = '풍경을 그리지 못했어요';
      ok.disabled = true;
      return false;
    }
  }
  function choose(stop, immediate = false) {
    target = stop;
    clearTimeout(timer);
    update(current.id === stop.id ? '같은 자리' : '먹을 올리는 중');
    if (immediate) paint();
    else if (current.id !== stop.id) timer = setTimeout(paint, 190);
  }
  function resize() {
    ink.remove();
    ink.print(reframe());
  }
  function close(commit, map = false) {
    if (closed) return;
    if (commit && current.id !== target.id && !paint()) return;
    closed = true;
    clearTimeout(timer);
    dial.cancel();
    ink.remove();
    window.removeEventListener('resize', resize);
    root.close();
    root.replaceChildren();
    root.oncancel = root.onkeydown = null;
    if (!commit && scene.scene !== original.scene) {
      const old = scene.scene;
      display(original, anchor);
      scene.release(old);
    }
    const changed = scene.scene !== original.scene;
    if (changed) scene.release(original.scene);
    finish(changed, anchor, home);
    if (map) ui.showMap('time', target.year);
  }
  root.showModal();
  const dial = winding(
    root,
    target.year,
    ambience,
    (year) => choose(choice(home, year)),
    () => showForm(true)
  );
  stops.onwheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      stops.scrollBy({ left: Math.sign(e.deltaY) * Math.max(65, stops.clientWidth * 0.52) });
    }
  };
  for (const item of options) {
    const b = document.createElement('button');
    b.dataset.id = item.stop.id;
    b.setAttribute('aria-label', dateLabel(item.stop.year) + ' ' + item.label);
    b.innerHTML = `<b>${item.stop.year < 0 ? '전 ' + Math.abs(item.stop.year) : item.stop.year}</b><span>${item.label}</span>`;
    b.onclick = () => {
      dial.set(item.stop.year);
      choose(item.stop, true);
    };
    stops.append(b);
  }
  const centre = () => {
    const b = stops.querySelector('[aria-pressed=true]');
    if (b) stops.scrollLeft = b.offsetLeft - (stops.clientWidth - b.offsetWidth) / 2;
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const y = +number.value * Number(sign.value);
    if (!/^[0-9]{1,4}$/.test(number.value) || !validYear(y)) {
      const reason = /^0+$/.test(number.value)
        ? '0년은 없어요. 1년부터 골라 주세요.'
        : '기원전 300년부터 서기 1944년까지 숫자로 입력해 주세요.';
      number.setCustomValidity(reason);
      number.setAttribute('aria-invalid', 'true');
      range.textContent = reason;
      number.focus();
      number.select();
      return;
    }
    showForm(false);
    dial.set(y);
    choose(choice(home, y), true);
    centre();
  };
  form.oninput = clearDateError;
  form.querySelector('button').onclick = () => showForm(false);
  $('.cancel-time').onclick = () => close(false);
  $('.dial-map').onclick = () => close(false, true);
  ok.onclick = () => close(true);
  root.oncancel = (e) => {
    e.preventDefault();
    if (!form.hidden) showForm(false);
    else close(false);
  };
  root.onkeydown = (e) => {
    if (e.code === 'KeyR' && !e.repeat && form.hidden && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      close(true);
    }
  };
  try {
    window.addEventListener('resize', resize);
    resize();
    choose(target, true);
    centre();
    $('.year-wheel').focus({ preventScroll: true });
  } catch (error) {
    close(false);
    fail();
    console.error(error);
  }
}
