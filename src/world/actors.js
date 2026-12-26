import * as THREE from 'three';

export const paintings=['./art/friends.webp','./art/neighbours.webp','./art/tales.webp'];
export const occupations=[
  '과실 장수 순덕','선비 윤서','보부상 길수','부채 든 연화',
  '어부 돌석','훈장 송 노인','포목상 금례','대장장이 무쇠',
  '수문군 갑돌','해금잡이 초희','행각승 도현','농부 만석',
  '약방 주인 백 선생','잠녀 오름','화원 묵재','옹기장 막례',
  '방망이 도깨비','솔숲 산신령','도사 전우치','연못의 선녀',
  '까치와 호랑이','달등 할멈','바다의 용왕','장구 도깨비'
];
// Bounding boxes in the three transparent sheets. The feet touch the same
// plane as their shadows, including the separate raised bridge decks.
const bounds=[
  [128,10,338,435],[555,1,795,431],[971,5,1225,435],[1448,6,1651,435],
  [102,456,344,882],[556,449,763,882],[1000,460,1233,881],[1444,451,1680,881],
  [123,9,339,435],[528,24,789,435],[1015,11,1203,434],[1439,7,1714,433],
  [114,450,327,879],[516,454,823,882],[1015,447,1207,880],[1454,464,1675,880],
  [88,19,383,436],[511,7,836,436],[936,4,1278,436],[1352,11,1720,437],
  [38,456,395,870],[498,458,827,877],[929,446,1284,871],[1396,455,1743,875]
];
const heights=[
  1.58,1.86,1.79,1.63,1.78,1.83,1.57,1.75,1.87,1.62,1.71,1.7,1.81,1.61,1.84,1.55,
  1.61,1.93,1.85,1.82,1.43,1.64,1.98,1.58
];
export function portrait(index){
  return `<div class="portrait" style="background-image:url('${paintings[index>>3]}');background-position:${(index%4)*100/3}% ${(index%8>>2)*100}%" aria-hidden="true"></div>`;
}
export function drawActor(s,actor) {
  const {x,z,art,night=false}=actor;
  const [l,t,r,b]=bounds[art];
  const h=heights[art], w=(r-l)*h/(b-t);
  const geo=new THREE.PlaneGeometry(w,h);
  geo.translate(0,h/2,0);
  const uv=geo.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,((i%2?r:l)+(i%2?2:-2))/1774,((i>1?b:t)+(i>1?2:-2))/887);
  geo.setAttribute('tint',new THREE.Uint8BufferAttribute(new Uint8Array(16).fill(255),4,true));
  const mesh=new THREE.Mesh(geo,s.painting.figment?.[art>>3]??s.painting.ink);
  mesh.position.set(x,s.town.elevation({x,z})+.002,z);
  mesh.userData={night,actor:art};
  s.painting.scene.add(mesh);
  s.figures.push(mesh);
  if(!night){
    s.shadow(x,z,1.44,.76,.46);
    s.shadow(x,z,.73,.37,.67);
    s.block(x,z,.4,.35);
  }
}
