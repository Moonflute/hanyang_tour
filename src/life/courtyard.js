import { InkBatch, cos, sin, PI } from '../geometry.js';
import { animal, oval, animateAnimal } from '../leisure/living.js';
import { ensemble } from './ensemble.js';

// Each set shares an open patch with a different occupation at another hour.
// The first two names own the alternating lines, the last two a visitor's
// choice and its reply. These conversations are fictional.
export const exchanges = {
  porters: [
    '새벽',
    'dawn',
    '나란히 멘 짐',
    '창고로 가는 두 사람',
    '길수',
    '갑돌',
    '하나, 둘. 문지방 조심하게.',
    '자넨 왼발이 두 개나 되나?',
    '아까부터 내 왼발은 네 오른발인걸.',
    '그럼 발 대신 노래에 맞추세.',
    '박자를 맞춰 주기',
    '얼씨구, 둘! 이제야 상자가 얌전하네.',
    '큰짐은 긴 장대에 매달아 두 사람이 어깨에 나누어 메기도 했어요.'
  ],
  smith: [
    '한낮',
    'day',
    '쇠 두드리는 장단',
    '대장장이와 풀무꾼',
    '풀무꾼',
    '대장장이',
    '이만하면 불빛이 잘 올랐지요?',
    '바람 한 번 더 넣어 다오.',
    '무엇을 만들기에 그렇게 얇게 펴세요?',
    '내일 모레 밭을 맬 호미지.',
    '풀무질 거들기',
    '불꽃이 아궁이 밖까지 춤을 추는구나!',
    '풀무로 바람을 밀어 넣어 화덕의 온도를 올리고, 달군 쇠를 모루 위에 놓고 두드려 날을 만듭니다.'
  ],
  lesson: [
    '한낮',
    'day',
    '먹 묻은 손등',
    '훈장과 두 학동',
    '훈장',
    '학동',
    '하늘 천. 다음 글자는 무엇인고?',
    '땅 지! 이번에는 제가 써 볼게요.',
    '붓을 들기 전에 손등부터 보거라.',
    '어쩐지 코끝도 까맣더라니!',
    '글씨 구경하기',
    '여기 보세요. 이만하면 산처럼 높지요?',
    '서당에서는 소리 내어 읽고, 외우고, 종이에 여러 번 쓰며 글을 익혔어요. 오늘의 글자는 산 산(山)이에요.'
  ],
  puppy: [
    '노을',
    'dusk',
    '짚신 대신 짚공',
    '남매와 누렁이',
    '오라비',
    '동생',
    '이리 온, 누렁아. 공은 어디 뒀어?',
    '입에 물고 오잖아.',
    '아까는 네 짚신을 물고 왔단다.',
    '그래서 내 발이 이렇게 시렸구나!',
    '짚공 한 번 던지기',
    '누렁아, 이번엔 짚공을 물고 와야 해!',
    '볏짚은 지붕이나 신발을 만드는 재료였어요. 남은 짚을 돌돌 말아 공으로 만든 남매를 상상했어요.'
  ],
  lanterns: [
    '달밤',
    'night',
    '등불 빌리는 밤',
    '등롱을 든 이웃',
    '다복이',
    '장 서방',
    '마당을 나서자마자 등불이 꺼졌어요.',
    '바람을 등지고 이리 돌아서게.',
    '불 하나를 나눴는데 둘 다 환하네요.',
    '그럼 오는 길에 내 집도 비춰 주게.',
    '두 손으로 바람 막기',
    '덕분에 골목 끝까지 불이 가겠어요.',
    '종이나 천으로 불을 감싸면 밤길에 불씨를 바람에서 보호할 수 있어요. 불을 나누는 두 이웃을 그렸어요.'
  ]
};
export function courtyards(town) {
  const yards = town.yards;
  if (town.history || yards.length < 4) return [];
  const turn = town.stop.number % 2;
  return Object.entries(exchanges).map(([key, [label, hour, name, sub, ...script]], i) => {
    const spot = yards[[2, turn ? 0 : 3, turn ? 3 : 0, 1, 2][i]];
    return {
      key,
      hour,
      x: spot.x,
      z: spot.z,
      d: spot.d,
      point: spot.point,
      words: [name, label + ' · ' + sub, ...script.slice(0, 6)],
      action: script[6],
      answer: script[7],
      detail: script[8]
    };
  });
}
const earth = '684633',
  gold = 'd5983d',
  wood = '8e5636',
  dark = '443634',
  paper = 'f4e9c8';
const sides = [-1, 1];
const limit = (x) => Math.max(0, Math.min(x, 1));
const smooth = (x) => limit(x) ** 2 * (3 - 2 * limit(x));
function lamp(b, x, y, z, lit) {
  b.stick([x, y + 0.32, z], [x, y + 0.54, z], 0.015, earth);
  b.turn(
    x,
    y - 0.22,
    z,
    [
      [0.092, 0],
      [0.156, 0.09],
      [0.156, 0.4],
      [0.093, 0.48]
    ],
    lit ? 'ffc15a' : '93866f',
    'weave',
    8
  );
  for (const h of [-0.24, 0.24])
    b.turn(
      x,
      y + h,
      z,
      [
        [0.136, 0],
        [0.139, 0.054]
      ],
      dark,
      'timber',
      8
    );
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3;
    b.stick(
      [x + 0.139 * sin(a), y - 0.172, z + 0.139 * cos(a)],
      [x + 0.139 * sin(a), y + 0.213, z + 0.139 * cos(a)],
      0.009,
      earth,
      0.009,
      3
    );
  }
}
// Use the same actors, bone pivots and heel correction as the other streets.
// A single nearby cast has at most three people and four props.
export function exchange(scene, town, site) {
  const { x, z, d, key } = site,
    team = ensemble(scene, town),
    base = d === 1 ? 0 : PI;
  const person = (art, u, v, yaw, job, size = 1, variant = 2) =>
    team.person(art, x + d * u, z + d * v, base + yaw, job, variant, size);
  const put = (b, u = 0, h = 0, v = 0, shade = false) => {
    const m = team.object(b, x + d * u, z + d * v, h, shade);
    m.rotation.y = base;
    return m;
  };
  const move = (m, u, h, v) => m.position.set(x + d * u, h, z + d * v);
  const b = new InkBatch();
  let one, two, tick, stateMotion;
  const shadow = team.shade(x, z, 3, 2.37);
  if (key === 'porters') {
    one = person(2, 0, 0.81, 0, 'carry', 1);
    two = person(11, 0, -0.91, 0, 'carry', 1.045);
    b.stick([-0.212, 1.39, -1.054], [-0.212, 1.39, 1.049], 0.038, earth, 0.035, 6, 'timber');
    for (const i of sides) {
      b.stick([-0.212, 1.395, i * 0.211], [-0.212, 0.807, i * 0.26], 0.021, gold, 0.021, 4);
      b.box(-0.212 + i * 0.274, 0.588, 0, 0.053, 0.512, 0.637, earth);
    }
    b.box(-0.212, 0.585, 0, 0.774, 0.398, 0.596, 'ad7243', 'boards');
    b.box(-0.212, 0.811, 0, 0.807, 0.064, 0.64, earth, 'timber');
    b.box(-0.212, 0.565, 0.301, 0.092, 0.094, 0.023, 'dcad51');
    const load = put(b);
    tick = (t, act) => {
      const phase = (t % 12) / 6;
      const back = phase >= 1,
        k = phase % 1,
        yaw = (+back + smooth((k - 0.645) / 0.355)) * PI;
      const h = smooth(k / 0.645),
        u = (back ? 0.69 : -0.69) + (back ? -1 : 1) * 1.38 * h;
      const heading = PI * 0.5 + yaw;
      const speed = Math.abs(sin(PI * limit(k / 0.645))) * 0.74;
      const gait = 10.6 * h + (back ? PI : 0);
      for (const [index, f] of [one, two].entries()) {
        const q = index ? -0.766 : 0.766;
        team.walk(
          f,
          x + d * (u * 0.61 + sin(heading) * q),
          z + d * cos(heading) * q,
          base + heading,
          gait,
          speed
        );
        f.effort = act;
      }
      move(load, u * 0.61, -0.011 + 0.014 * sin(gait * 2) * speed, 0);
      load.rotation.y = base + heading;
    };
  } else if (key === 'smith') {
    one = person(11, -0.93, -0.24, 1.24, 'sort', 0.89, 1);
    two = person(7, 0.66, 0.12, -1.52, 'forge');
    b.turn(
      -0.38,
      0,
      -0.22,
      [
        [0.4, 0],
        [0.365, 0.62],
        [0.315, 0.71],
        [0.219, 0.61]
      ],
      '70554b',
      'stone',
      8
    );
    b.box(-0.39, 0.66, -0.17, 0.392, 0.043, 0.363, 'f09138');
    b.box(0.033, 0.319, 0.022, 0.416, 0.642, 0.333, earth, 'timber');
    b.box(0.016, 0.702, 0.01, 0.475, 0.144, 0.411, '46444a', 'stone');
    b.box(0.066, 0.788, 0.019, 0.49, 0.029, 0.156, 'dc7133');
    b.box(-0.781, 0.443, 0.381, 0.547, 0.398, 0.32, wood, 'boards');
    put(b);
    const spark = () => {
      const sparks = new InkBatch();
      for (let j = 0; j < 12; j++)
        sparks.tri(
          [0, 0, 0],
          [0.025, 0.02, 0.042],
          [0.19 * sin(j * 2.4), 0.142 + 0.29 * Math.abs(cos(j)), 0.223 * cos(j)],
          j % 2 ? 'ffda7a' : 'ff7042'
        );
      return sparks;
    };
    const fire = put(spark(), -0.38, 0.69, -0.17),
      hit = put(spark(), 0.011, 0.807, 0.071);
    tick = (t, act) => {
      const phase = (t * 0.72) % 1;
      two.effort = (1 - cos(TAU * phase)) * 0.5;
      fire.scale.set(1 + 0.3 * act, 0.67 + 0.34 * sin(t * 9) + act, 0.8);
      hit.visible = phase < 0.135;
      hit.scale.setScalar(0.74 + phase * 5);
    };
  } else if (key === 'lesson') {
    one = person(5, -0.83, -0.21, 1.16, 'parent', 1.01);
    two = person(11, 0.58, -0.06, -0.94, 'student', 0.723);
    const peer = person(3, 0.92, -0.726, -0.64, 'child', 0.67);
    b.box(0.14, 0.578, 0.324, 1.22, 0.073, 0.583, wood, 'boards');
    for (const i of sides) b.box(0.14 + i * 0.496, 0.289, 0.324, 0.096, 0.563, 0.451, earth, 'timber');
    b.box(-0.261, 0.655, 0.34, 0.26, 0.095, 0.226, '413a38', 'stone');
    b.box(0.234, 0.629, 0.343, 0.56, 0.021, 0.452, paper);
    b.box(-0.298, 0.947, 0.628, 0.628, 0.718, 0.05, earth, 'boards');
    b.box(-0.298, 0.949, 0.658, 0.566, 0.641, 0.016, paper);
    put(b);
    const word = new InkBatch();
    for (const [u, h] of [
      [-0.18, 0.24],
      [0, 0.431],
      [0.18, 0.27]
    ])
      word.stick([u, 0, 0], [u + 0.006, h, 0.007], 0.023, '29211f', 0.016, 5);
    word.stick([-0.186, 0.021, 0], [0.195, 0.013, 0], 0.023, '302927', 0.013, 5);
    const sheet = put(word, -0.298, 0.736, 0.683);
    tick = (t, act) => {
      sheet.scale.y = stateMotion ? 0.17 + 0.83 * smooth((t % 14) * 0.36 + act) : 1;
      two.effort = 0.5 + 0.5 * cos(t * 2.1);
      peer.voice = act * 2;
    };
  } else if (key === 'puppy') {
    one = person(11, -0.96, -0.357, 1, 'child', 0.768, 1);
    two = person(3, 0.964, -0.312, -1.06, 'child', 0.657, 2);
    const dog = animal('dog'),
      pet = put(dog.b),
      points = pet.geometry.attributes.position,
      rest = points.array.slice();
    const ball = new InkBatch();
    oval(ball, 0, 0, 0, 0.124, 0.117, 0.13, 'bd823a', 8);
    for (let j = -2; j <= 2; j++)
      ball.turn(
        0,
        j * 0.039,
        0,
        [
          [0.133 - 0.011 * Math.abs(j), 0],
          [0.133 - 0.011 * Math.abs(j), 0.017]
        ],
        'efd298',
        'weave',
        7
      );
    const toy = put(ball);
    tick = (t) => {
      const s = (t * 0.205) % 2,
        back = s >= 1,
        r = s % 1,
        side = back ? -1 : 1;
      // The dog races across, picks up the ball at ground level and
      // hands it up to the next child. The loop changes sides at rest.
      const a = limit(r / 0.29),
        j = smooth((r - 0.033) / 0.353);
      const backstep = smooth((r - 0.59) / 0.33);
      const dogX = side * (-0.541 + 1.082 * j);
      const dogZ = 0.318 + 0.408 * sin(PI * j) + 0.252 * (smooth((r - 0.27) / 0.17) - backstep);
      const yaw =
        side *
        (1.531 + (PI - 1.531) * smooth((j - 0.314) / 0.686) + (PI - 1.531) * smooth((r - 0.669) / 0.319));
      const lower = smooth((r - 0.286) / 0.122) - smooth((r - 0.446) / 0.154);
      const head = 0.026 + 0.86 * lower - 0.39 * backstep * (1 - smooth((r - 0.861) / 0.139));
      const carry = smooth((r - 0.33) / 0.076) - smooth((r - 0.605) / 0.112);
      const reach = 0.563 - 0.101 * lower;
      const receive = smooth((r - 0.59) / 0.144);
      move(pet, dogX, 0.008, dogZ);
      pet.rotation.y = base + yaw;
      animateAnimal(dog.parts, points, rest, t, Math.abs(sin(j * PI)) * sin(j * 11) * 0.46, head);
      const inHand = 0.739 - 0.097 * side * (a - 0.5);
      const ground =
        0.125 + (0.739 + 0.047 * side - 0.125) * (1 - a) + 0.59 * sin(PI * a) + receive * (inHand - 0.125);
      move(
        toy,
        side * (-0.689 + 1.23 * a + 0.148 * receive) * (1 - carry) + (dogX + sin(yaw) * reach) * carry,
        ground * (1 - carry) + (0.443 - 0.313 * lower + 0.11 * backstep) * carry,
        (-0.137 + 0.244 * a - 0.244 * receive) * (1 - carry) + (dogZ + cos(yaw) * reach) * carry
      );
      toy.rotation.x = TAU * a;
      one.effort = two.effort = sin(PI * a) + 0.6 * sin(PI * receive);
    };
  } else {
    one = person(6, -0.69, -0.181, 0.914, 'give');
    two = person(2, 0.7, -0.196, -1.041, 'give');
    const goldLantern = new InkBatch(),
      pale = new InkBatch(),
      second = new InkBatch();
    lamp(goldLantern, 0, 0, 0, true);
    lamp(pale, 0, 0, 0, false);
    lamp(second, 0, 0, 0, true);
    const source = put(goldLantern),
      darkLamp = put(pale),
      lit = put(second);
    tick = (t, act) => {
      const r = t % 25,
        light = r > 4.51 || act > 0.01,
        h = smooth((r - 0.61) / 3.8) - smooth((r - 5.6) / 2);
      one.effort = two.effort = h;
      const q = 0.367 - 0.186 * h;
      move(source, q, 0.81 + 0.054 * sin(t * 1.51), 0.235);
      move(darkLamp, -q, 0.78 + 0.044 * cos(t * 1.63), 0.252);
      lit.position.copy(darkLamp.position);
      lit.visible = light;
      darkLamp.visible = !light;
      town.tableLamp = [x + d * (light ? 0 : q), 0.803, z + d * 0.249, light ? 0.376 : 0.239];
    };
  }
  team.animate = (player, state, t) => {
    stateMotion = state.living;
    const phase = t % 28,
      k = Math.floor(phase / 4);
    one.voice = k % 2 === 0 && k < 4 ? phase % 4 : 0;
    two.voice = k % 2 && k < 4 ? phase % 4 : 0;
    const helped = state.peopleTime - (site.helped ?? -20);
    const act = state.living
      ? smooth(helped / 0.31) * smooth((4.5 - helped) / 1.18)
      : +(helped >= 0 && helped < 4.5);
    if (act > 0.02) {
      one.voice = key === 'lesson' ? 0 : helped;
      two.voice = key === 'lesson' ? helped : 0;
    }
    tick(key === 'puppy' && site.helped != null ? (stateMotion ? helped : 0.9) : t, act);
    shadow.visible = true;
    team.update(player, state);
  };
  return team;
}
const TAU = 2 * PI;
