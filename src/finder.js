import { provinces, stops } from './world/gazetteer.js';
import { indexByProvince } from './map-index.js';
import { readings } from './reading.js';
import { prints } from './plates.js';

const consonants = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const initial = (word) =>
  [...word].map((l) => consonants[Math.floor((l.charCodeAt(0) - 44032) / 588)]).join('');
// Alternate names are search hints, never substituted into the historical sheet.
const aliases = {
  漢陽: '서울 한성 한성부 도성 경복궁',
  開城: '송도 개경',
  水原: '화성',
  東萊: '부산 부산포',
  沃溝: '군산',
  白頭山: '천지 대지',
  漢拏山: '백록담',
  濟州: '제주도',
  麻田: '마전군',
  榮川: '영주',
  洪州: '홍성',
  狼川: '화천',
  海印寺: '가야산',
  陜川: '합천군',
  白川: '백천',
  義州: '의주부',
  金剛山: '금강',
  大邱: '대구부',
  興陽: '고흥'
};

export const gazette = indexByProvince
  .flatMap((list, province) =>
    list.map(([name, hanja, x, y]) => {
      const area = provinces[province];
      const stop = stops.find((s) => s.province === province && s.name === name);
      // The Hapcheon walk starts at the mountain temple, some distance from its town ring.
      return {
        name,
        hanja,
        x,
        y,
        province,
        area: area.name,
        stop: stop?.id,
        match: [name, hanja, initial(name), area.name, area.hanja, aliases[hanja] ?? '']
      };
    })
  )
  .sort((a, b) => a.name.localeCompare(b.name, 'ko') || a.province - b.province);

export function lookup(value) {
  const clean = value
    .normalize('NFC')
    .trim()
    .replace(/([가-힣]{2})도(?=[가-힣]{2,})/g, '$1도 ');
  if (!clean) return gazette;
  const words = clean.split(/[\s,·、()（）]+/).filter(Boolean);
  const found = gazette.filter((p) =>
    words.every((q) => p.match.some((term) => term.includes(q)) || p.area.slice(0, 2) + p.name === q)
  );
  const rank = (p) =>
    p.name === clean || p.hanja === clean ? 0 : p.name.startsWith(clean) || p.hanja.startsWith(clean) ? 1 : 2;
  return found.sort((a, b) => rank(a) - rank(b));
}

const other = { daedong: 'haejwa', haejwa: 'daedong' };
const byKey = (id, key) => readings[id]?.details.find((d) => d[0] === key);

export function library(register, map, title, go, initial, detail) {
  register.innerHTML = `<h3>옛 지도 읽기</h3>
    <div class="shelf">${Object.entries(prints)
      .map(([id, [, , name]]) => `<button data-print="${id}">${name}</button>`)
      .join('')}</div>
    <div class="reading"></div>`;
  const reading = register.querySelector('.reading');
  const buttons = register.querySelectorAll('[data-print]');
  // Keep the index and print independent. Looking up a name never moves the walker.
  function read(id, key) {
    const { credit, intro, details } = readings[id];
    const national = id === 'daedong';
    title(prints[id][2]);
    for (const btn of buttons) btn.setAttribute('aria-pressed', btn.dataset.print === id);
    reading.innerHTML = `${
      national
        ? `<form class="find-name" role="search">
        <input type="search" maxlength="32" name="place" autocomplete="off" placeholder="옛 지명 ${gazette.length}곳 · 한글, 한자" aria-label="대동여지도 지명 찾기" enterkeyhint="search">
        <button type="submit">찾기</button><button type="button" class="finish" hidden>닫기</button>
      </form>`
        : ''
    }
      <div class="excerpt" role="status"></div>
      <div class="topics">${details.map(([slug, name]) => `<button data-inset="${slug}">${name}</button>`).join('')}</div>
      <div class="matches" hidden></div>`;
    const form = reading.querySelector('form');
    const input = form?.querySelector('input');
    const done = form?.querySelector('.finish');
    const note = reading.querySelector('.excerpt');
    const topics = reading.querySelector('.topics');
    const matches = reading.querySelector('.matches');
    const heading = () => {
      note.innerHTML = `<small>${credit}</small><p>${intro}</p>`;
    };
    const selectTopic = (slug) => {
      for (const b of topics.children) b.setAttribute('aria-pressed', slug === b.dataset.inset);
    };
    const action = (stop, landmark) => {
      const place = stops.find((s) => s.id === stop);
      if (!place) return;
      const btn = document.createElement('button');
      btn.className = 'explore';
      btn.textContent =
        (landmark === 'palace' ? '경복궁' : stop === 'hapcheon' ? '합천 해인사' : place.name) + ' 가기';
      btn.onclick = () => go(place, landmark);
      note.append(btn);
    };
    function inspect(slug, animate = true) {
      const [_, name, x, y, w, h, text, stop, landmark] = byKey(id, slug);
      selectTopic(slug);
      note.innerHTML = `<p><b>${name}</b> ${text}</p>`;
      const target = other[id];
      if (byKey(target, slug)) {
        const compare = document.createElement('button');
        compare.dataset.compare = slug;
        compare.textContent = prints[target][2] + '와 견주기';
        compare.onclick = () => read(target, slug);
        note.append(compare);
      }
      action(stop, landmark);
      map.examine(x, y, w, h, null, animate);
      register.scrollTop = 0;
    }
    function showResults(open) {
      topics.hidden = open;
      matches.hidden = !open;
      done.hidden = !open;
      reading.classList.toggle('searching', open);
    }
    function reveal(p) {
      if (!national) return;
      input.blur();
      showResults(true);
      note.innerHTML = `<div class="reading-place"><b>${p.name}</b> <i>${p.hanja}</i> <small>${p.area}</small></div>`;
      if (p.stop) action(p.stop);
      else if (p.hanja === '海印寺') action('hapcheon');
      else if (p.hanja === '漢拏山') action('jeju');
      else note.insertAdjacentHTML('beforeend', '<small>지도에서 보기</small>');
      for (const b of matches.querySelectorAll('[data-name]'))
        b.setAttribute('aria-pressed', b.dataset.name === p.hanja);
      map.examine(p.x, p.y, 242, 225, p);
      register.scrollTop = 0;
    }
    function search() {
      showResults(true);
      selectTopic(null);
      map.clearMark();
      const list = lookup(input.value);
      note.innerHTML = `<small>${list.length ? `${list.length}곳 · 지명을 고르면 원본이 확대됩니다` : '이름을 찾지 못했습니다. 고을이나 도 이름을 써 보세요.'}</small>`;
      matches.replaceChildren();
      matches.scrollTop = 0;
      function page(start = 0) {
        const section = document.createDocumentFragment();
        const step = 16;
        function turn(text, offset) {
          const btn = document.createElement('button');
          btn.textContent = text;
          btn.onclick = () => {
            page(offset);
            matches.firstElementChild?.focus({ preventScroll: true });
          };
          section.append(btn);
        }
        if (start > 0) turn('‹ 앞 지명', start - step);
        for (const p of list.slice(start, start + step)) {
          const b = document.createElement('button');
          b.dataset.name = p.hanja;
          b.innerHTML = `<b>${p.name}</b><i>${p.hanja}</i><small>${p.area}</small>`;
          b.onclick = () => reveal(p);
          section.append(b);
        }
        if (start + step < list.length) turn('다음 지명 ›', start + step);
        matches.replaceChildren(section);
        matches.scrollTop = 0;
      }
      page();
    }
    if (national) {
      input.oninput = search;
      input.onfocus = () => {
        if (matches.hidden) search();
      };
      input.onkeydown = (e) => {
        if (e.isComposing) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          done.click();
        }
        if (e.key === 'ArrowDown') matches.querySelector('button')?.focus();
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        search();
        input.blur();
        if (matches.childElementCount === 1) matches.querySelector('button').click();
      };
      done.onclick = () => {
        register.scrollTop = 0;
        input.blur();
        input.value = '';
        showResults(false);
        matches.replaceChildren();
        map.clearMark();
        heading();
      };
    }
    for (const b of topics.children) b.onclick = () => inspect(b.dataset.inset);
    map.open(
      id,
      national
        ? {
            places: gazette,
            pick: (p) => {
              input.value = p.name;
              search();
              reveal(p);
            }
          }
        : {}
    );
    register.scrollTop = 0;
    if (byKey(id, key)) inspect(key, false);
    else heading();
  }
  for (const b of buttons) b.onclick = () => read(b.dataset.print);
  read(Object.hasOwn(readings, initial) ? initial : 'daedong', detail);
}
