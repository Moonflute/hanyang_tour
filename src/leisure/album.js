import { localVerses, occasions } from '../verses.js';
import { seasons } from './almanac.js';
import { byId } from '../world/gazetteer.js';
import { fromAnchor, yearText } from '../time/years.js';

const $ = (selector) => document.querySelector(selector);
const home = 'paldo-steps-v1';
const limit = 24;
const find = (id) => byId.get(id) ?? (typeof id === 'string' ? fromAnchor('#' + id) : undefined);
const title = (stop) => (stop.epoch ? yearText(stop.year) : '조선 팔도') + ' · ' + stop.name +
  (stop.phase==='warning'?' · 전운':stop.phase==='ash'?' · 함락 뒤':'');
const couplets = {
  spring: '바람 지나간 자리/꽃 한 송이 남았네',
  summer: '초록이 짙어질수록/그늘 한 뼘 시원하다',
  autumn: '바람이 먼저 돌아가고/붉은 잎 하나 따라간다',
  winter: '눈 위에 쓴 한 줄/발걸음만 읽고 간다',
  dawn: occasions.dawn[0],
  inn: '숟가락 내려놓으니/먼 길도 한숨 돌린다',
  porch: '차 한 잔 식을 동안/먼 산이 가까워졌다',
  still: '길에 남은 발자국/한참을 바라본다'
};
export function itineraryLog(storage) {
  let rows = [],
    saved = false;
  try {
    const data = JSON.parse(storage.getItem(home));
    if (Array.isArray(data))
      rows = data
        .filter((row) => find(row?.id) && Number.isFinite(row.date) && Math.abs(row.date) < 8.64e15)
        .slice(0, 120);
  } catch {}
  return {
    add(stop, date = Date.now()) {
      if (rows[0]?.id !== stop.id) rows.unshift({ id: stop.id, date });
      if (rows.length > 120) rows.length = 120;
      try {
        storage.setItem(home, JSON.stringify(rows));
        saved = true;
      } catch {}
    },
    get rows() {
      return rows.map((row) => ({ ...row, stop: find(row.id) }));
    },
    get saved() {
      return saved;
    }
  };
}
export function caption(town, player, state, sky) {
  const { stop } = town,
    { hour, season } = sky;
  const weather = sky.sky;
  const region = state.indoor || town.area(player);
  const subtitle = [
    season !== 'local' && seasons[season],
    { day: '한낮', dawn: '새벽', dusk: '노을', night: '달밤' }[hour],
    { rain: '비', fog: '안개' }[weather]
  ]
    .filter(Boolean)
    .join(' · ');
  if(state.tour)return {id:stop.id,title:state.tour.title,region:state.tour.label.split(' · ').at(-1),subtitle,line:state.tour.verse||couplets.still};
  const line = stop.epoch
    ? stop.epoch.poem || couplets.still
    : couplets[state.room] ||
      occasions[weather]?.[0] ||
      couplets[season] ||
      couplets[hour] ||
      localVerses[stop.id] ||
      couplets.still;
  return { id: stop.id, title: title(stop), region, subtitle, line };
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
}
function png(c, type = 'image/png') {
  return new Promise((resolve, reject) =>
    c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), type, 0.84)
  );
}
async function imprint(expose, info) {
  const source = expose();
  const factor = Math.min(2, Math.max(1, 1360 / Math.max(source.width, source.height)));
  const w = Math.round(source.width * factor),
    h = Math.round(source.height * factor);
  const short = Math.min(w, h);
  const edge = Math.ceil(short * 0.038),
    foot = Math.ceil(Math.max(h * 0.083, short * 0.121));
  const c = canvas(w + 2 * edge, h + edge + foot);
  const g = c.getContext('2d', { alpha: false });
  g.fillStyle = '#f5eedc';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(source, edge, edge, w, h);
  g.drawImage($('#breeze'), edge, edge, w, h);
  g.translate(edge, edge);
  g.strokeStyle = '#725135a3';
  g.lineWidth = 1;
  g.strokeRect(-2, -2, w + 4, h + 4);
  const preview = canvas(248, (248 * c.height) / c.width);
  await Promise.allSettled([
    document.fonts?.load('32px Dokdo', info.line),
    document.fonts?.load('24px Batang', info.title + info.region),
    document.fonts?.load('31px Ink', '時空')
  ]);
  const lines = info.line.split('/');
  const font = Math.min(0.062 * short, (0.74 * h) / Math.max(...lines.map((s) => s.length + 1)));
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = font + 'px Dokdo, Batang, serif';
  const night = info.subtitle.includes('달밤');
  g.fillStyle = night ? '#fff4d8' : '#29211d';
  g.shadowBlur = font * 0.31;
  g.shadowColor = night ? '#141b35' : '#fff7df';
  g.lineWidth = font * 0.055;
  g.strokeStyle = night ? '#15263fa0' : '#fcf2d899';
  lines.forEach((line, i) => {
    const x = w - font * (i * 1.07 + 1.02);
    let y = font * (1.16 + i * 0.81);
    for (const ch of line) {
      if (ch !== ' ') {
        g.strokeText(ch, x, y);
        g.fillText(ch, x, y);
        g.fillText(ch, x, y);
      }
      y += ch === ' ' ? font * 0.43 : font * 0.958;
    }
  });
  g.shadowBlur = 0;
  g.fillStyle = '#49372b';
  g.textAlign = 'left';
  const label = Math.min(short * 0.042, foot * 0.376);
  g.font = label + 'px Batang, serif';
  g.fillText(info.title + '  ·  ' + info.region, 0, h + foot * 0.49, w * 0.65);
  g.fillStyle = '#795f44';
  g.textAlign = 'right';
  g.font = label * 0.83 + 'px Batang, serif';
  const seal = Math.min(foot * 0.53, short * 0.083);
  g.fillText(info.subtitle, w - seal * 1.31, h + foot * 0.49, w * 0.225);
  g.translate(w - seal * 0.56, h + foot * 0.484);
  g.rotate(0.047);
  g.fillStyle = '#a33a27';
  g.fillRect(-seal * 0.55, -seal * 0.49, seal * 1.1, seal);
  g.strokeStyle = '#f9e0aa';
  g.lineWidth = seal * 0.024;
  g.strokeRect(-seal * 0.48, -seal * 0.425, seal * 0.96, seal * 0.87);
  g.textAlign = 'center';
  g.fillStyle = '#f9eee1';
  g.font = seal * 0.52 + 'px Ink,serif';
  g.fillText('時空', 0, 1, seal * 0.94);
  preview.getContext('2d').drawImage(c, 0, 0, preview.width, preview.height);
  const [blob, thumb] = await Promise.all([png(c), png(preview, 'image/jpeg')]);
  c.width = preview.width = 1;
  return { ...info, date: Date.now(), blob, thumb };
}

// Each user action opens a transaction. Keep full paintings out of localStorage
// and of the thumbnail grid. If storage is blocked, exporting still works.
function shelf() {
  let db,
    unavailable = false;
  const temp = new Map();
  function open() {
    if (!db && !unavailable)
      db = new Promise((resolve, reject) => {
        const request = indexedDB.open('paldo-ink', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('paintings', { keyPath: 'date' });
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('blocked'));
        request.onsuccess = () => resolve(request.result);
      });
    return db;
  }
  async function run(verb, entry) {
    if (unavailable) return;
    try {
      const link = await open();
      return await new Promise((resolve, reject) => {
        const tx = link.transaction('paintings', verb === 'list' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('paintings');
        const req = verb === 'list' ? store.getAll() : store.put(entry);
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = tx.onerror = () => reject(tx.error);
      });
    } catch {
      if (!db || verb === 'list') unavailable = true;
    }
  }
  return {
    async list() {
      const rows = new Map(
        ((await run('list')) ?? [])
          .filter((p) => p?.blob instanceof Blob && p.thumb instanceof Blob && find(p.id))
          .map((p) => [p.date, p])
      );
      for (const [k, v] of temp) rows.set(k, v);
      return [...rows.values()].sort((a, b) => b.date - a.date);
    },
    async save(entry) {
      if ((await run('save', entry)) === entry.date) return true;
      temp.set(entry.date, entry);
      return false;
    },
    async remove(date) {
      if (temp.delete(date)) return true;
      if (unavailable) return false;
      try {
        const link = await open();
        return await new Promise((resolve, reject) => {
          const tx = link.transaction('paintings', 'readwrite');
          tx.objectStore('paintings').delete(date);
          tx.oncomplete = () => resolve(true);
          tx.onerror = tx.onabort = () => reject(tx.error);
        });
      } catch {
        return false;
      }
    },
    temporary: (date) => temp.has(date)
  };
}
function element(tag, parent, label, handler) {
  const e = document.createElement(tag);
  if (label) e.textContent = label;
  if (handler) e.onclick = handler;
  parent.append(e);
  return e;
}
function stamp(date) {
  return new Date(date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
}
export function sketchbook({ ui, town, player, state, traces, travel, ambience, expose }) {
  const book = $('#albumDialog'),
    body = $('#albumBody'),
    note = $('#albumNote'),
    stack = shelf();
  const tabs = [...book.querySelectorAll('[data-page]')];
  let current,
    pageId = 0;
  const urls = [];
  const link = (blob) => {
    const uri = URL.createObjectURL(blob);
    urls.push(uri);
    return uri;
  };
  function clear() {
    pageId++;
    body.replaceChildren();
    note.textContent = '';
    for (const url of urls) URL.revokeObjectURL(url);
    urls.length = 0;
  }
  function view(entry, saved) {
    const img = element('img', body);
    img.className = 'print';
    img.src = link(entry.blob);
    img.alt = entry.title + ' · ' + entry.region + ' · ' + entry.line.replace('/', ' ');
    const commands = element('div', body);
    commands.className = 'album-actions';
    const name = '시공유람 ' + entry.title + ' ' + entry.region + '.png';
    const save = element('a', commands, '기기에 저장');
    save.download = name;
    save.href = img.src;
    if (typeof navigator.share === 'function' && navigator.canShare && window.File) {
      const data = { files: [new File([entry.blob], name, { type: 'image/png' })] };
      if (navigator.canShare(data))
        element('button', commands, '공유', async () => {
          try {
            await navigator.share(data);
          } catch (e) {
            if (e.name !== 'AbortError') note.textContent = '기기에 저장한 뒤 공유해 주세요.';
          }
        });
    }
    const token = pageId;
    if (!saved) {
      const add = element('button', commands, '화첩에 담기', async () => {
        add.disabled = true;
        const rows = await stack.list();
        if (token !== pageId) return;
        if (rows.length >= limit) {
          note.textContent = '화첩이 가득 찼어요. 그림 한 장을 비우면 다시 담을 수 있어요.';
          return;
        }
        const ok = await stack.save(entry);
        entry.saved = true;
        if (token !== pageId) return;
        add.textContent = '담았어요';
        note.textContent = ok
          ? '내 그림에 담았어요. 이 브라우저에서 다시 펼칠 수 있어요.'
          : '브라우저 저장이 제한돼 이 탭에서만 보여요. 기기에 저장해 두세요.';
        ambience.effect('paper', 0.45);
      });
    } else {
      const remove = element('button', commands, '빼기', async () => {
        if (!remove.dataset.confirm) {
          remove.textContent = '화첩에서 지우기';
          remove.dataset.confirm = 'yes';
          note.textContent = '이 그림을 화첩에서 지울까요? 기기에 내려받은 그림은 남아 있어요.';
          return;
        }
        remove.disabled = true;
        const ok = await stack.remove(entry.date);
        if (token !== pageId) return;
        if (ok) {
          current?.then(
            (p) => {
              if (p.date === entry.date) p.saved = false;
            },
            () => {}
          );
          show('sheets');
        } else {
          remove.disabled = false;
          note.textContent = '그림을 지우지 못했어요.';
        }
      });
      element('button', commands, '목록', () => show('sheets'));
    }
    note.textContent = stack.temporary(entry.date)
      ? '이 탭에만 보관 중이에요. 기기에 저장해 두세요.'
      : entry.title + ' · ' + entry.region + ' · ' + entry.subtitle;
  }
  async function show(key) {
    clear();
    const token = pageId;
    book.scrollTop = 0;
    for (const button of tabs) button.setAttribute('aria-pressed', button.dataset.page === key);
    if (key === 'steps') {
      note.textContent = traces.saved
        ? '이 브라우저에서 다녀온 최근 여정이에요.'
        : '이번 산책에서 다녀온 곳이에요.';
      const list = element('div', body);
      list.className = 'traces';
      for (const { date, stop } of traces.rows) {
        const button = element('button', list, title(stop), () => {
          book.close();
          travel(stop);
        });
        element('small', button, stamp(date) + '  ·  다시 걷기');
      }
    } else if (key === 'sheets') {
      const rows = await stack.list();
      if (token !== pageId) return;
      note.textContent = rows.length
        ? rows.length + ' / ' + limit + '장 · 그림을 눌러 크게 보세요.'
        : '지금 풍경에서 화첩에 담기를 누르면 이곳에 모여요.';
      const grid = element('div', body);
      grid.className = 'prints';
      for (const item of rows) {
        const button = element('button', grid, '', () => {
          clear();
          view(item, true);
          book.scrollTop = 0;
        });
        const img = element('img', button);
        img.loading = 'lazy';
        img.alt = item.region;
        img.src = link(item.thumb);
        element('small', button, item.title);
      }
    } else {
      note.textContent = '먹이 마르는 중…';
      try {
        const painting = await current;
        if (token === pageId) view(painting, painting.saved);
      } catch {
        if (token === pageId)
          note.textContent = '그림을 담지 못했어요. 풍경이 다 그려진 뒤 다시 열어 주세요.';
      }
    }
  }
  for (const tab of tabs) tab.onclick = () => show(tab.dataset.page);
  book.addEventListener('close', () => {
    clear();
    current = null;
  });
  $('#album').onclick = () => {
    ui.open(book);
    current = imprint(expose, caption(town, player, state, document.body.dataset));
    show('today');
  };
}
