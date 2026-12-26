import { sin,cos,TAU,PI,tint } from '../geometry.js';
import { skiff } from '../river.js';
import { lantern,crock } from '../architecture.js';
import { oilLamp } from './structures.js';

const red='a54a36',dark='47362b',wood='835e43';
export function sailboat(s,x,z,yaw=0,tall=1) {
  const b=s.frame(x,z,yaw);
  skiff(b);
  const h=5.4*tall;
  b.stick([.1,-.9,0],[.1,h,0],.089,'6f4c34',.048,8,'timber');
  b.stick([.1,h-.27,0],[-2.36,-.45,0],.016,'4b3c2e',.011);
  b.stick([.1,h-.27,0],[2.4,-.45,0],.018,'4b3c2e',.012);
  // The horizontal battens bend with the sewn cloth rather than forming a flat flag.
  const point=(u,v)=>[(u-.5)*2.35*(1-.22*v)-.29*v,h*(.035+.851*v+.086*u),.12+.53*sin(u*PI)*sin(v*2.24+.47)];
  for(let j=0;j<7;j++)for(let i=0;i<5;i++){
    const a=i/5,c=(i+1)/5,d=j/7,e=(j+1)/7;
    b.quad(point(a,e),point(c,e),point(c,d),point(a,d),tint('f4dfaf',.91+.098*cos(i*.7+j*.36)),'paper');
    b.stick(point(a,d),point(c,d),.022,'685139',.019);
    if(j===6)b.stick(point(a,e),point(c,e),.028,dark);
    if(i===0||i===4){
      const u=i===0?0:1;
      b.stick(point(u,d),point(u,e),.015,'886445');
    }
  }
  b.tri([.108,h,0],[.108,h-.32,0],[1.25,h-.17,.073],red);
}

export function racks(s,x,z,yaw=0,kind='fish'){
  const b=s.frame(x,z,yaw);
  const high=kind==='fish'?2.1:2.72;
  for(let i=0;i<2;i++){
    const a=i===0?-1.88:1.88;
    b.stick([a,0,.18],[a,high+.17,0],.074,wood,.055,6,'timber');
    b.stick([a,0,-.46],[a,high*.81,0],.052,wood,.039);
  }
  b.stick([-2.09,high,0],[2.09,high,0],.068,dark,.054,7,'timber');
  if(kind==='fish'){
    for(let i=0;i<13;i++){
      const u=-1.56+i*.26;
      const h=high-.24-s.rand()*.26;
      const l=.45+s.rand()*.38;
      b.stick([u,high,0],[u,h,0],.008,dark);
      b.turn(u,h-l,0,[[.034,0],[.088,l*.36],[.066,l*.69],[.028,l]],s.pick(['7c755e','938773','968050','b5a981']),'paper',5);
      b.tri([u-.094,h+.014,0],[u,h-.16,0],[u+.088,h+.014,0],wood);
      b.box(u,h-l+.13,.057,.035,.032,.021,dark);
      for(let j=0;j<5;j++)b.stick([u-.059,h-l+.18+j*.047,.055],[u+.059,h-l+.17+j*.047,.055],.006,'ccb990');
    }
  }else{
    for(let i=0;i<4;i++){
      const x=-1.68+i*.86,width=.776;
      const color=kind==='paper'?'fff6db':['b56354','6a8689','ddd3bf','c29b67'][i];
      const corner=(u,v)=>[x+u*width+.04*sin(v*6),high-.06-v*(1.94+s.town.stop.index*.026),.025+sin(v*4.89+u*.27)*.139+cos(u*12)*.023];
      for(let j=0;j<7;j++){
        const a=j/7,c=(j+1)/7;
        b.quad(corner(0,a),corner(1,a),corner(1,c),corner(0,c),tint(color,.96+sin(c*6)*.1),kind==='paper'?'paper':'weave');
      }
      for(let d of [.12,.85])b.box(x+width*d,high-.058,.042,.067,.18,.079,dark,'timber');
    }
  }
  s.block(0,0,3.87,.52);
  s.shadow(0,0,4.5,1.37);
}

export function loom(s,x,z,yaw=0) {
  const b=s.frame(x,z,yaw);
  for(const d of [-1,1]){
    b.box(.69*d,.268,0,.127,.156,2.77,wood,'timber');
    b.box(.69*d,1.03,.22,.112,2.06,.14,wood,'timber');
    b.box(.69*d,.48,-1.22,.141,.96,.136,wood,'timber');
    b.stick([.69*d,.24,-1.34],[.69*d,1.57,.22],.046,dark);
    b.stick([.69*d,.28,1.29],[.69*d,.93,.22],.047,dark);
    b.stick([.49*d,.39,.81],[.49*d,.98,.87],.041,dark);
  }
  for(const [y,z] of [[1.98,.22],[.95,-1.22],[.99,.89],[.32,1.24]])b.stick([-.86,y,z],[.86,y,z],.07,wood,.071,8);
  for(let i=-30;i<=30;i++){
    const a=i*.015;
    const y=i%2?1.27:1.11;
    b.stick([a,.98,-1.21],[a,y,.17],.006,'f1e4cb',.006,3);
    b.stick([a,y,.17],[a,.997,.89],.006,'efe1c2',.006,3);
    if(i%4===0)b.stick([a,1.94,.24],[a,1.01,.24],.007,'694734',.006,3);
  }
  b.panel(0,.71,.9,.951,.569,'e1d9b7','weave');
  b.box(.19,1.11,.682,.47,.056,.083,'865d42','timber');
  s.block(0,0,1.64,2.79);
  s.shadow(0,0,2.54,3.72);
}

export function printer(s,x,z,yaw=0,boards=false){
  const b=s.frame(x,z,yaw);
  const h=.82;
  b.box(0,h-.041,0,3.22,.141,1.31,'986f51','boards');
  for(const a of [-1,1])for(const c of [-1,1])b.box(a*1.39,.38,c*.47,.17,.76,.14,wood,'timber');
  for(let j=0;j<3;j++){
    const u=(j-1)*.91;
    const count=j===0?4:j===1?1:3;
    for(let k=0;k<count;k++){
      const y=.89+k*.123;
      b.box(u,y,0,.81,.117,1.031,j===2?'f6ead2':dark,j===2?'paper':'boards');
      b.box(u,y,.473,.848,.126,.068,wood,'timber');
    }
    for(let i=0;i<9;i++)for(let g=0;g<11;g++){
      const a=u+(i-4)*.076,v=(g-5)*.077;
      const y=.835+.124*count;
      if(j!==2&&!boards)b.box(a,y,v,.064,.039,.061,s.pick(['695039','564c40','89704a']));
      b.flat(a,y+.022,v,.052,.061,j===2?'35352e':'b29868',s.pick(['書','香','米','木']));
    }
  }
  oilLamp(b,1.444,.864,.344);
  s.block(0,0,3.25,1.34);
  s.shadow(0,0,4.87,2.3);
}

export function paperVat(s,x,z,yaw=0){
  const b=s.frame(x,z,yaw);
  for(let d of [-1,1]){
    b.box(0,.37,d*.8,2.67,.74,.108,wood,'boards');
    b.box(d*1.32,.37,0,.102,.74,1.69,wood,'boards');
  }
  b.flat(0,.684,0,2.52,1.47,'ccc4a6','paper');
  for(let j=0;j<14;j++){
    const u=s.rand()*2-1,v=s.rand()-.5;
    b.flat(u,.69+1e-4*j,v,.09+s.rand()*.34,.145,'ece8cf','disc');
  }
  // A dry screen is laid across the near lip. The worker dips a second one.
  b.box(-.842,.793,.057,.744,.049,1.584,'cca675','weave');
  for(let j of [-1,1])b.box(-.842+j*.373,.828,.057,.054,.076,1.883,dark,'timber');
  for(let j=-5;j<6;j++)b.box(-.842+j*.061,.825,.057,.013,.023,1.576,'855b37');
  s.block(0,0,2.81,1.74);
  // The vat keeps feet out but is below the line of sight.
  (s.town.lowFixtures??=[]).push(s.town.blocks.at(-1));
  s.shadow(0,0,4,2.9);
}

export function marketStage(s,x,z,mask=false) {
  const b=s.frame(x,z);
  b.box(0,.21,0,7.7,.42,4.44,'9a7558','boards');
  for(let side of [-1,1]){
    b.box(3.57*side,2,-1.94,.17,4,.18,dark,'timber');
    b.panel(3.14*side,2.21,-1.91,.72,2.73,side===1?'46727c':'b94d32','awning');
    lantern(b,side*3.56,3.16,-1.63,.229);
  }
  for(let i=0;i<16;i++){
    const pt=j=>[(j-8)*.45,3.96-.57*sin(PI*j/16),-1.89];
    b.stick(pt(i),pt(i+1),.026,dark);
    const [u,h,v]=pt(i);
    b.tri([u,h,v],[u+.38,h,v],[u+.19,h-.41,v+.14],['b84028','d1a751','3f6579','538161','ebe1d0'][i%5]);
  }
  b.box(0,1.87,-1.98,6.34,2.93,.11,'9b8568','weave');
  for(let j=-2;j<=2;j++){
    const u=j*1.13;
    b.panel(u,1.859,-1.902,1.052,2.63,'e6d3af','paper');
    const c=(j%2===0)!==mask?'a54827':'977444';
    // Expressive wooden masks with different cheeks, brows and grins.
    b.turn(u,1.46,-1.814,[[.13,0],[.32,.25],[.386,.63],[.31,.84],[.15,.89]],c,'timber',8);
    for(const d of [-1,1]){
      b.stick([u+.044*d,2.119,-1.45],[u+.29*d,2.12+j*.03,-1.581],.038,dark,.017);
      b.box(u+.16*d,2.036,-1.482,.103,.055,.06,'261812');
      b.stick([u,1.683,-1.499],[u+.201*d,1.771-.024*j,-1.57],.041,dark,.02);
    }
    b.turn(u,1.83,-1.387,[[.08,0],[.049,.27]],c,'paper',6);
  }
  b.stick([-1.28,1.158,.31],[-1.28,1.158,1.19],.46,'a8432e',.454,16,'boards');
  b.turn(-1.28,.42,.75,[[.514,0],[.45,.35]],dark,'timber',9);
  for(let i=0;i<18;i++)b.tri([-1.28,1.158,1.2],[-1.28+sin(i*TAU/18)*.454,1.158+cos(i*TAU/18)*.454,1.2],[-1.28+sin((i+1)*TAU/18)*.454,1.158+cos((i+1)*TAU/18)*.454,1.2],i>=9?'e0bb7e':'ebcd9e');
  s.block(0,0,7.72,4.47);s.shadow(0,0,10,6.76);
}
