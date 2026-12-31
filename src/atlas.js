import { provinces, stops } from './world/gazetteer.js';
import { viewer } from './plates.js';
import { scenicRoute } from './world/traveller.js';
import { advance,branch } from './world/connections.js';
import { routeFinder } from './routes.js';
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Six leaves pivot about shared creases. Both wrists track the outer edges.
// Temporary folded leaves are inert and removed once the sheet is flat.
function accordion(dialog, opening, done) {
  if (reduced()) {
    done();
    return;
  }
  const book = dialog.querySelector('.folio');
  const wings = dialog.querySelector('.leaves');
  // The front and back of a grip share a pivot at the crease of the thumb.
  const hands = [...dialog.querySelectorAll('.hand')].map((hand) => [
    hand, hand.classList.contains('left') ? 1 : -1
  ]);
  const split = 6;
  const width = book.offsetWidth,
    leaf = width / split;
  // Read back and shrink each high resolution layer once, on the first leaf.
  const layers = Array.from(book.querySelectorAll('canvas'));
  const leaves = Array.from({ length: split }, (_, i) => {
    const frame = document.createElement('div');
    frame.className = 'leaf';
    frame.style.width = leaf + 0.6 + 'px';
    const copy = book.cloneNode(true);
    const select = copy.querySelector('.choose-walk select');
    if (select) select.value = book.querySelector('.choose-walk select').value;
    copy.querySelectorAll('canvas').forEach((sketch,i)=>{
      const original=layers[i];
      const ratio=Math.min(1,512/Math.max(original.width,original.height));
      sketch.width=original.width*ratio; sketch.height=original.height*ratio;
      sketch.getContext('2d',{willReadFrequently:true}).drawImage(original,0,0,sketch.width,sketch.height);
      if(ratio<1)layers[i]=sketch;
    });
    copy.style.width = width + 'px';
    copy.style.left = -i * leaf + 'px';
    copy.style.boxShadow = 'none';
    copy.style.pointerEvents = 'none';
    frame.append(copy);
    wings.append(frame);
    const scroll = copy.querySelector('.walk-stops');
    if (scroll) scroll.scrollTop = book.querySelector('.walk-stops').scrollTop;
    return frame;
  });
  book.style.opacity = 0;
  dialog.classList.add('folding');
  const duration = opening ? 670 : 420;
  const start = performance.now();
  function fold(now) {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const a = opening ? t : 1 - t;
    const lift = (1 - a) ** 3;
    const angle = 1.392 * (0.5 + 0.5 * Math.cos(Math.PI * a)) ** 1.16;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const travel = leaf * cos;
    const y = lift * innerHeight * 0.78;
    for (const [i, f] of leaves.entries()) {
      const x = width * 0.5 + (i - split * 0.5) * travel;
      const z = i % 2 ? -sin * leaf : 0;
      f.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${i % 2 ? -angle : angle}rad)`;
      f.style.setProperty('--shade', sin * (i % 2 ? 0.23 : 0.05));
    }
    for (const [hand, side] of hands) {
      const x = side * width * (1 - cos) * 0.5;
      hand.style.transform = `translate3d(${x}px,${y}px,0) rotate(${side * sin * 5}deg)`;
    }
    if (t < 1 && dialog.open) requestAnimationFrame(fold);
    else {
      for(const layer of wings.querySelectorAll('canvas'))layer.width=layer.height=1;
      wings.replaceChildren();
      hands.forEach(([hand]) => (hand.style.transform = ''));
      book.style.opacity = '';
      dialog.classList.remove('folding');
      done();
    }
  }
  requestAnimationFrame(fold);
}

export function atlas(dialog, town, player, audio, record, travel, jump, walkTo, guided, state, outing) {
  const $ = (s) => dialog.querySelector('.folio ' + s);
  const book = dialog.querySelector('.folio');
  const register = $('.register');
  let edition = 0, chronicle;
  // The full gazetteer and the hand-drawn local maps are only needed when
  // their tabs are opened. Keep the national map immediately available.
  const chapters = new Map();
  const loaders = {
    chronos: () => import('./time/book.js'),
    collection: () => import('./finder.js'),
    walks: () => import('./atlas-walks.js'),
    local: () => import('./cartography.js')
  };
  let province = 0,
    busy = false,
    pending = null;
  // A detached local sheet can occupy 16 MiB. Keep it for quick tab
  // changes, but give back its pixels after leaving the map.
  let releaseSheet;
  function dropSheet() {
    clearTimeout(releaseSheet);
    const sheet = town.localDrawing;
    if (!sheet || sheet.canvas.isConnected) return;
    sheet.canvas.width = sheet.canvas.height = 1;
    delete town.localDrawing;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dropSheet();
  });
  function retireSheet() {
    clearTimeout(releaseSheet);
    if (town.localDrawing) releaseSheet = setTimeout(dropSheet, 15000);
  }
  const reader = $('.reader');
  const map = viewer(reader, {
    here: () => town.stop,
    go: (s) => hide(() => travel(s)),
    showProvince: (id) => choose(id, true)
  });
  const title = (name) => {
    $('h2').firstChild.nodeValue = name;
  };
  const highlights = {
    hanyang: '버들냇가와 경복궁',
    bongsan: '탈춤과 사자마당',
    ganghwa:'갯벌과 고인돌',geumgang:'만물상과 구룡폭포',danyang:'도담삼봉과 석문',
    damyang:'대숲과 소쇄원',dongnae:'부산포와 읍성 북문',hwangju:'들녘의 물레방아',
    yeongbyeon:'약산동대 진달래',gapsan:'눈길과 백두산 천지',
    gyeongju:'첨성대와 불국사',andong:'하회와 병산서원',cheongju:'활자와 철당간',
    suwon: '화성 화홍문',
    gaeseong: '선죽교와 남대문',
    jeonju: '한지와 풍남문',
    gongju: '공산성 공북루',
    jeju: '관덕정과 돌담길',
    tongyeong: '세병관과 판옥선',
    pyeongyang: '대동문과 부벽루',
    chuncheon: '소양강의 뗏목',
    anju: '백상루와 명주'
  };
  function choose(id, move) {
    province = id;
    const p = provinces[id];
    for (const b of register.querySelectorAll('[data-province]'))
      b.setAttribute('aria-pressed', +b.dataset.province === id);
    const journey = register.querySelector('.itinerary');
    const destinations = stops.filter((s) => s.province === id);
    journey.innerHTML = `
      <div class="district"><h3>${p.name}</h3><i>${p.hanja}</i></div>
      <p class="verse">${p.verse}</p>
      <div class="entries">${destinations
        .map(
          (s) => `
        <div class="town-line">
          <button class="inspect" title="${s.name} 위치 보기" aria-label="${s.name} 위치 보기"><svg><use href="#pin"/></svg></button>
          <button data-stop="${s.id}"><b>${s.name}</b><span>${highlights[s.id] ?? s.landmark}</span>${town.stop === s ? '<i class="now">여기</i>' : record.has(s.id) ? '<i class="visited">遊</i>' : '<i>›</i>'}</button>
          <button data-hike="${s.id}" title="${s.name}까지 길 따라 걷기" aria-label="${s.name}까지 길 따라 걷기"><svg><use href="#walk"/></svg>걷기</button>
        </div>`
        )
        .join('')}</div>
      <p class="atlas-hint">핀은 위치 보기 · 지명은 바로 가기<br>걷기를 누르면 길과 나루를 따라갑니다</p>`;
    for (const [i, row] of [...journey.querySelectorAll('.town-line')].entries()) {
      const s = destinations[i];
      row.querySelector('.inspect').onclick = () => map.centre(s.number);
      row.querySelector('[data-stop]').onclick = () => hide(() => travel(s));
      row.querySelector('[data-hike]').onclick = () => hide(() => guided(s.id));
    }
    if (move) map.district(id);
  }
  function country() {
    title('대동여지도');
    map.open('daedong');
    register.innerHTML = `<div class="regions">${provinces.map((p) => `<button data-province="${p.id}" aria-label="${p.name}">${p.name.slice(0, 2)}</button>`).join('')}</div>
      <div class="itinerary"></div>`;
    for (const b of register.querySelectorAll('[data-province]')) {
      b.onclick = () => {
        audio.effect('paper', 0.34);
        choose(+b.dataset.province, true);
      };
    }
    choose(province, false);
  }
  function village(neighbourhood) {
    title(town.stop.name + ' 고을도');
    const locations = town.places.filter((p) => !p.night || document.body.dataset.hour === 'night');
    const priority = (p) =>
      p === town.workplace ? 2 : p.palace || p.district || p === town.haven || p === town.gallery ? 1 : 0;
    locations.sort((a, b) => priority(b) - priority(a));
    const here=branch(town,player);
    const out=here&&advance(here,player)>17&&!state.sailing;
    if(out){
      const list=town.exits.flatMap(e=>[town['way-'+e.to],town['ridge-'+e.to]]).filter(Boolean);
      list.sort((a,b)=>Number(b.to===here.to)-Number(a.to===here.to));
      locations.unshift(...list);
    }
    const chart = neighbourhood(town, player, locations);
    const route = state.sailing ? () => null : routeFinder(town, player);
    register.innerHTML = `
      <div class="district"><h3>${town.stop.name}</h3><i>邑圖</i></div>
      <p class="verse">${town.stop.landmark}</p>
      <div class="entries short">${locations
        .map(
          ({ name, night }, i) =>
            `<button data-to="${i}"><i>${i + 1}</i><b>${name}</b>${night ? '<small>月</small>' : ''}</button>`
        )
        .join('')}</div>
      <div class="way"><p><span>▲</span> 내가 선 자리 · 번호를 누르면 길이 보입니다</p></div>`;
    const plan = register.querySelector('.way');
    const trace = map.openVillage(chart, locations, select);
    const list = register.querySelectorAll('[data-to]');
    for (const b of list) b.onclick = () => select(+b.dataset.to);
    function select(i) {
      const dest = locations[i];
      const path = dest.wayside?scenicRoute(town,player,dest):route(dest.arrival);
      const wide = book.classList.contains('wide');
      if (wide) $('[data-tool="wide"]').click();
      for (const btn of list) btn.classList.toggle('selected', i === +btn.dataset.to);
      const row = list[i],
        parent = row.parentElement;
      if (
        row.offsetTop - parent.scrollTop < 0 ||
        row.offsetTop + row.offsetHeight - parent.scrollTop > parent.clientHeight
      )
        parent.scrollTop = row.offsetTop - (parent.clientHeight - row.offsetHeight) / 2;
      trace(i, path);
      const closeBy = path && path.length < 0.3;
      plan.innerHTML = `<b>${dest.name}${path ? '<small>' + (closeBy ? '바로 여기' : '약 ' + Math.ceil(path.length) + 'm') + '</small>' : ''}</b>
        <button class="on-foot" ${path && !closeBy ? '' : 'disabled'}>걸어가기</button>
        <button class="direct">바로 가기</button>`;
      plan.querySelector('.direct').onclick = () => hide(() => jump(dest.arrival));
      plan.querySelector('.on-foot').onclick = () => hide(() => walkTo(dest, path));
    }
  }
  function display(mode, print, detail) {
    const turn=++edition;
    chronicle?.dispose();
    chronicle=null;
    if(town.history&&mode!=='local') mode='chronos';
    const local = mode === 'local';
    book.classList.toggle('in-time',!!town.history);
    book.classList.toggle('times',mode==='chronos');
    dialog.classList.toggle('time-sheet', mode==='chronos');
    dialog.setAttribute('aria-label', mode==='chronos'?'시공유람 시대 지도':'팔도여도');
    register.setAttribute('aria-live',mode==='chronos'?'off':'polite');
    map.dispose();
    if (local) clearTimeout(releaseSheet);
    else retireSheet();
    book.classList.remove('wide');
    $('[data-tool="wide"]').setAttribute('aria-pressed', false);
    book.classList.toggle('detail', local);
    book.classList.toggle('library', mode === 'collection');
    book.classList.toggle('outing', mode === 'walks');
    for (const b of book.querySelectorAll('.tabs button'))
      b.setAttribute('aria-pressed', b.classList.contains(mode));
    register.scrollTop = 0;
    const load = loaders[mode];
    if (!load) return country();
    const show = (chapter) => {
      if (mode === 'chronos') {
        chronicle = chapter.timeBook({
          map, register, town, title, record, travel, fold: hide, audio, display, initialYear: detail
        });
      } else if (local) village(chapter.neighbourhood);
      else if (mode === 'walks') chapter.walks({ map, register, town, player, outing, fold: hide, title }, detail);
      else chapter.library(register, map, title, (stop, landmark) => hide(() => travel(stop, landmark)), print, detail);
    };
    if (chapters.has(mode)) return show(chapters.get(mode));
    title({ chronos: '시공유람', collection: '옛 지도', local: '고을도', walks: '유람길' }[mode]);
    register.innerHTML = '<div class="loading-map">산줄기와 물길을 그리는 중…</div>';
    // A tab can be closed or replaced while the connection is slow.
    return load().then((chapter) => {
      chapters.set(mode, chapter);
      if (dialog.open && turn === edition) show(chapter);
    }).catch(() => {
      if (!dialog.open || turn !== edition) return;
      register.innerHTML = '<div class="loading-map">지도를 불러오지 못했어요. <button>다시 열기</button></div>';
      register.querySelector('button').onclick = () => display(mode, print, detail);
    });
  }
  function hide(next) {
    if (!dialog.open) return;
    if (busy) {
      pending = () => hide(next);
      return;
    }
    busy = true;
    ++edition;
    audio.effect('paper', 0.7);
    accordion(dialog, false, () => {
      chronicle?.dispose();
      chronicle=null;
      dialog.close();
      map.dispose();
      if (next || document.hidden) dropSheet();
      else retireSheet();
      register.replaceChildren();
      busy = false;
      pending = null;
      next?.();
    });
  }
  async function present(print, detail) {
    if (busy) return;
    province = town.stop.province;
    dialog.showModal();
    const mode = print==='time' || town.history ? 'chronos' : print === 'walk' || (!print && outing.current) ? 'walks' : print ? 'collection' : 'national';
    busy = true;
    const loading = display(mode, print, detail);
    if(loading && !reduced()){
      // Fold the painted sheet on first opening too. Never wait on a slow
      // connection before allowing the user to close the dialog again.
      const sheet=dialog.querySelector('.sheet');
      sheet.style.visibility='hidden';
      await Promise.race([loading, new Promise(resolve=>setTimeout(resolve,250))]);
      sheet.style.visibility='';
    }
    $('.print-window').focus({ preventScroll: true });
    audio.effect('paper');
    accordion(dialog, true, () => {
      busy = false;
      pending?.();
      pending = null;
    });
  }
  for (const b of book.querySelectorAll('.tabs button')) b.onclick = () => display(b.className);
  $('.close').onclick = () => hide();
  dialog.onclick = (e) => {
    if (e.target === dialog) hide();
  };
  dialog.oncancel = (e) => {
    e.preventDefault();
    if(!chronicle?.back())hide();
  };
  return { present, hide };
}
