import {workshop,lookout} from '../world/workshop.js';
import {drawActor, beginDay} from '../world/actors.js';
import {lantern,crock} from '../architecture.js';
import {tree,grass} from '../nature.js';
import {InkBatch, sin,cos} from '../geometry.js';
import {prop,oval} from './living.js';

// These are small genre scenes, not reconstructions of individual buildings.
export const houses={
 inn:['주막','국밥 한 술','무쇠솥에서 막 퍼낸 국밥이에요. 뜨거우니 호호 불어 드세요.','tea'],
 porch:['누마루','차 한 잔','두 손에 찻잔을 감싸니 손끝이 따뜻해진다. 처마 밖으로 산빛이 번진다.','tea'],
 class:['서당','글 읽기','하늘 천, 따 지. 한 아이가 먼저 읽으니 뒤따라 글소리가 번진다.','paper'],
 forge:['대장간','쇠 두드리기','달군 쇠를 메로 두드리고 다시 화덕에 넣는다. 오늘은 밭 갈 보습을 벼린다.','mallet'],
 clay:['옹기 공방','물레 돌리기','손바닥에 물을 묻혀 보세요. 흙이 손을 따라 둥글게 올라온답니다.','tea'],
 herbs:['약방','약첩 싸기','말린 귤껍질과 감초를 한지에 싼다. 종이 밖으로도 향이 난다.','paper'],
 shrine:['산사','목탁 울리기','목탁 소리가 기둥 사이로 흩어지고, 그 자리에 솔바람이 머문다.','woodbell'],
 royal:['궁궐 편전','병풍 살피기','임금의 자리 뒤로 해와 달, 다섯 봉우리와 소나무가 펼쳐진다. 일월오봉도다.','paper']
};
export function roomsFor(s){
 if(s.epoch&&s.year<1392)return [];
 const keys=['inn','porch','clay','forge'];
 if(!s.epoch||s.year>=1590)keys.push('class','herbs');
 if(!s.epoch||s.year<1910)keys.push('shrine');
 if(s.id==='hanyang'||(s.key==='seoul'&&(s.year<=1590||s.year>=1867&&s.year<1910)))keys.push('royal');
 return keys;
}
const wood='693f2a',red='983e29',ink='312927',gold='d8aa5e',celadon='aac6ae';
function table(s,x,z,h,w=1.1,d=.7){
 const b=s.b;
 b.box(x,h-.05,z,w,.1,d,'985633','boards');
 b.box(x,h-.126,z,w-.06,.08,d-.05,wood);
 for(const i of [-1,1])for(const j of [-1,1]){
   const u=x+i*(w/2-.096),v=z+j*(d/2-.09);
   b.box(u,h*.44,v,.085,h*.88,.085,wood,'timber');
 }
 s.block(x,z,w,d);s.shadow(x,z,w*1.7,d*1.8);
}
function vessel(b,x,y,z,r,col,liquid){
 b.turn(x,y,z,[[r*.41,0],[r*.43,r*.17],[r*.82,r*.47],[r,r*.96],[r*.91,r*.98],[r*.81,r*.62]],col,'paper');
 b.turn(x,y+r*.77,z,[[r*.86,0],[r*.86,.004]],liquid);
}
function book(b,x,y,z){
 b.box(x,y+.026,z,.34,.045,.23,'e5d9be','paper');
 b.flat(x,y+.05,z,.355,.24,'bc985b');
 b.flat(x+.1,y+.052,z,.047,.18,'fff4ce');
 for(let i=-2;i<=2;i++)b.flat(x+.1,y+.055,z+.03*i,.025,.014,ink);
 for(let i=-2;i<=2;i++)b.flat(x-.14,y+.053,z+.045*i,.067,.01,wood);
}
function person(s,art,x,z,heading=0,job,scale=1,variant=0){
 drawActor(s,{kind:'local',art,heading,job,x,z,variant,scale});
 s.block(x,z,.38,.36);
}
function meals(s,inn){
 const b=s.b;
 for(const [x,z] of inn?[[0,.13],[-2.8,-1.82],[3,1.87]]:[[0,.13]]){
   table(s,x,z,.38);
   vessel(b,x,.38,z+.1,inn?.192:.102,'efead2',inn?'ad572d':'986830');
   if(inn){
     for(let i=0;i<12;i++)b.flat(x+.115*sin(i*4),.535,z+.1+.09*cos(i*7),.032,.024,i%3?'ece3c9':'386141');
     vessel(b,x-.31,.38,z-.133,.097,ink,'cd402f');
     vessel(b,x+.3,.38,z-.133,.112,'e6dfca','fffbe7');
   }else crock(b,x-.25,.38,z-.116,.28,.131,celadon);
   for(let j=0;j<2;j++)b.stick([x+.267+j*.025,.4,z+.286],[x+.287+j*.02,.4,z-.019],.007,wood);
 }
 if(!inn)return;
 person(s,0,.92,-1.52,-.54,'tea');
 person(s,2,-2.86,-2.63,.61);
 b.box(3.39,.395,-2.03,2.3,.79,2,'a3886a','stone');
 s.block(3.39,-2.03,2.3,2);
 b.box(3.4,.32,-1,.91,.57,.1,ink);
 b.turn(3.4,.77,-2,[[.52,0],[.65,.29],[.47,.325],[.51,.363],[.129,.51],[.07,.61]],'302d29','timber');
 for(let i=-3;i<=3;i++)b.tri([3.16+i*.08,.085,-.934],[3.36+i*.08,.085,-.934],[3.27+i*.086,.29+s.rand()*.23,-.951],i%2?'cc4823':'fba233');
 for(let i=0;i<5;i++)crock(b,-4.13,0,i*.76-.68,.59+s.rand()*.44,.35,i%2?wood:'654639');
 s.block(-4.13,1,.88,4.2);
}
function school(s){
 const b=s.b;
 table(s,0,-1.52,.68,1.8);person(s,5,0,-2.1,0,'ledger');
 for(const x of [-1.85,-.86,.86,1.85]){
  const z=Math.abs(x)>1?.48:-.175;
  person(s,x>0?11:14,x,z+.5,Math.PI+x*.17,'ledger',.64,x<0?1:2);
  table(s,x,z,.46,.83,.51);book(b,x,.46,z);
 }
 for(let i=0;i<5;i++)book(b,-.48,.68+i*.057,-1.52);
 book(b,.4,.68,-1.49);
}
function craft(s,k){
 const b=s.b,clay=k==='clay',forge=k==='forge';
 person(s,clay?15:forge?7:12,0,-1.75,.05,clay?'pot':forge?'stone':'tea');
 if(clay){
  b.turn(0,0,-1,[[.45,0],[.48,.12],[.122,.15],[.15,.63]],wood);
  const wheel=new InkBatch();
  wheel.turn(0,0,0,[[.5,0],[.51,.072]],'ad8159','timber');
  crock(wheel,0,.07,0,.48,.233,'a15734');
  for(let i=0;i<7;i++)wheel.flat(.41*sin(i),.075,.41*cos(i),.073,.048,'693e2d');
  prop(s.painting,wheel,(o,_,state)=>{
    o.rotation.y=state.peopleTime*1.73+(s.town.work||0);
  }).position.set(0,.63,-1);
  s.block(0,-1,1,1);
  for(let i=0;i<8;i++)crock(b,3.51,.01,i*.85-3,.68+s.rand()*.41,.38,i%3?'724838':'372b27');
  s.block(3.51,.05,.83,7);
 }else if(forge){
  s.block(0,-1,.86,.6);
  b.turn(0,0,-1,[[.33,0],[.28,.5],[.23,.61]],wood,'timber');
  b.box(0,.697,-1,.77,.24,.39,'494440','stone');
  b.box(-.21,.837,-1,.79,.059,.09,'f57833');
  b.box(2.46,.51,-2.36,2,1,1.86,'6f5a48','stone');
  s.block(2.46,-2.36,2,1.86);
  for(let i=0;i<42;i++){
    const x=2.46+s.rand()*1.34-.67,z=-2.36+s.rand()*1.3-.65;
    b.tri([x-.13,1,z],[x+.17,1,z],[x+.093,1.14+s.rand()*.48,z+.083],i%3?'e95828':'ffb039');
  }
  for(let i=0;i<6;i++){
    const z=i*.4-.12;
    b.stick([4.27,0,z],[4.63,1.69,z],.04,wood);
    b.box(4.18,.18,z,.35,.28,.08,'504839');
  }
  s.block(4.34,1,.62,3);
 }else{
   table(s,0,-1,.75,2.36,.87);
   for(let i=-2;i<=2;i++){
    vessel(b,i*.416,.75,-1,.17,celadon,i%2?'70552e':'88943b');
    b.flat(i*.416,.762,-.727,.36,.24,'eedeb7');
   }
   for(let i=-4;i<5;i++){
    const x=.88*i;
    b.stick([x,3.39,-2.65],[x,2.64,-2.65],.011,ink);
    for(let j=-2;j<=2;j++)b.stick([x,2.69,-2.65],[x+.092*j,2.25+s.rand()*.183,-2.65+s.rand()*.151],.032,j%2?'766734':'6d7336',.065);
   }
 }
 for(const side of (clay||forge)?[-1]:[-1,1]){
  s.frame(side*4.31,0,-side*Math.PI/2);
  b.box(0,1.34,0,5.62,2.68,.63,wood,'timber');
  s.block(0,0,5.62,.8);
  for(let i=0;i<4;i++){
    b.box(0,.153+i*.631,.29,5.66,.09,.46,'523526');
    for(let j=-5;j<=5;j++){
      const x=j*.495,y=.21+i*.63;
      if(clay)crock(b,x,y,.31,.3+s.rand()*.26,.18,(i+j)%2?celadon:'8f5c40');
      else if(forge)b.box(x,y+.1,.31,.35,.18,.26,i%2?ink:'574f47');
      else{
       b.box(x,y+.263,.37,.46,.523,.14,'a16942','boards');
       b.panel(x,y+.307,.449,.103,.21,'f7eed7','藥');
       b.box(x,y+.131,.48,.058,.066,.061,gold);
      }
    }
  }
 }
 s.frame();
}
function ceremonial(s,royal){
 const b=s.b;
 if(royal){
  b.box(0,1.56,-3.26,5.43,3.12,.18,'295460');
  for(const x of [-2,-1,0,1,2]){
    const y=2.26-.48*(Math.abs(x)%2)+.37*(!x);
    for(let j=0;j<4;j++){
      const peak=[x,y-j*.168,-3.12+j*.02];
      b.tri([x-.98,.25,peak[2]],peak,[x+.98,.25,peak[2]],j%2?'579078':'326c64');
      b.stick([x-.98,.25,peak[2]+.01],peak,.018,'c4d5b2');
    }
  }
  for(const i of [-1,1]){
   b.panel(i*1.51,2.62,-3.111,.558,.558,i<0?'f4ead9':'e35b3c','disc');
   for(let j=0;j<3;j++)b.stick([i*(.55+j*.047),1.69,-2.999],[i*(.55+j*.047),.4,-2.99],.017,'bbd8cc');
   b.stick([i*2.33,.275,-2.9],[i*2.12,1.41,-2.9],.088,red,.05);
   for(let j=0;j<5;j++)oval(b,i*(2.22+.28*cos(j)),1.34+.21*sin(j),-2.91,.272,.151,.106,'3f7250');
   for(let j=0;j<3;j++)b.box(i*(1.63-.31*j),.166+j*.18,-1.76,.334,.29+j*.28,1.86,red,'boards');
  }
  b.box(0,.47,-1.87,2,.94,1.8,red,'boards');
  b.box(0,1.19,-2.28,1.28,.78,.13,'812a21');
  b.box(0,.98,-1.83,1.21,.13,.88,gold);
  for(const i of [-1,1])b.box(i*.593,1.18,-1.84,.093,.45,.8,red);
  s.block(0,-2.08,3.67,2.61);
  person(s,1,2.57,-1,-.7);
 }else{
  table(s,0,-1.98,.65,2.98,1.31);
  b.panel(0,1.989,-2.76,2.39,2.39,'dab87a','disc');
  oval(b,0,1.07,-2,.82,.31,.49,'c79048');
  oval(b,0,1.54,-2,.51,.68,.38,gold);
  oval(b,0,2.26,-2,.323,.397,.32,gold);
  oval(b,0,2.56,-2,.324,.21,.33,ink);
  for(let i=0;i<5;i++)b.panel(0,1.93-.16*i,-1.61,.16,.13,red,'disc');
  for(const i of [-1,1]){
    oval(b,.43*i,1.42,-1.8,.18,.34,.26,'be833d');
    b.stick([i,.66,-1.8],[i,1.43,-1.8],.045,'f8ead4');
    oval(b,i,1.48,-1.8,.036,.1,.04,'eb863e');
    for(const x of [.086,.13])b.panel(x*i,2.28,-1.681,.062,.017,ink,'disc');
  }
  person(s,10,-2.33,-.9,.86);
 }
}
export function interior(painting,stop,kind){
 const room={stop,indoor:kind,trees:[],blocks:[],actors:[],figures:[],elevation:()=>0,start:lookout(0,3.24,0,-1,kind==='royal'||kind==='shrine'?-.06:-.174)};
 const s=workshop(painting,room),b=s.frame();
 const rich=kind==='royal'||kind==='shrine',frame=rich?red:wood;
 for(let i=-6;i<=6;i++){
   b.box(i*.772,-.083,0,.765,.166,8.4,'af845d','boards');
   b.box(i*.772,3.57,0,.235,.235,8.41,frame,'timber');
 }
 b.box(0,3.76,0,10,.17,8.51,'825939','boards');
 for(const z of [-4,4]){
  
  for(let i=-2;i<=2;i++){
   const x=i*2.39;
   b.turn(x,0,z,[[.212,0],[.168,.19],[.135,3.4]],frame,'timber');
   if(i===2)break;
   if(z>0||rich||Math.abs(x+1.195)>1.8){
    for(let j=0;j<3;j++)b.box(x+.391+j*.797,1.62,z,.761,3.2,.093,'f7eacd','screen');
    b.box(x+1.195,.35,z,2.394,.69,.162,wood,'boards');
   }
  }
 }
 for(const i of [-1,1]){
   b.box(0,3.24,3.92*i,10,.31,.43,frame,'timber');
   b.box(0,3.091,3.92*i,10,.085,.47,rich?'447868':'4c3928');
   
   for(const j of [-1,1]){
     lantern(b,i*1.732,2.591,j*2.11,.187);
     b.box(i*2.33,3.39,j*2,4.83,.2,.222,frame,'timber');
   }
   s.frame(i*4.86,0,-i*Math.PI/2);
   for(let j=-2;j<2;j++){
     b.box(2*j+1,1.65,0,1.98,3.29,.19,'ebdec4','paper');
     b.box(2*j,1.65,0,.138,3.3,.32,frame,'timber');
     b.box(2*j+1,.41,0,2.01,.83,.29,frame,'boards');
     if(rich||j===0)b.box(2*j+1,2.11,.123,1.51,1.51,.046,'e9dabe','screen');
   }
   s.frame();
 }
 const mark={inn:'酒',porch:'茶',class:'書',herbs:'藥',clay:'木',forge:'商',shrine:'香',royal:'墨'}[kind];
 for(const i of [-1,1]){
  const x=i*2.99;
  b.box(x,2.18,-3.83,.65,1.654,.045,wood);
  b.panel(x,2.18,-3.79,.555,1.47,'fff7e6',mark);
 }
 if(kind==='inn'||kind==='porch')meals(s,kind==='inn');
 else if(kind==='class')school(s);
 else if(rich)ceremonial(s,kind==='royal');
 else craft(s,kind);
 s.flush();
 if(!rich){
  s.frame(0,0,0,-.42);
  s.b.flat(0,0,-27,76,48,'e9e2c9','earth');
  for(let i=-7;i<8;i++){
   const x=3.19*i-1,z=-9-s.rand()*9,h=3.6+s.rand()*5;
   tree(s,x,z,h,i%3===0);room.trees.push([x,z,h,i%3===0]);
  }
  for(let i=0;i<60;i++)grass(s,-6+12*s.rand(),-5-s.rand()*7);
  s.b.box(0,.65,-8.64,22,1.29,.55,'e4d9bc','stone');
  s.b.box(0,1.36,-8.64,22,.14,.78,'453c35','roof');
  s.flush();
 }
 // Resolve the outside walls last so furniture corners cannot nudge the viewer through them.
 s.frame();
 for(const i of [-1,1]){
  s.block(0,4.4*i,11,1);
  s.block(5.27*i,0,1,10);
 }
 beginDay(room,painting);
 return room;
}
