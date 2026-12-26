# 한양유람

**[한양유람 플레이하기](https://moonflute.github.io/hanyang_tour/)**

조선 시대 한양에서 영감을 받은 1인칭 수묵화 산책입니다. 걸음을 옮기고 시선을 돌리면 멀리 있는 풍경부터 먹선과 담채가 서서히 채워집니다. WebGL 2를 지원하는 PC와 모바일 브라우저에서 실행할 수 있습니다.

버들냇가에서 무지개다리를 건너 등불 골목으로 들어가 보세요. 서쪽 대숲길과 징검다리, 동쪽 우물가와 나무다리로 물가를 한 바퀴 돌아볼 수 있습니다. 숭례문 안에는 운종가, 동서 골목과 명월정이 이어집니다. 건물과 길은 산책을 위해 재구성했습니다.

## 조작

모바일에서는 왼쪽 원을 밀어 걷고, 다른 손으로 화면을 드래그해 둘러봅니다. 원 밖까지 밀면 달립니다. 오른쪽 아래 **지도**에서 11곳 중 원하는 장소를 선택해 이동할 수 있습니다.

| PC 조작 | 키 또는 동작 |
| --- | --- |
| 걷기와 옆걸음 | W A S D |
| 달리기 | Shift를 누르고 이동 |
| 둘러보기 | 마우스 드래그 또는 Q / E |
| 마우스 고정과 해제 | 더블 클릭 / Esc |
| 지도 | M |
| 시간과 날씨 | T |
| 산책 설정 | Esc |
| 전체 화면 | F |
| 화면 안내 표시와 숨김 | H |

오른쪽 위 풍경 단추에서 한낮, 노을, 달밤과 맑음, 비, 안개를 조합할 수 있습니다. ‘시간이 흐르도록’을 켜면 약 4분마다 하루가 지납니다. 스피커 단추를 누르면 새소리, 발소리, 빗소리와 물소리가 들립니다.

## 개발

Node.js 22.12 이상과 npm을 사용합니다.

```sh
npm ci
npm test
npm run dev
```

- `src/town.js`, `src/river.js`, `src/places.js`에서 지형, 장소와 이동을 관리합니다.
- `src/geometry.js`, `src/architecture.js`, `src/nature.js`에서 건물, 소품, 나무와 사람을 구성합니다.
- `src/renderer.js`, `src/ink-time.js`, `src/lighting.js`에서 먹의 농도, 한지, 조명과 물 반사를 그립니다.
- `src/weather.js`, `src/breeze.js`, `src/audio.js`에서 날씨와 시간에 맞춰 움직임과 소리를 바꿉니다.
- `src/ui.js`, `src/style.css`와 `index.html`에서 지도와 조작 화면을 구성합니다.

이 저장소의 첫 버전은 한양유람 2.0 배포본을 바탕으로 편집 가능한 모듈을 복원한 것입니다. `public/art/hanji.webp`에 건축 무늬와 인물 그림이 들어 있고 각 그림의 위치는 `src/layout.json`에 정의돼 있습니다.

## 빌드와 배포

`main`에 푸시하면 [GitHub Actions](https://github.com/Moonflute/hanyang_tour/actions/workflows/pages.yml)에서 테스트와 빌드를 실행합니다. 정적 파일 경로 검사까지 통과하면 `dist/` 내용만 GitHub Pages에 배포합니다. 같은 워크플로를 Actions 탭에서 수동 실행할 수도 있습니다.

```sh
npm run build
node scripts/check-dist.mjs
npm run preview
```

`npm run offline`은 그림, 글꼴, 게임 코드와 라이선스를 포함한 단일 파일 `Hanyang.html`을 생성합니다.

## 사용한 라이브러리와 글꼴

Three.js는 MIT 라이선스를 따릅니다. East Sea Dokdo, Ma Shan Zheng, Gowun Batang은 필요한 글자를 추려 사용합니다. 라이선스 파일은 `public/three-LICENSE.txt`와 `public/fonts/`에 포함했습니다.
