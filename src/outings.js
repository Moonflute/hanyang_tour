import { byId } from './world/gazetteer.js';
import { connections } from './world/connections.js';
import { handwork } from './world/handwork.js';
import { explanations } from './world/visits.js';

// The written cue is an invitation to look, not a condition to meet.
// Use the exhibition's existing historical notes for the longer reading.
const stop = (id, at, label, look, note) => ({ id, at, label, look, note });
const work = (id, look) => stop(id, 'workplace', handwork[id][3], look, 'worker:' + id);
const view = (id, look) => stop(id, 'first', byId.get(id).landmark, look);
const hall = (id, label, look) => stop(id, 'special', label, look, 'court-' + id);
const deck = (id, label, look) => stop(id, 'gallery', label, look, 'view-' + id);
const shore = (id, label, look) => stop(id, 'haven', label, look, 'port-' + id);
const trail = (id, label, look) => stop(id, 'trail', label, look, 'trail-' + id);
const royal = (at, label, look, code) => stop('hanyang', at, label, look, code);

export const outings = [
  {
    id: 'royal',
    title: '왕이 걷던 길',
    headline: '광화문에서 향원정까지',
    visits: [
      royal(
        'palace',
        '광화문',
        '세 문 가운데 하늘이 가장 높게 보이는 홍예를 찾아보세요. 그 뒤로 붉은 문이 한 번 더 열립니다.',
        'gyeongbok'
      ),
      royal(
        '흥례문과 금천',
        '흥례문',
        '긴 담장을 눈으로 따라가 보세요. 모서리에서 방향을 바꾸면 이제 막 지나온 문이 보입니다.',
        'royalGuard'
      ),
      royal(
        '영제교',
        '영제교',
        '다리 곁으로 몸을 돌려 보세요. 돌짐승들이 하나같이 아래를 내려다봅니다.',
        'palaceBridge'
      ),
      royal(
        'throne',
        '근정전',
        '발밑 넓은 돌길 양쪽에 작은 돌들이 줄을 섰습니다. 이 마당을 가득 메운 사람들을 떠올려 보세요.',
        'rank'
      ),
      royal(
        '어좌와 병풍',
        '어좌와 병풍',
        '어좌 뒤의 다섯 봉우리를 세어 보세요. 해와 달이 한 하늘에 걸려 있습니다.',
        'throne'
      ),
      royal(
        'pond',
        '경회루',
        '한 걸음 옆으로 움직여 보세요. 돌기둥 사이로 연못과 하늘이 번갈아 드러납니다.',
        'pond'
      ),
      royal(
        'fragrance',
        '향원정',
        '바람 한 줄 지날 때 물속의 지붕도 따라 흔들립니다. 산책을 마치고 연못 가장자리를 돌아보셔도 좋아요.',
        'fragrance'
      )
    ]
  },
  {
    id: 'alley',
    title: '한양의 골목',
    headline: '장터를 지나 버들냇가로',
    visits: [
      royal(
        '운종가',
        '운종가',
        '장터 앞에 서서 머리 위로 매달린 간판을 올려다보세요. 한 글자만으로도 무엇을 파는 집인지 알 수 있어요.',
        'stall'
      ),
      work(
        'hanyang',
        '종이를 붙인 부챗살이 얼마나 촘촘하게 놓였는지 보세요. 은수에게 말을 걸면 부채에 담은 풍경을 들려줍니다.'
      ),
      royal(
        '숭례문',
        '숭례문',
        '돌로 쌓은 아랫부분과 나무로 지은 윗부분을 나누어 보세요. 지붕 두 겹이 하늘 끝에 살짝 걸립니다.',
        'gate'
      ),
      royal(
        '버들냇가',
        '버들냇가',
        '냇가를 따라 걸으면 물 건너 처마와 버드나무 사이에 놓인 다리가 보입니다.',
        'water'
      ),
      royal(
        '장승 한 쌍',
        '장승 한 쌍',
        '장승 얼굴을 하나씩 살펴보세요. 어두워진 뒤에는 어느 쪽이 먼저 말을 거는지도요.',
        'guardian'
      ),
      royal(
        '찻상',
        '물가의 찻상',
        '물가에 잠시 앉아 차 한 잔을 청해 보세요. 노을이 지면 처마 끝 등불이 하나둘 살아납니다.',
        'oil'
      )
    ]
  },
  {
    id: 'fortress',
    title: '성문을 나서며',
    headline: '수원에서 개성까지',
    visits: [
      hall(
        'suwon',
        '화홍문',
        '물이 지나가는 무지개 모양 구멍이 몇 개인지 세어 보세요. 한쪽 계단을 따라 올라가면 시야가 달라집니다.'
      ),
      royal(
        '숭례문',
        '숭례문',
        '수원의 수문처럼 휘어진 선이 보입니다. 이번에는 문 아래로 물 대신 사람이 오갑니다.',
        'gate'
      ),
      work(
        'yangju',
        '길가에 선 탈꾼들이 내딛는 발을 눈으로 따라가 보세요. 한 걸음마다 긴 소매가 어깨보다 높이 들립니다.'
      ),
      hall(
        'gaeseong',
        '개성 남대문',
        '문루에 매달린 종을 찾아보세요. 여러 고을을 거친 길 끝에 옛 도읍의 남쪽 문을 만났습니다.'
      ),
      view('gaeseong', '마지막으로 돌다리 곁에 서 보세요. 다리 너머 옛 송도의 골목이 이어집니다.')
    ]
  },
  {
    id: 'east',
    title: '관동의 누마루',
    headline: '금강산에서 동해를 따라',
    visits: [
      view(
        'geumgang',
        '눈앞의 봉우리 사이로 난 흰 자리를 찾아보세요. 멀리 있는 바위일수록 먹이 한결 엷습니다.'
      ),
      deck(
        'gangneung',
        '경포대',
        '누마루에서 시선을 낮추면 물이 보이고 고개를 들면 처마가 보입니다. 두 선 사이에 호수를 담아 보세요.'
      ),
      deck(
        'samcheok',
        '죽서루',
        '경포대와 바닥을 견주어 보세요. 울퉁불퉁한 바위를 만난 기둥들이 제각기 다른 높이에서 시작합니다.'
      ),
      hall(
        'pyeongchang',
        '월정사 팔각구층석탑',
        '바닷바람을 지나 다시 산속으로 들었습니다. 탑의 모서리와 층수를 천천히 헤아려 보세요.'
      ),
      shore(
        'chuncheon',
        '소양강 나루',
        '나란히 누운 나무들을 묶어 놓은 매듭을 살펴보세요. 산에서 내려온 나무가 제 몸으로 물을 건넙니다.'
      )
    ]
  },
  {
    id: 'river',
    title: '두 강 사이로',
    headline: '목계나루에서 한산 모시까지',
    visits: [
      shore(
        'chungju',
        '목계나루',
        '창고에 있어야 할 짐이 배에 가득합니다. 강을 따라 멀리 보낼 물건들을 살펴보세요.'
      ),
      view('danyang', '물 위에 따로 서 있는 봉우리 세 개를 찾아보세요. 한 걸음 옮기면 앞뒤가 겹쳐 보입니다.'),
      work(
        'cheongju',
        '바르게 읽히도록 찍으려면 글자는 어떻게 놓아야 할까요? 책 위 글자와 활자 면을 견주어 보세요.'
      ),
      hall(
        'cheongju',
        '용두사지 철당간',
        '셋째 철통에서 글자를 찾아보세요. 종이로 펴낸 글과 쇠에 돋을새김한 글은 어떻게 다를까요?'
      ),
      shore(
        'gongju',
        '금강과 공산성',
        '이제 금강에 닿았습니다. 강가에서 능선으로 올라가는 성벽의 선을 따라가 보세요.'
      ),
      hall(
        'gongju',
        '공북루',
        '문 바깥에서 바라본 강과 성 안에서 문 너머로 보는 강이 어떻게 달라지는지 살펴보세요.'
      ),
      work(
        'hansan',
        '베틀에 걸린 실과 손 사이를 들여다보세요. 모시는 무더운 날 몸에 붙지 않아 여름옷에 썼습니다.'
      )
    ]
  },
  {
    id: 'island',
    title: '서해의 두 물때',
    headline: '한산에서 강화와 몽금포로',
    visits: [
      work('hansan', '옷감을 한 뼘 짜는 동안 베틀의 북은 몇 번을 오갈까요? 짜는 이에게 인사를 건네 보세요.'),
      shore(
        'ganghwa',
        '강화의 돈대',
        '바다 쪽에서 해안으로 시선을 돌려 보세요. 낮은 언덕 위에서 수평선을 지켜보는 자리가 돈대입니다.'
      ),
      work('ganghwa', '자리에 놓인 무늬를 한 줄씩 따라가 보세요. 한산의 모시와는 다른 촘촘함을 만납니다.'),
      shore(
        'jangyeon',
        '몽금포',
        '바위 아래 모래를 살펴보세요. 노을이 질 때면 흰 모래와 붉은 돌빛이 한결 가까워집니다.'
      )
    ]
  },
  {
    id: 'south',
    title: '대숲 지나 남원',
    headline: '한지와 대오리와 오작교',
    visits: [
      hall(
        'jeonju',
        '풍남문',
        '문 바깥에 서서 겹쳐 보이는 지붕 선을 따라가 보세요. 그 아래가 전주 읍성의 남쪽 길이었습니다.'
      ),
      work('jeonju', '종이를 받치는 네모난 발을 보세요. 대오리 사이로 물이 빠지면서 젖은 섬유만 남습니다.'),
      work(
        'damyang',
        '전주에서 종이를 뜰 때 쓰던 가느다란 대오리가 여기서는 바람이 통하는 여름 살림이 됩니다.'
      ),
      work(
        'boseong',
        '솥 안으로 손을 모았다가 흩는 동작을 보세요. 따뜻한 찻잎에서 피어날 향을 떠올려 보세요.'
      ),
      deck(
        'namwon',
        '광한루',
        '건너온 다리를 뒤돌아보세요. 물 위 다리와 누각을 견우와 직녀 이야기 속 은하수에 빗대었습니다.'
      )
    ]
  },
  {
    id: 'sea',
    title: '제주로 가는 길',
    headline: '보성 찻잎에서 제주 귤까지',
    visits: [
      work(
        'boseong',
        '찻잎을 덖는 손이 얼마나 자주 움직이는지 보세요. 찻집에 잠시 들렀다 바다로 가셔도 좋습니다.'
      ),
      shore(
        'jeju',
        '현무암 돌담',
        '배에서 내린 뒤 검은 돌 틈으로 드나드는 바람을 떠올려 보세요. 육지의 담장과 어떻게 다른가요?'
      ),
      hall(
        'jeju',
        '관덕정',
        '기둥 하나를 곁에 두고 처마 아래로 들어가 보세요. 앞마당이 그림처럼 네모지게 보입니다.'
      ),
      work('jeju', '돌담 안에서 고르는 귤을 살펴보세요. 가까이 다가가 한 꾸러미 값을 물어볼 수도 있습니다.')
    ]
  },
  {
    id: 'harbor',
    title: '바다에서 산사로',
    headline: '부산포에서 통영을 거쳐 합천으로',
    visits: [
      shore(
        'dongnae',
        '부산포',
        '나루에 맨 밧줄과 배의 높이를 보세요. 물을 따라 무거운 선체가 아주 조금씩 오르내립니다.'
      ),
      shore(
        'tongyeong',
        '통제영 판옥선',
        '판옥선의 넓은 윗마루와 그 아래 노 젓는 자리를 나누어 보세요. 부산포의 작은 배와 생김새가 다릅니다.'
      ),
      hall(
        'tongyeong',
        '세병관',
        '넓은 마루를 받치는 기둥 사이를 걸어 보세요. 시선이 막히지 않고 마당과 처마가 이어집니다.'
      ),
      hall(
        'hapcheon',
        '해인사 장경판전',
        '산길 끝에 나무로 만든 긴 전각이 있습니다. 안에 간직한 수많은 판목을 떠올려 보세요.'
      ),
      work(
        'hapcheon',
        '판 위에 종이를 놓을 때 글자가 어느 쪽을 향하는지 보세요. 나뭇결에 스민 먹이 종이 위로 옮겨 갑니다.'
      )
    ]
  },
  {
    id: 'stars',
    title: '별을 보던 사람들',
    headline: '안동 하회에서 경주의 능길까지',
    visits: [
      view(
        'andong',
        '물길이 휘어지는 자리를 찾고 마을 쪽으로 돌아서 보세요. 지붕들이 강을 마주 보고 있습니다.'
      ),
      work(
        'andong',
        '나무 탈의 턱을 살펴보세요. 움직일 수 있게 만들어 고개를 들거나 숙이면 표정이 달라집니다.'
      ),
      hall(
        'andong',
        '병산서원',
        '돌계단을 올라 마루에서 뒤돌아보세요. 누마루 기둥 사이로 산이 몇 폭의 병풍으로 나뉘나요?'
      ),
      view(
        'gyeongju',
        '지붕 사이로 보이는 첨성대의 잘록한 허리에 눈을 맞춰 보세요. 조선의 길 옆에서 신라의 돌을 만납니다.'
      ),
      hall(
        'gyeongju',
        '불국사 두 탑',
        '대웅전을 향해 두 탑 사이로 걸어보세요. 해가 기울면 난간과 지붕돌 아래 그림자가 짙어집니다.'
      ),
      work('gyeongju', '별자리를 옮기는 붓끝을 보세요. 밤을 골라 이 종이처럼 어두워진 하늘을 올려다보세요.')
    ]
  },
  {
    id: 'mask',
    title: '황해의 풍류',
    headline: '연못가에서 탈춤판으로',
    visits: [
      deck(
        'haeju',
        '부용당',
        '연못 위에 섬처럼 떠 있는 누각 아래를 살펴보세요. 물에 비친 처마 하나가 더 생겼습니다.'
      ),
      work('jangyeon', '조개껍데기를 고르는 손을 살펴보세요. 물가에 들러 붉은 바위와 흰 모래도 찾아보세요.'),
      work(
        'sincheon',
        '벌통 가까이에서 속을 파낸 나무의 두께를 살펴보세요. 산벚꽃이 피면 골짜기가 더 바빠집니다.'
      ),
      work('bongsan', '탈 너머 두 눈과 한삼 자락을 살펴보세요. 곁에 다가가 장단을 청하면 북소리가 울립니다.'),
      work(
        'hwangju',
        '키를 흔들면 무거운 알곡은 어디에 남는지 지켜보세요. 들판을 지난 바람이 이곳에서는 일을 합니다.'
      )
    ]
  },
  {
    id: 'west',
    title: '대동강을 건너',
    headline: '평양에서 의주로 가는 길',
    visits: [
      hall('pyeongyang', '대동문', '성 안에서 물가로 나가는 길을 내려다보세요. 큰 강을 앞에 둔 문입니다.'),
      deck(
        'pyeongyang',
        '부벽루',
        '기둥 바깥으로 탁 트인 대동강이 보입니다. 잔잔한 강물에 어떤 빛이 비치는지 살펴보세요.'
      ),
      deck(
        'anju',
        '백상루',
        '난간 너머의 강은 청천강입니다. 평양의 누각과 견주어 기둥이 풍경을 나누는 모양을 살펴보세요.'
      ),
      view(
        'yeongbyeon',
        '물가에서 한 걸음 물러나 바위와 꽃 사이에 고인 빛을 바라보세요. 약산의 봄을 떠올린 자리입니다.'
      ),
      shore(
        'uiju',
        '압록강 나루',
        '강을 마주하고 짐을 실어 나를 자리를 살펴보세요. 나라를 오가던 사신의 여정도 이 나루로 이어졌습니다.'
      )
    ]
  },
  {
    id: 'north',
    title: '눈길과 북쪽 바다',
    headline: '덕원에서 두만강을 거쳐 묘향산으로',
    visits: [
      shore(
        'wonsan',
        '덕원의 덕장',
        '바람이 지날 만큼 간격을 두고 물고기를 걸어 두었습니다. 바닷가의 겨울을 준비하는 손길을 살펴보세요.'
      ),
      hall(
        'hamheung',
        '함흥본궁',
        '대문을 지나 정전 쪽으로 걸어 보세요. 한양의 궁궐과는 다른 마당의 너비가 느껴집니다.'
      ),
      work(
        'kyongsong',
        '물레 곁에 서서 그릇의 벽이 될 흙가래를 살펴보세요. 손으로 쌓은 한 줄이 둥근 테가 됩니다.'
      ),
      shore(
        'hoeryeong',
        '두만강 회시',
        '눈 덮인 강가에 어떤 물건을 가지고 나왔을까요? 북방 장터를 오갔을 이들을 떠올려 보세요.'
      ),
      view('gapsan', '솔가지에 눈이 얹힌 곳을 찾아보세요. 흰 종이 한쪽을 남겨 둔 것처럼 숲이 밝습니다.'),
      view('myohyang', '먼 길 끝에 솔숲 아래 절집이 보입니다. 숲에서 향을 담는 이를 찾아가 보셔도 좋아요.')
    ]
  },
  {
    id: 'trails',
    title: '팔도의 여덟 샛길',
    headline: '백두산에서 남해를 돌아 금강산까지',
    visits: [
      trail(
        'gapsan',
        '백두산 천지',
        '하늘을 품은 물그릇에도 작은 틈이 있습니다. 건너편 능선이 물가까지 낮아지는 자리를 찾아보세요.'
      ),
      trail(
        'yeongbyeon',
        '약산동대',
        '눈밭에서 봄으로 왔습니다. 꽃 사이로 난 흙길을 내려다보고 다시 서쪽 벼랑으로 돌아서 보세요.'
      ),
      trail('hwangju', '들녘 물레방아', '나무 바퀴 오른쪽을 보세요. 긴 막대가 공이를 들어 올리고 놓습니다.'),
      trail(
        'ganghwa',
        '부근리 고인돌',
        '돌 사이의 빈틈을 통해 반대편 풍경을 바라보세요. 가까이 다가서면 돌의 너비가 짐작됩니다.'
      ),
      trail(
        'damyang',
        '소쇄원 광풍각',
        '징검다리에서 담장 아래로 눈을 옮겨 보세요. 담을 가로질러 개울이 안으로 들어옵니다.'
      ),
      trail(
        'dongnae',
        '동래읍성 북문',
        '문 앞에서 한 바퀴 돌아보세요. 둥근 옹성 너머로 바다에서 온 바람이 넘어옵니다.'
      ),
      trail(
        'danyang',
        '단양 석문',
        '강물이 바위 사이로 어른거립니다. 돌기둥 사이로 먼 곳의 배를 찾아보세요.'
      ),
      trail(
        'geumgang',
        '구룡폭포',
        '폭포를 따라 눈길을 천천히 내려 보세요. 금강산 바위가 가장 짙어지는 곳에서 여행을 마칩니다.'
      )
    ]
  },
  {
    id: 'temples',
    title: '산사에 드는 바람',
    headline: '가야산에서 오대산을 지나 묘향산까지',
    visits: [
      hall(
        'hapcheon',
        '해인사 장경판전',
        '먼저 둥근 문에서 왼쪽으로, 다시 오른쪽으로 기둥 사이를 세어 보세요. 한쪽에 일곱 칸씩입니다.'
      ),
      stop(
        'hapcheon',
        '수다라장 살창',
        '수다라장 살창',
        '문 앞에 서면 위아래 살창이 보입니다. 어느 쪽에 창살이 더 길게 드리웠나요?',
        'vents'
      ),
      stop(
        'hapcheon',
        '판전 안뜰',
        '판전 안뜰',
        '지나온 문을 돌아보세요. 바깥에서 보았던 벽과 어디가 달라졌을까요?',
        'vents'
      ),
      stop(
        'hapcheon',
        '법보전 판가',
        '법보전 판가',
        '창 가까이에 서 보세요. 살창 뒤로 포개진 경판 옆면에 옅은 빛이 듭니다.',
        'racks'
      ),
      hall(
        'pyeongchang',
        '월정사 팔각구층석탑',
        '전나무와 탑의 키를 견주어 보세요. 금빛 머리 장식은 어느 가지쯤에 걸리나요?'
      ),
      stop(
        'pyeongchang',
        '돌보살의 공양',
        '돌보살의 공양',
        '두 손을 모은 돌보살과 눈길이 마주칩니다. 보살의 등 뒤로 옮겨 같은 곳을 올려다보세요.',
        'offering'
      ),
      stop(
        'pyeongchang',
        '여덟 귀의 풍경',
        '여덟 귀의 풍경',
        '팔각 지붕돌 끝을 올려다보세요. 소리를 켜고 가만히 섰다 가셔도 좋습니다.',
        'chimes'
      ),
      hall(
        'myohyang',
        '묘향산 보현사',
        '조금 전 만난 월정사 탑과 같은 수의 지붕이 있습니다. 그 뒤 누각 아래로 난 길을 찾아보세요.'
      ),
      stop(
        'myohyang',
        '만세루',
        '만세루 아래',
        '기둥 사이로 얼마나 보이나요? 이제 다음 마당에서 같은 곳을 올려다보세요.',
        'manse'
      ),
      stop(
        'myohyang',
        '보현사 십삼층탑',
        '대웅전과 십삼층탑',
        '여기서는 앞마당보다 네 번 더 세어야 꼭대기에 닿습니다. 첫 지붕돌부터 천천히 세어 보세요.',
        'thirteen'
      )
    ]
  }
];

export const outingById = new Map(outings.map((c) => [c.id, c]));

export function site(town, visit) {
  if (town.stop.id !== visit.id) return;
  return visit.at === 'first'
    ? town.places[0]
    : town[visit.at]?.arrival
      ? town[visit.at]
      : town.places.find((p) => p.name === visit.at && !p.night);
}

export function account({ id, note }) {
  if (note === 'worker:' + id) return handwork[id][5];
  return note ? explanations[note]?.[1] : byId.get(id).story;
}

// Show precisely the transfers the automatic walker will make. These lines
// are an overlay on an old map, not a reconstruction of a post-road.
export function segments(course) {
  const from = course.visits[0].id;
  const path = [{ id: from, visit: 0 }];
  let index = 0;
  for (const { id } of course.visits.slice(1)) {
    const here = path.at(-1).id;
    index++;
    if (here === id) continue;
    for (const e of connections(here, id))
      path.push({ id: e.to, water: e.water, visit: e.to === id ? index : null });
  }
  return path;
}
