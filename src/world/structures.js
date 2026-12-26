import { PI, sin, cos, TAU, tint } from '../geometry.js';
import { roof, lantern, crock } from '../architecture.js';

const dark='423629', red='954836', teal='547168', wood='78533e', pale='d4c7ad';
const stone=['b9ad96','cdc5b3','c4b79f','b3ab99','d8d1bc'];

export function pagoda(s,x,z,stories=9) {
  const b=s.frame(x,z,PI/8);
  const high=stories>=7;
  const plinth=high?2.04:1.68;
  const count=high?8:4;
  b.turn(0,0,0,[[plinth,0],[plinth,.18],[plinth*.87,.25],[plinth*.82,.44],[plinth*.7,.52],[plinth*.7,1],[plinth*.89,1.12],[plinth*.89,1.26]],pale,'stone',count);
  let y=1.26;
  for(let i=0;i<stories;i++){
    const w=plinth*(.8-.04*i),h=i===0?1.21:high?.45:.72;
    const r=w*.57;
    b.turn(0,y,0,[[r*1.14,0],[r*1.14,.11],[r,.18],[r,h]],'c9c3ad','paper',count);
    for(let j=0;j<count;j++){
      const a=j*TAU/count;
      b.stick([sin(a)*r,y,cos(a)*r],[sin(a)*r,y+h,cos(a)*r],.056,'9d917c');
    }
    if(i===0){
      b.box(0,y+.56,r*.938,.48,.79,.14,'5a5142','boards');
      b.box(0,y+.56,r*1.021,.37,.72,.07,'7a6a52','timber');
    }
    y+=h;
    b.turn(0,y,0,[[r,.0],[w*.71,.064],[w*.73,.148],[w*.85,.171],[w*.85,.222],[w,.264],[w,.356],[r,.566]],'aea593','stone',count);
    for(let j=0;j<count;j++){
      const a=j*TAU/count, u=sin(a)*w,v=cos(a)*w;
      b.stick([u*.65,y+.53,v*.65],[u*1.04,y+.4,v*1.04],.052,'ded4bc',.033);
      if(high){
        b.stick([u,y+.34,v],[u,y+.11,v],.009,dark);
        b.turn(u,y+.044,v,[[.044,0],[.041,.049],[.015,.106]],'65593f','paper',5);
      }
    }
    y+=.565;
  }
  b.stick([0,y,0],[0,y+1.82,0],.085,dark,.022,8);
  for(let i=0;i<6;i++){
    const r=.335-.04*i;
    b.turn(0,y+i*.28,0,[[r*.44,0],[r,.12],[r*.64,.19],[r*.36,.22]],'897750','paper',8);
  }
  s.block(0,0,plinth*1.58,plinth*1.58);
  s.shadow(0,0,plinth*3,plinth*2.4);
}

// Curved body of Cheomseongdae, with an open square window in courses 13–15.
export function observatory(s,x,z){
  const b=s.frame(x,z);
  b.box(0,.2,0,5.25,.4,5.25,'b0aa99','stone');
  const r=t=>2.38-1.06*t+.26*sin(t*PI*1.34);
  const point=(a,y,d)=>[d*sin(a),.4+y*.296,d*cos(a)];
  for(let row=0;row<27;row++){
    const n=18-Math.floor(row/6);
    for(let j=0;j<n;j++){
      const a=(j-(row%2?.5:0))*TAU/n,g=a+TAU/n;
      if(row>=12&&row<=14 && cos((a+g)/2)>.948)continue;
      const d=r(row/27),e=r((row+1)/27);
      const col=s.pick(stone);
      b.quad(point(a,row+1,e),point(g,row+1,e),point(g,row,d),point(a,row,d),tint(col,.86+.2*cos(a-.79)),'stone');
      b.stick(point(a,row,d),point(g,row,d),.017,'665f52',.014,3);
      b.stick(point(a,row,d),point(a,row+1,e),.018,'665f52',.011,3);
    }
  }
  b.turn(0,3.63,0,[[1.33,0],[1.19,1.59]],'392e21','timber',14);
  for(let sign of [-1,1]){
    b.box(.645*sign,4.38,1.79,.21,.9,.49,pale,'paper');
    b.box(0,4.4+.53*sign,1.82,1.51,.19,.52,pale,'stone');
    b.box(sign*1.01,8.53,0,.45,.36,2.95,pale,'stone');
    b.box(0,8.89,sign*1.01,2.95,.36,.45,pale,'stone');
  }
  s.block(0,0,5.24,5.24);
  s.shadow(0,0,8,9,.69);
}

export function fortress(s,x,z,brick=false) {
  const b=s.frame(x,z);
  const col=brick?'965548':'b1a694';
  const h=brick?6.4:4.73;
  const n=14;
  for(let i=0;i<n;i++){
    const y=h*i/n;
    b.turn(0,y,0,[[3.26-y*.111,0],[3.26-(y+h/n)*.111,h/n-.008]],tint(col,.9+.16*s.rand()),'stone',12);
    if(i<4||i%3!==0)continue;
    for(let k=0;k<12;k++){
      const a=k*TAU/12,r=3.25-y*.111;
      b.turn(sin(a)*r,y+.074,cos(a)*r,[[.14,0],[.13,.31]],'392e28','white',5);
    }
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    s.frame(x+2.53*sin(a),z+2.53*cos(a),a);
    b.box(0,h+.31,0,1.28,.65,.36,col,'stone');
    b.box(0,h+.31,.191,.16,.26,.02,'3c2d25');
    b.box(0,h+.68,0,1.29,.099,.42,dark,'roof');
  }
  s.frame(x,z);
  for(const u of [-1,1])for(const v of [-1,1]){
    b.box(u*1.5,h+.98,v*1.49,.239,2.35,.244,red,'timber');
    b.box(0,h+2.14,v*1.49,3.69,.34,.41,teal,'timber');
    b.box(u*1.5,h+2.14,0,.36,.33,3.54,teal,'timber');
    lantern(b,u*1.72,h+1.56,v*1.81,.182);
  }
  roof(b,5.46,5.4,h+2.37,1.65,true);
  for(const side of [-1,1]){
    s.frame(x+side*8.82,z-1.3);
    b.box(0,h*.31,0,12.4,h*.62,2.17,'b1a696','stone');
    for(let i=0;i<13;i++){
      b.box(i*.91-5.6,h*.62+.34,0,.813,.69,1.07,pale,'stone');
      b.box(i*.91-5.6,h*.62+.71,0,.85,.125,1.19,dark,'roof');
      b.box(i*.91-5.6,h*.62+.34,.551,.12,.26,.06,dark);
    }
    s.block(0,0,12.49,2.22);
  }
  s.frame(x,z);
  s.block(0,0,6.25,6.19);
  s.shadow(0,0,10,9);
}

export function lectureHall(s,x,z,n=5,library=false) {
  const b=s.frame(x,z);
  const w=n*1.95;
  b.box(0,.29,0,w+.8,.58,5.23,pale,'stone');
  b.box(0,1.93,0,w,2.76,3.95,'968368','boards');
  for(const sign of [-1,1]){
    for(let j=0;j<=n;j++){
      const u=j*1.95-w/2;
      b.turn(u,.5,sign*2.11,[[.243,0],[.247,.28],[.171,.31],[.142,3.09]],red,'timber',8);
      if(j===n)continue;
      b.panel(u+.975,1.99,sign*2.022,1.78,2.36,library?'463933':'bdb78f',library?'boards':'screen');
      for(let k=0;k<(library?11:3);k++){
        const v=u+.17+1.61*k/(library?10:2);
        b.box(v,2.33,sign*2.054,.074,library?1.38:1.97,.09,library?'947655':'526857','timber');
      }
      b.box(u+.975,1.14,sign*2.05,1.8,.54,.084,library?'7b5f43':teal,'boards');
      b.box(u+.975,1.49,sign*2.084,1.8,.075,.091,red);
      if(!library&&j%2===0)lantern(b,u+.975,2.64,sign*2.5,.19);
    }
    for(let j=0;j<3;j++)b.box(0,3.19+j*.157,sign*2.11,w+.52,.155,.5,[teal,red,teal][j],'timber');
  }
  roof(b,w+2.4,6.3,3.67,2.18,true);
  for(let j=0;j<3;j++)b.box(0,.092+.18*j,3.46-.31*j,2.71,.18,.31,pale,'stone');
  s.block(0,0,w+.81,5.22);
  s.block(0,3.11,2.7,1.07);
  s.shadow(0,0,w*1.6,10,.62);
}

export function thatch(s,x,z,yaw=0,island=false) {
  const b=s.frame(x,z,yaw);
  const w=5.6,d=4.02;
  const col=island?'675d50':'ba9d67';
  b.box(0,.21,0,w+.35,.42,d+.3,col,'stone');
  b.box(0,1.23,0,w,2.08,d,island?'968877':'d2c5a4',island?'stone':'paper');
  for(let i=-1;i<=1;i++){
    const a=i*1.78;
    b.box(a,1.21,2.037,1.48,1.63,.08,'685240','timber');
    b.panel(a,1.43,2.086,1.36,.97,'dac7a1','screen');
    b.box(a,1.22,2.103,.061,1.61,.074,dark);
  }
  for(let i=0;i<4;i++)b.box((i-1.5)*1.84,1.22,2.095,.14,2.12,.16,wood,'timber');
  const thatch=(a,t)=>[3.51*sin(a)*(1-.55*t*t),2.17+1.48*t+.11*sin(3*t)+.1*cos(2*a),2.58*cos(a)*(1-t*t)];
  for(let i=0;i<48;i++){
    const a=i*TAU/48,aa=a+TAU/48;
    const tone=s.pick(['d1b171','b3955e','c9ab76','b09268']);
    for(let j=0;j<5;j++){
      const t=j/5,u=(j+1)/5;
      b.quad(thatch(a,t),thatch(aa,t),thatch(aa,u),thatch(a,u),tint(tone,.78+.33*u),'weave');
      b.stick(thatch(a,t),thatch(a,u),i%3?.012:.031,i%3?'917249':'6a5231',.017,3);
      if(j%2===0)b.stick(thatch(a,t),thatch(aa,t),.027,'64472e',.024,3);
    }
    b.stick(thatch(a,0),thatch(aa,0),.112,'987747',.112,5,'weave');
  }
  b.box(0,3.64,0,3.37,.14,.36,'aa8a4e','weave');
  lantern(b,1.4,1.67,2.43,.161);
  s.block(0,0,w+.31,d+.46);
  s.shadow(0,0,8.95,7.62);
}

// Freestanding oil lamp. The flame is a very small luminous surface; its
// wider falloff is part of the village's shared light texture.
export function oilLamp(b,x,y,z){
  b.turn(x,y,z,[[.104,0],[.117,.018],[.048,.073],[.026,.233],[.105,.261],[.111,.297],[.046,.323],[.039,.376]],'8b7047','paper',10);
  b.stick([x,y+.363,z],[x+.022,y+.415,z],.011,'281f1b');
  b.turn(x+.022,y+.402,z,[[.024,0],[.038,.043],[.011,.128],[.001,.163]],'ffe185','lantern',7);
  (b.lamps??=[]).push([...b.world(x,z).slice(0,1),y+b.base+.46,b.world(x,z)[1],.187]);
}

export function harubang(s,x,z,yaw=0) {
  const b=s.frame(x,z,yaw), c='655f57';
  b.turn(0,0,0,[[.47,0],[.41,.24],[.39,1.25],[.32,1.37],[.42,1.51],[.42,2.12],[.53,2.14],[.56,2.32],[.43,2.54],[.16,2.69]],c,'stone',12);
  for(const sign of [-1,1]){
    b.turn(sign*.167,1.827,.35,[[.073,0],[.11,.081],[.06,.177]],'918878','stone',8);
    b.box(sign*.17,1.92,.444,.051,.067,.041,'494139');
    b.stick([sign*.38,1.215,0],[sign*.445,.73,0],.127,c,.139,7,'stone');
    b.stick([sign*.445,.73,0],[sign*.091,.97+sign*.079,.392],.135,c,.117,7,'stone');
    for(let i=0;i<4;i++)b.box(sign*.153,.873+.057*i+sign*.079,.427,.205,.052,.11,'797168','paper');
  }
  b.turn(0,1.653,.41,[[.133,0],[.093,.155],[.051,.401]],'887d6d','stone',7);
  b.box(0,1.552,.425,.205,.052,.08,dark);
  s.shadow(0,0,1.61,1.38);s.block(0,0,.91,.98);
}

// Short brush paths on the wood, in reading order from the top down.
const strokes={
  天:['2444','0757','31341309','34274859'],
  下:['0050','2029','2346'],
  大:['0353','20241609','24364859'],
  女:['20144859','41361709','0353'],
  地:['0313','1017','0817','22515041','3136','21284857'],
  將:['00030309','0111','1019','21503423','243341','1454','414929','1637'],
  軍:['02005052','1242','2029','03135356561613','0555','0858']
};
function lettering(b,symbol,y){
  for(const path of strokes[symbol]){
    let prev;
    for(let i=0;i<path.length;i+=2){
      const p=[(+path[i]-2.5)*.039,y-(+path[i+1])*.022,.268];
      if(prev)b.stick(prev,p,.014,'32261d',.008,4);
      prev=p;
    }
  }
}
export function guardian(s,x,z,earth=false,yaw=0) {
  const b=s.frame(x,z,yaw),col=earth?'ae7853':'a06138';
  b.turn(0,0,0,[[.32,0],[.27,.28],[.246,1.49],[.3,1.75],[.3,2.41],[.27,2.53]],col,'timber',12);
  b.box(0,.827,.182,.36,1.46,.156,'c3915b','timber');
  for(const [i,c] of [...(earth?'地下女將軍':'天下大將軍')].entries())lettering(b,c,1.467-i*.27);
  for(const d of [-1,1]){
    b.turn(.127*d,2.061,.251,[[.073,0],[.116,.089],[.074,.17]],'fbe8b9','paper',9);
    b.turn(.127*d+(earth?-.018:.024),2.112,.35,[[.032,0],[.045,.038],[.024,.08]],'211a17','paper',7);
    b.stick([.026*d,2.26,.297],[.28*d,2.343*(earth?1:.98),.236],.043,dark,.026,6);
    b.turn(.271*d,1.902,.053,[[.06,0],[.107,.16],[.064,.314]],col,'timber',7);
    b.stick([.209*d,1.849,.21],[.119*d,1.793,.267],.05,red,.054);
    b.stick([0,1.779,.277],[.119*d,1.793,.267],.052,red,.054);
    b.box(.057*d,1.801,.305,.096,.055,.053,'f7e2ac');
    if(!earth)b.stick([.019*d,1.905,.327],[.239*d,1.967,.243],.035,dark,.011);
    if(earth)b.turn(.198*d,1.926,.248,[[.057,0],[.07,.058],[.05,.114]],'b74732','paper',8);
    b.stick([.089*d,1.62,.268],[.252*d,1.49,.31],.068,earth?teal:red,.053);
  }
  b.turn(0,1.959,.301,[[.098,0],[.076,.136],[.033,.286]],'b57847','timber',7);
  if(earth){
    b.turn(0,2.39,0,[[.37,0],[.349,.16],[.155,.26],[.09,.4]],'534334','timber',8);
    b.stick([-.4,2.66,0],[.44,2.63,0],.025,'b43e21');
    b.turn(.44,2.568,0,[[.044,0],[.069,.056],[.047,.109]],'b43e21','paper',6);
  }else{
    b.box(0,2.42,0,.83,.127,.7,'39302b','timber');
    b.box(0,2.66,0,.49,.424,.43,'514335','timber');
    b.box(0,2.858,0,.696,.074,.58,dark,'timber');
  }
  s.block(0,0,.54,.53);
  s.shadow(0,0,1.26,1.2);
}

export function rest(s,x,z,yaw=0) {
  const b=s.frame(x,z,yaw);
  for(const a of [-1,1])for(const c of [-1,1])b.box(a*1.38,.22,c*.42,.14,.44,.14,wood,'timber');
  for(let i=-2;i<=2;i++)b.box(0,.471,.234*i,3.22,.107,.222,i%2?'80563b':'9e7454','boards');
  b.box(-.68,.577,0,.93,.08,.64,'5b3a27','boards');
  crock(b,-.79,.617,-.11,.317,.127,'bfbb9e');
  for(const a of [-1,1])b.turn(-.62+a*.17,.63,.124,[[.058,0],[.078,.089]],'a9c0b2','paper',8,false);
  oilLamp(b,1.28,.535,-.1);
  s.block(0,0,3.27,1.17);
  s.shadow(0,0,4.37,2.77);
}
