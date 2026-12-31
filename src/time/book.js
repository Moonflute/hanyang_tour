import { fields, inYear } from '../history/catalog.js';
import { at, stopsIn, related, events, epochs, yearText } from './years.js';
import {
  dateLabel,
  hanOwner,
  periodAt,
  marksFor,
  nearestRecord,
  recordYears,
  validYear
} from './calendar.js';
import { citations } from './citations.js';
import { printer } from './print.js';
import { mapLabels } from './labels.js';
import { movement, winding } from './winder.js';

const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const close = '<button class="roll-up" aria-label="두루마리 접기">' + icon('close') + '</button>';
const stamp = (y) => (y < 0 ? '기원전 ' : '') + Math.abs(y);
function age(y) {
  if (y < 314) return periodAt(y)[2];
  if (y < 562) return '삼국과 가야';
  if (y < 660) return '삼국 시대';
  if (y < 668) return '고구려와 신라';
  if (y < 698) return '신라와 북방';
  if (y < 900) return '신라와 발해';
  if (y < 936) return '후삼국 시대';
  if (y < 1392) return '고려';
  if (y < 1592) return '조선 전기';
  if (y < 1599) return '임진왜란';
  if (y < 1876) return '조선 후기';
  if (y < 1897) return '개항기';
  if (y < 1910) return '대한제국';
  return '일제강점기';
}

export function timeBook({ town, map, register, title, record, fold, travel, audio, display, initialYear }) {
  let selected = validYear(+initialYear) ? (at(+initialYear,town.stop.key) ?? at(+initialYear)) : town.history ? town.stop : at(552, 'han');
  let year = selected.year,
    list = stopsIn(year),
    overlay = null,
    incident = null,
    page = '',
    trace,
    last;
  const $ = (s) => register.querySelector(s);
  title('시공유람');
  register.innerHTML = `<div class="cartouche">
    <h3>시공유람</h3><span aria-hidden="true">時空</span>
    <button class="chronicle-name" aria-label="이 시대의 기록 보기"></button></div>
    <div class="map-actions">
      <button class="tools-open" aria-label="지도와 기록 열기" aria-expanded="false">${icon('scroll')}<span>기록</span></button>
      <button class="finish" aria-label="지도 접기">${icon('close')}</button>
    </div>
    <div class="rose" aria-hidden="true"><i></i>北</div>
    <div class="clock">
      <button class="epoch-note"></button>
      ${movement}
      <div class="wind-instruction">태엽을 돌리거나 연도를 누르세요</div>
    </div>
    <aside class="roll" role="region" aria-label="시공유람 두루마리" hidden></aside>`;
  const roll = $('.roll');
  const links = $('.tools-open');
  const notice = $('.epoch-note');
  const print = printer();
  const dial = winding(register, year, audio, turn, () => show('entry'));
  const actualRecord = () => events[recordYears.get(year) - 1];
  const currentRecord = () => actualRecord() ?? events[nearestRecord(year) - 1];
  function turn(y) {
    const key = selected.key;
    list = stopsIn(y);
    year = y;
    selected = list.find((p) => p.key === key) ?? list[0];
    if (incident) map.restoreEvent();
    incident = null;
    if (overlay === year) overlay = null;
    if (page === 'place' && selected.key !== key) collapse();
    if (page && page !== 'place') collapse();
    paint();
    if (page) content();
  }
  let choice;
  function paint() {
    const today = inYear(year);
    // Dongnae and Busanjin are closer than a single touch target. Their
    // shared seal opens the full sequence in lunar calendar order.
    const seals = today
      .filter((a) => a.key !== 'busanjin')
      .map((a) => ({ ...a, name: a.key === 'dongnae' ? '동래' : a.name }));
    const loc = list.concat(seals);
    choice = seals;
    const owner = hanOwner(year);
    const ageName = age(year);
    if ($('.chronicle-name').textContent !== ageName) $('.chronicle-name').textContent = ageName;
    const note = actualRecord();
    notice.classList.toggle('dated', !!note);
    notice.classList.toggle('has-field', !!today.length && !overlay);
    const news = overlay
      ? dateLabel(overlay) + ' 경계 지우기 ×'
      : today.length
        ? today.length > 1
          ? '임진왜란 · 현장 ' + today.length + '곳 〉'
          : today[0].title + ' 〉'
        : owner && year >= 314 && year < 660
          ? '한강 하류 · ' + owner
          : note
            ? note.name
            : periodAt(year)[2];
    if (notice.textContent !== news) {
      notice.textContent = news;
      notice.setAttribute('aria-label', overlay ? '비교선 지우기' : news + ' · 기록 열기');
    }
    const chart = print(year, loc, incident, overlay);
    trace = map.chronicle(chart, loc, mapLabels, choose, back);
    trace(list.findIndex((p) => p.key === selected.key));
  }
  function choose(i, focus = false) {
    if (i >= list.length) {
      const field = choice[i - list.length];
      show('fields');
      const b = roll.querySelector('[data-scene="' + field.key + '"]');
      b?.setAttribute('aria-current', 'true');
      b?.scrollIntoView({ block: 'nearest' });
      return;
    }
    selected = list[i];
    if (incident) {
      map.restoreEvent();
      incident = null;
      paint();
    }
    trace(i, focus);
    show('place');
  }
  function collapse() {
    roll.hidden = true;
    roll.replaceChildren();
    register.removeAttribute('data-page');
    links.setAttribute('aria-expanded', 'false');
    page = '';
  }
  function back() {
    if (!page) return false;
    collapse();
    if (incident) {
      map.restoreEvent();
      incident = null;
      paint();
    }
    if (last?.isConnected) last.focus({ preventScroll: true });
    return true;
  }
  function show(what) {
    if (!page && !roll.contains(document.activeElement)) last = document.activeElement;
    if (incident && what !== 'event') {
      map.restoreEvent();
      incident = null;
      paint();
    }
    page = what;
    register.dataset.page = what;
    links.setAttribute('aria-expanded', true);
    roll.hidden = false;
    content();
    audio.effect('paper', 0.28);
    if (what === 'entry') {
      const input = $('.year-input');
      input.focus({ preventScroll: true });
      input.select();
    } else $('.roll-up').focus({ preventScroll: true });
  }
  function content() {
    const { name, epoch: e, modelYear } = selected;
    const selectedRecord = currentRecord();
    const nearby = related(selected.key);
    const places = list
      .map((p, i) => `<button data-stop="${i}" aria-pressed="${selected.key === p.key}">${p.name}</button>`)
      .join('');
    const eventList = Array.from(
      new Set([selectedRecord, ...events.filter((a) => a.years.includes(periodAt(year)[1]))])
    ).sort((a, b) => a.id - b.id);
    const reference = modelYear
      ? `<small class="basis">${yearText(modelYear)} 풍경을 바탕으로 그린 거리</small>`
      : '';
    const compare =
      nearby.length > 1
        ? `<div class="compare"><small>같은 곳의 다른 해</small>${nearby.map((p) => `<button data-compare="${p.year}" aria-pressed="${year === p.year}">${stamp(p.year)}</button>`).join('')}</div>`
        : '';
    let header = '',
      body = '';
    const today = inYear(year);
    const see = today.length
      ? '<button class="see-fields" data-page="fields">이 해의 현장 ' + today.length + '곳 〉</button>'
      : '';
    if (page === 'fields' || page === 'allFields') {
      const all = page === 'allFields';
      header = all ? '시대별 현장' : dateLabel(year) + ' · 현장';
      body =
        '<div class="field-list">' +
        (all ? fields : today)
          .map(
            (a) =>
              '<button data-scene="' +
              a.key +
              '"><small>' +
              (all ? a.year + '년 · ' : '') +
              a.when +
              '</small>' +
              a.title +
              ' 〉</button>'
          )
          .join('') +
        '</div>' +
        (all
          ? ''
          : '<div class="destinations"><button data-page="allFields">모든 현장</button><button data-page="records">시대 기록</button></div>') +
        '<p class="guide">장소를 누르면 그날의 풍경 속으로 들어갑니다. 인원과 이동 거리, 시간은 줄여 그렸습니다.</p>';
    } else if (page === 'entry') {
      header = '연도 맞추기';
      body = `<form class="year-form">
        <div class="direct-year">
          <button type="button" data-bce="1" aria-pressed="${year < 0}">기원전</button>
          <button type="button" data-bce="0" aria-pressed="${year > 0}">서기</button>
          <input class="year-input" required maxlength="4" inputmode="numeric" aria-label="연도" autocomplete="off" value="${Math.abs(year)}"><span>년</span></div>
        <p class="range-note" role="status">기원전 300년부터 서기 1944년까지</p>
        <button class="apply-year">지도에서 보기</button>
        <button type="button" data-page="eras">시대별로 찾기 〉</button>
      </form>`;
    } else if (page === 'place') {
      header = name;
      body = `<small>${dateLabel(year)} · ${age(year)}</small>
        <p class="scene">${selected.scene}</p>${reference}
        ${selected.key==='busan'&&year===1592?'<div class="compare"><button data-inn="warning">전운</button><button data-inn="battle">전투와 피란</button><button data-inn="ash">함락 뒤</button></div>':''}
        <div class="set-out"><button class="begin">${icon('walk')}${town.stop.id === selected.id ? '계속 걷기' : name + ' 걷기'}</button><button data-page="records">기록</button></div>
        ${see}${compare}`;
    } else if (page === 'event') {
      header = incident.name;
      const dates = marksFor(incident.id).filter(validYear);
      body = `<small>${incident.when} · ${dates.length ? incident.certainty : '맺음글 · 1944년 지도'}</small>
        <p>${incident.detail}</p><small>${incident.area} · 붉은 원은 관련 지역</small>
        <div class="compare">${dates.map((y) => `<button data-go="${y}">${dateLabel(y)} 보기</button>`).join('')}</div>
        <div class="refs">${citations(incident.refs)}</div><button data-page="records">기록으로 돌아가기</button>`;
    } else if (page === 'records') {
      header = dateLabel(year) + ' · ' + age(year);
      body = `${see}<p>${e.history}</p>${reference}
        <div class="destinations">${places}</div>
        <div class="timeline"><h4>앞뒤의 기록</h4>${eventList.map((a) => `<button data-event="${a.id}"><small>${a.when}</small>${a.name}</button>`).join('')}</div>
        <button data-page="events">기록 전체 보기 〉</button>
        <details><summary>범례와 참고 자료</summary>
          <p>네모는 도읍, 작은 먹빛 원은 참고 지명입니다. 붉은 파선은 추정 접경, 실선은 강을 따른 경계입니다. 옅은 색은 세력권, 푸른 원은 개항장, 빗금이 가로지르는 길은 철도입니다.</p>
          <p>시대에 따라 같은 지형과 거리 그림을 함께 씁니다. 산줄기와 해안은 오늘날의 지형을 참고했고 지명 일부는 현대 이름입니다. 인물과 대화는 창작입니다.</p>
          <div class="refs">${citations([e.ref, ...eventList.flatMap((a) => a.refs)])}</div></details>`;
    } else if (page === 'eras' || page === 'events') {
      const many = page === 'events';
      header = many ? '역사 기록' : '시대별 산책';
      body = `<div class="timeline">${
        many
          ? events
              .map((a) => `<button data-event="${a.id}"><small>${a.when}</small>${a.name}</button>`)
              .join('')
          : epochs
              .map(
                (t) =>
                  `<button data-go="${t.year}" aria-pressed="${periodAt(year)[1] === t.year}"><small>${t.date}</small>${t.title}</button>`
              )
              .join('')
      }</div>`;
    } else {
      header = '지도와 기록';
      body = `<div class="folio-tools">
        ${town.history ? '<button class="resume">팔도 복귀</button>' : ''}
        <button data-page="records">이 시대의 기록</button>
        <button data-page="allFields">시대별 현장</button>
        <button data-page="entry">연도 맞추기</button>
        <button data-page="eras">시대별 산책</button>
        <button data-page="events">역사 기록</button>
        <button data-map="pins">산책지 ${register.closest('.folio').querySelector('[data-tool="pins"]').getAttribute('aria-pressed') === 'true' ? '숨기기' : '표시'}</button>
        <button data-map="full">전체 지도</button>
        <button data-view="local">고을도</button>
        ${town.history ? '' : '<button data-view="national">팔도 지도</button><button data-view="collection">고지도</button><button data-view="walks">유람길</button>'}
        </div><h4>산책할 곳</h4><div class="destinations">${places}</div>
        <p class="guide">태엽을 천천히 돌리면 한 해씩, 빠르게 돌리면 여러 해가 넘어갑니다. 붉은 눈금은 기록, 금빛 테두리는 현장이 있는 해입니다. 지도에서 고을 이름을 눌러 길을 떠나세요.</p>`;
    }
    roll.innerHTML = `<div class="roll-head"><h3>${header}</h3>${close}</div><div class="reading-time">${body}</div>`;
    if (page === 'entry') $('.year-form').onsubmit = submit;
    if (page === 'eras' || page === 'events') {
      const active =
        page === 'eras' ? $('.timeline [aria-pressed=true]') : $('[data-event="' + selectedRecord.id + '"]');
      if (active) $('.reading-time').scrollTop = active.offsetTop - 48;
    }
  }
  function submit(ev) {
    ev.preventDefault();
    const raw = $('.year-input').value.trim();
    const y = Number(raw) * ($('[data-bce="1"]').getAttribute('aria-pressed') === 'true' ? -1 : 1);
    if (!/^\d{1,4}$/.test(raw) || !validYear(y)) {
      $('.range-note').textContent =
        y === 0
          ? '0년은 없어요. 1년부터 입력하세요.'
          : y < 0
            ? '기원전 1~300년을 입력하세요.'
            : '서기 1~1944년을 입력하세요.';
      $('.year-input').select();
      return;
    }
    back();
    dial.set(y);
  }
  function viewEvent(a) {
    // A record about another century is drawn on its own map.
    const dates = marksFor(a.id).filter(validYear);
    // The 1945 epilogue is read from the last walkable year, 1944.
    if (!dates.includes(year)) dial.set(dates[0] ?? a.years[0]);
    incident = a;
    overlay = null;
    paint();
    show('event');
    map.showEvent();
  }
  function read() {
    if (overlay) {
      overlay = null;
      paint();
    } else if (actualRecord()) viewEvent(actualRecord());
    else show('records');
  }
  roll.onclick = (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (b.matches('.roll-up')) back();
    else if(d.inn) {
      const target=at(1592,'busan',d.inn==='battle'?undefined:d.inn);
      fold(()=>{if(town.stop.id!==target.id)travel(target);});
    }
    else if (b.matches('.begin')) {
      const target = selected;
      fold(() => {
        if (town.stop.id !== target.id) travel(target);
      });
    } else if (b.matches('.resume')) fold(() => travel(record.last, 'resume'));
    else if (d.scene)
      fold(() => {
        location.hash = 'scene/' + d.scene;
      });
    else if (d.page) show(d.page);
    else if (d.view) display(d.view);
    else if (d.map) {
      back();
      register
        .closest('.folio')
        .querySelector('[data-tool="' + d.map + '"]')
        .click();
    } else if (d.stop) choose(+d.stop, true);
    else if (d.bce) {
      for (const item of roll.querySelectorAll('[data-bce]')) item.setAttribute('aria-pressed', item === b);
      $('.year-input').focus();
      $('.year-input').select();
    } else if (d.go) {
      back();
      dial.set(+d.go);
      register.closest('.folio').querySelector('[data-tool="full"]').click();
    } else if (d.compare) {
      const to = +d.compare;
      if (to !== year) {
        overlay = year >= 314 && year <= 1377 && to <= 1377 ? year : null;
        dial.set(to);
      }
    } else if (d.event) viewEvent(events[+d.event - 1]);
  };
  $('.chronicle-name').onclick = () => show('records');
  links.onclick = () => (page ? back() : show('menu'));
  $('.finish').onclick = () => fold();
  notice.onclick = () => (!overlay && inYear(year).length ? show('fields') : read());
  paint();
  return {
    back,
    dispose() {
      dial.cancel();
      for (const layer of register.querySelectorAll('canvas')) layer.width = layer.height = 1;
      register.removeAttribute('data-page');
    }
  };
}
