import { tales, taleByKey } from '../life/tales.js';
import { festival, holidays } from '../life/holidays.js';
import { fieldByKey, fields, fieldLink } from '../history/catalog.js';
import { clock, recordPage } from '../history/clock.js';
import { outing, rides } from '../life/rides.js';
import { itinerary } from '../world/traveller.js';
import { byId } from '../world/gazetteer.js';
import { byTown } from '../world/connections.js';
import { forked, ridgeName } from '../world/slopes.js';
import { sights, moon } from './fair.js';
import { houses, roomsFor, interior } from './houses.js';
import { boughs } from './almanac.js';
const $ = (q) => document.querySelector(q);
export function visits({ scene, town, ui, player, state, ambience, refresh, wind, reduce, sky, travel }) {
  const book = $('#visitsDialog'),
    shelf = book.querySelector('.listings'),
    actions = $('#indoors');
  let street;
  const time = clock({ player, state, leave, ui, refresh, ambience });
  function stand() {
    state.seated = false;
    $('#sit').textContent = '앉기';
    refresh();
  }
  function swap(world, next, point) {
    scene.paper?.fast?.queue?.cancel();
    scene.scene = next.scene;
    scene.lamps = next.lamps;
    scene.inkTime.initial = true;
    scene.prepare(world);
    wind();
    stand();
    state.sitHeight = 0;
    document.body.classList.toggle('indoors', !!state.indoor);
    actions.hidden = !state.indoor;
    ui.teleport(point);
    ambience.update(true);
  }
  function leave() {
    if (!street) return;
    if (state.tour) {
      time.hide();
      $('#tripBook article').replaceChildren();
      $('#tripBook .listings').replaceChildren();
      if (fieldLink(location.hash)?.key === state.tour.info?.key && state.tour.info)
        try {
          history.replaceState(
            null,
            '',
            town.history ? '#' + town.stop.id : location.pathname + location.search
          );
        } catch {}
      state.tour = null;
      sky.restore();
      $('#sit').onclick = sit;
    }
    state.indoor = state.room = null;
    scene.release(scene.scene);
    swap(town, street, street.point);
    street = null;
    $('#participate').onclick = null;
  }
  function enter(kind) {
    if (state.sailing || state.aloft || state.indoor || !roomsFor(town.stop).includes(kind)) return;
    const draft = Object.assign(Object.create(scene), { scene: new scene.scene.constructor(), lamps: [] });
    const room = interior(draft, town.stop, kind);
    boughs(draft, room);
    street = { scene: scene.scene, lamps: scene.lamps, point: { ...player } };
    state.room = kind;
    const [title, action, line, clip] = houses[kind];
    state.indoor = title;
    const go = $('#participate');
    go.textContent = action;
    go.onclick = () => {
      ui.farewell(line, title);
      ambience.effect(clip, 0.7);
      if (kind === 'inn' || kind === 'porch') {
        Object.assign(player, { x: 0, z: 1.19, yaw: 0, pitch: -0.34 });
        if (!state.seated) $('#sit').click();
      } else if (kind === 'royal') Object.assign(player, { x: 0, z: 1.35, yaw: 0, pitch: 0.034 });
      else if (kind === 'clay') {
        room.work = (room.work || 0) + 0.68;
        if (!reduce) {
          let last = performance.now();
          const spin = (now) => {
            if (scene.town !== room || room.spin !== spin) return;
            room.work += 0.007 * Math.min(90, now - last);
            last = now;
            refresh();
            if (now < until) requestAnimationFrame(spin);
          };
          const until = last + 2210;
          room.spin = spin;
          requestAnimationFrame(spin);
        }
      }
      refresh();
    };
    swap(room, draft, room.start);
    ambience.effect('paper', 0.26);
  }
  function sit() {
    if (state.seated) return stand();
    state.seated = true;
    $('#sit').textContent = '일어나기';
    refresh();
  }
  $('#sit').onclick = sit;
  $('#outside').onclick = leave;
  function labels() {
    const event = state.tour;
    time.update(event);
    for (const [id, name] of [
      ['#participate', event.primary],
      ['#sit', event.secondary]
    ]) {
      const button = $(id);
      if (button.textContent !== name) button.textContent = name;
    }
  }
  let preparing = false;
  async function excursion(key) {
    if (state.sailing || state.aloft || state.indoor || preparing) return;
    const draft = Object.assign(Object.create(scene), { scene: new scene.scene.constructor(), lamps: [] });
    let event;
    if (fieldByKey.has(key)) {
      preparing = true;
      const origin = town.stop;
      try {
        const { fieldScene } = await import('../history/stage.js');
        if (state.indoor || state.sailing || state.aloft || origin !== town.stop) return;
        event = fieldScene(draft, key);
      } catch (err) {
        scene.release(draft.scene);
        console.error(err);
        ui.farewell('연결을 확인한 뒤 마실에서 다시 열어 주세요.', '현장을 불러오지 못했어요');
        return;
      } finally {
        preparing = false;
      }
    } else event = holidays.some(([id]) => id === key) ? festival(draft, key) : outing(draft, key);
    street = { scene: scene.scene, lamps: scene.lamps, point: { ...player } };
    state.tour = event;
    if (event.info)
      try {
        history.replaceState(null, '', '#scene/' + key);
      } catch {}
    state.room = 'road';
    state.indoor = event.title;
    sky.borrow(event.hour, event.season);
    swap(event.world, draft, event.start);
    if (event.info) time.start(event);
    const guide = $('#tripBook');
    function show() {
      $('#tripTitle').textContent = event.title;
      const article = guide.querySelector('article');
      article.replaceChildren();
      for (const line of (event.read?.() ?? event.notes).split('\n')) {
        const para = document.createElement('p');
        para.textContent = line;
        article.append(para);
      }
      if (event.info) recordPage(article, event.info);
      const pages = guide.querySelector('.listings');
      pages.replaceChildren();
      const tray = document.createElement('div');
      pages.append(tray);
      for (const [i, chapter] of (event.chapters || []).entries()) {
        const button = document.createElement('button');
        button.textContent = chapter;
        button.onclick = () => {
          guide.close();
          event.jump(i, player);
          refresh(true);
        };
        tray.append(button);
      }
      ui.open(guide);
      guide.scrollTop = 0;
    }
    for (const [i, key] of ['#participate', '#sit'].entries())
      $(key).onclick = () => {
        event.action(i, player, show, ambience, ui);
        ambience.update(true);
        refresh();
      };
    event.place(player, state);
    labels();
  }
  function group(name, items, choose) {
    if (!items.length) return;
    const h = document.createElement('h3');
    h.textContent = name;
    shelf.append(h);
    const box = document.createElement('div');
    for (const [key, label, detail] of items) {
      const button = document.createElement('button'),
        sub = document.createElement('small');
      button.dataset.visit = key;
      button.textContent = label;
      sub.textContent = detail;
      button.append(sub);
      button.onclick = () => {
        book.close();
        choose(key);
      };
      box.append(button);
    }
    shelf.append(box);
    return box;
  }
  function night() {
    for (const s of town.streetScenes ?? []) s.selected = 0;
    if (town.nightWalk) {
      town.nightWalk.start = state.peopleTime;
      town.nightWalk.helped = null;
      town.nightWalk.lastSound = null;
    }
    if (state.hour !== 'night') $('button[data-hour="night"]').click();
    refresh();
  }
  function trails() {
    const near = (town.exits ?? []).filter(forked);
    const starts = [
      ['pyeongchang', 'gangneung'],
      ['geumgang', 'wonsan'],
      ['samcheok', 'gangneung'],
      ['hoeryeong', 'gapsan'],
      ['jeonju', 'damyang'],
      ['hapcheon', 'tongyeong'],
      ['yangju', 'hanyang']
    ];
    const list = near.map((e) => [town.stop.id, e]);
    for (const [id, to] of starts) {
      const edge = byTown.get(id).find((e) => e.to === to);
      if (!near.some((e) => e.kind === edge.kind)) list.push([id, edge]);
    }
    const routes = group(
      '산길과 고갯길',
      list.map(([id, e], i) => [
        'hills-' + i,
        ridgeName(e),
        byId.get(id).name + ' → ' + byId.get(e.to).name + '\n' + e.title
      ]),
      (key) => {
        const [id, e] = list[Number(key.slice(6))];
        travel(id, 'climb-' + e.to, () => ui.walkRidge(e.to));
      }
    );
    routes.className = 'trail-choices';
    for (const [i, [id]] of list.entries()) {
      if (id === town.stop.id) {
        const here = document.createElement('em');
        here.textContent = '이곳';
        routes.children[i].append(here);
      }
    }
    // The destinations remain usable on a weak connection even if the
    // decorative ink studies haven't finished loading.
    import('./trail-art.js')
      .then(({ sketch }) => {
        if (routes.parentElement !== shelf || !book.open) return;
        for (const [i, [, e]] of list.entries()) {
          routes.children[i].insertAdjacentHTML('beforeend', sketch(e.kind));
        }
      })
      .catch(() => {});
  }
  $('#visits').onclick = () => {
    if (state.indoor || state.aloft || state.sailing) return;
    const rooms = roomsFor(town.stop);
    shelf.replaceChildren();
    const quick = $('#visitLinks');
    quick.replaceChildren();
    book.querySelector('p').textContent = town.stop.name + '에서 잠시 쉬어 가세요.';
    const moment = (title, filter) =>
      group(
        title,
        fields.filter(filter).map((e) => [e.key, e.title, e.year + '년 · ' + e.when]),
        excursion
      );
    const current = town.history && fields.some((e) => e.year === town.stop.year) ? town.stop.year : 0;
    if (town.inn)
      group(
        '붉은 천 주막',
        [
          ['inn-story', '연이와 덕배 만나기', town.inn.title + ' · ' + town.inn.label],
          ['inn-days', '다섯 시점 비교하기', '장날부터 전투와 재건까지']
        ],
        (key) => {
          if (key === 'inn-days') $('#turnYear').click();
          else ui.teleport(town.inn.arrival);
        }
      );
    moment('이 해의 현장', (e) => e.year === current);
    trails();
    group(
      '밤마실 · 여섯 편의 창작 설화',
      tales.map((s) => ['night-' + s.key, s.title, byId.get(s.id).name + ' · ' + s.where]),
      (key) => travel(taleByKey.get(key.slice(6)).id, key, night)
    );
    moment('임진왜란', (e) => e.year !== current && e.year >= 1592 && e.year <= 1598);
    moment('삼국과 고려', (e) => e.year !== current && e.year < 1392);
    moment('조선과 근대', (e) => e.year !== current && e.year >= 1392 && (e.year < 1592 || e.year > 1598));
    group('길 위에서', rides, excursion);
    group('세시풍속', holidays, excursion);
    const shared = shelf.childElementCount;
    group(
      '문 안으로',
      rooms.map((k) => [k, ...houses[k].slice(0, 2)]),
      enter
    );
    if (town.scenic?.length)
      group(
        '바람 따라 걷기',
        town.scenic.map(([name, detail], i) => ['field-' + i, name, detail]),
        (key) => {
          const [, , point, hour] = town.scenic[Number(key.slice(6))];
          if (hour) $('button[data-hour="' + hour + '"]').click();
          ui.teleport(point);
        }
      );
    if (town.yards?.length)
      group(
        '이웃의 하루',
        town.streetScenes.map((s) => [s.key, ...s.words.slice(0, 2)]),
        (key) => {
          const yard = town.streetScenes.find((s) => s.key === key);
          for (const s of town.streetScenes) s.selected = 0;
          yard.helped = null;
          if (town.fair) town.fair.until = 0;
          yard.start = state.peopleTime;
          yard.selected = state.peopleTime + 29;
          $('button[data-hour="' + yard.hour + '"]').click();
          $('button[data-sky="clear"]').click();
          ui.teleport(yard.point);
        }
      );
    if (town.fair)
      group(
        document.body.dataset.hour === 'night' || document.body.dataset.sky === 'rain'
          ? '저잣거리 · 맑은 낮에 보기'
          : '저잣거리',
        town.fair.keys.map((k) => [k, ...sights[k].slice(0, 2)]),
        (key) => {
          if (
            document.body.dataset.hour === 'night' ||
            state.night >= 0.53 ||
            document.body.dataset.sky === 'rain'
          )
            $('button[data-hour="day"]').click();
          if (document.body.dataset.sky === 'rain' || state.rain >= 0.7)
            $('button[data-sky="clear"]').click();
          town.fair.pick = key;
          town.fair.until = state.peopleTime + 96;
          ui.teleport({ ...town.fair.site.point, pitch: key === 'rope' ? 0.11 : -0.068 });
          ui.farewell(sights[key][2], sights[key][0]);
          if (['drums', 'masks'].includes(key)) ambience.effect('drum', 0.86);
        }
      );
    if (town.fair?.night.length)
      group(
        '달밤의 옛이야기 · 창작',
        town.fair.night.map((k) => [k, ...moon[k].slice(0, 2)]),
        (key) => {
          const fair = town.fair;
          $('button[data-hour="night"]').click();
          fair.pick = key;
          fair.until = state.peopleTime + 95;
          const point = { ...fair.site.point, pitch: key === 'cloud' ? 0.125 : -0.082 };
          if (town.stop.id === 'hanyang') point.z = fair.site.z + 4.82;
          ui.teleport(point);
          ui.farewell(moon[key][2], moon[key][0]);
          if (key === 'hermit') {
            const target = town.pond || town.trail || town.gallery || town.special || town.host;
            const trip = itinerary(town, player, town.stop.id, target);
            if (trip) ui.lead(trip, moon[key][0]);
          }
        }
      );
    if (shelf.childElementCount === shared) {
      book.querySelector('p').textContent = town.stop.epoch?.title || town.stop.name;
      group(
        '이 시대의 산책길',
        town.places.filter((p) => p.arrival).map((p, i) => [String(i), p.name, '풍경 보러 가기']),
        (id) => ui.teleport(town.places.filter((p) => p.arrival)[id].arrival)
      );
    }
    const chapters = [...shelf.querySelectorAll('h3')];
    const prev = book.querySelector('.prev-tabs');
    const next = book.querySelector('.more-tabs');
    const page = (direction) => quick.scrollBy({ left: direction * Math.max(80, quick.clientWidth - 46) });
    prev.onclick = () => page(-1);
    next.onclick = () => page(1);
    quick.onscroll = () => {
      prev.disabled = quick.scrollLeft <= 1;
      next.disabled = quick.scrollWidth - quick.scrollLeft <= quick.clientWidth + 1;
    };
    quick.onwheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      quick.scrollLeft += e.deltaY * (e.deltaMode ? 31 : 1);
    };
    let chosen;
    for (const h of chapters) {
      const link = document.createElement('button');
      link.textContent =
        {
          '산길과 고갯길': '산길',
          '이웃의 하루': '이웃',
          '길 위에서': '탈것',
          '바람 따라 걷기': '풍경',
          '문 안으로': '실내',
          '이 시대의 산책길': '산책길',
          '달밤의 옛이야기': '달밤'
        }[h.textContent.split(' · ')[0]] ?? h.textContent.split(' · ')[0];
      link.onclick = () => {
        shelf.scrollTop = h.offsetTop - 12;
        chosen = { link, top: shelf.scrollTop };
        mark();
        link.scrollIntoView({ block: 'nearest', inline: 'center' });
      };
      quick.append(link);
    }
    let previous;
    const mark = () => {
      let current = 0;
      const bottom = shelf.scrollTop + shelf.clientHeight >= shelf.scrollHeight - 1;
      for (let i = 1; i < chapters.length; i++) {
        if (!bottom && chapters[i].offsetTop > shelf.scrollTop + 26) break;
        current = i;
      }
      if (chosen && Math.abs(chosen.top - shelf.scrollTop) > 1) chosen = null;
      const link = chosen?.link ?? quick.children[current];
      if (!link || previous === link) return;
      previous?.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'location');
      previous = link;
      if (
        link.offsetLeft < quick.scrollLeft ||
        link.offsetLeft + link.offsetWidth > quick.scrollLeft + quick.clientWidth
      ) {
        quick.scrollLeft = link.offsetLeft - (quick.clientWidth - link.offsetWidth) / 2;
      }
    };
    shelf.onscroll = mark;
    if (window.ResizeObserver) {
      const size = new ResizeObserver(() => {
        quick.onscroll();
        mark();
      });
      size.observe(shelf);
      book.addEventListener('close', () => size.disconnect(), { once: true });
    }
    ui.open(book);
    shelf.scrollTop = quick.scrollLeft = 0;
    quick.onscroll();
    mark();
  };
  ui.enterHouse = enter;
  return { leave, stand, labels, excursion, night };
}
