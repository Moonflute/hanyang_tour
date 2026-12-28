import { clockwork } from './brass.js';
import { advanceYear, dateLabel, earliest, latest, recordYears, tooth } from './calendar.js';

// Short turns click one tooth at a time. Acceleration is based on motion in
// logical pixels, not the number of events produced by a particular browser.
export function turnRate(speed, distance) {
  const v = Math.max(0, Math.min(1, (speed - 0.12) / 1.04));
  const travel = Math.min(1, Math.max(0, (distance - 18) / 36));
  return (1 + travel * Math.pow(v, 1.38) * 15) / 9;
}
const canvas = (name) => '<canvas class="' + name + '" aria-hidden="true"></canvas>';
export const movement = `<div class="movement">
  <div class="year-wheel" tabindex="0" role="slider" aria-label="연도 태엽" aria-description="원을 돌리거나 좌우로 미세요. 방향키는 한 해, Page Up과 Page Down은 50년씩 움직입니다." aria-valuemin="-300" aria-valuemax="1944"></div>
  ${canvas('chassis')}${canvas('pinion west')}${canvas('pinion east')}${canvas('rotor')}${canvas('rubies')}${canvas('bezel')}
  <button class="year-before" title="한 해 전" aria-label="한 해 전"></button>
  <button class="year-after" title="한 해 뒤" aria-label="한 해 뒤"></button>
  <button class="year-set" title="연도 직접 입력"><small></small><b></b><em>년</em></button>
</div>`;

export function winding(root, start, audio, update, edit) {
  const dial = root.querySelector('.movement');
  const wheel = dial.querySelector('.year-wheel');
  const hub = dial.querySelector('.year-set');
  const previous = dial.querySelector('.year-before'),
    next = dial.querySelector('.year-after');
  const wind = clockwork(dial);
  let year = start,
    angle = 0,
    drag,
    suppress = false,
    frame = 0,
    pending = false;
  function paint() {
    frame = 0;
    hub.querySelector('small').textContent = year < 0 ? '기원전' : '서기';
    hub.querySelector('b').textContent = Math.abs(year);
    hub.setAttribute('aria-label', dateLabel(year) + ' · 연도 직접 입력');
    wheel.setAttribute('aria-valuenow', year);
    wheel.setAttribute('aria-valuetext', dateLabel(year));
    previous.disabled = year === earliest;
    next.disabled = year === latest;
    wind(year, angle);
    if (pending) {
      pending = false;
      update(year);
    }
  }
  function set(y, immediate = true) {
    if (year !== y) {
      const delta = tooth(y) - tooth(year);
      year = y;
      pending = true;
      angle += Math.sign(delta) * Math.min(10 * Math.abs(delta), 90);
      audio.tick(recordYears.has(y));
    }
    if (immediate) {
      cancelAnimationFrame(frame);
      paint();
    } else if (!frame) frame = requestAnimationFrame(paint);
  }
  const step = (n) => set(advanceYear(year, n));
  previous.onclick = () => step(-1);
  next.onclick = () => step(1);
  hub.onclick = (e) => {
    if (!suppress || !e.detail) edit();
  };
  wheel.onkeydown = (e) => {
    const turns = { ArrowLeft: -1, ArrowDown: -1, ArrowUp: 1, ArrowRight: 1, PageUp: 50, PageDown: -50 };
    if (e.key === 'Home') set(earliest);
    else if (e.key === 'End') set(latest);
    else if (e.key === 'Enter' || e.key === ' ') edit();
    else if (Object.hasOwn(turns, e.key)) step(turns[e.key] * (e.shiftKey ? 10 : 1));
    else return;
    e.preventDefault();
  };
  dial.onwheel = (e) => {
    e.preventDefault();
    if (!e.deltaY) return;
    step(-Math.sign(e.deltaY) * (e.shiftKey ? 10 : 1));
  };
  const angleAt = (x, y) => Math.atan2(y, x);
  dial.onpointerdown = (e) => {
    if (drag || e.button !== 0 || e.target === previous || e.target === next) return;
    suppress = false;
    const bounds = dial.getBoundingClientRect();
    const cx = bounds.left + bounds.width / 2,
      cy = bounds.top + bounds.height / 2;
    const x = e.clientX - cx,
      y = e.clientY - cy,
      r = bounds.width / 3.42;
    drag = {
      id: e.pointerId,
      x,
      y,
      cx,
      cy,
      r,
      angular: Math.hypot(x, y) > 0.52 * r,
      time: e.timeStamp,
      travel: 0,
      carry: 0,
      speed: 0,
      direction: 0
    };
    e.target.setPointerCapture(e.pointerId);
  };
  dial.onpointermove = (e) => {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    const x = e.clientX - d.cx,
      y = e.clientY - d.cy;
    const dx = x - d.x,
      dy = y - d.y;
    if (!suppress && Math.hypot(dx, dy) < 3.6) return;
    if (!suppress) dial.classList.add('turning');
    suppress = true;
    const dt = Math.max(6, e.timeStamp - d.time);
    let move = dx;
    if (d.angular) {
      const angle = angleAt(x, y) - angleAt(d.x, d.y);
      move = Math.atan2(Math.sin(angle), Math.cos(angle)) * d.r * 0.85;
      if (Math.hypot(x, y) < 0.25 * d.r) {
        move = 0;
        d.angular = false;
      }
    } else if (Math.abs(dy) > Math.abs(dx) * 1.4) move = -dy;
    if (Math.sign(move) !== d.direction) {
      d.speed = 0;
      d.travel = 0;
      d.direction = Math.sign(move);
    }
    d.travel += Math.abs(move);
    // Even the first event after a pause may contain a whole swipe.
    const velocity = Math.abs(move) / dt;
    d.speed = dt > 150 || !d.speed ? velocity : d.speed * 0.48 + velocity * 0.52;
    d.carry += move * turnRate(d.speed, d.travel);
    const n = Math.trunc(d.carry);
    if (n) {
      set(advanceYear(year, n), false);
      d.carry -= n;
    }
    d.x = x;
    d.y = y;
    d.time = e.timeStamp;
  };
  dial.onpointerup =
    dial.onpointercancel =
    dial.onlostpointercapture =
      (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        drag = null;
        dial.classList.remove('turning');
        if (frame) {
          cancelAnimationFrame(frame);
          paint();
        }
      };
  paint();
  return {
    set,
    cancel() {
      cancelAnimationFrame(frame);
      drag = null;
    }
  };
}
