// What the market carriers have in their hands. Objects and lines are made
// for this walk. They share the ordinary town prices and never gate travel.
const loads = {
  hanyang: ['단이', 'fold', '부챗살이 서로 부대끼며 사각거려요. 눈을 감으면 조그만 대숲 같지요.'],
  suwon: ['버들', 'cotton', '무명 끝을 한 뼘만 잡아 주시겠어요? 바람에 펄럭여야 두께가 보여요.'],
  gaeseong: ['선옥', 'ginseng', '요 녀석 보세요. 개성에서 한양까지 제 두 다리로 걸어가겠다네요.'],
  ganghwa: ['석란', 'mat', '왕골을 물들여 엮었어요. 말아 놓으니 꽃이 한 송이만 보이지요?'],
  yangju: ['복실', 'mask', '탈을 안고 길을 걸으면 저보다 얘한테 먼저 인사를 해요.'],
  geumgang: ['다래', 'pine', '잣 한 줌을 주머니에 넣고 올라가 보세요. 바위에 앉아 하나씩 까먹는 맛이지요.'],
  gangneung: ['분이', 'sweet', '살살 다루어 주세요. 꿀이 먹은 자리부터 잘 부서진답니다.'],
  pyeongchang: ['길순', 'herb', '다래순은 한 번 데치고 물을 갈아요. 봄이 제법 쌉쌀하지요.'],
  samcheok: ['금분', 'kelp', '마른 미역 다발이 어찌나 가벼운지, 한 동이를 불리고도 남을 줄 모르겠지요?'],
  chuncheon: ['옥이', 'flour', '손등에 묻은 가루를 좀 보세요. 맷돌질 한참 하고 나면 눈썹도 이 빛이에요.'],
  gongju: ['초롱', 'nut', '밤송이는 벌어질 때까지 기다려야지요. 우리 집 아이는 매일 나무 밑부터 살펴요.'],
  danyang: ['이슬', 'garlic', '마늘 냄새 따라오셨지요? 허리춤에 찬 향낭은 오늘 쉬는 날이랍니다.'],
  chungju: ['여울', 'salt', '소금 꾸러미 밑에 짚을 깔았어요. 돌 틈에 물 스미듯 눅눅해지거든요.'],
  hansan: ['소담', 'ramie', '모시 한 필에 몇 번을 손이 가느냐고요? 두 손으로는 택도 없어요.'],
  cheongju: ['한별', 'ink', '먹을 종이에 감싸 쥐고 오는데 손금에 글씨가 들어앉았네요.'],
  jeonju: ['소율', 'paper', '종이 한 묶음도 묵직하지요. 비 한 방울 들까 봐 제가 그늘이 되어 걷습니다.'],
  damyang: ['새봄', 'bamboo', '더운 여름밤에 이 죽부인을 안아 보면 틈마다 찬 바람이 들어와요.'],
  namwon: ['남실', 'table', '소반에 구름이 담겼다 사라져요. 새로 칠을 올렸거든요.'],
  jeju: ['동백', 'orange', '귤 하나를 옷소매에 굴려 보세요. 오늘 저녁까지 손목에서 향이 날 거예요.'],
  boseong: ['보름', 'tea', '찻잎을 쥐었다 놓으면 손바닥에 따뜻한 볕 냄새가 남지요.'],
  gyeongju: ['혜월', 'stone', '벼루의 얕은 데와 깊은 데를 손으로 쓸어 보세요. 작은 물가 같지요?'],
  andong: ['분홍', 'hahoe', '걸을 적마다 탈이 저를 올려다봐요. 제법 점잖게 웃으면서요.'],
  tongyeong: ['바다', 'box', '햇빛이 닿을 때 함을 살짝 돌려 봐요. 남빛 모란이 분홍빛이 된답니다.'],
  dongnae: ['월선', 'anchovy', '멸치는 말랐는데 짠 바람은 줄줄 따라오네요. 국물 내기 딱 좋습니다.'],
  hapcheon: ['소은', 'woodcut', '종이 밑에 판목 자국이 남았어요. 손끝에 닿는 저 산줄기 좀 보세요.'],
  haeju: ['송향', 'slate', '이 돌에 물 한 방울만 얹어 봐요. 바싹 마른 돌에서 밤하늘이 나와요.'],
  bongsan: ['옥단', 'red', '한 겹 두 겹 종이를 붙였지요. 코가 조금씩 자라는 걸 보는 재미도 있어요.'],
  hwangju: ['솔비', 'grain', '이 조그만 알들이 가만 들어 보면 쏴아 하고 소나기 소리를 내요.'],
  jangyeon: ['나루', 'clam', '조갯살이 볕에 말라 손톱만 해졌어요. 죽 한 솥에 두어 알이면 넉넉해요.'],
  sincheon: ['꿀례', 'honey', '잘 닫아 왔는데 벌 한 마리가 온 길을 쫓아오네요. 돌려 달라는 걸까요?'],
  pyeongyang: ['향이', 'round', '둥근 부채에 버드나무를 그렸어요. 손을 움직일 때마다 강바람이 불어요.'],
  uiju: ['여진', 'silk', '비단은 아침과 저녁 빛깔이 달라요. 저녁에 한 번 더 보고 고르셔요.'],
  myohyang: ['보리', 'sachet', '향낭을 코앞에 대기보다 소매에 매달고 한 걸음씩 걸어 보세요.'],
  anju: ['정화', 'satin', '명주를 등잔 가까이 가져가면 실 한 올씩 물결처럼 빛이 나지요.'],
  yeongbyeon: ['산옥', 'roots', '약초는 한 묶음마다 매듭이 달라요. 어둑한 곳에서도 손이 먼저 압니다.'],
  hamheung: ['진주', 'hemp', '삼베를 돌돌 말다가 잠시 놓아 두면 끝이 스르르 풀려요. 바람 구경 하겠다고요.'],
  hoeryeong: ['은설', 'cap', '귀를 덮는 자리까지 털을 둘렀어요. 바람 소리가 한층 멀어지지요.'],
  kyongsong: ['점례', 'pot', '작은 항아리라도 너무 꼭 안으면 안 돼요. 돌부리를 못 보고 넘어질라.'],
  gapsan: ['매화', 'oil', '잣기름을 한 방울만 손등에 문질러 봐요. 따뜻해지면 향이 더 나지요.'],
  wonsan: ['경이', 'pollock', '북어 둘이 부딪치면 똑똑 소리가 나서 대문을 두드릴 필요가 없어요.']
};
export function carrier(stop) {
  const [name, parcel] = loads[stop.id];
  return {
    name: '장꾼 ' + name,
    parcel,
    variant: stop.number + 8,
    scale: 0.976 + ((stop.number * 3) % 7) * 0.009
  };
}
export const sampleLine = (id) => loads[id][2];

const destinations = {
  stall: [
    '장터',
    '장터에 들러 새로 온 물건을 살피고 올 참이에요.',
    '오가는 발소리만 들어도 장이 얼마나 섰나 알겠지요?'
  ],
  tea: [
    '찻상',
    '찻상에 들르려는 길이에요. 따뜻한 물이 아직 남았을까요?',
    '혼자였다면 한 모금에 마셨을 텐데, 찻상에 벗이 생겼네요.'
  ],
  light: [
    '등불 아래',
    '등불 있는 데까지 다녀오려고요. 길손 오면 큰길을 알려 주려지요.',
    '그림자가 발밑에서 가장 짧아지는 자리를 찾아보세요.'
  ],
  gate: [
    '어귀',
    '저기 어귀에 서면 멀리서 오는 이도 먼저 보이지요.',
    '나가는 발자국과 들어오는 발자국이 저 앞에서 섞입니다.'
  ],
  worker: [
    '일터',
    '손끝에 온 힘을 모아 일하는 모습을 보고 오려 해요.',
    '같은 움직임에도 저마다 손버릇이 있어요. 지켜보면 보입니다.'
  ],
  front: [
    '마을 안쪽',
    '마을 안까지 산책 좀 하려던 참입니다.',
    '오늘은 여기서 잠시 바람이 바뀌기를 기다려요.'
  ],
  oil: [
    '호롱 곁',
    '바람이 차서 호롱이 꺼지지 않았나 보러 갑니다.',
    '저 작은 불씨가 호롱 아래까지 다 비춰 주는군요.'
  ],
  arcade: [
    '등이 걸린 골목',
    '저 너머 등이 걸린 골목까지 가는 길입니다.',
    '저 등을 맨 이가 키가 큰 모양이에요. 저는 발돋움을 해도 안 닿지요.'
  ],
  well: [
    '우물가',
    '우물가에 모인 이들에게 안부를 물으러 가요.',
    '우물물을 뜨면 이야기도 한 바가지 딸려 옵니다.'
  ],
  bridge: [
    '다리 어귀',
    '다리 어귀까지 마중을 나가는 길입니다.',
    '다리 위에서 만날 때는 한 발 비켜 주면 금세 친구가 됩니다.'
  ]
};
export function whereTo(actor, town) {
  const kind = actor.visiting;
  const [spot, onWay, there] = destinations[kind];
  const label =
    kind === 'gate'
      ? town.stop.id === 'hanyang'
        ? '숭례문'
        : '마을 어귀'
      : kind === 'worker'
        ? town.workplace.name
        : spot;
  let words = actor.reached ? there : onWay;
  if (actor.returning)
    words =
      kind === 'tea'
        ? '한 모금 마시고 나니 돌아가는 길이 한결 가볍네요.'
        : '다시 제자리로 돌아가는 길이에요. 다음에 또 만나요.';
  else if (kind === 'stall' && actor.parcel)
    words = actor.reached
      ? '이제 한숨 돌리겠네요. 이쪽으로 오시면 물건을 보여 드릴게요.'
      : town.stop.name + ' 장에 물건을 가져가는 중이에요. 함께 보시겠어요?';
  else if (kind === 'front' && actor.art === 4)
    words = actor.reached
      ? '물을 보고 있으니 그물코를 한 땀 더 기울 마음이 나네요.'
      : '물가를 좀 돌아보러 갑니다. 바람이 바뀌기 전에요.';
  else if (kind === 'front' && actor.art === 14)
    words = actor.reached
      ? '그리다 보니 저 풍경 속에 길손 한 사람이 더 생겼군요.'
      : '먹이 마르기 전에 마을 안을 한 번 더 그려 두려 해요.';
  return {
    label: actor.returning ? '돌아가는 길' : label + (actor.reached ? '에서 한숨 돌리는 중' : ' 가는 길'),
    words
  };
}
