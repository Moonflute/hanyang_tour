// Miniatures inspired by the motifs in the existing folk paintings.
// Locations, actions and dialogue are original scenes for the evening walk.
import { byTown } from '../world/connections.js';
import { byId } from '../world/gazetteer.js';
import { onPath } from '../world/traveller.js';
import { lookout } from '../world/workshop.js';
import { directionAt } from '../audio.js';
import { performanceAt } from './moonlight.js';

export const tales = [
  {
    id: 'pyeongchang',
    key: 'brothers',
    to: 'gangneung',
    d: 34.05,
    name: '도깨비 형제',
    where: '돌계단 능선',
    title: '돌탑에 웬 송편이',
    voices: ['큰깨비', '작은깨비'],
    verse: [
      '돌 하나 얹고 소원을 비는 거야.',
      '그래서 송편 한 접시 빌었지.',
      '아니, 돌탑에 송편을 쌓으면 어떡해!',
      '네 소원은 내가 들어 줄게. 입 벌려 봐.'
    ],
    action: '송편 하나 보태기',
    answer: '이만하면 달도 한 접시 얻어먹겠지?',
    detail:
      '길가의 돌탑에 작은 돌 하나를 보태며 무사히 고개를 넘게 해 달라 빌곤 했어요. 먹을 것을 내는 도깨비방망이 이야기를 그 풍경에 겹쳤어요.',
    sound: 'mallet'
  },
  {
    id: 'yangju',
    key: 'whiskers',
    to: 'hanyang',
    d: 38.82,
    name: '솔숲 차 모임',
    where: '솔향기 쉼터',
    title: '수염에 걸린 찻잎',
    voices: ['산신령', '범'],
    verse: [
      '어디 보자. 솔잎차가 잘 우러났나?',
      '어르신, 수염도 함께 우러나겠어요.',
      '그러는 자네 코엔 찻잎이 왜 붙어 있나?',
      '킁, 향기가 먼저 마중 나왔지요.'
    ],
    action: '한 잔 더 따르기',
    answer: '한 잔은 길손께, 한 잔은 내 코에!',
    detail:
      '산신도에는 흰 수염의 산신과 곁을 지키는 호랑이가 자주 등장해요. 민화 속 호랑이와 까치도 솔숲 찻자리에 불러 보았어요.',
    sound: 'tea'
  },
  {
    id: 'geumgang',
    key: 'pearl',
    to: 'wonsan',
    d: 37.15,
    name: '아기 이무기',
    where: '물소리 벼랑길',
    title: '구슬을 품은 구름',
    voices: ['아기 이무기', '골짜기 메아리'],
    verse: ['내 여의주 못 봤니?', '봤니⋯ 봤니⋯', '히잉, 구름이 물어 가 버렸어.', '네 코 위에⋯ 코 위에⋯'],
    action: '구름을 살살 불기',
    answer: '찾았다! 한 바퀴 태워 줄까, 구슬아?',
    detail:
      '옛이야기 속 이무기는 오랜 세월을 기다려 용이 되기도 해요. 물안개 낀 골짜기에서 갓 구름 타는 법을 배운 작은 이무기를 상상했어요.',
    sound: 'chime'
  },
  {
    id: 'hanyang',
    key: 'cranes',
    at: [8.2, -42.7],
    eye: [4.13, -43.18],
    name: '도사 전우치',
    where: '개천 북쪽',
    title: '종이학이 건넌 개천',
    voices: ['전우치', '종이학'],
    verse: [
      '이 편지 좀 건너편까지 전해 다오.',
      '종이 한 장에 날개부터 달아야죠.',
      '이렇게 접으면 되겠느냐?',
      '어머, 도사님. 답장도 벌써 날아와요.'
    ],
    action: '학의 날개 펴 주기',
    answer: '종이 한 장 접었는데 온 하늘이 편지로구나.',
    detail:
      '《전우치전》 속 도사는 그림을 살아 움직이게 하는 등 갖가지 도술을 부려요. 이번에는 개천가에서 접은 종이학이 그의 심부름을 갑니다.',
    sound: 'paper'
  },
  {
    id: 'gyeongju',
    key: 'rabbit',
    at: [0.46, -3.71],
    eye: [0.38, 0.23],
    name: '달토끼',
    where: '첨성대 앞',
    title: '별가루 묻힌 달떡',
    voices: ['달토끼', '막내 토끼'],
    verse: [
      '떡메를 칠 때마다 별이 하나씩 내려오네.',
      '형님, 별가루가 코에 묻었어요.',
      '그럼 반죽에 묻은 건 뭘까?',
      '어젯밤 보름달이요! 반만 잘라 주세요.'
    ],
    action: '떡메 한 번 찧기',
    answer: '한입 베어 물면 내일은 반달이겠네.',
    detail:
      '보름달의 얼룩을 절구질하는 토끼로 보던 상상에서 가져왔어요. 별을 살피던 첨성대 앞에 두 토끼가 잠시 내려왔습니다.',
    sound: 'mallet'
  },
  {
    id: 'bongsan',
    key: 'posts',
    at: [0, 29.45],
    eye: [0, 25.27],
    name: '꼬마 장승',
    where: '고을 어귀',
    title: '길을 바꾼 두 장승',
    voices: ['천하대장군', '지하여장군'],
    verse: [
      '나는 왼쪽 길을 지키지.',
      '이쪽에서 보면 오른쪽인데?',
      '그럼 자리를 바꿔 서 볼까?',
      '어라, 그래도 우린 마주 보고 있네.'
    ],
    action: '봉산 장단 맞추기',
    answer: '먼 길도 한 장단이면 바로 이웃이네!',
    detail:
      '마을 어귀에서 길을 알려 주고 안녕을 빌던 장승이에요. 봉산의 탈춤 소리에 장승 둘이 작은 몸으로 걸어 나와 어깨춤을 춥니다.',
    sound: 'drum'
  }
];

const places = new Map(tales.map((s) => [s.id, s]));
export const taleByKey = new Map(tales.map((s) => [s.key, s]));

export function nightLocation(town) {
  const story = places.get(town.stop.id);
  if (!story || town.nightWalk) return;
  const { id, to, d, at, eye, key, title, where, name, voices, verse } = story;
  const edge = to && byTown.get(id).find((e) => e.to === to);
  const site = edge ? onPath(edge, d, true) : { x: at[0], z: at[1] };
  const view = edge ? onPath(edge, d - 4.05, true) : { x: eye[0], z: eye[1] };
  const height = town.elevation(site) + (key === 'rabbit' ? 0.88 : key === 'pearl' ? 1.28 : 1.06);
  const pitch = Math.atan2(
    height - town.elevation(view) - 1.605,
    Math.hypot(view.x - site.x, view.z - site.z)
  );
  const point = lookout(view.x, view.z, site.x, site.z, pitch);
  town.nightWalk = {
    ...story,
    x: site.x,
    z: site.z,
    point,
    arrival: point,
    kind: 'exchange',
    night: true,
    words: [title, byId.get(id).name + ' · ' + where, ...voices, ...verse],
    name,
    light: [site.x, height, site.z, 0.29]
  };
  town['night-' + key] = town.nightWalk;
}

// A single local troupe. No timers survive leaving a village or changing
// the hour. The ending holds a still tableau for anyone who stops to read.
export function moonwalk(scene, town, player, state, audio, other) {
  const site = town.nightWalk;
  if (!site) return;
  const dist = Math.hypot(player.x - site.x, player.z - site.z);
  const now = state.peopleTime ?? 0;
  if (!(state.night >= 0.54) || dist > (site.cast ? 13.6 : 11.5) || other || state.pathGuide || state.aloft) {
    if (site.cast) {
      site.cast.dispose();
      site.cast = null;
      site.helped = null;
      site.watching = false;
      site.lastSound = null;
    }
    return;
  }
  if (!site.cast) {
    site.cast = performanceAt(scene, town, site);
    site.start = now;
  }
  const front = (site.x - player.x) * Math.sin(player.yaw) - (site.z - player.z) * Math.cos(player.yaw);
  const watching = front > dist * 0.42 && dist < 6.4;
  if (watching && !site.watching && now - (site.helped ?? -6) > 5.6) site.start = now;
  site.watching = watching;
  const elapsed = now - site.start;
  const assisted = site.helped != null && now - site.helped < 5.6;
  const t = state.living ? elapsed : 6.36;
  const response = assisted ? (state.living ? now - site.helped : 2.2) : -1;
  site.cast.play(player, state, t, response);
  const hit = site.key === 'rabbit' || site.key === 'brothers';
  if (audio && state.living && hit && watching && elapsed < 15.8 && !assisted) {
    const n = Math.floor((t + 0.45) / 2.4);
    if (site.lastSound != null && n !== site.lastSound)
      audio.effect('mallet', 0.36 * (1 - dist / 9), directionAt(player, site.x, site.z));
    site.lastSound = n;
  } else site.lastSound = null;
  if (dist < 10) town.tableLamp = site.light;
  if (!watching) return;
  town.exchange = site;
  const i = Math.floor(elapsed / 4.1);
  if (assisted) return [site.voices[site.key === 'whiskers' ? 1 : 0], site.answer];
  if (i < 4) return [site.voices[i % 2], site.verse[i]];
  return null;
}
