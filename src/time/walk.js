import { yearText, events, at, related } from './years.js';
import { citations } from './citations.js';
import { site } from './sites.js';
const sessions = new Map();
// Years have separate pouches. Only validated place keys are persisted.
export function purse(year, change, place) {
  const key = 'sigong-pouch-' + year;
  let p = sessions.get(year);
  const coins = year >= 1678;
  const cost = (year >= 1592 && year <= 1598) || [1627,1636,1637].includes(year) ? 2 : 1;
  const balance=()=>Math.max(0,3-p.items.length*cost);
  if (!p) {
    p = { items: [], coins };
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved))
        p.items = saved.filter((k) => typeof k === 'string' && at(year, k)?.key === k).slice(0, 3);
    } catch {}
    sessions.set(year, p);
  }
  if (year < 1910) {
    if (change === 'get' && at(year, place)?.key === place && balance() >= cost) p.items.push(place);
    if (change === 'give' && Number.isInteger(place) && p.items[place]) p.items.splice(place, 1);
    if (change === 'get' || change === 'give')
      try {
        localStorage.setItem(key, JSON.stringify(p.items));
      } catch {}
  }
  return { items: p.items.slice(), coins, cost, balance: balance() };
}
const crafts = {
  grain: ['곡식 고르기', '손바닥에 한 줌 얹고 흔들면 가벼운 쭉정이가 위로 떠오릅니다.'],
  stone: [
    '돌 맞춰 보기',
    '넓은 면을 아래로 놓고 틈새에 작은 돌을 끼우니 손끝에 전해지던 흔들림이 잦아듭니다.'
  ],
  wood: ['나뭇결 살피기', '널의 좁은 면을 들여다보면 여러 해 자란 나이테가 겹쳐 있습니다.'],
  raft: [
    '매듭 매기',
    '밧줄 한쪽을 두 번 돌리고 끝을 고리 안으로 넣어 당깁니다. 배가 출렁이자 밧줄이 팽팽해집니다.'
  ],
  mask: ['탈 깎기', '볼을 살짝 파내고 입꼬리를 올리니 보는 각도에 따라 웃는 표정이 달라집니다.'],
  paper: [
    '종이 뜨기',
    '물을 머금은 발을 앞뒤로 살짝 흔들어 올립니다. 닥섬유가 얇고 고르게 얽혀 한 장이 됩니다.'
  ],
  ledger: [
    '짐표 대조하기',
    '묶음마다 남긴 표식과 장부의 획을 하나씩 짚어 봅니다. 희미한 마지막 획까지 수가 맞습니다.'
  ],
  print: ['경판 감싸기', '글자가 상하지 않도록 면을 띄우고 두 귀퉁이를 부드러운 천으로 덮습니다.'],
  type: [
    '활자 골라 찍기',
    '거울에 비친 듯 뒤집힌 활자를 놓고 먹을 묻혀 종이 등을 문지릅니다. 종이를 들면 글자가 바르게 보입니다.'
  ],
  silk: ['비단 펴기', '그늘에서는 짙던 실이 햇빛을 비스듬히 받으니 은빛으로 반짝입니다.'],
  hemp: ['끈 꼬기', '잘게 나눈 섬유를 비벼 두 가닥으로 꼰 뒤 서로 반대 방향으로 감아 하나로 잇습니다.'],
  pot: ['그릇 살피기', '빛이 잘 드는 쪽으로 돌리자 굽에 남은 모래 자국과 그릇 안쪽 손끝의 결이 보입니다.']
};
export function scrolls({
  town,
  draw,
  paragraph,
  group,
  action,
  quotation,
  meta,
  close,
  audio,
  travel,
  teleport
}) {
  let person;
  return function open(cmd, target) {
    const { stop, site: local } = town,
      { epoch, year, key } = stop;
    const [what, id] = cmd.split('.');
    if (what === 'talk') person = target;
    if (what === 'bag') person = null;
    if (what === 'leave') return close();
    if (what === 'map') {
      close();
      return document.querySelector('#atlas').click();
    }
    if (what === 'inn' && town.inn) {
      const next=at(+id,'busan',cmd.split('.')[2]||undefined);
      if(next){close();if(next.id!==stop.id)travel(next);else teleport(town.inn.arrival);}
      return;
    }
    if (what === 'witness' && town.inn) {
      close();
      document.querySelector('#currentField').click();
      return;
    }
    if (what === 'road') {
      close();
      return teleport(person.route.gate.arrival);
    }
    if (what === 'change') {
      close();
      return travel(at(+id, key));
    }
    if (what === 'worksite') {
      close();
      return teleport(town.places.find((p) => p.name === '이웃의 일터').arrival);
    }
    const s = yearText(year) + ' · ' + stop.name;
    const { goods, job } = local;
    const workshop = person?.kind === 'shop';
    const quiet = year >= 1910 || (!!town.inn&&year===1592);
    const [task, done] = crafts[['goryeong', 'gangjin', 'gyeongju'].includes(key) ? 'pot' : job] ?? [];
    const end = group(action('map', '시대 지도'), action('leave', '두루마리 접기'));
    const change = related(key).filter((c) => c.year !== year);
    const pouch = purse(year, what, what === 'give' ? +id : key);
    const remaining = (pouch.coins ? '엽전 ' : '바꿀 천 ') + pouch.balance + (pouch.coins ? ' 닢' : ' 묶음');
    let content = '';
    if (person?.route) {
      content =
        paragraph(
          '고갯길',
          person.route.to.name +
            '까지 이어지는 길입니다. 고개를 넘어 곧장 걸어가세요. 실제 거리는 짧게 줄였습니다.'
        ) + group(action('road', '길을 향해 서기', 'vermilion'));
    } else if (what === 'epilogue') {
      const last = events.at(-1);
      return draw(
        '1945년 8월 15일',
        '해방 소식',
        paragraph('길의 끝에서', last.detail) + '<div class="refs">' + citations(last.refs) + '</div>' + end
      );
    } else {
      if (person?.line) content += quotation(person.line);
      content += paragraph(person?.thread ? town.inn.title : person?.body ? person.name : local.title, person?.body ?? local.body);
      if(town.inn && (!person || person.thread || person.kind==='guide')) {
        content+=meta('연이와 덕배는 창작 인물입니다. 같은 주막에서 두 사람을 다시 만나 보세요.');
        content+='<h3>붉은 천 주막의 다섯 때</h3>'+group(...town.inn.timeline.map(([when,phase,label])=>
          action('inn.'+when+'.'+phase,when+'년 '+label,when===year && (stop.phase??'')===phase?'vermilion':'')
        ));
        if(year===1592)content+=group(action('witness','동래성 전투 현장에 서기'));
      }
      if (!person || person.kind === 'guide' || person.kind === 'note') {
        if (stop.modelYear) content += meta(stop.landmark + '입니다.');
        content += paragraph(epoch.title, epoch.history);
      }
      if (what === 'try' && task) {
        content += paragraph(task, done);
        audio.effect(['stone', 'wood', 'mask'].includes(job) ? 'mallet' : 'paper', 0.62);
      }
      if (workshop || person?.kind === 'guide' || !person) {
        if (workshop && task && !quiet) content += group(action('try', task, 'vermilion'));
        if (!workshop) content += group(action('worksite', '이웃의 일터로 가기', 'vermilion'));
        if (!quiet && (workshop || !person)) {
          if (what === 'get' || what === 'give') audio.effect(pouch.coins ? 'coin' : 'paper', 0.69);
          content += paragraph(
            '이 시대의 봇짐',
            remaining +
              ' · ' +
              (pouch.items.length
                ? pouch.items.map((k) => site(at(year, k)).goods).join(' · ')
                : '아직 담은 물건이 없습니다.')
          );
          if (workshop)
            content += group(
              action(
                'get',
                pouch.coins ? goods + ' 한 닢에 사기' : (pouch.cost===2?'천 두 묶음으로 ':'천으로 ') + goods + ' 받기',
                '',
                pouch.balance < pouch.cost
              ),
              ...pouch.items.map((k, i) =>
                action('give.' + i, site(at(year, k)).goods + (pouch.coins ? ' 한 닢에 팔기' : ' 돌려주기'))
              )
            );
          if(pouch.cost===2)content+=meta('전란으로 물자가 귀해졌어요. 물건 하나에 천 두 묶음을 쓰며, 돌려주면 되찾습니다. 실제 시세와는 차이가 있습니다.');
          content += meta('이 해의 산책에서만 쓰는 체험용 수량입니다. 시대를 바꿔도 따로 간직합니다.');
        }
      }
      if (year === 1919)
        content += meta('거리의 만세 행렬은 낮과 해질녘에 만날 수 있습니다. 풍경에서 낮을 골라 보세요.');
      if (year === 1944) content += group(action('epilogue', '1945년 8월 15일 · 맺음', 'vermilion'));
      if (change.length && (!person || person.kind === 'guide' || person.kind === 'note')) {
        content +=
          '<h3>같은 장소의 다른 해</h3>' +
          group(
            ...change.map((c) =>
              action('change.' + c.year, yearText(c.year) + (stop.shifted !== c.shifted ? ' · 새 위치' : ''))
            )
          );
      }
      content +=
        '<details class="evidence"><summary>참고 자료와 재구성</summary>' +
        meta('인물과 대화는 창작이며 지형과 건물 배치는 산책에 맞게 줄였습니다.') +
        '<div class="refs">' +
        citations([epoch.ref, local.ref]) +
        '</div></details>';
    }
    draw(s, person?.name ?? '시공유람 · 길수첩', content + end, null, ['get', 'give'].includes(what));
  };
}
