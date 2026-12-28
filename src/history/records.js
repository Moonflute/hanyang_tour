import { citations } from '../time/citations.js';

// The portraits are stationary illustrations. The alternating questions and
// answers are contemporary interpretations, never quotations from a source.
const profiles = {
  yi: [
    '이순신',
    '통제사와 전라좌수사',
    '163f53',
    'armour',
    '《난중일기》와 《임진장초》',
    '왜 배 사이에 간격을 두나요?',
    '노를 젓고 키를 꺾을 자리가 필요하오. 이웃 배의 깃발도 살펴야 하고, 포를 쓸 길도 내줘야 하니 말이오.',
    '물살을 보며 무엇을 생각하나요?',
    '바람과 물때를 적고, 어제 배를 댔던 자리도 다시 살피오. 같은 바다도 늘 다르게 흐르니까.'
  ],
  gyebaek: [
    '계백',
    '백제의 장군',
    '704335',
    'armour',
    '《삼국사기》 열전 계백',
    '이 들판은 어디인가요?',
    '신라에서 사비로 드는 길목이오. 먼지가 피어오르는 곳을 보시오. 저곳에서 군사들이 오고 있소.',
    '당시의 일은 어떻게 전해졌나요?',
    '싸움의 이야기는 뒷날의 역사책에 남았소. 하지만 들에 선 병사들 한 사람 한 사람의 이름까지 남진 않았지.'
  ],
  sejong: [
    '세종',
    '조선의 제4대 임금',
    '9f3022',
    'king',
    '《훈민정음》 해례본 서문',
    '어째서 새 글자가 필요했나요?',
    '백성이 하고 싶은 말이 있어도 글로 펴지 못하는 일이 많았소. 제 말을 제 손으로 적을 수 있기를 바랐소.',
    '자음은 무엇을 보고 만들었나요?',
    '혀뿌리가 목구멍을 막는 모양을 떠올려 보시오. 기역은 그 모습을 본뜨고, 미음은 입 모양을 본떴소.'
  ],
  jeongjo: [
    '정조',
    '조선의 제22대 임금',
    '8e3128',
    'king',
    '《원행을묘정리의궤》',
    '왜 화성으로 향하나요?',
    '어머니 혜경궁의 회갑을 맞았소. 아버지가 잠드신 현륭원에 들르고 화성에서 잔치를 열 참이오.',
    '한강은 어떻게 건너나요?',
    '강에 배를 늘어놓고 그 위에 널을 얹어 길을 냈소. 가마와 말까지 건너려면 장인들의 손길이 참으로 많이 들지.'
  ],
  kim: [
    '김정호',
    '지리학자 · 고산자',
    '54716f',
    'scholar',
    '《대동여지도》 목판본',
    '왜 지도를 여러 첩으로 나눴나요?',
    '모두 스물두 첩이오. 필요한 곳만 접어 가져갈 수도 있고 펼쳐 이어 놓으면 나라의 산과 강이 한눈에 들어오지.',
    '길에 찍힌 점은 무엇인가요?',
    '길을 따라 십 리마다 찍은 표시요. 자로 곧게 재지 않고도 굽은 길을 얼마쯤 가야 할지 짐작할 수 있소.'
  ]
};
function likeness([name, , coat, hat]) {
  const old = name === '세종' || name === '김정호' || name === '이순신';
  const helm = hat === 'armour',
    royal = hat === 'king';
  const ink = old ? '53493d' : '302820';
  const hatPath = helm
    ? '<path fill="#323432" d="M20 59Q17 22 50 17Q81 22 81 59L91 91L70 85L49 49L27 84L8 93Z"/><path d="M51 25Q42 4 29 10Q53 -2 59 17Z" fill="#ae3e2d"/><path d="M27 44Q46 31 75 45L77 50Q48 42 24 50Z" fill="#d1a257"/><path d="M48 37L50 15L54 37" fill="#ba8c44"/>'
    : royal
      ? '<path fill="#282822" d="M23 49L19 12Q24 4 33 15Q56 7 71 18Q85 6 86 17L77 46Z"/><path fill="#393a35" d="M22 51L22 29Q45 17 77 32L78 51Q59 44 22 51Z"/>'
      : '<path fill="#353935" d="M28 44L32 14Q45 8 64 13L74 42Z"/><path fill="#302d26" d="M0 47Q43 32 100 45Q90 56 3 52Z"/>';
  return (
    '<svg role="img" aria-label="' +
    name +
    ' 상상 초상" width="92" height="110" viewBox="0 0 100 120" stroke="#382c23" stroke-linecap="round" stroke-width="1.2">' +
    '<circle cx="50" cy="65" r="46" fill="#d8b677" opacity=".43"/><path fill="#' +
    coat +
    '" d="M3 121L9 98Q16 88 42 83L67 82L92 98L98 121"/>' +
    '<path fill="#fff4db" d="M32 83L51 117L74 84L62 80L51 94L40 79Z"/>' +
    hatPath +
    '<path fill="#dfb98c" d="M27 50Q40 40 73 49L71 67Q65 88 49 91Q30 86 27 66Z"/>' +
    '<path fill="#cea177" stroke="none" d="M29 53L31 70L51 86L51 72L43 70L42 60Z"/><path fill="none" d="M31 58L42 56M56 56L68 58M34 61Q38 60 42 62M56 62Q61 60 65 61M49 60L47 69L52 70"/>' +
    '<path fill="#' +
    ink +
    '" d="M29 68Q32 79 48 79Q64 80 71 69Q68 91 48 ' +
    (old ? 110 : 99) +
    'L40 91L42 97Q28 86 29 68ZM35 78L46 72L52 72L65 78L51 76Z"/>' +
    '<path stroke="#ad9573" fill="none" d="M41 82L48 94M49 86L51 94M57 85L54 91"/>' +
    (helm ? '<path fill="#b28b53" d="M12 95L28 84L42 115L32 118ZM85 96L70 87L58 116L67 115Z"/>' : '') +
    '</svg>'
  );
}
export function recordPage(article, info) {
  const block = document.createElement('section');
  block.className = 'witness';
  const profile = profiles[info.person];
  if (profile) {
    const [name, job, , , source] = profile;
    const title = info.person === 'yi' ? (info.year === 1592 ? '전라좌수사' : '삼도수군통제사') : job;
    block.innerHTML =
      likeness(profile) +
      '<h3>' +
      name +
      '</h3><small>' +
      title +
      '<br>' +
      source +
      '</small><p>상상 초상 · 기록을 바탕으로 쓴 창작 문답</p>';
    const answer = document.createElement('p');
    answer.setAttribute('aria-live', 'polite');
    for (const i of [5, 7]) {
      const button = document.createElement('button');
      button.textContent = profile[i];
      button.onclick = () => {
        for (const b of block.querySelectorAll('button')) b.setAttribute('aria-pressed', b === button);
        answer.textContent = profile[i + 1];
      };
      block.append(button);
    }
    block.append(answer);
  }
  const foot = document.createElement('div');
  foot.className = 'field-source';
  if (info.kind === 'tale') foot.textContent = '《전우치전》과 구전 설화를 모티프로 한 창작 이야기입니다.';
  else
    foot.innerHTML =
      '<small>현장의 배치와 인원, 사건의 흐름을 줄여 그린 상상도입니다.</small>' + citations([info.ref]);
  article.append(block, foot);
}
