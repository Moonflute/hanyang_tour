import { epochs, at, related, events, yearText } from './years.js';
import { sources } from './register.js';

export function citations(ids) {
  return [...new Set(ids)]
    .filter((k) => Object.hasOwn(sources, k))
    .map((k) => {
      const [name, url] = sources[k];
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
    })
    .join(' ');
}
const ownership = {
  250: '마한의 백제국',
  372: '백제의 한성',
  476: '고구려',
  552: '백제',
  554: '신라',
  676: '신라'
};
export function timeBook({ town, map, register, title, record, fold, travel, periodPrint }) {
  let selected = town.history ? town.stop : at(552, 'han');
  let incident, overlay;
  const $ = (s) => register.querySelector(s);
  title('시공유람');
  function render(zoom = false) {
    const { epoch: e, key, year: y } = selected;
    const list = e.entries.map(([k]) => at(y, k)),
      i = list.indexOf(selected);
    const nearby = related(key),
      other = nearby.filter((p) => p.year !== y);
    const points = events.filter((a) => a.years.includes(y));
    const opts = epochs
      .map(
        (q, j) =>
          (q.period !== epochs[j - 1]?.period ? ' <optgroup label="' + q.era + '">' : '') +
          `<option value="${q.year}" ${q === e ? 'selected' : ''}>${yearText(q.year)} · ${q.era}</option>` +
          (q.period !== epochs[j + 1]?.period ? '</optgroup>' : '')
      )
      .join('');
    const entry = incident
      ? `<section class="memory"><small>기록 열람 · ${incident.when} · ${incident.certainty}</small>
   <h3>${incident.name}</h3><p>${incident.detail}</p>
   <small>${incident.area} · 붉은 원은 관련 지역, 화살표는 이동 방향</small>
   <button class="leave-event">${yearText(y)} 산책으로 돌아가기</button>
   <div class="refs">${citations(incident.refs)}</div></section>`
      : `<div class="when"><small>${e.date} · ${e.title}</small><h3>${e.nation}</h3></div>
   <div class="destinations">${list.map((p, j) => `<button data-stop="${j}" aria-pressed="${p === selected}"><i>${j + 1}</i>${p.name}</button>`).join('')}</div>
   <p class="scene">${selected.scene}</p>
   <div class="set-out"><button class="begin">${town.stop === selected ? '계속 걷기' : selected.name + ' 걷기'} 〉</button>${town.history ? '<button class="resume">팔도 복귀</button>' : ''}</div>
   ${other.length ? `<div class="compare"><small>같은 곳의 다른 해</small>${nearby.map((p) => `<button data-year="${p.year}" aria-pressed="${y === p.year}">${p.year < 0 ? '기원전 ' : ''}${Math.abs(p.year)}</button>`).join('')}</div>` : ''}
   ${overlay ? `<button class="clear-line">보랏빛 점선 · ${yearText(overlay.year)} 경계 지우기 ×</button>` : ''}
   ${ownership[y] && list.some((c) => c.key === 'han') ? `<p class="rivers">한강 하류　${ownership[y]}${[552, 554].includes(y) ? '　/　상류　신라' : ''}</p>` : ''}
   <p>${e.history}</p>`;
    register.innerHTML = `<div class="years">
   <button aria-label="앞 시점" data-dir="-1" ${e.index === 0 ? 'disabled' : ''}>‹</button>
   <select aria-label="산책할 시대와 연도">${opts}</select>
   <button aria-label="다음 시점" data-dir="1" ${e.index === epochs.length - 1 ? 'disabled' : ''}>›</button>
   </div>
   <div class="reading-time">${entry}
   <div class="timeline"><h4>앞뒤의 기록</h4>${points.map((a) => `<button data-event="${a.id}" aria-pressed="${incident === a}"><small>${a.when}</small>${a.name}</button>`).join('')}</div>
   <details><summary>범례와 참고 자료</summary>
   <p>산줄기와 해안에 시대의 기록을 겹친 오늘의 안내도입니다. 푸른 원은 개항장입니다. 담채는 세력권, 붉은 파선은 추정 접경, 실선은 강을 따른 경계입니다. 네모는 도읍, 짧은 선이 가로지르는 길은 철도입니다.</p>
   <p>거점과 길은 축약했고 해안선은 오늘날의 지형을 따릅니다. 지역명 일부는 지금 쓰는 이름입니다. 거리 인물과 대화는 창작입니다.</p>
   <div class="refs">${citations([e.ref, ...points.flatMap((a) => a.refs)])}</div></details>
   </div>`;
    const choose = (year, place) => {
      const next = at(year, place ?? key) ?? at(year);
      const old = selected;
      selected = next;
      incident = null;
      overlay =
        next.key === old.key && old.year !== next.year && next.year <= 1377 && old.year >= 372
          ? old.epoch
          : null;
      render();
    };
    const trace = map.openVillage(periodPrint(e, list, incident, overlay), list, (j) => {
      if (incident) {
        selected = list[j];
        incident = null;
        render();
      } else select(j, true);
    });
    function select(j, zoom) {
      if (incident) return;
      if (j !== i) {
        selected = list[j];
        render(zoom);
        return;
      }
      trace(j, null, zoom ? false : undefined);
    }
    if (!incident) select(i, zoom);
    $('.years select').onchange = (ev) => choose(+ev.target.value);
    for (const btn of register.querySelectorAll('button')) {
      const d = btn.dataset;
      if (d.stop) btn.onclick = () => select(+d.stop, true);
      if (d.dir) btn.onclick = () => choose(epochs[e.index + Number(d.dir)].year);
      if (d.year) btn.onclick = () => choose(+d.year);
      if (d.event)
        btn.onclick = () => {
          incident = events[+d.event - 1];
          overlay = null;
          render();
        };
    }
    if (incident)
      $('.leave-event').onclick = () => {
        incident = null;
        render();
      };
    else {
      $('.begin').onclick = () =>
        fold(() => {
          if (town.stop !== selected) travel(selected);
        });
      if ($('.resume')) $('.resume').onclick = () => fold(() => travel(record.last, 'resume'));
      if ($('.clear-line'))
        $('.clear-line').onclick = () => {
          overlay = null;
          render();
        };
    }
  }
  render();
}
