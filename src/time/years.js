import { validYear, dateLabel, periodAt, hanOwner, nearestRecord, recordYears } from './calendar.js';
import { journeys, locations, chronicle } from './register.js';

const eraNames = [
  '고조선과 위만조선',
  '부여·고구려와 삼한',
  '삼국과 가야',
  '나당전쟁 뒤와 남북국',
  '후삼국과 발해 말기',
  '고려',
  '조선 전기와 전란',
  '조선 후기',
  '개항기와 대한제국',
  '일제강점기'
];
const stories = [
  [
    '고조선 · 연',
    '강가에 곡식을 갈고 저장하는 집들이 모여 있다. 요동과 서북 지역에 걸친 고조선의 중심지와 범위에는 여러 설이 있다.',
    '강 안개 낮게 지고/이삭 끝에 해가 뜬다'
  ],
  [
    '위만조선 · 한',
    '위만조선은 한과 남쪽 집단 사이의 교역에 관여했다. 아직 한 군현이 들어서기 전이다.',
    '낯선 말 건너오는 고개/봇짐 안에 먼 들판이 든다'
  ],
  [
    '여러 나라와 삼한',
    '부여와 고구려가 북쪽에, 옥저와 동예가 동쪽에 있었다. 위의 낙랑·대방군, 마한·진한·변한의 여러 소국도 각자의 길을 냈다.',
    '말발굽은 북으로/쇠를 실은 배는 바다로'
  ],
  [
    '백제 · 고구려 · 신라 · 가야',
    '한강 하류 한성은 백제의 중심이었다. 지난해 평양 방면까지 갔던 백제군은 돌아왔다. 고구려의 도읍은 아직 국내성이다.',
    '한강 물이 불어/토성 아래 배를 띄운다'
  ],
  [
    '고구려 · 백제 · 신라 · 가야',
    '475년 고구려가 한성을 함락했다. 백제의 도읍은 금강변 웅진으로 옮겨 갔다. 평양은 427년부터 고구려의 수도였다.',
    null
  ],
  [
    '백제와 신라의 한강',
    '551년 백제와 신라가 고구려를 밀어냈다. 백제가 하류를 되찾고 신라가 상류로 진출했다는 해석을 따랐다. 6군·10군의 정확한 위치는 전하지 않는다.',
    '물은 두 나라를 지나/한 줄기 노을로 흐르네'
  ],
  [
    '신라의 한강 · 백제 · 가야',
    '553년 신라가 한강 하류까지 차지해 신주를 두었다. 이듬해 관산성에서 백제 성왕이 전사했다. 사비는 여전히 백제의 도읍이고 대가야도 존속한다.',
    null
  ],
  [
    '신라 · 당과 옛 고구려 땅',
    '백제와 고구려가 차례로 멸망했다. 676년 기벌포에서 신라가 당군을 물리쳤다. 북방의 여러 세력은 여전히 움직이고 있었다.',
    null
  ],
  [
    '신라와 발해',
    '북쪽 발해의 수도는 상경 용천부다. 남쪽 신라의 왕경에 사찰이 늘고, 완도에는 828년 장보고가 세운 청해진이 있었다.',
    '절집 종이 그치자/바다가 먼 돛을 펼친다'
  ],
  [
    '태봉 · 후백제 · 신라 · 발해',
    '궁예는 철원을 도읍으로 삼고 국호를 태봉으로 바꾸었다. 완산주의 후백제와 금성의 신라, 북방의 발해가 함께 있던 때다.',
    '고개마다 다른 소식/한 달빛이 지붕을 잇네'
  ],
  [
    '고려 · 후백제 · 신라',
    '고려는 918년에 세워지고 이듬해 송악으로 도읍을 옮겼다. 926년 발해가 멸망했고, 고창 전투 뒤 남쪽에서는 고려가 우세해졌다.',
    '나루터 묶인 짐에/먼 고을 흙이 묻었다'
  ],
  [
    '고려 · 금 · 요 · 송',
    '송의 사신 서긍이 고려에 왔던 해다. 개경과 예성강 포구, 강진 가마터에서 비색 청자가 오간 사연을 살핀다.',
    '먼 바다 건너온 빛/찻잔 하나에 고였다'
  ],
  [
    '고려 · 몽골 침입기',
    '몽골 침입으로 고려 조정은 1232년 강화로 옮겼다. 대장경을 다시 새기던 시절이다. 판각 작업은 여러 곳에 걸쳐 이루어졌다.',
    null
  ],
  [
    '고려 · 명과 북원',
    '1356년 고려는 쌍성총관부 일대를 되찾았다. 청주 흥덕사에서는 금속활자로 직지를 인쇄했다. 그보다 앞서 고려에서 이미 금속활자를 썼다.',
    '먹 한 방울 번지니/어제의 말 오늘도 들리네'
  ],
  [
    '조선 · 세종',
    '훈민정음이 반포된 가을이다. 두만강 쪽에는 회령 등 다섯 거점이 섰다. 부령이 더해져 여섯 진을 이루는 때는 1449년이다.',
    '창호에 내린 볕/글자마다 길이 열린다'
  ],
  [
    '조선 · 선조',
    '한양 궁궐과 남쪽 읍성에 사람들이 오간다. 동래의 부산포는 일본과 물건을 교환하는 창구였다. 수원은 아직 옛 읍치에 있다.',
    '등짐에 기운 해/먼 성문이 먼저 붉다'
  ],
  [
    '조선 · 왜란 이후',
    '1592년 경복궁이 불타고 1593년 한양을 수복했다. 1597년 남원성이 함락되었다. 전쟁이 끝나고도 여러 고을의 살림은 더디게 돌아왔다.',
    null
  ],
  [
    '조선 · 정조',
    '1789년 팔달산 아래로 옮겨 간 수원에 화성이 완성되었다. 정조의 을묘년 행차는 지난해 일이다. 한양의 경복궁은 여전히 빈터다.',
    '일곱 물문 그림자/한 줄기 저녁에 흐른다'
  ],
  [
    '조선 · 고종',
    '1865년에 시작한 경복궁 중건이 결실을 보았다. 건청궁이 들어서기 전이다. 1860년 이후 두만강 하류 너머로 러시아와도 국경을 맞댔다.',
    '빈터에 다시 선 기둥/나무 향에 새 저녁이 온다'
  ],
  [
    '조선 · 개항기',
    '부산·원산·제물포가 차례로 열렸다. 한양 건청궁 일대에 전등이 켜졌다. 골목 안의 밤은 여전히 등잔과 호롱에 의지했다.',
    '물결에 뜨는 불빛/하나 둘 밤이 피어난다'
  ],
  [
    '대한제국',
    '1897년 대한제국이 선포되었다. 1899년 한성 전차와 제물포~노량진 철도가 개통되고 이듬해 경인선이 한강을 건너 남대문 쪽으로 이어졌다.',
    '전차의 종 한 번/늦가을 잎이 따라간다'
  ],
  [
    '일제강점기 · 3월 1일',
    '1910년 강제병합 뒤 식민 통치가 이어졌다. 오늘 경성·평양 등지에서 독립선언과 만세운동이 일어났다. 탄압 속에서도 시위는 전국으로 번져 갔다.',
    null
  ],
  [
    '일제강점기 · 1935년',
    '1926년 조선총독부 청사가 경복궁을 가로막았다. 도시의 상업과 교통이 커지는 동안 조선 사람들은 차별과 검열을 겪었다. 북쪽에는 일제가 세운 만주국이 있었다.',
    null
  ],
  [
    '일제강점기 · 전시 동원',
    '일제는 전쟁에 사람과 물자를 강제로 동원했다. 징병제 시행과 노무동원 확대, 공출과 배급은 각지의 가정과 일터에 깊은 상처를 남겼다.',
    null
  ]
];

export const placeIndex = new Map(
  locations.map(([key, label, path, lon, lat], i) => [key, { key, label, path, lon, lat, number: i + 1 }])
);
export const epochs = journeys.map(([year, period, date, title, entries, ref], index) => {
  const [nation, history, poem] = stories[index];
  const era = eraNames[period.charCodeAt(0) - 65];
  return { year, period, date, title, entries, ref, index, nation, history, poem, era };
});
export const dates = new Map(epochs.map((e) => [e.year, e]));
export const events = chronicle.map(
  ([when, area, name, mode, detail, years, certainty, refs, lon, lat], i) => ({
    id: i + 1,
    when,
    area,
    name,
    mode,
    detail,
    years,
    certainty,
    refs,
    lon,
    lat
  })
);
function nameAt(key, y) {
  switch (key) {
    case 'han':
      return y === 372 ? '한성' : y === 476 ? '옛 한성' : '한강 나루';
    case 'seoul':
      return y >= 1910 ? '경성' : y === 1900 ? '한성' : '한양';
    case 'pyongyang':
      return y < 0 ? '대동강가' : y > 930 && y < 1392 ? '서경' : '평양';
    case 'gyeongju':
      return y < 676 ? '월성' : y < 900 ? '서라벌' : '금성';
    case 'gaeseong':
      return '개경';
    case 'jeonju':
      return y < 936 ? '완산주' : '전주';
    case 'busan':
      return y < 1796 ? '동래' : y < 1887 ? '초량 왜관' : '부산항';
    case 'suwon':
      return y < 1789 ? '옛 수원' : '수원 화성';
    case 'gongju':
      return '웅진';
    case 'sanggyeong':
      return '상경 용천부';
    case 'gimhae':
      return y === 250 ? '구야국' : '금관가야';
    case 'ganghwa':
      return '강도';
    case 'jemulpo':
      return y >= 1910 ? '인천항' : '제물포';
    case 'wonsan':
      return y < 1880 ? '덕원 해안' : '원산항';
    case 'songhua':
      return '부여 강가';
    case 'goryeong':
      return '대가야';
    case 'wando':
      return '청해진';
    case 'andong':
      return '고창';
    case 'cheorwon':
      return '철원경';
    default:
      return placeIndex.get(key).label;
  }
}
export const chapters = epochs.flatMap((epoch) =>
  epoch.entries.map(([key, scene], i) => {
    const p = placeIndex.get(key),
      year = epoch.year;
    const name = nameAt(key, year);
    const shifted = (key === 'suwon' && year < 1789) || (key === 'busan' && year < 1796);
    return {
      ...p,
      name,
      scene,
      epoch,
      year,
      shifted,
      first: !i,
      id: 'time/' + year + '/' + key,
      province: 0,
      theme: 'history',
      landmark: epoch.title,
      ...(shifted ? (key === 'suwon' ? { lat: 37.207, lon: 126.989 } : { lon: 129.09, lat: 35.2 }) : {})
    };
  })
);
export const lookup = new Map(chapters.map((c) => [c.id, c]));
export const related = (k) => chapters.filter((c) => c.key === k);
export const yearText = (y) => dateLabel(y) + (y <= 250 ? '경' : '');

// Cache only the recently used folios. Dial motion never loads a 3D scene.
// The chosen civil year travels with the visitor. modelYear indexes props,
// architecture and walking routes shared with one of the researched scenes.
function streetStory(key,y) {
  if(key==='busan'&&y===1591)return '장날, 붉은 천을 내건 주막에서 연이와 덕배를 만난다.';
  if(key==='busan'&&y===1592)return '동래성에서 피란 골목으로 이어지는 주막 앞길을 걷는다.';
  if(key==='seoul')return ({
    1395:'경복궁을 짓는 장인들이 기둥 사이로 들보를 올린다.',
    1592:'궁터와 장터 사이, 피란길에 오른 사람들과 마주친다.',
    1795:'을묘년 행차의 가마와 기수들이 한양을 나선다.',
    1865:'목수와 석수가 경복궁을 다시 짓는다.',
    1866:'무너진 궁터 위에 새 들보를 올린다.',
    1899:'종로에 처음 전차가 다니던 풍경을 본다.'
  })[y];
}
const recent = new Map();
function available(y, key) {
  switch (key) {
    case 'gungnae':
      return y >= 3;
    case 'goryeong':
      return y < 562;
    case 'sanggyeong':
      return y >= 756 && y < 926;
    case 'wando':
      return y >= 828 && y < 851;
    case 'cheorwon':
      return y >= 905;
    case 'andong':
      return y >= 930;
    case 'hoeryeong':
      return y >= 1434;
    case 'suwon':
      return y < 1789 || y >= 1794;
    default:
      return true;
  }
}
export function stopsIn(y) {
  if (!validYear(y)) return [];
  if (recent.has(y)) return recent.get(y);
  const [, eraYear, era] = periodAt(y);
  const base = dates.get(eraYear);
  let list = base.entries
    .filter(([k]) => available(y, k))
    .map(([k]) => {
      // Before the seat moved, use the old market and the inland coordinates.
      const model = k === 'suwon' && y < 1789 && eraYear === 1796 ? 1600 : eraYear;
      return lookup.get('time/' + model + '/' + k);
    });
  if (y !== eraYear) {
    const note = events[recordYears.get(y) - 1];
    const owner = hanOwner(y);
    const ref = note ?? events[nearestRecord(y) - 1];
    const epoch = {
      ...base,
      year: y,
      era,
      nation: era,
      date: dateLabel(y),
      title: note?.name ?? era,
      history:
        (owner ? '한강 하류 일대의 주된 세력은 ' + owner + '였다. ' : '') +
        ref.when +
        ' 기록 · ' +
        ref.detail,
      entries: list.map((p) => [p.key, p.path])
    };
    list = list.map((p, i) => {
      const { key, year: modelYear } = p;
      let name = p.name;
      if (key === 'han' && y < 250) name = '한강가';
      if (key === 'suwon' && y < 1796 && y >= 1794) name = '수원';
      if (key === 'wonsan' && y >= 1880) name = '원산항';
      if (key === 'busan' && y < 1678 && modelYear === 1796) name = '부산포';
      if (key === 'seoul' && y >= 1897 && y < 1910) name = '한성';
      if (key === 'sabi' && y >= 660) name = '옛 사비';
      return {
        ...p,
        name,
        year: y,
        modelYear,
        epoch,
        first: !i,
        scene: streetStory(key,y)??p.path,
        id: 'time/' + y + '/' + key,
        landmark: yearText(modelYear) + ' 풍경을 바탕으로 그린 거리'
      };
    });
  }
  if (recent.size >= 32) recent.delete(recent.keys().next().value);
  recent.set(y, list);
  return list;
}
export function at(y, k, phase) {
  const list = stopsIn(Number(y));
  const stop = k == null ? list[0] : list.find((p) => p.key === k);
  if (!phase) return stop;
  if (stop?.key !== 'busan' || stop.year !== 1592 || !['warning','ash'].includes(phase)) return;
  const scene=phase==='warning'?'동래성 전투 전, 붉은 천 주막에서 급보를 듣는다.':'함락 뒤 주막에 남은 사발 조각을 본다.';
  return {...stop, phase, scene, id:stop.id+'/'+phase, landmark:'1592년 음력 4월 동래성 '+(phase==='warning'?'전투 전':'함락 뒤')};
}
export function fromAnchor(hash) {
  const [, year, key, phase] = /^#time\/(-?\d{1,4})(?:\/([a-z]+)(?:\/(warning|ash))?)?$/.exec(hash) ?? [];
  return at(year, key, phase);
}
// Only neighbours with a plausible shared overland route have a walkable pass.
const links = [
  ['gaeseong', 'byeokrando', [1123]],
  ['seoul', 'suwon', [1590, 1600, 1796, 1867]],
  ['seoul', 'jemulpo', [1887, 1900, 1935]],
  ['han', 'gongju', [476]],
  ['han', 'chungju', [552, 554]],
  ['sabi', 'gyeongju', [676]],
  ['jeonju', 'gyeongju', [915, 930]],
  ['pyongyang', 'gaeseong', [1123, 1377]],
  ['gyeongju', 'gimhae', [372]],
  ['busan', 'jeonju', [1935, 1944]],
  ['busan', 'namwon', [1590, 1600]]
];
export function roadsFrom(stop) {
  const { year, key } = stop;
  return links
    .filter(([a, b, years]) => years.includes(stop.modelYear ?? year) && (key === a || key === b))
    .map(([a, b]) => {
      const to = at(year, key === a ? b : a);
      return { to, side: key === a ? 1 : -1 };
    })
    .filter((path) => path.to);
}
