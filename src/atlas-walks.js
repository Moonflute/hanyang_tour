import { byId } from './world/gazetteer.js';
import { neighbourhood } from './cartography.js';
import { site, segments, outingById, outings } from './outings.js';
import { routeFinder } from './routes.js';

// Once the visitor has opened a walk, choosing a point only changes the map.
// Departure is always a separate action.
export function walks({ map, register, town, player, outing, fold, title }, requested) {
  const saved = outing.current ?? (requested ? null : outing.bookmark);
  let course =
    outingById.get(requested) ??
    saved?.course ??
    outings.find((c) => c.visits.some((v) => v.id === town.stop.id)) ??
    outings[0];
  title('유람길');
  register.innerHTML = `
    <div class="choose-walk">
      <button aria-label="이전 유람길" data-delta="-1">‹</button>
      <select aria-label="유람길 고르기">${outings.map((c, i) => `<option value="${c.id}">${i + 1}. ${c.title}</option>`).join('')}</select>
      <button aria-label="다음 유람길" data-delta="1">›</button>
    </div>
    <div class="walk-heading"></div>
    <div class="walk-stops" aria-label="들를 곳"></div>
    <div class="depart">
      <button data-onward><svg><use href="#walk"/></svg><span></span></button>
      <button data-now></button>
    </div>
    <small class="walk-caption"></small>`;
  const $ = (s) => register.querySelector(s);
  const picker = $('select');
  const list = $('.walk-stops');
  const highlight = $('.walk-heading');
  const button = $('[data-onward]');
  const now = $('[data-now]');
  const hint = $('.walk-caption');
  let rows,
    index = 0,
    show;
  function select(i, follow = true) {
    index = i;
    const visit = course.visits[i];
    const row = rows[i];
    for (const [j, el] of rows.entries()) el.setAttribute('aria-current', i === j ? 'step' : 'false');
    if (
      row.offsetTop < list.scrollTop ||
      row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
    }
    const here = byId.get(visit.id) === town.stop;
    const chosen = course === saved?.course && saved.index === index;
    const text =
      chosen && !saved.reached ? '이어서 걷기' : here ? '여기서 걷기' : byId.get(visit.id).name + '까지 걷기';
    button.querySelector('span').textContent = text;
    button.setAttribute('aria-label', visit.label + '까지 걷기');
    button.title = '현재 위치에서 ' + visit.label + '까지 길과 나루를 따라갑니다';
    now.textContent = chosen && saved.reached ? '다시 보기' : '바로 가기';
    now.setAttribute('aria-label', visit.label + ' 바로 가기');
    if (follow) show(i);
  }
  function draw() {
    const local = course.visits.every((v) => v.id === town.stop.id);
    const places = course.visits.map((v) => site(town, v));
    const path = segments(course);
    index = course === saved?.course ? saved.index : 0;
    picker.value = course.id;
    highlight.textContent = course.headline;
    const water = path.filter((p) => p.water).length;
    const count = path.length - 1;
    const mode = local ? '고을도' : count ? '유람용 약도' + (water ? ' · 푸른 선은 뱃길' : '') : '대동여지도';
    hint.textContent = mode + ' · 한 곳씩 쉬며 걷습니다';
    list.innerHTML = course.visits
      .map((v, i) => {
        const distinct = course.visits[i - 1]?.id !== v.id;
        const previous = distinct && path.find((p) => p.visit === i)?.water;
        return `<button data-visit="${i}" title="${v.look}"><i>${i + 1}</i><span>${v.label}</span>
        <small>${previous ? '배 · ' : ''}${byId.get(v.id).name}</small></button>`;
      })
      .join('');
    rows = [...list.children];
    const mark = outing.bookmark;
    if (course === mark?.course) {
      const pin = rows[mark.index].querySelector('i');
      pin.className = 'bookmarked';
      pin.title = '유람길 책갈피';
      rows[mark.index].setAttribute('aria-description', '책갈피');
    }
    for (const [i, row] of rows.entries()) row.onclick = () => select(i);
    if (local) {
      const chart = neighbourhood(town, player, places);
      chart.points = places.map((p) => chart.xy(p.arrival));
      const trace = map.openVillage(chart, places, select);
      // Museum routes do not move with the player. Cache the waypoints, leaving
      // the paper and position marker free to change with the time of day.
      const cache = (town.traces ??= new Map());
      if (!cache.has(course.id)) {
        const route = [places[0].arrival];
        let distance = 0;
        for (let i = 1; i < places.length; i++) {
          const part = routeFinder(town, places[i - 1].arrival)(places[i].arrival);
          if (part) {
            route.push(...part.waypoints.slice(1));
            distance += part.length;
          }
        }
        cache.set(course.id, { route, distance });
      }
      const { route, distance } = cache.get(course.id);
      if (distance > 0)
        hint.textContent = '고을도 · 첫 자리부터 약 ' + Math.round(distance) + 'm · 한 곳씩 쉬며 걷습니다';
      trace(index, { waypoints: route }, true);
      show = (i) => trace(i, { waypoints: route }, false);
    } else {
      const selectTown = (i) => select(path[i].visit, false);
      const locate = map.openPath(path, selectTown, course.visits[index].id);
      show = (i) => locate(course.visits[i].id);
    }
    select(index, false);
  }
  button.onclick = () => fold(() => outing.start(course.id, index, false));
  now.onclick = () => fold(() => outing.start(course.id, index, true));
  picker.onchange = () => {
    course = outingById.get(picker.value);
    draw();
  };
  for (const el of register.querySelectorAll('[data-delta]')) {
    el.onclick = () => {
      course =
        outings[(outings.indexOf(course) + outings.length + Number(el.dataset.delta)) % outings.length];
      draw();
    };
  }
  draw();
}
