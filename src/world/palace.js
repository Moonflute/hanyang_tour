import { ornament } from '../life/ornaments.js';
import { sin, cos, TAU, PI, tint } from '../geometry.js';
import { roof, lantern } from '../architecture.js';
import { river } from '../places.js';
import { lampPost } from '../river.js';
import { rock, plant, lotus } from './terrain.js';
import { plaque, inscription } from './lettering.js';
import { lookout } from './workshop.js';

const vermilion='963c31',cedar='66443b',verdigris='397766', blue='354f68', dark='342c29',ivory='eae0cf',gold='eab466';
const stone=['d8d1bd','e2dcd0','c6bba6','cbbeac','cfcac3','e3decd'];
const both=[-1,1];

export const palaceNotes={
  gyeongbok:['경복궁과 광화문','태조가 한양에 새 궁궐을 세운 때는 1395년이다. 광화문은 그 남쪽 정문이다. 세 홍예 가운데 길은 임금의 길이었다. 앞에 펼쳐진 육조거리에 나라의 일을 보는 관청이 있었다. 임진왜란으로 불탄 궁은 1867년에 다시 섰다. 이곳은 중건 이후의 모습을 참고해 거리를 줄인 상상도다.'],
  royalGuard:['궁궐의 수문군','수문장은 궁궐 문을 지키고 여닫는 일을 맡았다. 문을 열 때는 명령을 확인하고 표신을 맞췄다. 근무를 바꾸면 문을 맡은 사람도 열쇠와 함께 바뀌었다. 문 안으로 들어가 다음 누각의 문 사이로 이어지는 길을 찾아보자.'],
  palaceBridge:['흥례문과 영제교','흥례문과 근정문 사이에 금천이 흐른다. 궁궐 안으로 들어가며 물을 건너는 돌다리가 영제교다. 물가의 석수들은 몸을 낮추고 물을 들여다본다. 발밑의 돌과 다리 양쪽 난간을 살펴보자.'],
  rank:['조정의 품계석','근정문과 근정전 사이의 너른 마당을 조정이라 부른다. 품계를 새긴 돌이 동서로 열두 개씩 서 있다. 임금이 남쪽을 바라보면 왼편인 동쪽에 문관이, 서쪽에 무관이 관직의 품계에 따라 줄지어 섰다.'],
  throne:['근정전과 일월오봉도','왕의 즉위식과 나라의 큰 의식을 치르던 정전이다. 지붕은 두 층으로 보이지만 안으로 들어서면 천장이 높고 한 층으로 트였다. 어좌 뒤 병풍에는 해와 달, 다섯 봉우리와 물, 소나무가 그려져 있다. 임금이 앉아 그림을 완성하는 자리다.'],
  pond:['경회루와 연못','근정전 서쪽 큰 연못에 섬을 두고 누각을 세웠다. 나라의 잔치를 열거나 외국에서 온 사신을 맞던 곳이다. 아래층에는 바깥쪽 네모기둥과 안쪽 둥근기둥을 합해 돌기둥 48개가 서 있다. 수면과 처마 사이를 가로지르는 시선을 따라가 보자.'],
  fragrance:['향원정과 취향교','고종 때 경복궁 북쪽 후원에 연못을 파고 섬을 만들어 육각 정자를 세웠다. 향원은 연꽃 향기가 멀리 퍼져 나간다는 뜻을 품고 있다. 건청궁 쪽에서 건너오는 취향교가 섬의 북쪽으로 이어진다.'],
  haetae:['광화문 해치','뿔이 하나인 상상의 동물 해치는 시비를 가리는 신령한 짐승으로 전해진다. 해태라고도 부른다. 둥근 눈과 말린 갈기를 보고 있으면 길을 지키는 표정이 제법 익살스럽다.']
};

export const palaceView=lookout(.248,-63.52,0,-82,.249);
const smallClamp=t=>Math.max(0,Math.min(1,t));

function place(s,name,x,z,view,id){
  const spot={name,x,z,arrival:view,palace:true};
  s.town.places.push(spot);
  if(id)s.town[id]=spot;
}

function ground(s) {
  const {town,b}=s;
  const pools=town.pools=[[-15,-108,15,-104],[-52,-151,-21,-125],[-13,-179,12,-157]];
  // Cut the ground plane around the water. The existing river's water
  // shader and reflection camera are reused at exactly the same level.
  const edge=[-193,-179,-157,-151,-125,-108,-104,-78];
  const paving=(l,r,u,v)=>{
    for(let z=u;z<v;z+=10)for(let x=l;x<r;x+=9){
      const w=Math.min(9,r-x),d=Math.min(10,v-z);
      b.flat(x+w*.5,-.006,z+d*.5,w,d,'f4ecda','earth');
    }
  };
  for(let j=1;j<edge.length;j++){
    const v=edge[j],u=edge[j-1],p=pools.find(q=>q[1]===u);
    if(p){
      paving(-74,p[0],u,v);paving(p[2],55,u,v);
    }else paving(-74,55,u,v);
  }
  for(const [x,z,u,w] of pools){
    const X=(x+u)/2,Z=(z+w)/2;
    b.flat(X,river.level,Z,u-x+.12,w-z+.1,'ff00ff','white',0);
    for(const d of both){
      const t=d>0?z:w;
      b.box(X,-.74,t-d*.09,u-x+.51,1.465,.203,'aea695','stone',false);
      b.box((d>0?x:u)-d*.085,-.74,Z,.212,1.465,w-z,'b9b0a1','stone',false);
      for(let j=x;j<u;j+=1.5){
        if(z===-108&&Math.abs(j)<3.1)continue;
        b.box(j+.75,.047,t-d*.19,1.492,.094,.4,s.pick(stone),'paper',false);
      }
    }
  }
  town.blocks.push([-15,-108,-2.13,-104],[2.13,-108,15,-104],[-52,-151,-21,-145.27],[-52,-130.69,-21,-125],
    [-52,-145.27,-46.783,-130.69],[-27.222,-145.27,-21,-141.928],[-27.222,-134.075,-21,-130.69],
    [-27.222,-140.262,-21,-138.835],[-27.222,-137.164,-21,-135.742],
    [-13,-179,-1.21,-171.37],[1.21,-179,12,-171.37]);
  town.crossings.push([-2.08,-108.33,2.08,-103.67],[-1.16,-179,1.16,-171.25]);
  // Side margins of the island are accessible within a square platform.
  town.blocks.push([-13,-171.37,-3.54,-164],[3.54,-171.37,12,-164],[-13,-164,12,-157]);
  s.flush();
}

// The eaves rest on layered brackets in red, malachite, ochre and indigo.
// No transparent panels are needed for the column bays beneath them.
function bracket(b,x,y,z,width=.421,depth=1){
  for(const d of [0,1,2]){
    const c=d===1?'ac6444':d===2?'447568':'537a71';
    b.box(x,y+d*.148,z+depth*d*.082,width*(1+d*.51),.142,.49+d*.161,c,'timber',false);
  }
  b.box(x,y+.174,z+.516*depth,.195,.114,.197,'465665');
  b.box(x,y+.186,z+.625*depth,.079,.082,.019,gold);
}

function beam(b,w,y,z,dir,rich){
  b.box(0,y-.27,z,w+.43,.191,.32,verdigris,'timber',false);
  if(!rich)return;
  b.box(0,y-.053,z,w+.88,.147,.384,blue,'timber',false);
  b.box(0,y-.155,z+.182*dir,w+.76,.024,.026,gold);
  b.box(0,y-.381,z+.133*dir,w+.44,.066,.076,vermilion);
  const n=Math.ceil(w/1.44);
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5);
    ornament(b,'lotus',x,y-.267,z+.168*dir,w/n,.187);
  }
}
function pillar(b,x,z,start,h,r=.149,c=vermilion){
  b.turn(x,start,z,[[r*1.71,0],[r*1.64,.17],[r*1.236,.26]],'d7cdbc','stone',8);
  b.turn(x,start+.241,z,[[r,0],[r*.958,h-.76],[r*1.037,h-.43],[r*1.121,h-.24]],c,'timber',10,false);
  b.box(x,start+h-.494,z,r*2.174,.192,r*2.231,'815040','timber');
}

// Exterior and interior fronts, stepped brackets, a covered ridge and
// the upper windows. The open central bay is left clear on the ground floor.
export function paintedHall(s,x,z,w,d,y,h,bays,options={}){
  const {open=false,pass=false,rail=false,rich=true,roofRise=2.42,shade=vermilion,sign,sideBays=4,signWidth,signHeight}=options;
  const b=s.frame(x,z);
  const a=w/bays;
  for(const q of both){
    const t=d*.5*q;
    for(let k=0;k<=bays;k++){
      const u=-w*.5+a*k;
      pillar(b,u,t,y,h,rich?.168:.125,shade);
      bracket(b,u,y+h-.543,t,.376,q);
      if(pass){
        s.block(u,t,.41,.37);
        s.shadow(u,t,1.86,1.59);
      }
      if(k===bays)continue;
      if(rich)bracket(b,u+a/2,y+h-.481,t,.259,q);
      if(open)continue;
      const hole=pass&&q>0&&k===Math.floor(bays*.5);
      if(hole)continue;
      const centre=u+a*.5,depth=t-q*.101;
      b.box(centre,y+.426*h,depth,a-.125,.833*h,.16,cedar,'boards',false);
      if(pass)s.block(centre,depth,a-.176,.182);
      b.panel(centre,y+.481*h,depth+q*.095,a-.351,h*.51,rich?'739890':'a4b3a0','screen');
      for(let l=0;l<=4;l++){
        const pos=u+.145+(a-.29)*l*.25;
        b.box(pos,y+.471*h,depth+q*.119,.05,h*.659,.057,verdigris,'timber',false);
      }
      for(const v of [.166,.619,.764])b.box(centre,y+v*h,t+.055*q,a-.187,.071,.067,shade,'timber',false);
      b.box(centre,y+h-.594,t,a-.175,.409,.16,verdigris,'timber',false);
      if(rich) {
        ornament(b,'batten',centre,y+h-.594,t+.091*q,a-.211,.378);
        for (let v=0;v<4;v++) ornament(b,'blossom',u+a*(v+.5)/4,y+.135*h,depth+q*.088,a*.199,.397,'d7c69c');
      }
    }
    beam(b,w,y+h,t,q,rich);
    if(rail){
      b.box(0,y+.756,t+q*.29,w+.373,.104,.114,vermilion,'timber');
      for(let j=0;j<=bays*4;j++)b.box(w*(j/(bays*4)-.5),y+.394,t+q*.29,.064,.691,.081,vermilion);
    }
    if(!open){
      b.box(q*w*.5,y+h*.42,0,.22,h*.84,d,'723d32','boards',false);
      if(pass)s.block(q*w*.5,0,.23,d);
    }
    for(let k=1;k<sideBays;k++){
      const u=d*(k/sideBays-.5);
      if(pass)s.block(q*w*.5,u,.275,.275);
      pillar(b,q*w*.5,u,y,h,.136,shade);
      bracket(b,q*w*.5,y+h-.532,u,.29,q);
    }
    b.box(q*w*.5,y+h-.162,0,.358,.399,d+.52,verdigris,'timber');
  }
  if(!pass)b.box(0,y,0,w+.8,.184,d+.8,cedar,'boards');
  if(sign)plaque(b,sign,0,y+h-.635,d*.5+.551,signWidth??(rich?2.57:2.107),signHeight??(rich?.808:.708));
  roof(b,w+(rich?3.33:2.84),d+(rich?3.41:2.75),y+h+.164,roofRise,rich,!rich);
}

export function passage(b,x,r,z,H,h,D){
  const arch=(k,q,add=0,off=0)=>[x+(r+add)*cos(k*PI/18),h+(r+add)*sin(k*PI/18),z+(D/2+off)*q];
  for(let j=0;j<18;j++){
    for(const q of both){
      const p=arch(j,q),n=arch(j+1,q);
      b.quad([p[0],H,p[2]],[n[0],H,n[2]],n,p,'d7cdbd','stone');
      b.quad(arch(j,q,.364,.047),arch(j+.977,q,.364,.047),arch(j+.977,q,0,.047),arch(j,q,0,.047),
        tint(ivory,.79+.153*cos(3*j)),'paper');
    }
    b.quad(arch(j,1),arch(j+1,1),arch(j+1,-1),arch(j,-1),'8a8377','stone');
  }
  for(const q of both){
    b.box(x+q*(r+.176),h/2,z,.35,h,D+.081,ivory,'stone');
    b.box(x+q*(r+.136),h-.043,z,.426,.181,D+.255,'c6bfb0','paper');
    const a=x+q*(r-.087);
    b.box(a,1.06,z,.15,2.114,3.103,'8b3b30','boards');
    for(let j=0;j<8;j++)for(let k=0;k<4;k++)b.flat(a-q*.08,1.871-j*.205,z+(k-1.5)*.82,.069,.064,'e9bea3','disc');
  }
}

function lion(s,x,z,low){
  const b=s.frame(x,z,low?PI:0);
  const y=low?.11:.59,k=low?.77:1;
  const c=low?'9f9889':'bdb29d';
  b.box(0,y/2,0,1.135,y,1.89,'bbb1a0','stone',false);
  b.turn(0,y,-.312,[[.512*k,0],[.53*k,.528*k],[.42*k,.878*k],[.23*k,1.12*k]],c,'stone',10);
  b.turn(0,y,.369,[[.414*k,0],[.455*k,.48*k],[.395*k,.92*k],[.294*k,1.27*k]],c,'paper',12);
  b.turn(0,y+k*.909,.577,[[.212*k,0],[.391*k,.23*k],[.421*k,.471*k],[.311*k,.734*k],[.033*k,.812*k]],'cec5b4','stone',12);
  for(const d of both){
    b.turn(d*.285*k,y,.674,[[.159,0],[.16,.107*k],[.099,.666*k]],ivory,'stone',7);
    b.stick([d*.123*k,y+1.375*k,.882],[d*.247*k,y+1.412*k,.904],.045,dark,.029);
    b.stick([d*.105*k,y+1.267*k,.807],[d*.051*k,y+1.256*k,.966],.074,'8e8478',.055,6);
    for(let i=0;i<5;i++)b.turn(d*.361*k,y+k*(.665+i*.178),.314,[[.079,0],[.129,.088],[.037,.21]],c,'paper',7);
  }
  b.stick([0,y+1.697*k,.649],[0,y+1.877*k,.711],.082,'93907b',.015,7);
  b.stick([-.187*k,y+1.141*k,.908],[.187*k,y+1.152*k,.908],.036,'5c5345');
  s.block(0,0,1.14,1.81);
  s.shadow(0,0,2.461,3.284);
}
export function inkGate(s,z=-82,guardians=true){
  const w=21.87,D=5.224,H=5.072;
  const b=s.frame(0,z);
  for(const d of both){
    b.box(d*(w/2+7.429)*.5,H*.5,0,w/2-7.429,H,D,ivory,'stone',false);
    s.block(d*(w/2+7.429)*.5,0,w/2-7.429,D);
    b.box(d*3.012,H*.5,0,1.788,H,D,ivory,'stone',false);
    s.block(d*3.012,0,1.788,D);
    for(let j=0;j<9;j++)for(const q of both){
      b.box(d*9.198,j*.54+.51,2.618*q,3.41,.013,.022,'8c8170');
      b.box(d*(8.66+(j%2)*1.12),j*.54+.247,2.636*q,.016,.524,.014,'9a8f7a');
    }
    passage(b,d*5.664,1.768,0,H,1.69,D);
  }
  passage(b,0,2.12,0,H,2.074,D);
  b.box(0,H+.018,0,w+.37,.284,D+.247,'b7ad97','stone',false);
  for(const q of both)for(let j=-10;j<=10;j++){
    b.box(j,H+.283,D*.5*q,.986,.391,.24,ivory,'paper',false);
    b.box(j,H+.49,D*.5*q,.999,.061,.293,blue);
  }
  s.shadow(0,0,28,11,.78);
  for(const d of [0,5.6,-5.6])s.shadow(d,0,5,9,.92);
  paintedHall(s,0,z,16.027,4.606,H+.213,2.638,5,{rail:true,roofRise:1.84});
  paintedHall(s,0,z,13.798,3.789,H+3.114,2.53,3,{sign:'光化門',roofRise:2.68});
  for(const d of both){
    if(guardians)lion(s,d*9.396,z+5.55,false);
    s.frame(0,z);
    lantern(b,d*6.561,H+1.806,2.961,.291);
  }
  s.flush();
}

export function passageGate(s,x,z,sign,double=false) {
  const h=double?3.41:3.75;
  paintedHall(s,x,z,10.362,3.312,.024,h,3,{pass:true,open:true,roofRise:double?1.48:2.11,sign:double?null:sign});
  if(double)paintedHall(s,x,z,8.514,2.916,h+.233,2.029,3,{sign,roofRise:1.729});
  const b=s.frame(x,z);
  for(const d of both){
    for(const q of both){
      b.box(d*(q>0?5.15:1.71),1.407,0,.107,2.809,3.24,'943e32','boards',false);
      s.block(d*(q>0?5.15:1.71),0,.16,3.29);
    }
    lantern(b,d*3.467,h-.936,2.32,.224);
  }
  s.shadow(0,0,16,8,.77);
  s.flush();
}
function gallery(s,x,z,length,yaw=0,solid=true){
  const b=s.frame(x,z,yaw), n=Math.round(length/2.97);
  for(let j=0;j<=n;j++){
    const t=length*(j/n-.5);
    b.box(t,1.273,0,.173,2.56,.178,vermilion,'timber',false);
    b.box(t,2.417,0,.365,.203,.529,verdigris,'timber',false);
    if(!solid)s.block(t,0,.189,.204);
    if(j<n){
      const v=length/n,u=t+v/2;
      if(solid)b.box(u,1.108,-.202,v,2.29,.183,'e4d3b0','paper',false);
      for(const d of both){
        b.quad([t,3.334,.04],[t+v,3.334,.04],[t+v,2.61,d*1.327],[t,2.61,d*1.327],'8a8e90','roof');
        b.box(u,2.554,d*1.293,v,.114,.143,'45362d','timber',false);
        b.box(u,2.372,d*.384,v,.112,.174,cedar,'timber',false);
      }
      if(j%3===1)lantern(b,u,1.895,.795,.173);
    }
  }
  b.box(0,3.326,0,length+.108,.186,.269,dark);
  b.box(0,2.192,0,length,.246,.316,verdigris,'timber');
  if(solid)s.block(0,-.082,length,.465);
  s.shadow(0,0,length+1.6,5.13,.55);
}

function terrace(s){
  const b=s.frame(0,-138);
  const w=26,d=16;
  for(let k=0;k<2;k++){
    const a=w-k*1.63,g=d-k*1.84,y=.806*k;
    b.box(0,y+.36,0,a,.72,g,'d2caba','stone',false);
    b.box(0,y+.734,0,a+.186,.132,g+.156,ivory,'paper',false);
    for(const q of both)for(const dir of both){
      for(let j=1;j<7;j++){
        const x=dir*(3.214+(a*.493-3.214)*(j-1)/5);
        const z=q*g*.49;
        if(q<0&&dir<0&&j%2===0)continue;
        b.turn(x,y+.801,z,[[.112,0],[.083,.586],[.128,.643],[.063,.724]],s.pick(stone),'paper',6);
      }
      const length=a*.493-3.214;
      b.box(dir*(3.214+length*.5),y+1.32,q*g*.49,length,.092,.114,ivory,'stone');
      b.box(dir*a*.493,y+1.32,0,.094,.098,g,ivory,'stone');
      for(let m=1;m<7;m++)b.box(dir*a*.493,y+1.066,q*g*.49*m/7,.116,.553,.113,ivory);
    }
  }
  // Traversal follows an invisible ramp through the shallow steps. The
  // camera remains smooth when passing the small lip between the two tiers.
  for(let j=0;j<12;j++){
    const y=(j+1)*1.609/12;
    const z=12.156-(j+.5)*.431;
    b.box(0,y/2,z,6.062,y,.434,s.pick(stone),'stone',false);
    b.box(0,y-.012,z+.22,6.061,.031,.038,'b0a493','paper');
  }
  for(const q of both){
    b.stick([q*3.024,.164,12.231],[q*3.024,1.748,6.962],.203,'dbd9ce',.205,7,'stone');
    b.box(q*3.026,.532,11.93,.327,.817,.371,ivory,'stone');
    s.block(q*3.027,10.021,.386,4.62);
    s.block(q*7.844,7.801,9.97,.492);
    s.block(q*12.401,0,.41,15.54);
    for(const dir of both){
      const x=q*(dir===1?11.732:9.913);
      b.turn(x,1.611,5.93,[[.177,0],[.42,.261],[.344,.661],[.113,.84],[.117,1.681],[.332,1.761],[.06,2.137]],'ad8c4e','paper',8);
    }
  }
  s.block(0,-7.644,w,.54);
  s.shadow(0,0,w+9,d+9,.78);
  s.flush();
}

function throne(s){
  const b=s.frame(0,-139.841,0,1.63);
  // One continuous screen across six leaves, with waterfalls, peaks, sun
  // and moon. All contours and brush marks are in the same ink atlas.
  b.box(0,1.814,-.894,5.72,3.55,.156,'996032','timber',false);
  b.panel(0,1.831,-.809,5.489,3.348,'325565','paper');
  for(const q of both)b.panel(q*1.539,2.975,-.787,.465,.465,q<0?'e64b31':'fefae2','disc');
  for(let row=0;row<3;row++)for(let j=-2;j<=2;j++){
    const x=j*1.066,z=-.758+row*.026;
    const y=3.081-.58*(j%2)**2-.138*Math.abs(j)-.567*row;
    const r=1.134;
    const peak=(t)=>[Math.max(-2.7,Math.min(2.7,x+t*r)),.561+(y-.561)*(1-Math.abs(t)**1.4)+sin(28*t)*.058,z];
    for(let k=-9;k<9;k++){
      const a=peak(k*.111),c=peak((k+1)*.111);
      const tone=tint(['558c7e','336e65','3b8f73'][row],.819+.283*sin(k*1.77));
      b.quad(a,c,[c[0],.509,z],[a[0],.509,z],tone,'paper');
      b.stick(a,c,.012,'edc373',.008,3);
      if(k%3===1)b.tri(a,[c[0],.575,z+.008],[a[0],.913,z+.008],blue);
    }
  }
  for(let k=-2;k<=2;k++){
    const q=k%2===0?1:-1;
    b.stick([k*1.07+.439,1.664,-.664],[k*1.07+q*.095,.431,-.655],.018,ivory,.044,4);
    for(let j=0;j<6;j++)b.panel(k*1.075+(j-2.5)*.193,.493+sin(j*3.33)*.081,-.62,.246,.163,'afdad2','disc');
  }
  for(const d of both){
    b.stick([2.292*d,.423,-.65],[2.347*d,2.345,-.635],.061,'b5482d',.042,6);
    for(let j=0;j<6;j++)b.panel(2.295*d+.145*sin(3*j),1.453+j*.209,-.596,.661,.334,'285943','pine');
    for(let j=0;j<2;j++)b.box(d*(2.707-j*.896),1.831,-.594,.016,3.348,.02,'be9d5d');
  }
  for(let j=0;j<3;j++)b.box(0,.087+j*.164,.702,5.492-j*.561,.174,2.848-j*.332,vermilion,'boards');
  b.box(0,.861,.227,1.796,.768,.857,'9c3221','timber');
  b.box(0,1.512,-.15,1.741,.874,.164,'aa3d25','boards');
  b.box(0,1.907,-.145,1.874,.079,.238,gold);
  b.box(0,1.223,.262,1.857,.098,.967,'dc8b3c');
  b.panel(0,1.575,-.059,.388,.388,'ffe17d','disc');
  for(const q of both){
    b.box(q*.914,1.436,.357,.137,.387,1.103,vermilion,'timber');
    b.stick([q*.912,1.665,-.174],[q*.912,1.692,.927],.057,gold,.065,7);
    b.turn(q*2.663,0,.177,[[.163,0],[.114,.33],[.103,3.346]],vermilion,'timber',10);
    lantern(b,q*1.916,2.614,.235,.241);
  }
  b.box(0,3.601,-.02,5.944,.328,2.357,verdigris,'boards');
  b.box(0,3.389,.959,5.919,.152,.231,gold);
  for(let j=-13;j<=13;j++)b.box(.214*j,3.226,.961,.146,.219,.117,j%2?verdigris:vermilion);
  s.block(0,-.021,5.791,2.521);
  s.flush();
}

function throneHall(s){
  terrace(s);
  const y=1.632;
  let b=s.frame(0,-138,0,y);
  b.box(0,-.024,0,18.172,.057,10.913,'b29974','boards',false);
  for(let j=-6;j<=6;j++)b.box(1.393*j,.011,0,.023,.02,10.909,'553c2a');
  s.flush();
  paintedHall(s,0,-138,17.97,10.413,y,5.291,5,{sign:null,pass:true,roofRise:2.278});
  paintedHall(s,0,-138,14.631,8.051,y+5.391,3.499,5,{sign:'勤政殿',roofRise:3.71});
  b=s.frame(0,-138);
  for(const d of both){
    for(let j=-1;j<=1;j++){
      const x=5.615*d,z=3.21*j;
      pillar(s.b,x,z,y,5.473,.238);
      s.block(x,z,.471,.471);
    }
    for(let j=-2;j<=2;j++)b.box(0,y+4.461+j*.133,3.902*d,16.304,.163,.373,j%2?verdigris:vermilion,'timber');
    for(let j=0;j<4;j++)lantern(b,d*(2.069+j*1.889),y+3.036,5.852,.26);
    for(let j=0;j<6;j++){
      const t=d*(1.338+1.238*j);
      b.box(t,6.583,0,.318,.256,10.665,verdigris,'timber');
      b.box(t,6.443,0,.179,.076,10.522,'b06836');
    }
  }
  b.box(0,6.398,0,3.052,.221,3.064,'47675a','boards');
  for(const r of [1.46,1.17,.8,.471]){
    for(let i=0;i<8;i++){
      const a=i*PI/4,g=a+PI/4;
      b.stick([cos(a)*r,6.278,sin(a)*r],[cos(g)*r,6.278,sin(g)*r],.051,gold);
    }
  }
  s.flush();
  throne(s);
}

function pavilion(s) {
  const x=-37.05,z=-138;
  const b=s.frame(x,z);
  b.box(0,-.633,0,19.767,1.644,14.77,'e1d8ca','stone',false);
  b.box(0,.221,0,19.82,.201,14.85,ivory,'paper',false);
  // 7 bays by 5 bays, with the 24 stones at the perimeter squared.
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const u=(i-3.5)*2.379,t=(j-2.5)*2.216;
    s.block(u,t,.377,.377);
    if(i===0||i===7||j===0||j===5){
      b.box(u,1.792,t,.386,2.976,.386,'daceb5','stone',false);
    }else b.turn(u,.282,t,[[.203,0],[.192,3.033]],'ddd4c6','stone',10,false);
    b.box(u,3.235,t,.588,.307,.591,'8c4131','timber');
    b.box(u,3.461,t,.889,.142,.816,verdigris,'timber',false);
  }
  for(const d of both)for(const k of [-3.1,0,3.1]){
    if(d<0)b.box(12.929,-.028,k,7.133,.635,1.732,'d6ccbb','stone');
    for(let j=10;j<=16;j++)b.box(j,.551,k+d*.787,.131,.736,.148,ivory);
    b.box(12.997,.797,k+d*.786,6.789,.126,.138,ivory);
    s.block(12.91,k+d*.786,6.829,.141);
  }
  for(const d of both){
    for(let j=-3;j<=3;j++)lantern(b,j*2.38,2.592,d*5.702,.226);
    b.box(0,3.566,d*5.782,18.022,.264,.53,cedar);
  }
  paintedHall(s,x,z,16.845,11.364,3.727,3.372,7,{open:true,rail:true,sign:'慶會樓',roofRise:3.46});
  s.flush();
  s.frame();
  for(let j=0;j<6;j++)lotus(s,-49.343,-127.66-3.587*j,13);
  for(let j=0;j<4;j++)lotus(s,-23.274,j<2?-127.2-j*2.64:-147.72,17);
  s.flush();
}

function hexagon(s){
  const b=s.frame(0,-167.72);
  b.box(0,-.531,0,7.208,1.13,7.424,'a3a369','stone',false);
  b.turn(0,-1.481,0,[[4.843,.1],[4.77,1.168],[3.901,1.51]],'a1997d','stone',16);
  b.turn(0,.03,0,[[2.546,0],[2.521,.223],[2.578,.304]],ivory,'stone',6);
  s.block(0,0,4.552,4.362);
  const point=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  for(let j=0;j<6;j++){
    const a=(j+.5)*PI/3,c=a+PI/3;
    const x=sin(a)*2.071,z=cos(a)*2.071;
    pillar(b,x,z,.31,4.16,.142);
    for(const y of [.971,2.313,2.831,4.349]){
      b.stick(point(a,2.087,y),point(c,2.087,y),.097,y===4.349?verdigris:vermilion,.094,6,'timber');
    }
    const l=point(a,2.069,2.279),r=point(c,2.069,2.279);
    for(let k=0;k<7;k++)b.box(l[0]+(r[0]-l[0])*k/7,2.589,l[2]+(r[2]-l[2])*k/7,.062,.623,.062,cedar);
    const bar=(t,u)=>{
      const g=point(a,3.331*(1-u),4.56+1.769*u*u+.431*u);
      const h=point(c,3.331*(1-u),g[1]);
      return [g[0]+(h[0]-g[0])*t,g[1]+.416*(1-u)*(2*t-1)**2,g[2]+(h[2]-g[2])*t];
    };
    for(let n=0;n<5;n++){
      b.stick(bar(0,n/5),bar(0,(n+1)/5),.091,dark,.084,6);
      for(let k=0;k<4;k++){
        const l=k/4,r=(k+1)/4,q=n/5,h=(n+1)/5;
        b.quad(bar(l,h),bar(r,h),bar(r,q),bar(l,q),'8b9296','roof');
        if(!n)b.stick(bar(l,0),bar(r,0),.086,dark,.076,6);
      }
    }
    b.quad(point(a,2.036,4.322),point(c,2.036,4.322),point(c,2.036,3.084),point(a,2.036,3.084),'78a192','screen');
    lantern(b,x*1.133,3.722,z*1.133,.165);
  }
  b.turn(0,6.642,0,[[.17,0],[.219,.203],[.076,.427],[.04,.557]],dark,'stone',8);
  plaque(b,'香遠亭',0,4.073,2.126,1.45,.498);
  b.box(0,-.101,-7.58,2.428,.264,7.758,cedar,'boards',false);
  s.frame();
  for(let j=0;j<=24;j++)b.box(0,.028,-179.132+j*.321,2.453,.054,.309,'92715a','boards',false);
  for(const d of both){
    for(let k=0;k<7;k++)b.box(d*1.125,.506,-179.201+k*1.281,.105,1.03,.119,vermilion);
    b.box(d*1.126,.808,-175.411,.123,.112,7.815,cedar);
    s.block(d*1.143,-175.413,.117,7.74);
    for(let j=0;j<5;j++)lotus(s,d*8.522,-159.1-j*4.072,17);
  }
  s.flush();
}

export function rankStones(s, firstZ, spacing) {
  const b = s.b;
  // Both sides of the main pathway have a complete group of twelve ranks.
  const ranks=['正一品','從一品','正二品','從二品','正三品','從三品','正四品','正五品','正六品','正七品','正八品','正九品'];
  for(const d of both){
    for(const [j,r] of ranks.entries()){
      const x=3.687*d,z=firstZ+j*spacing;
      const h=1.02-j*.016;
      b.box(x,.086,z,.537,.169,.421,'a89e8b','stone',false);
      b.box(x,h*.51+.166,z,.39,h,.166,'d6cebd','stone',false);
      b.box(x,h+.168,z,.446,.116,.218,'d2cbbb','paper');
      inscription(b,r,x,h*.57+.148,z+.084,.321,.145);
      s.block(x,z,.46,.3);s.shadow(x,z,1.1,.677);
    }
  }
}

function courtyard(s) {
  const b=s.frame();
  for(let j=0;j<46;j++){
    const z=-65.227-j*1.394;
    if(z<-125.7||z<-103&&z>-109)continue;
    for(let k=-1;k<=1;k++){
      const y=k===0?.035:.026;
      b.flat(k*1.17,y,z,1.152,1.379,s.pick(stone),'stone');
    }
  }
  for(let j=-10;j<=10;j++)for(let k=0;k<13;k++)b.flat(j*1.389,.009,-113.443-k*1.141,1.376,1.134,s.pick(stone),'paper');
  b.box(0,.019,-106,4.28,.266,4.74,'cbbda9','stone');
  for(const q of both){
    b.box(2.129*q,.619,-106,.127,.134,4.817,ivory,'stone');
    s.block(2.126*q,-106,.175,4.719);
    for(let j=0;j<=6;j++)b.turn(2.129*q,.128,-103.64-j*.789,[[.101,0],[.082,.552],[.102,.628],[.048,.721]],ivory,'paper',6);
  }
  rankStones(s, -125.917, .959);
  s.flush();
  for(const d of both){
    lion(s,4.347*d,-102.87,true);
    lion(s,4.347*d,-109.19,true);
  }
}

function palaceGreen(s){
  for(const d of both){
    for(let j=0;j<4;j++)plant(s,d*(18.387+j*.28),-68.261-3*j,6.449+s.rand()*2,j%2?'pine':'willow',-.11*d);
    s.flush();
    for(let j=0;j<7;j++)plant(s,24.825*d-(d<0?30:0),-119.809-9.71*j,8.317+s.rand()*4.27,j%3===1?'maple':'pine',.127*d);
    s.flush();
    for(let j=0;j<5;j++)plant(s,d*(15.641+s.rand()*4.427),-155.73-6.58*j,6.211+s.rand()*3.48,j===3?'willow':j===1?'maple':'pine',-.134*d);
    s.flush();
  }
  for(let j=0;j<5;j++)plant(s,-48.177+5.988*j,-121.216,6.97+s.rand()*1.87,j%3===1?'willow':'pine');
  for(let j=0;j<4;j++)plant(s,-47.05+j*7.3,-153.731,6.39+s.rand()*3.64,j%3===2?'blossom':'willow');
  s.flush();
  s.frame();
  for(let j=0;j<14;j++){
    const x=-63.248+7.556*j;
    rock(s,x,-1.85,-200+sin(j*3.446)*2.16,6.948+s.rand()*4,8.576+s.rand()*10,'peak',8);
  }
  s.flush();
}

export function palaceSurface(town){
  const oldArea=town.area,oldLevel=town.elevation;
  town.area=p=>p.z>-62?oldArea(p):p.z>-71?'육조거리 · 광화문':p.z>-85?'광화문':p.z>-100?'흥례문':
    p.z>-108?'영제교':p.z<-155?'향원정':p.x<-15.8?'경회루':p.z>-114.3?'근정문':p.z<-147?'사정전':'근정전';
  town.elevation=({x,z})=>{
    if(z>-63)return oldLevel({x,z});
    if(Math.abs(x)<2.163&&z<-103.21&&z>-108.77)return .151*smallClamp((2.831-Math.abs(z+106))/.73);
    if(x<-20.543&&x>-47&&z<-130.417&&z>-145.553)return .325*smallClamp((-x-20.543)/.929);
    if(z<-125.741&&z>-146.09&&Math.abs(x)<12.681){
      if(z>-130.22&&Math.abs(x)>=3.13)return 0;
      if(z>-130.61&&Math.abs(x)<3.13)return 1.632*smallClamp((-125.741-z)/5.18);
      return 1.632;
    }
    if(z<-164.1&&z>-179&&Math.abs(x)<3.578)return .053;
    return 0;
  };
}

export function palace(s,add){
  const {town}=s;
  const mark=s.painting.scene.children.length;
  // The old north wall opens onto Yukjo Street. Side walls step out at
  // the west gate of the audience court, where the path turns to the lake.
  town.fence[0][1]=-62.537;town.fence[0][2]=-6.07;
  town.blocks.push([6.07,-62.54,32,-62.16],[-32,-116,-22.72,-62.411],[22.72,-198,32,-62],
    [-62,-192,28,-185.47],[-62,-186,-55.473,-114],[-56,-119,-22.691,-114]);
  town.mapBounds=[-58,-188,28,24];
  palaceSurface(town);
  ground(s);
  inkGate(s);
  passageGate(s,0,-97.8,'興禮門',true);
  passageGate(s,0,-111.501,'勤政門',true);
  for(const q of both){
    gallery(s,q*16.69,-82,11.441);
    gallery(s,q*10.602,-97.81,10.739);
    gallery(s,q*10.63,-111.531,10.723);
    gallery(s,q*16.019,-105.067,14.71,PI/2);
    gallery(s,q*16.017,-114.691,6.427,PI/2);
    gallery(s,q*16.048,-131.731,20.465,PI/2);
    gallery(s,q*16.034,-147.729,4.368,PI/2);
    gallery(s,q*10.633,-149.833,10.704);
    s.flush();
  }
  courtyard(s);
  throneHall(s);
  paintedHall(s,0,-152.92,9.902,4.648,.224,3.811,3,{sign:'思政殿',roofRise:2.536});
  s.frame(0,-152.92);
  s.block(0,0,10.14,4.862);
  s.shadow(0,0,14.687,8.63);
  s.flush();
  pavilion(s); hexagon(s);palaceGreen(s);
  s.frame();
  for(const [x,z] of [[-6.39,-71.76],[6.39,-71.76],[-4.51,-91.54],[4.51,-91.54],[-19.188,-129.419],[-19.188,-146.189],
    [-28.92,-123.41],[-39.921,-123.41],[3.57,-156.228],[-3.57,-156.228],[3.29,-180.761],[-3.29,-180.761]]){
    lampPost(s,x,z,2.591,x>0?-1:1,.207);
  }
  s.flush();
  for(const part of s.painting.scene.children.slice(mark))part.userData.palace=true;
  place(s,'경복궁 · 광화문',0,-82,palaceView,'palace');
  place(s,'흥례문과 금천',0,-97.8,lookout(.818,-85.363,0,-97.8,.219));
  place(s,'영제교',0,-106,lookout(1.284,-100.26,0,-106,-.087));
  place(s,'근정문',0,-111.51,lookout(0,-100.62,0,-111.51,.218));
  place(s,'근정전',0,-138,lookout(.829,-115.49,0,-138,.214),'throne');
  place(s,'어좌와 병풍',0,-139.81,lookout(-.183,-134.352,.07,-139.81,.001));
  place(s,'경회루',-37.05,-138,lookout(-23.079,-121.691,-37.05,-138,.132),'pond');
  place(s,'향원정',0,-167.71,lookout(-.91,-156.163,0,-167.71,.094),'fragrance');
  place(s,'경회루 돌기둥',-37.05,-137.991,lookout(-29.64,-137.982,-42,-138,-.042));
  place(s,'취향교',0,-175.932,lookout(1.39,-182.673,0,-167.716,.079));
  for(const [x,z,code] of [[0,-66.22,'gyeongbok'],[0,-79.161,'gyeongbok'],[9.41,-75.237,'haetae'],[-9.41,-75.237,'haetae'],
    [-3.83,-78.778,'royalGuard'],[0,-103.22,'palaceBridge'],[-3.686,-121.77,'rank'],[3.686,-121.77,'rank'],[1.118,-118.53,'rank'],
    [0,-136.982,'throne'],[0,-139.787,'throne'],[0,-132.696,'throne'],[-21.049,-137.956,'pond'],[-34.669,-125.096,'pond'],
    [-25.82,-123.392,'pond'],[-31.86,-137.81,'pond'],[0,-179.467,'fragrance'],[0,-158.79,'fragrance'],[0,-171.132,'fragrance']]){
    add(s,'note',x,z,null,palaceNotes[code][0],{code});
  }
  for(const [j,[x,z,art,name]] of [
    [3.41,-77.209,8,'광화문 수문군'],[-6.741,-76.53,8,'광화문 수문장'],[-2.641,-90.427,12,'약재를 나르는 의관'],
    [5.087,-100.921,8,'흥례문 수문군'],[-4.118,-113.769,8,'근정문 수문군'],[6.441,-125.613,14,'궁중 화원'],
    [-6.336,-131.397,1,'경연에 든 선비'],[-27.942,-123.496,3,'부채 든 궁인'],[-17.504,-139.341,9,'악공 초희'],
    [-17.611,-153.486,5,'책을 든 학자'],[8.223,-182.117,14,'연못을 그리는 화원']
  ].entries())add(s,'neighbour',x,z,art,name,{variant:j%4, court:true});
}
