import { roads } from './world/connections.js';
import { roadsideNotes } from './world/waybook.js';
import { favourite } from './world/hosts.js';
import { greeting } from './world/shops.js';
import { sampleLine, whereTo } from './world/bundles.js';
import { lanternWalk } from './world/lamplighter.js';
import { handwork } from './world/handwork.js';
import { wayStory } from './world/waysides.js';
import { palaceNotes } from './world/palace.js';
import { approach, explanations } from './world/visits.js';
import { byId, provinces } from './world/gazetteer.js';
import { occupations, portrait } from './world/actors.js';
import { craft, moonTales } from './stories.js';
import { offer } from './journal.js';
import { poemById, poemPlace, localVerses } from './verses.js';

const $ = (s) => document.querySelector(s);
import {scrolls} from './time/walk.js';
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const action = (act, label, style = '', disabled = false) =>
  `<button class="${style}" data-do="${act}"${disabled ? ' disabled' : ''}>${label}</button>`;
const quotation = (text) => `<blockquote>“${text}”</blockquote>`;
const paragraph = (heading, text) => `<h3>${heading}</h3><p>${text}</p>`;
const group = (...children) => `<div class="choices">${children.join('')}</div>`;
const meta = (text) => `<small>${text}</small>`;
const templeSites = {vents:'합천', racks:'합천', chimes:'평창', offering:'평창', manse:'묘향산', thirteen:'묘향산'};
const labels = {
  shop: '장 보기',
  guide: '말 걸기',
  local: '함께 걷기',
  neighbour: '말 걸기',
  wayfarer: '말 걸기',
  note: '살펴보기',
  guardian: '살펴보기',
  seat: '쉬기',
  exchange: '말 걸기',
  myth: '말 걸기',
  mile:'길 이야기',
  route: '길 보기',
  crossroads:'길 보기',
  launch:'배 타기'
};
const symbols = { mile:'scroll', note: 'scroll', shop: 'bundle', seat: 'sunset', route: 'map', crossroads:'map',launch:'map', guardian: 'scroll' };

// Project onto the same perspective and eye height used by the renderer.
// Using the projected extent, instead of a fixed aim radius, helps tapping a
// portrait with a thumb and looking at a short sign from a bridge.
export function pick(town, player, night, width, height, tap = null) {
  const focal = (height * 0.5) / Math.tan(((width < height ? 35 : 28.5) * Math.PI) / 180);
  const { x, z, yaw, pitch } = player;
  const sy = Math.sin(yaw),
    cy = Math.cos(yaw),
    sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  const eye = 1.605 + town.elevation(player);
  let result = null,
    score = Infinity;
  const extra=town.exchange;
  for(let i=extra?-1:0;i<town.actors.length;i++){
    const a=i<0?extra:town.actors[i];
    if (a.night && night < 0.48 || a.dayOnly && night>.31) continue;
    // The same scroll can be approached from all sides of the ring.
    // Allow for the swept area of the mask as the figure turns.
    const lion = a.code==='trail-bongsan';
    const point = lion ? town.ring : a;
    const dx = point.x - x,
      dz = point.z - z;
    const distance = Math.hypot(dx, dz);
    const range = a.kind==='exchange'?5.39:lion?7.37:a.kind==='launch'?8.3:a.art != null ? 5.54 : a.kind === 'guardian' ? 4.48 : 3.91;
    if (distance > range + (tap ? 3.5 : 0)) continue;
    const ahead = dx * sy - dz * cy;
    if (ahead < 0.05) continue;
    const ground=town.elevation(point)+(a.platform??0);
    if(Math.abs(eye-ground-1.605)>1.82)continue;
    const up =
      ground +
      (lion?1.474:a.kind==='mile'?1.93:a.kind==='crossroads'?2.06:a.kind==='launch'?.37:a.kind === 'seat' ? 0.62 : a.kind === 'guardian' ? 1.41 : a.kind === 'note' ? 1.22 : 1.06) -
      eye;
    const depth = ahead * cp + up * sp;
    if (depth < 0.16) continue;
    const scale = focal / depth;
    const u = (dx * cy + dz * sy) * scale,
      v = (ahead * sp - up * cp) * scale;
    const rx = Math.max(25, scale * (lion?1.86:a.art == null ? 0.61 : 0.52)),
      ry = Math.max(32, scale * (lion?1.32:a.kind === 'seat' ? 0.46 : 0.99));
    if (Math.abs(u) > width * 0.5 + rx * 0.28 || Math.abs(v) > height * 0.5 + ry * 0.63) continue;
    const aim = tap
      ? Math.hypot((u + width * 0.5 - tap.x) / rx, (v + height * 0.5 - tap.y) / ry)
      : Math.hypot(u / width, Math.min(0.33, Math.abs(v) / height) * 0.28);
    if (tap && aim > 1.16) continue;
    const cost = tap
      ? aim + 0.049 * distance
      : aim * 3.9 + distance * 0.32 + (a.kind==='exchange'?-1.46:0) + (a.kind === 'guide' || a.night ? -0.21 : 0);
    if (cost >= score) continue;
    // Ignore the actor's feet and low furniture. Don't talk through houses.
    let obstructed = false;
    if (distance > 1)
      for (const block of town.blocks) {
        if(town.lowFixtures?.includes(block))continue;
        const [l,t,r,b]=block;
        if (r - l < 1.5 || b - t < 1.5 || (point.x >= l && point.x <= r && point.z >= t && point.z <= b)) continue;
        const x1 = (l - x) / (dx || 0.00001),
          x2 = (r - x) / (dx || 0.00001);
        const z1 = (t - z) / (dz || 0.00001),
          z2 = (b - z) / (dz || 0.00001);
        if (
          Math.max(Math.min(x1, x2), Math.min(z1, z2), 0.01) <
          Math.min(Math.max(x1, x2), Math.max(z1, z2), 0.92)
        ) {
          obstructed = true;
          break;
        }
      }
    if (!obstructed) {
      score = cost;
      result = a;
    }
  }
  return result;
}

export function greet(town,actor,player,seconds){
  const f=town.figures.find(f=>f.actor===actor);
  if(!f||!actor.visits)return;
  f.greeting=seconds;
  f.greetYaw=Math.atan2(player.x-actor.x,player.z-actor.z);
}

export function encounters({ enterHouse, town, player, record, state, audio, stop, release, refresh, teleport, travel, guided, startFollow, walkThere, nextOuting, openOutings, bookmark, forget, resume }) {
  const dialog = $('#scrollDialog'),
    body = dialog.querySelector('.scroll-body');
  const suggestion = $('#action'),
    lantern = $('#handLamp'),
    down = $('#descend');
  let meeting=null;
  const more=dialog.querySelector('.scroll-more');
  function hint(){
    more.hidden=!dialog.open||body.scrollHeight-body.scrollTop-body.clientHeight<4;
  }
  more.onclick=()=>{
    body.focus({preventScroll:true});
    body.scrollBy({top:body.clientHeight*.81,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  body.addEventListener('scroll',hint,{passive:true});
  new ResizeObserver(hint).observe(body);
  document.fonts?.addEventListener?.('loadingdone',hint);
  let actor = null,
    nearby = null,
    reading = '',
    previous = null;
  const night = () => state.night > 0.48;
  const lampLabel = () => (record.lamp ? '등불 끄기' : '등불 켜기');
  const money = () => `<div class="money">${icon('coin')}<b>엽전 ${record.coins}냥</b></div>`;
  const local = () => town.stop.name + ' · ' + town.stop.landmark;
  const locationNote = (stop) => paragraph(stop.landmark, stop.story);
  const about = (key) => paragraph(...explanations[key]);
  function draw(section, title, content, art = null, keep = false) {
    dialog.classList.toggle('meeting',!!meeting);
    if(meeting){
      meeting.turn++;
      meeting.changed=performance.now();
      meeting.talking=content.includes('<blockquote>');
      art=null;
    }
    const scroll = keep ? body.scrollTop : 0;
    const active = keep && document.activeElement?.dataset.do;
    body.innerHTML = `<div class="topic"><span>${section}</span></div>
      <h2 id="scrollTitle">${title}</h2>${art != null ? portrait(art) : ''}${content}`;
    if (!dialog.open) {
      previous = null;
      release();
      if (document.pointerLockElement) document.exitPointerLock();
      dialog.showModal();
      audio.effect('paper', 0.58);
    }
    if (active) body.querySelector(`[data-do="${active}"]`)?.focus({ preventScroll: true });
    body.scrollTop = scroll;
    hint();
  }
  function inventory(shop) {
    const list = record.inventory;
    if (!list.length)
      return meta(
        shop
          ? '갖고 온 물건이 있으면 이 자리에서 팔 수 있습니다.'
          : '아직 봇짐이 가볍습니다. 장터에서 이 고을 물산을 만나 보세요.'
      );
    return list
      .map(
        ({ item: s, n }) => `<div class="trade-row">
      <div>${s.item} <em>× ${n}</em>${meta(s.name + '에서 산 물건')}</div>
      ${shop ? action('sell.' + s.id, offer(s, town.stop) + '냥에 팔기') : meta(s.price + '냥에 삼')}</div>`
      )
      .join('');
  }
  function market(message = '') {
    const s = town.stop;
    reading = 'shop';
    draw(
      s.name + (actor===town.runner?' · 길 위의 장꾼':' 장터'),
      actor.name,
      (message
        ? ''
        : quotation(actor===town.runner?sampleLine(s.id):actor===town.stall?greeting(s.id):'어서 오세요. 이 고을 물산인 ' + s.item + ', 품에 담아 가시겠소?')) +
        money() +
        `<div aria-live="polite" class="receipt">${message}</div>` +
        `<div class="trade-row"><div>${s.item}${meta('봇짐에 ' + record.quantity(s.id) + '개')}</div>
        ${action('buy', s.price + '냥에 사기', 'vermilion', record.coins < s.price)}</div>` +
        (record.coins < s.price ? meta('엽전이 모자랍니다. 봇짐에 든 물건을 팔 수 있어요.') : '') +
        '<h3>물건 팔기</h3>' +
        inventory(true) +
        meta(
          '산 곳에서는 같은 값에, 같은 도의 다른 고을에서는 한 냥, 다른 도에서는 세 냥을 더 쳐 줍니다. 물산과 값은 유람을 위해 정했습니다.'
        ) +
        group(action('note.wares-'+s.id, s.item+' 해설'),action('note.money', '엽전 이야기'), action('note.stall', '시전과 장시')),
      actor.job||actor===town.runner?null:actor.art,
      !!message
    );
  }
  function bookmarkLine(){
    const pin=bookmark();
    if(!pin)return '';
    const {course,index}=pin;
    const v=course.visits[index];
    return '<h3>유람길 책갈피</h3>'+meta(course.title+' · '+byId.get(v.id).name+' · '+v.label)+
      group(action('resume','여기부터 다시 보기','vermilion'),action('forget','책갈피 빼기'));
  }
  const periodScroll=scrolls({town,draw,paragraph,group,action,quotation,meta,close,audio,travel,teleport});
  function bag(keep = false) {
    if(town.history)return periodScroll('bag');
    reading = 'bag';
    const s = town.stop;
    draw(
      '나의 길동무',
      '봇짐',
      money() +
        group(
          action('lamp', icon('lamp') + lampLabel(), record.lamp ? 'vermilion' : ''),
          action('book', icon('scroll') + '견문록'),
          action('poems', '시첩'),
          action('roads',icon('walk')+'팔도길'),
          action('outings',icon('map')+'유람길')
        ) +
        bookmarkLine() +
        '<h3>가지고 온 물건</h3>' +
        inventory(false) +
        group(action('walk.bearer', icon('walk')+'등롱 길동무 찾기','vermilion'),action('walk.runner','장꾼 만나기')) +
        group(action('walk.stall', '장터 상인 찾기', 'vermilion'), action('note.money', '엽전 이야기')) +
        `<h3>${local()}</h3>` +
        (town.palace?group(action('walk.palace','경복궁 · 광화문','vermilion'),action('walk.throne','근정전'),action('walk.pond','경회루'),action('walk.fragrance','향원정')):'')+
        group(
          ...(town.trail?[action('walk.trail',town.trail.name,'vermilion'),action('note.trail-'+s.id,'샛길 해설')]:[]),
          ...(town.bay?[action('walk.haven','물가에서 보기','vermilion'),action('note.'+town.bay.code,town.bay.name)]:[]),
          ...(town.gallery?[action('walk.gallery',town.galleryPlan.name+' 오르기','vermilion'),action('note.view-'+s.id,town.galleryPlan.name+' 해설')]:[]),
          ...(town.special?[action('walk.special',town.special.name+' 찾아가기','vermilion'),action('note.court-'+s.id,town.special.name+' 해설')]:[]),
          action('walk.workplace', town.workplace.name, 'vermilion'),
          action('region', '고을 해설'),
          action('walk.guide', '길동무 만나기'),
          action('walk.seat', '찻상 찾기'),
          action('walk.route', town.route.water ? '나룻배 타는 곳' : '고갯길 찾기')
        ) +
        '<h3>달밤의 이야기</h3>' +
        (night()
          ? group(
              action('walk.fable', town.fable.name),
              action('walk.sage', '전우치'),
              action('walk.guard', '장승 한 쌍'),
              town.spirit ? action('walk.spirit', town.spirit.name) : ''
            )
          : meta('어두워지면 ' + s.name + '에 ' + town.fable.name + '도 찾아옵니다.') +
            group(action('hour.night', icon('moon') + '달밤으로 바꾸기'))) +
        meta(
          record.saved
            ? '방문한 고을과 봇짐은 이 브라우저에 저장됩니다.'
            : '저장 공간을 쓸 수 없어 이번에 머무는 동안만 기록됩니다.'
        ),
      null,
      keep
    );
  }
  function poems() {
    reading = 'poems';
    const ids = record.entries
      .filter((id) => id.startsWith('poem:') && poemById(id.slice(5)))
      .map((id) => id.slice(5))
      .reverse();
    const current = town.stop.id;
    if (!ids.includes(current)) ids.unshift(current);
    const poemPage = (id) => {
      const heading = Object.hasOwn(localVerses, id) ? byId.get(id).name : poemPlace(id);
      const [a, b] = poemById(id).split('/');
      return `<div class="poem-page"><p>${a}<br>${b}</p><small><i class="inkstamp" aria-hidden="true">遊</i>${heading}</small></div>`;
    };
    draw(
      '팔도유람 · 창작시',
      '시첩',
      meta('이 고을의 시와 걷는 동안 만난 구절을 모았습니다.') +
        ids.map(poemPage).join('') +
        group(action('bag', '봇짐으로 돌아가기'))
    );
  }
  function journal() {
    reading = 'book';
    const seen = record.visited.slice().reverse();
    const people = record.entries.filter(id=>id.startsWith('worker:')&&byId.has(id.slice(7))).reverse();
    const ways=record.entries.filter(k=>/^way:\d+$/.test(k)&&roads[Number(k.slice(4))]).reverse();
    const rows = record.entries.filter((id) => Object.hasOwn(explanations, id)).reverse();
    const tales = record.entries.filter((id) => id.startsWith('tale') && moonTales[Number(id.slice(4)) - 16]);
    draw(
      '나의 길동무',
      '견문록',
      group(action('bag', '봇짐으로 돌아가기')) +
        (people.length ? '<h3>다시 듣는 일터 이야기</h3>' + group(...people.map(key=>{
          const id=key.slice(7);
          return action('again.'+id,byId.get(id).name+' · '+handwork[id][0].split(' ').at(-1));
        })): '') +
        (ways.length?'<h3>고을 사이에서</h3>'+group(...ways.map(k=>action('rememberWay.'+k.slice(4),roads[Number(k.slice(4))].name))):'')+
        '<h3>걸어 본 고을</h3>' +
        meta('지명을 눌러 해설을 읽거나 다시 찾아갑니다.') +
        seen
          .map(
            (s) =>
              `<button class="entry" data-do="read.${s.id}"><i>遊</i>${s.name}<span>${s.landmark}</span>›</button>`
          )
          .join('') +
        (rows.length
          ? '<h3>길에서 읽은 두루마리</h3>' +
            group(...rows.map((id) => action('note.' + id, explanations[id][0])))
          : '') +
        (tales.length
          ? '<h3>달밤에 만난 벗</h3>' +
            group(...tales.map((id) => action('tale.' + id.slice(4), occupations[+id.slice(4)])))
          : '')
    );
  }
  function legend(art, revisit = false) {
    reading = 'myth';
    record.remember('tale' + art);
    const [title, voice, text, option, effect] = moonTales[art - 16];
    draw(
      '달밤의 옛이야기 · 창작',
      occupations[art],
      quotation(voice) +
        paragraph(title, text) +
        (revisit
          ? group(action('book', '견문록으로'))
          : group(action('magic.' + effect, option, 'vermilion'), action('leave', '인사하고 가기'))),
      art
    );
  }
  function note(code) {
    if (!Object.hasOwn(explanations, code)) return;
    if (reading !== 'note') previous = reading;
    reading = 'note';
    record.remember(code);
    const [heading, text] = explanations[code];
    draw(
      templeSites[code]?templeSites[code]+' · 산사 기행':code.startsWith('wares-')?'팔도 장터 · 물산 이야기':code.startsWith('trail-')?byId.get(code.slice(6)).name+' · 서쪽 샛길':Object.hasOwn(palaceNotes,code)?'한양 · 경복궁':code.startsWith('port-')?byId.get(code.slice(5)).name+' · 물길 기행':/^(court|view)-/.test(code)?byId.get(code.slice(code.indexOf('-')+1)).name+' · 건축 기행':town.stop.name + ' · 생활사',
      heading,
      `<p>${text}</p>` +
        group(
          ...(code==='trail-bongsan'&&town.stop.id==='bongsan'?
            [Math.hypot(player.x-town.ring.x,player.z-town.ring.z)<10.91
              ?action('salute',$('#activity').checked?'북을 쳐 인사춤 청하기':'북소리 듣기','vermilion')
              :action('lion','사자춤마당까지 걷기','vermilion')]:[]),
          ...(code === 'chimes' && audio.enabled && audio.nature>0 ? [action('chime','풍경 소리 듣기','vermilion')] : []),
          ...(code === 'oil' ? [action('lamp', lampLabel())] : []),
          action(
            'back',
            previous === 'book'
              ? '견문록으로'
              : previous === 'shop'
                ? '장터로'
                : previous === 'bag'
                  ? '봇짐으로'
                  : '두루마리 접기'
          )
        )
    );
  }
  function guard(more = false) {
    const first = actor === town.guard;
    record.remember('guardian');
    const chat = first
      ? [
          '왼쪽으로 백 리 가면 어디냐고? 나는 여기서 한 발짝도 못 가 봤네. 옆 장군한테 물어보게!',
          '저이가 방향을 모를 리가요. 백 년 내내 이 길로 오는 손님을 다 외우고 있답니다.'
        ]
      : [
          '오늘은 내가 순찰 좀 다녀오려는데 발끝이 또 땅에 붙었지 뭐예요!',
          '동무가 한 치라도 자리를 옮기면 마을 어귀가 통째로 따라갈 텐데, 그냥 내 곁에 있구려.'
        ];
    const other = first ? '지하여장군' : '천하대장군';
    draw(
      night() ? '마을 어귀 · 창작 설화' : '마을 어귀 · 생활사',
      actor.name,
      (night()
        ? quotation(chat[0]) +
          (more
            ? '<h3>' + other + '의 대답</h3>' + quotation(chat[1])
            : group(action('answer', other + '의 대답 듣기', 'vermilion')))
        : '') +
        about('guardian') +
        group(
          night() ? action('magic.fireflies', '길동무 불러 보기') : action('hour.night', '달밤에 다시 보기'),
          action('leave', '길 떠나기')
        )
    );
  }
  function artisan(id,more=false,revisit=false) {
    const s=byId.get(id);
    if(!s)return;
    const [name,,job,title,voice,detail,reply]=handwork[id];
    const stage=job==='sandae'||job==='bongsan';
    const trade=['fan','mat','ginseng','honeycake','kelp','chestnut','garlic','salt','loom','paper','bamboo','lacquer','citrus','tea','mask','shell','grain','clam','honey','round','sachet','silk','herbs','hemp','cap','pot','oil','fish'].includes(job);
    record.remember('worker:'+id);
    reading=revisit?'book':'neighbour';
    draw(s.name+(stage?' 놀이마당':'의 손길')+' · 창작 대화',name,
      quotation(more?reply:voice)+paragraph(title,detail)+
      (revisit?quotation(reply):
        more?meta('봇짐 속 견문록에서 이 이야기를 다시 읽을 수 있어요.'):
        '')+
      group(
        ...(revisit?[action('book','견문록으로'),
         id===town.stop.id?action('walk.workplace','다시 만나기','vermilion'):action('return.'+id,s.name+'에서 다시 만나기','vermilion')]:
         [more?action('region','이 고을 이야기'):action('reply','한마디 더 듣기'),
          ...(stage?[action('rhythm','장단 청하기')]:trade?[action('browse',s.item+' 값 묻기')]:[action('walk.stall','장터 둘러보기')]),
          ...(job==='bongsan'?[action('lion','사자춤마당까지 걷기')]:[]),
          action('leave','인사하고 가기','vermilion')])
      )
    );
  }
  function talk(target, more = false) {
    if (!target) return;
    if(!dialog.open && target.art!=null){
      const figure=town.figures.find(f=>f.actor===target);
      const range=Math.hypot(target.x-player.x,target.z-player.z);
      if(figure&&range>.39&&range<7.7)meeting={figure,dialog,turn:0};
    }
    actor = target;
    if(target.kind==='exchange'){
      if(target!==town.exchange)return;
      const [name,hour,speaker,listener,first,reply]=target.words;
      draw(town.stop.name+(target.night?' · 밤마실':' · 골목의 이웃'),name,
        quotation(speaker+'　'+first)+quotation(listener+'　'+reply)+
        paragraph(hour,target.detail)+meta(target.night?'옛이야기와 민속에서 착안한 창작 설화입니다.':'생활 모습을 상상해 그린 창작 장면입니다.')+
        group(action('helpYard',target.action,'vermilion'),action('leave','잠시 지켜보기')));
      return;
    }
    if(town.history)return periodScroll('talk',target);
    const { art, name, kind, code } = actor;
    const s = town.stop;
    if(actor===town.worker)return artisan(s.id,more);
    reading = kind;
    if(kind==='mile')return mile(target.edge.index);
    if(kind==='local'){
      const {goal,greeting,last,near}=lanternWalk(town);
      draw(s.name+' · 등롱 길동무',name,
        quotation(near?last:greeting)+
        meta((near?'둘이서 마을길로 돌아갑니다.':goal.name+'까지 등롱을 따라 천천히 걷습니다.')+' 걸음을 직접 옮기면 동행이 끝납니다.')+
        group(action('escort',icon('walk')+(near?'함께 돌아가기':'등롱 따라 걷기'),'vermilion'),action('leave','혼자 걸을게요')));
      return;
    }
    if (kind === 'guide') {
      draw(
        local(),
        name,
        quotation(s.voice) +
          locationNote(s) +
          group(
            action('favourite','어디를 좋아하세요?','vermilion'),
            action('work', '하시는 일은요?'),
            action('walk.workplace', town.workplace.name),
            action('walk.stall', '장터 가는 길'),
            action('leave', '길 떠나기', 'vermilion')
          ),
        art
      );
    } else if(kind==='wayfarer'){
      const to=byId.get(actor.to);
      const [title,greeting,detail,reply]=wayStory(actor);
      draw(s.name+'에서 '+to.name+' 가는 길',name,quotation(more?reply:greeting)+
        paragraph(more?to.landmark:title,more?to.story:detail)+
        group(more?action('hike.'+to.id,to.name+'까지 걷기','vermilion'):action('reply',to.name+' 소식 묻기'),
          action('way.'+actor.road,roads[actor.road].name+' 이야기'),action('leave','인사하고 가기')),art);
    } else if(actor===town.runner) {
      const route=whereTo(actor,town);
      greet(town,actor,player,1.74);
      draw(s.name+' · '+route.label,actor.name,
        quotation(more?sampleLine(s.id):route.words)+
        paragraph(s.item,more?'산 물건은 봇짐에 담깁니다. 고을을 옮겨 다른 장꾼에게 팔 수도 있습니다.':'두 손에 받쳐 든 물건을 가까이에서 살펴보세요. 이 고을 장터와 같은 값에 거래합니다.')+
        group(...(!more?[action('reply','물건 이야기 듣기')]:[]),action('browse','장 보기','vermilion'),action('leave','인사하고 가기')));
    } else if (kind === 'neighbour') {
      if(actor.visits)greet(town,actor,player,1.74);
      const route=actor.visits?whereTo(actor,town):null;
      const court={
        8:['수문장의 하루','홍예 아래에 서면 안팎의 발소리가 다르게 울립니다.','궁문을 맡은 군사들은 때를 맞춰 교대하고 안팎으로 드나드는 사람을 살폈다. 궁궐의 군사와 이들을 지휘하는 수문장의 일은 임금과 조정을 지키는 일이었다.','근정전이 궁금하다면 세 문 너머의 돌다리를 건너시오.'],
        12:['내의원과 약재','손을 높이 들어 보게. 소맷자락에 약초 향이 밴 듯하네.','왕실에서 쓰는 약을 짓는 관청은 내의원이었다. 약재를 살피고 법에 따라 손질한 뒤 분량을 맞추어 약을 달였다.','물과 불도 약의 한 가지라네. 불을 지켜야 하니 잠시 실례하겠네.'],
        14:['화원의 화첩','두 기둥 사이에 보이는 산도 제 그림 속에 넣어야겠습니다.','도화서 화원은 궁중의 잔치와 행렬을 그렸다. 행사가 끝난 뒤에도 의궤에 남긴 그림을 통해 옷과 물건, 사람이 섰던 자리까지 살필 수 있다.','눈에 보이는 걸 다 채우고 나니 바람이 머물 자리가 없네요. 여기 한 칸을 비워야겠습니다.'],
        1:['경연','아침 강론을 마치고야 저 추녀에 앉은 새가 보인다네.','경연에서 왕과 신하는 유교 경전과 역사를 읽고 정치의 이치와 당대의 문제를 논의했다.','이론은 책에 있으나 살림살이는 골목마다 달리 적혀 있지.']
      };
      const [title, voice, detail, reply] = actor.lines ?? (actor.court?court[art]:null)??craft[art];
      draw(
        actor.venue??(actor.court?'경복궁의 사람들':route?s.name+' · '+route.label:s.name + ' 사람들'),
        name,
        quotation(more ? reply : route?.words??voice) +
          paragraph(title, detail) +
          group(
            ...(!s.epoch&&[5,7,12,15].includes(art)?[action('house.'+({5:'class',7:'forge',12:'herbs',15:'clay'})[art],'일터 안으로')]:[]),
            more ? action('region', '이 고을 이야기') : action('reply', '한마디 더 듣기'),
            action('leave', '인사하고 가기', 'vermilion')
          ),
        actor.job ? null : art
      );
    } else if (kind === 'note') {
      reading = '';
      note(code);
    } else if (kind === 'shop') market();
    else if (kind === 'myth') legend(art);
    else if (kind === 'guardian') guard();
    else if (kind === 'seat')
      draw(
        s.name + ' · 잠시 멈춤',
        name,
        quotation('찻잔을 두 손으로 감싸 쥐면 성급한 발걸음도 잠깐 쉬어 간다.') +
          '<p>바람이 길을 건너는 동안, 이 자리에서 차 한 잔과 함께 바라볼 풍경을 고릅니다.</p>' +
          group(
            action('tea.day', '한낮의 차'),
            action('tea.dusk', '노을 맞이'),
            action('tea.night', '달 구경'),
            action('tea', '차 한 모금', 'vermilion')
          ) +
          (target.ridge?group(action('leave','다시 길 떠나기')):
            group(action('house.porch','누마루로 들어가기'),action('note.oil', '호롱과 등잔')))
      );
    else if(kind==='launch'){
      const to=byId.get(target.edge.to);
      record.remember('way:'+target.edge.index);
      draw('팔도길 · 나루',to.name+' 가는 배',paragraph(target.edge.title,roads[target.edge.index].text)+
        quotation('배가 떠날 참이오. 물살이 순하니 뱃전에 앉아 산 구경이나 하시구려.')+
        group(action('hike.'+to.id,to.name+'행 배 타기','vermilion'),action('leave','좀 더 머물기'))+
        meta('삯은 받지 않습니다. 배 안에서 드래그하면 둘레를 볼 수 있어요.'));
    }else if(kind==='route'||kind==='crossroads')crossroads(target);
  }
  function mile(index,revisit=false){
    const stage=roads[index];
    if(!stage)return;
    const {a,b,name,text,kind,water}=stage;
    const edge=town.exits.find(q=>q.index===index);
    const from=edge?.reverse?b:a,to=edge?.reverse?a:b;
    const road=byId.get(from).name+'에서 '+byId.get(to).name+'까지';
    const destination=byId.get(edge?.to);
    record.remember('way:'+index);
    draw(road,name,quotation(text)+paragraph(...roadsideNotes[kind])+
      meta('고을 사이에 상상으로 그린 길입니다.')+
      group(
        ...(edge && town['ridge-'+edge.to] ? [
          action('toRidge.'+edge.to,icon('walk')+town['ridge-'+edge.to].name+' 걷기','vermilion')
        ]:[]),
        ...(edge&&!water?[
          action('toWay.'+edge.to,icon('walk')+'경치 좋은 곳까지 걷기','vermilion')
        ]:[]),
        ...(destination?[action('hike.'+destination.id,destination.name+'까지 '+(water?'배 타기':'걷기'),water?'vermilion':'')]:[]),
        ...(revisit&&!edge?[action('revisitWay.'+index,water?'나루 다시 찾기':'풍경 다시 찾기','vermilion')]:[]),
        revisit?action('book','견문록으로'):action('roads','다른 길 보기'),
        action('leave','여기 머물기')
      ));
  }
  function crossroads(target){
    const exits=town.exits.slice().sort((a,b)=>b.dir-a.dir);
    const signs=exits.map(e=>{
      const t=byId.get(e.to);
      const dir=e.dir===1?'왼쪽':e.dir===-1?'오른쪽':'곧장';
      return `<div class="two-roads"><button class="entry walking-sign" data-do="hike.${e.to}"><i>${dir}</i><b>${t.name}<small>${provinces[t.province].name} · ${e.water?'뱃길':'걷기'}</small></b><span>›</span></button>
        <button data-do="way.${e.index}">${icon('scroll')}${e.title}</button></div>`;
    });
    draw(town.stop.name+' · 마을 밖','팔도길',
      (target?.water?about('water'):'')+
      '<p>이정표를 마주 보고 갈 길을 고르세요. 고을 이름을 누르면 곧장 떠납니다. 길 이름을 누르면 중간에 만날 풍경을 읽을 수 있어요.</p>'+
      signs.join('')+
      meta('고을을 고르면 길을 따라 걷고 섬까지는 배를 탑니다. 직접 움직이면 걷기 안내가 멈춥니다.')+
      group(action('walk.road','갈림길로 바로 가기'),...(town.pass?[action('walk.pass',town.pass.name+' 구경')]:[]),action('map',icon('map')+'팔도 지도','vermilion'))+
      meta('고을 사이 거리와 방향을 유람에 맞게 재구성했습니다.'));
  }
  function light() {
    state.lamp = record.light();
    lantern.hidden = !state.lamp;
    refresh();
  }
  function visit(where) {
    const place = town[where];
    if(where==='bearer'||where==='runner'){
      const f=town.figures.find(f=>f.actor===place);
      // The bearer may be halfway around a bend when the bag is opened.
      const face=f.yaw;
      let point;
      for(const range of [2.83,2.11,1.52])for(const offset of [0,.86,-.86,1.7,-1.7,Math.PI]){
        point=approach(town,place,face+offset,range);
        if(pick(town,point,state.night,innerWidth,innerHeight)===place){
          teleport(point);
          if(where==='bearer'){
            place.patrol.wait=10.2;
            place.patrol.facing=Math.PI-point.yaw;
          }else greet(town,place,point,6.4);
          return;
        }
      }
      teleport(point);
      talk(place);
      return;
    }
    const p = town.places.find((p) => place.x === p.x && place.z === p.z);
    teleport(place.arrival??p?.arrival ?? approach(town, place));
  }
  function showTime(hour) {
    if (hour) $(`[data-hour="${hour}"]`)?.click();
  }
  function close() {
    meeting=null;
    if (dialog.open) dialog.close();
    refresh();
  }
  function mystify(kind) {
    close();
    if (kind === 'cloud') {
      stop();
      state.aloft = true;
      state.groundPitch = player.pitch;
      state.groundYaw = player.yaw;
      const target = town.stop.id === 'hanyang' ? { x: 0, z: -38 } : town.start;
      player.yaw = Math.atan2(target.x - player.x, player.z - target.z);
      player.pitch = -0.52;
      down.hidden = false;
    } else {
      if (kind === 'drum') audio.effect('drum');
      if (kind === 'fireflies') audio.effect('mallet', 0.82);
      if (kind === 'birds') audio.effect('magpie', 0.8);
      state.magic = { kind, elapsed: 0, yaw: player.yaw, x: actor.x, z: actor.z };
    }
    refresh();
  }
  function land() {
    if (state.aloft) {
      state.aloft = false;
      player.pitch = state.groundPitch;
      player.yaw = state.groundYaw;
      down.hidden = true;
      refresh();
    }
  }
  function perform(button) {
    if(town.history)return periodScroll(button.dataset.do);
    const [choice, id] = button.dataset.do.split('.');
    const s = town.stop;
    if(choice==='helpYard'&&actor&&actor===town.exchange){
      actor.helped=state.peopleTime;
      if(actor.sound==='chime')audio.chime(.53);
      else if(actor.sound)audio.effect(actor.sound,.64);
      if(actor.key==='porters')audio.effect('mallet',.35);
      if(actor.key==='lesson')audio.effect('paper',.5);
      close();refresh();return;
    }
    if (choice === 'leave') close();
    if (choice==='escort') {
      close();
      if(!startFollow())draw(s.name,actor.name,
        quotation('길이 좁군요. 저를 따라 큰길로 나서시겠어요?')+
        group(action('walk.bearer','가까이 가기','vermilion'),action('leave','여기 머물기')));
    }
    if (choice === 'continue') {close();nextOuting();}
    if (choice === 'outings') {close();openOutings();}
    if (choice === 'resume') {
      const pin=bookmark();
      if(pin){close();resume(pin.course.id,pin.index);}
    }
    if (choice === 'forget') {forget();bag(true);}
    if (choice === 'bag') bag();
    if (choice === 'book') journal();
    if (choice === 'poems') poems();
    if (choice === 'answer') guard(true);
    if (choice === 'note') note(id);
    if(choice==='house'){close();enterHouse(id);}
    if (choice === 'chime') audio.chime();
    if(choice==='lion' && s.id==='bongsan'){
      close();
      walkThere({name:handwork.bongsan[0],place:town.trail,parting:'앞발과 뒷발이 딴청을 피워도 고개는 한 번에 숙인다오.'});
    }
    if(choice==='salute' && s.id==='bongsan'){
      close();
      if($('#activity').checked)town.salute=state.peopleTime;
      audio.requestDrum();
    }
    if (choice === 'tale') legend(+id, true);
    if (choice === 'back') {
      if (previous === 'bag') bag();
      else if (previous === 'book') journal();
      else if (previous === 'shop') market();
      else close();
    }
    if (choice === 'lamp') {
      light();
      if (reading === 'bag') bag(true);
      else close();
    }
    if (choice === 'region' || choice === 'read') {
      const t = choice === 'read' ? byId.get(id) : s;
      draw(
        provinces[t.province].name + ' · 기행',
        t.name,
        locationNote(t) +
          quotation(t.voice) +
          group(
            choice === 'read' ? action('book', '견문록으로') : action('leave', '두루마리 접기'),
            t !== s ? action('go.' + id, '다시 찾아가기', 'vermilion') : action('walk.guide', '길동무 찾기')
          )
      );
    }
    if(choice==='favourite' && actor===town.guide){
      const {place,name,words}=favourite(town);
      draw(s.name+' · 좋아하는 곳',name,
        quotation(words)+group(
          action('goThere',icon('walk')+place.name+'까지 걷기','vermilion'),
          action('reply','다시 인사하기'),
          action('leave','여기 머물기')));
    }
    if(choice==='goThere' && actor===town.guide){
      const suggestion=favourite(town);
      close();
      walkThere(suggestion);
    }
    if (choice === 'reply') talk(actor, true);
    if (choice === 'again') artisan(id,false,true);
    if (choice === 'browse'&&(actor===town.worker||actor===town.runner))market();
    if (choice === 'rhythm'&&actor===town.worker){
      close();
      audio.requestDrum();
    }
    if (choice === 'return'){close();travel(id,'workplace');}
    if (choice === 'work') talk({ ...actor, kind: 'neighbour' });
    if (choice === 'buy' && record.buy(s.id)) {
      audio.effect('coin');
      market(`${s.item} 한 개를 샀습니다. −${s.price}냥`);
    }
    if (choice === 'sell' && record.sell(id, s.id)) {
      audio.effect('coin');
      const t = byId.get(id);
      market(`${t.item} 한 개를 팔았습니다. +${offer(t, s)}냥`);
    }
    if (choice === 'magic') mystify(id);
    if (choice === 'hour' || choice === 'tea') {
      close();
      showTime(id);
      if (choice === 'tea') {
        state.tea = true;
        audio.effect('tea', 0.83);
      }
    }
    if (choice === 'walk') {
      close();
      visit(id);
    }
    if(choice==='roads') crossroads();
    if(choice==='way'||choice==='rememberWay')mile(Number(id),choice==='rememberWay');
    if(choice==='revisitWay'){
      const edge=roads[Number(id)];
      close();
      travel(edge.a,edge.water?'road':'way-'+edge.b);
    }
    if(choice==='toRidge'){
      const place=town['ridge-'+id];
      if(place){
        close();
        walkThere({place,name:place.name,parting:'고개 너머로 길이 다시 만납니다. 발아래 풍경도 보세요.'});
      }
    }
    if(choice==='toWay'){
      const place=town['way-'+id],to=byId.get(id);
      if(place&&to){
        close();
        walkThere({place,name:place.name,parting:'여기서 '+to.name+'까지 길이 이어집니다. 잠시 쉬어 가세요.'});
      }
    }
    if(choice==='hike'){
      close();
      guided(id);
    }
    if (choice === 'go') {
      close();
      travel(id);
    }
    if (choice === 'map') {
      close();
      $('#atlas').click();
    }
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      close();
      return;
    }
    const b = e.target.closest('[data-do]');
    if (b) perform(b);
  };
  dialog.querySelector('.close').onclick = close;
  dialog.addEventListener('close', () => {
    if(!dialog.open)meeting=null;
    if (!$('dialog[open]')) $('#view').focus({ preventScroll: true });
    refresh();
  });
  $('#bag').onclick = () => bag();
  lantern.hidden = !state.lamp;
  lantern.onclick = light;
  down.onclick = land;
  suggestion.onclick = () => talk(nearby);
  function update() {
    const selected =
      state.sailing || state.aloft || state.altitude > 0.5 || town.salute != null
        ? null
        : pick(town, player, state.night, innerWidth, innerHeight);
    if (selected === nearby) return;
    nearby = selected;
    suggestion.hidden = !nearby;
    if (!nearby) return;
    suggestion.querySelector('use').setAttribute('href', '#' + (symbols[nearby.kind] || 'speech'));
    suggestion.querySelector('span').textContent = nearby.name + ' · ' + (town.history&&nearby.kind==='shop'?'일터 보기':labels[nearby.kind]);
  }
  return {
    update,
    meetRunner:()=>visit('runner'),
    exhibit(title,visit,text,next){
      reading='exhibit';
      draw(title+' · '+byId.get(visit.id).name,visit.label,
        '<p class="lookout">'+visit.look+'</p><p>'+text+'</p>'+
        group(next?action('continue',icon('walk')+next.label+'까지 걷기','vermilion'):action('outings','다른 유람길 보기'),
          action('leave','더 둘러보기')));
    },
    light,
    land,
    close,
    bag,
    get speaker(){return dialog.open?meeting:null;},
    get open() {
      return dialog.open;
    },
    interact(x, y) {
      if(state.sailing)return;
      if (state.aloft) return land();
      const a = x == null ? nearby : pick(town, player, state.night, innerWidth, innerHeight, { x, y });
      talk(a);
    }
  };
}
