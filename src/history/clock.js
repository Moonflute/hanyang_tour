export { recordPage } from './records.js';
const $ = (q) => document.querySelector(q);
export function clock({ player, state, leave, ui, refresh, ambience }) {
  const box = $('#fieldClock'),
    label = $('#clockFace'),
    tools = $('#playTools'),
    progress = $('#progressTime');
  const pause = $('#freeze'),
    slow = $('#slowTime'),
    verse = $('#fieldVerse');
  function expand(open) {
    tools.hidden = !open;
    label.setAttribute('aria-expanded', String(open));
  }
  label.onclick = () => expand(tools.hidden);
  $('#fieldMap').onclick = () => {
    const year = state.tour.info.year;
    leave();
    ui.showMap('time', String(year));
  };
  $('#rewind').onclick = () => act((e) => e.reset(player));
  pause.onclick = () =>
    act((e) => {
      if (e.elapsed >= e.duration) e.reset(player);
      else e.active = !e.active;
    });
  slow.onclick = () =>
    act((e) => {
      e.speed = e.speed === 1 ? 0.35 : 1;
    });
  progress.oninput = () =>
    act((e) => {
      e.seek(+progress.value, player);
      e.active = false;
    });
  function act(callback) {
    const e = state.tour;
    if (!e?.info) return;
    callback(e);
    e.place(player, state);
    update(e);
    refresh();
    ambience.update(true);
  }
  const write = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  function update(e) {
    if (!e.info) return;
    const phase = e.phase ?? e.chapters?.[e.index] ?? e.info.when;
    if (e.lastPhase !== phase) {
      e.lastPhase = phase;
      label.setAttribute('aria-label', phase + ' · 시간과 관람 위치 조절');
    }
    const sec = e.elapsed >= e.duration ? Math.ceil(e.duration) : Math.floor(e.elapsed);
    write(label.querySelector('span'), phase);
    const txt = sec + ' / ' + Math.ceil(e.duration) + '초';
    write($('#timeRead'), txt);
    const playing = e.active;
    write(pause, e.elapsed >= e.duration ? '다시 보기' : playing ? '멈춤' : '재생');
    if (e.lastSpeed !== e.speed) {
      e.lastSpeed = e.speed;
      slow.setAttribute('aria-pressed', e.speed !== 1 ? 'true' : 'false');
    }
    const pos = Math.round(e.elapsed * 10);
    if (e.pos !== pos) {
      e.pos = pos;
      progress.value = String(e.elapsed);
      label.style.setProperty('--turn', (e.elapsed / e.duration) * 360 + 'deg');
    }
    const fade = Math.min(1, (e.elapsed - e.duration + 7.9) * 0.96, (e.duration - 0.3 - e.elapsed) * 0.85);
    const hide = !ui.showWriting || fade <= 0 || !tools.hidden;
    if (verse.hidden !== hide) verse.hidden = hide;
    if (!verse.hidden) verse.style.opacity = String(fade);
  }
  function start(e) {
    expand(false);
    box.hidden = false;
    progress.max = String(e.duration);
    progress.value = '0';
    verse.textContent = e.info.verse.replace(' / ', '\n');
    $('#clockDate').textContent = e.info.year + '년 · ' + e.info.when;
    const viewpoints = $('#viewpoints');
    viewpoints.replaceChildren();
    for (const [i, name] of (e.chapters || []).entries()) {
      const b = document.createElement('button');
      b.textContent = name;
      b.onclick = () => {
        act((a) => a.jump(i, player));
        expand(false);
      };
      viewpoints.append(b);
    }
    update(e);
  }
  function hide() {
    expand(false);
    box.hidden = true;
    verse.hidden = true;
    $('#viewpoints').replaceChildren();
  }
  return { update, start, hide };
}
