import { routeFinder } from '../routes.js';
import { lookout, clearAt } from './workshop.js';

// People who carry lanterns, not an assertion that Joseon had a town
// lighting service. Their occupations and conversations are fictional.
// The last line is something the visitor can find at the far end of the path.
const walks = {
  hanyang: [
    8,
    '순라군 윤복',
    'palace',
    '궁문까지는 아직 걸음이 좀 남았습니다. 저 물부터 건너시지요.',
    '광화문을 올려다보세요. 낮은 돌문 셋 위로 기와 지붕이 두 겹입니다.'
  ],
  suwon: [
    7,
    '석공의 아들 연수',
    'special',
    '돌 다듬는 소리도 그쳤으니 물소리 들으러 가렵니다.',
    '홍예는 일곱인데 흘러가는 물은 하나지요. 제일 큰 한가운데를 찾아보세요.'
  ],
  gaeseong: [
    2,
    '송상 재문',
    'special',
    '문을 드나들 적마다 장부를 다 접고 꼭 한 번 고개를 듭니다.',
    '왼편 문루 안에 종이 보이시나요? 종을 보려다 목이 뻐근해지면 그게 다 제 탓입니다.'
  ],
  ganghwa: [
    4,
    '뱃사람 우재',
    'haven',
    '바람이 짠 곳으로 가는 길입니다. 발이 젖지 않게 등은 제가 들죠.',
    '배 가까이 와서 보면 멀리서 실처럼 보이던 줄도 한아름입니다.'
  ],
  yangju: [
    3,
    '탈을 깁는 연심',
    'first',
    '얼굴을 하나 더 꺼내 쓰는 사람들, 보러 가실래요?',
    '서로 딴판인 저 얼굴들 중에 나와 닮은 표정이 하나쯤은 있을 겁니다.'
  ],
  geumgang: [
    10,
    '산길을 닦는 보운',
    'first',
    '오늘은 몇 봉우리가 얼굴을 내밀었는지 세어 보러 갑니다.',
    '봉우리와 봉우리 사이 허연 곳마다 구름 한 장씩 걸쳐 있지요.'
  ],
  gangneung: [
    14,
    '글씨 쓰는 유진',
    'gallery',
    '물을 보러 갈 텐데 계단은 되레 올라갑니다.',
    '눈앞의 호수와 멀리 수평선을 한 줄에 나란히 담을 수 있겠습니까?'
  ],
  pyeongchang: [
    10,
    '산승 도영',
    'special',
    '숲속에서는 내가 밟는 잎 소리가 한참이나 따라옵니다.',
    '맨 밑에서 위를 보면 층층이 포갠 지붕이 솔잎 사이로 들어가지요.'
  ],
  samcheok: [
    1,
    '글 읽는 정언',
    'gallery',
    '바위의 키를 재러 갑니다. 자는 두고요.',
    '물 위로 뻗은 난간에 서 보세요. 저 아래 기둥은 바위가 낮을수록 길어졌습니다.'
  ],
  chuncheon: [
    11,
    '뗏목꾼 봉길',
    'haven',
    '산에 있던 나무를 물에다 줄 세우는 일이 제 일입니다.',
    '저렇게 한 줄로 묶인 통나무들이 풀리면 어떤 집의 대들보가 될까요?'
  ],
  gongju: [
    8,
    '성 지키는 두성',
    'special',
    '해 질 무렵 성루 아래 바람은 소매 끝을 꼭 붙든다오.',
    '문 안에서 본 바깥 풍경도 한 폭 그림이지요. 저기 문이 액자입니다.'
  ],
  danyang: [
    4,
    '나루 사공 항구',
    'first',
    '배 한 척에 오를 수 없는 손님이 셋이나 기다립니다.',
    '물속에 발 담그고 계신 세 분, 산봉우리 손님입니다.'
  ],
  chungju: [
    2,
    '나루 짐꾼 돌모',
    'haven',
    '짐 부리러 나갈 때는 어깨가 무거운데, 지금은 발이 가볍소.',
    '저 위에 짐을 싣기 전에는 배가 손바닥 한 뼘쯤 더 떴다오.'
  ],
  hansan: [
    6,
    '모시를 잇는 소담',
    'workplace',
    '올 하나 찾아 길을 나서는 겁니다. 저와 같이 눈을 좀 빌려줄래요?',
    '베틀에 팽팽하게 걸린 올을 보세요. 저 가느다란 자리에 손이 참 많이도 다녀갔습니다.'
  ],
  cheongju: [
    5,
    '책 읽는 윤 노인',
    'special',
    '책도 종이도 아닌 데 글씨를 남긴 이들이 있다네.',
    '아래서 세 번째 마디라네. 눈으로 달려 올라가면 지나치기 십상이야.'
  ],
  jeonju: [
    6,
    '종이 장수 금단',
    'special',
    '이 고을을 떠나기 전에는 꼭 문을 한 번 돌아보고 가지요.',
    '아래층 처마를 따라 눈을 돌려 보세요. 위층이 그 안에 한 번 더 들어앉았지요.'
  ],
  damyang: [
    11,
    '죽공 승길',
    'first',
    '대숲에 난 바람길이 있다고 하면 믿으시겠소?',
    '대가 꽉 찬 숲 사이 빈틈은 다 바람의 몫입니다.'
  ],
  namwon: [
    3,
    '바느질하는 선옥',
    'gallery',
    '오작교를 건너려고 파란 치마에 신까지 새로 꿰맸지요.',
    '거꾸로 놓인 다리가 또 하나 보이세요? 물속까지 합하면 두 다리입니다.'
  ],
  jeju: [
    13,
    '물질 마친 소랑',
    'special',
    '바다를 등지고 걷다 보면 땅에서 쉴 자리가 나와요.',
    '빈 마루 아래로 바람이 다니지요. 물질 마친 뒤에는 이런 그늘이 좋습니다.'
  ],
  boseong: [
    0,
    '찻잎 따는 다경',
    'first',
    '해가 기울면 찻잎 색이 달라 보여요. 같이 보러 가실래요?',
    '산자락에 짙은 초록 띠가 몇 겹인가요? 오늘은 그중 한 줄을 돌았답니다.'
  ],
  gyeongju: [
    10,
    '절의 불씨를 맡은 원각',
    'special',
    '두 돌탑이 마주 선 뜰에 불을 밝혀 두러 갑니다.',
    '오른편 다보탑은 돌 사이로 바람이 지나가고 왼편 석가탑은 지붕마다 바람을 받습니다.'
  ],
  andong: [
    1,
    '유생 성재',
    'special',
    '책을 덮고서도 일곱 줄은 더 읽어야 합니다.',
    '만대루 기둥 사이가 한 줄이지요. 올라가서 뒤돌아보면 산이 오늘의 글입니다.'
  ],
  tongyeong: [
    8,
    '수군 기철',
    'special',
    '바다에 배가 있다면 뭍에는 커다란 지붕이 있지요.',
    '한 지붕 아래 기둥이 줄 맞춰 선 게 꼭 군사들 같습니다.'
  ],
  dongnae: [
    4,
    '선창지기 득수',
    'haven',
    '바다에 나갔던 식구들을 마중하러 갑니다.',
    '불빛 너머로 넓은 돛이 보이지요? 저것이 작아지면 또 한동안 기다려야지요.'
  ],
  hapcheon: [
    10,
    '경판을 지키는 지명',
    'special',
    '절에선 먹을 가는 사람도 바람을 가리는 사람도 필요합니다.',
    '나무에 새겨 둔 글씨는 물기를 싫어합니다. 처마와 바람이 글을 지키는 셈이지요.'
  ],
  haeju: [
    15,
    '물동이 빚는 가온',
    'gallery',
    '달을 한 바가지 길으러 못에 가요.',
    '난간 아래 물에 연잎이 큰 사발처럼 떠 있군요. 가마에서 저런 빛이 나오면 좋으련만.'
  ],
  bongsan: [
    9,
    '장단 맞추는 난희',
    'first',
    '발뒤꿈치에 장단이 달라붙어 느릿느릿 걷기가 더 힘드네요.',
    '탈을 쓰고 몸만으로 말을 합니다. 어깨를 따라 한 박자씩 고개를 끄덕여 보세요.'
  ],
  hwangju: [
    11,
    '볏단 묶는 덕배',
    'first',
    '곡식 사이 좁은 길로 가는 중이오. 옷자락 단단히 잡으시우.',
    '논 두 쪽이 노랗게 익었지요. 볏짚을 엮으면 저 지붕이 됩니다.'
  ],
  jangyeon: [
    4,
    '모래톱의 마루',
    'haven',
    '우리 고을은 저물녘 붉은빛이 두 군데나 있소.',
    '해가 진 뒤에 더 남는 쪽은 아무래도 바위 빛이지요.'
  ],
  sincheon: [
    10,
    '산사 지키는 혜담',
    'first',
    '숲길을 돌아 지붕이 보이는 곳까지 갑니다.',
    '한 걸음 물러서면 나뭇가지도 처마의 한 자락처럼 보이곤 합니다.'
  ],
  pyeongyang: [
    9,
    '노래하는 경화',
    'gallery',
    '대동강이 내 소리를 돌려줄 때까지 다녀올 셈이에요.',
    '기둥 사이 수면을 보세요. 여기서는 내 노래보다 강물의 장단이 더 길지요.'
  ],
  uiju: [
    2,
    '통역을 돕는 진호',
    'haven',
    '강을 건너기도 전에 서로 다른 말이 섞이곤 합니다.',
    '건너쪽 물가도 이렇게 노을이 들겠지요. 여기까지는 말이 따로 필요 없겠소.'
  ],
  myohyang: [
    10,
    '솔잎 줍는 해온',
    'special',
    '산 아래서 묻은 소리를 다 털고 나서 절에 들려 합니다.',
    '기왓장과 솔가지가 포개질 때 사이에 남은 하늘이 참 맑습니다.'
  ],
  anju: [
    14,
    '성 밖을 그리는 우송',
    'gallery',
    '오늘 그림에는 지붕이 없습니다. 지붕 밑에서 바깥을 그리려고요.',
    '고개를 조금 돌려 보세요. 기둥은 제자리인데 강의 물굽이가 달아나지요.'
  ],
  yeongbyeon: [
    12,
    '약초를 캐는 산돌',
    'first',
    '약초와 봄꽃은 산에서 저보다 먼저 길을 냅니다.',
    '꽃이 핀 데서는 뿌리를 거두지 않지요. 내년에도 꼭 봐야 할 빛입니다.'
  ],
  hamheung: [
    8,
    '본궁지기 용이',
    'special',
    '제가 지나가는 문이 몇 개인가 뒤에서 한번 세어 보시오.',
    '담장을 지나 또 뜰이라오. 지붕이 차례로 나타나니 안쪽은 한결 아늑하지요.'
  ],
  hoeryeong: [
    2,
    '모피 장수 광록',
    'haven',
    '얼음이 낀 두만강에선 내 발소리가 모두 짐 구르는 소리가 된다오.',
    '물빛이 멎어 보이는 자리에서 발도 멈추시게. 장이 파하면 강가도 고요하지.'
  ],
  kyongsong: [
    15,
    '그릇 빚는 솔이',
    'workplace',
    '등불 비추어 금 간 자리가 없는지 그릇을 둘러보려 해요.',
    '그릇 아가리 끝이 고르게 둥근지 함께 봐 주세요. 기울면 물도 한쪽으로만 넘치지요.'
  ],
  gapsan: [
    12,
    '잣을 모으는 두복',
    'first',
    '솔방울을 하나 주웠더니 등잔 하나 밝힐 일이 생각났습니다.',
    '눈 쌓인 솔가지 아래가 제 길입니다. 저 멀리 산에 선 나무는 얼마나 추울까요?'
  ],
  wonsan: [
    4,
    '그물을 걷는 정호',
    'haven',
    '그물이 바람을 받아도 뭍에서 더 바쁠 때가 있어요.',
    '바다 바람이 생선을 말려 줍니다. 물결에 실려 온 것이 바람을 타고 멀리 떠나지요.'
  ]
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const forward = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const angleDiff = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, t) => a + (b - a) * t;
function sample(path, d) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      len = distance(a, b);
    if (d <= len || i + 1 === path.length) {
      const t = len ? Math.max(0, Math.min(1, d / len)) : 0;
      return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), heading: forward(a, b) };
    }
    d -= len;
  }
  return path[0];
}
export function lanternWalk(town) {
  const [, , id, greeting, last] = walks[town.stop.id];
  const goal = id === 'first' ? town.places[0] : town[id];
  const actor=town.bearer;
  // Only a completed arrival invites a return walk. Crossing the last
  // bend on a short trip does not count as having seen the view.
  const near=!!actor && (actor.patrol.reached || distance(actor,goal.arrival)<.14);
  return { goal, greeting, last, near };
}
export function lanternKeeper(s, add) {
  const { town } = s;
  const [art, name] = walks[town.stop.id];
  const { goal } = lanternWalk(town);
  // Leave a different side of the street free for carts in each village.
  const q = town.stall.x < 0 ? -1 : 1;
  const [x, z] = town.stop.id === 'hanyang' ? [1.262, -28.312] : [q * 1.47, 11.511];
  const home = { x, z };
  const heading = town.stop.id === 'hanyang' ? -1.66 : Math.PI + 0.458 * q;
  const actor = add(s, 'local', x, z, art, name, {
    job: 'lamp',
    heading,
    variant: 1 + (town.stop.number % 6)
  });
  const start = lookout(x + 3.032 * Math.sin(heading), z + 3.032 * Math.cos(heading), x, z, -0.139);
  const plan = routeFinder(town, home)(goal.arrival);
  actor.patrol = { home, heading, plan, original: plan, progress: 0, wait: 9.8, sign: 1 };
  town.bearer = actor;
  town.lantern = { name: '등롱 길동무', x, z, arrival: start };
}

// The companion walks the same polyline as the visitor, a few paces ahead.
// At the last turn the bearer steps to one side, leaving the view clear.
function parting(town, end) {
  const { x, z, yaw } = end;
  for (const r of [2.55, 2.01, 1.472, 1.102])
    for (const delta of [1.156, -1.156, 1.583, -1.583, 2.039, -2.039, 2.61, -2.61, Math.PI, 0]) {
      const a = yaw + delta,
        u = r * Math.sin(a),
        v = -r * Math.cos(a);
      let valid = true;
      for (let j = 1; j <= 16; j++) {
        const p = { x: x + (u * j) / 16, z: z + (v * j) / 16 };
        if (!clearAt(town, p.x, p.z, 0.325) || Math.abs(town.elevation(p) - town.elevation(end)) > 0.478) {
          valid = false;
          break;
        }
      }
      if (
        valid &&
        !town.actors.some(
          (other) => other.art != null && Math.hypot(x + u - other.x, z + v - other.z) < 0.762
        )
      )
        return { x: x + u, z: z + v };
    }
  return null;
}
export function follow(town, player, path, onArrival) {
  const actor = town.bearer;
  const { goal, last, near } = lanternWalk(town);
  const end = goal.arrival;
  const p = actor.patrol;
  const finish = near ? { ...p.home, yaw: Math.PI - p.heading, pitch: -0.079 } : end;
  const meeting = { x: actor.x, z: actor.z };
  const fromGuide = routeFinder(town, meeting);
  const toGuide = fromGuide({ x: player.x, z: player.z });
  const route = fromGuide(finish);
  if (!route || !toGuide) return false;
  const rest = parting(town, finish);
  if (rest) {
    route.waypoints.push(rest);
    route.length += distance(finish, rest);
  }
  const points = toGuide.waypoints.reverse().concat(route.waypoints.slice(1, rest ? -1 : undefined));
  const tail = rest ? distance(finish, rest) : 0;
  const trip = { waypoints: points, length: toGuide.length + route.length - tail };
  const left = [0];
  for (let i = points.length - 1; i > 0; i--) left.unshift(left[0] + distance(points[i], points[i - 1]));
  const arrival = near ? lookout(finish.x, finish.z, rest?.x ?? actor.x, rest?.z ?? actor.z, -0.097) : end;
  const guide = {
    name: near ? '마을길' : goal.name,
    arrival,
    done: () => p.progress >= route.length - 0.015,
    escort: true,
    finish() {
      p.leading = false;
      p.delta = 0;
      p.wait = 5.8;
      // Trace back from the actual last footfall, including cancellation.
      p.plan = null;
      p.sign = distance(actor, p.home) < 1 ? 1 : -1;
    },
    update(dt, visitor, q) {
      // Measure the gap along the path, so crossing a bend cannot strand
      // the two walkers on opposite sides of a wall.
      const next = points[q.index];
      const remaining = next ? left[q.index] + distance(visitor, next) : 0;
      const gap = remaining + tail - (route.length - p.progress);
      const t = Math.min(
        route.length - p.progress,
        dt * (gap < 3.21 ? 1.543 : 1.271),
        Math.max(0, 3.78 - gap)
      );
      p.delta = dt;
      p.progress += t;
      p.motion = t;
      const at = sample(route.waypoints, p.progress);
      actor.x = at.x;
      actor.z = at.z;
      p.facing = p.progress >= route.length - 0.018 ? forward(at, finish) : at.heading;
      // No shortcut at a sharp bend or on the last few steps.
      return gap < 1.627 && remaining > 1.91
        ? 0
        : gap < 2.673 && remaining > 2.16
          ? 0.96
          : gap > 3.41
            ? 1.574
            : 1.258;
    }
  };
  path.go(guide, trip, () => {
    p.reached = !near;
    onArrival(near ? '이제 길이 눈에 익으셨지요? 등은 제가 간수할게요.' : last);
  });
  Object.assign(p, {
    leading: true,
    wait: 0,
    plan: route,
    progress: 0,
    reached: false,
    motion: 0,
    facing: p.heading
  });
  return true;
}
export function walkWithLamp(town, f, dt, player, dist) {
  const { actor } = f;
  const p = actor.patrol;
  if (p.leading) dt = p.delta || dt;
  let movement = p.motion || 0;
  p.motion = 0;
  if (!p.leading) {
    p.wait = Math.max(0, p.wait - dt);
    if (!p.plan && p.wait === 0) {
      const { goal } = lanternWalk(town);
      const target = p.sign === 1 ? goal.arrival : p.home;
      const route = routeFinder(town, actor)(target);
      if (route?.length > 0.15) {
        p.progress = 0;
        p.plan = route;
        p.sign = 1;
      } else {
        p.sign *= -1;
        p.wait = 1.2;
      }
    }
    if (p.plan && p.wait <= 0) {
      const dir = p.sign;
      const stride = dir * dt * (0.939 + 0.077 * Math.cos(f.gait));
      const stop = dir === 1 ? p.plan.length : 0;
      const next = Math.min(p.plan.length, Math.max(0, p.progress + stride));
      const at = sample(p.plan.waypoints, next);
      const facing = at.heading + (dir === -1 ? Math.PI : 0);
      p.facing = facing;
      if (dist > 1.68 && Math.abs(angleDiff(facing - f.yaw)) < 0.8) {
        p.reached = false;
        movement = Math.abs(next - p.progress);
        actor.x = at.x;
        actor.z = at.z;
        p.progress = next;
        if (next === stop) {
          const { goal } = lanternWalk(town);
          p.reached = distance(actor, goal.arrival) < 1;
          p.sign = p.reached ? -1 : 1;
          if (p.plan !== p.original) {
            p.plan = p.original;
            p.progress = p.reached ? (p.plan?.length ?? 0) : 0;
          }
          p.wait = p.reached ? 7.816 : 4.872;
          p.facing = p.reached ? Math.PI - goal.arrival.yaw : actor.heading;
        }
      }
    }
  }
  let heading = p.facing ?? p.heading;
  if (dist < 1.9 && !p.leading) heading = forward(actor, player);
  const step = Math.max(0, dt) * 2.704;
  f.yaw += Math.max(-step, Math.min(step, angleDiff(heading - f.yaw)));
  f.gait += movement * 5.628;
  f.walk += ((movement > 0.0001 ? 1 : 0) - f.walk) * (1 - Math.exp(-dt * 9));
  if (f.walk < 0.009) f.walk = 0;
  return movement;
}
