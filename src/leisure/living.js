import {InkBatch,cos,sin,TAU} from '../geometry.js';
import {clearSegment} from '../routes.js';
import {clearAt} from '../world/workshop.js';

// All portable scenery uses the same ink, depth and disposal path as the street.
export function prop(scene,b,draw,shadow=false){
 const m=scene.add(b,shadow);
 m.geometry.computeBoundingBox();
 if(draw) m.userData.living=draw;
 return m;
}

export function oval(b,x,y,z,w,h,d,ink,n=7){
 const ring=(i,j)=>{
   const a=TAU*i/n,t=(j-2)*.785398;
   return [x+w*sin(a)*cos(t),y+h*sin(t),z+d*cos(a)*cos(t)];
 };
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const a=ring(i,j),c=ring(i+1,j+1);
   if(j>0)b.tri(a,ring(i+1,j),c,ink);
   if(j<3)b.tri(a,c,ring(i,j+1),ink);
 }
}
const dark='382d27',bone='fce9c3',sides=[-1,1];
function animal(kind){
 const b=new InkBatch(),parts=[];
 const cow=kind==='ox',bird=kind==='hen'||kind==='sparrow',cat=kind==='cat';
 const coat=({dog:'dbb986',cat:'544842',ox:'a25630',hen:'903d20',sparrow:'a07655'})[kind];
 const size=cow?1.96:bird?kind==='hen'?.69:.34:cat?.73:1;
 function part(h,z,rate,make){
   const first=b.count;make();parts.push([first*3,b.count*3,h,z,rate]);
 }
 const E=(...a)=>oval(b,...a);
 const stick=(a,c,r,k,end=r)=>b.stick(a,c,r,k,end,5);
 if(bird){
  E(0,.29,0,.145,.154,.197,coat);
  for(const q of sides){
    E(q*.108,.294,-.014,.053,.1,.148,'6e4632',5);
    for(let i=0;i<3;i++)stick([q*.046,.327,-.08],[q*.07,.45+i*.061,-.29],.051,i%2?dark:'394746',.006);
    part(.22,0,q,()=>{stick([q*.048,.22,0],[q*.051,.025,.01],.014,'a26e34');stick([q*.051,.025,.01],[q*.058,.018,.092],.011,'ae7838',.003)});
  }
  part(.287,.12,0,()=>{
    stick([0,.283,.11],[0,.48,.184],.094,coat,.063);
    E(0,.481,.192,.077,.085,.084,coat);
    stick([0,.467,.24],[0,.46,.342],.037,'d38d31',.005);
    if(kind==='hen')for(let i=0;i<3;i++)E(0,.553,.156+i*.037,.021,.045,.032,'c23316',4);
    for(const q of sides)E(q*.073,.493,.219,.013,.015,.013,dark,4);
  });
 }else{
  const h=cow?.495:.337,r=cow?.205:.126,len=cow?.421:.307;
  E(0,h,0,r,r*1.1,len,coat,9);
  if(cat)for(let j=0;j<3;j++)E(0,h+.047,j*.096-.14,r*.97,.105,.033,dark);
  for(const q of sides)for(const d of sides){
    const x=r*.62*q,z=d*len*.62;
    part(h,z,q*d,()=>{
      stick([x,h,z],[x,h*.41,z-d*.038],r*.41,coat,r*.207);
      stick([x,h*.44,z-d*.038],[x,.036,z],r*.222,coat,r*.148);
      E(x,.032,z+.017,r*.211,.032,r*.315,cow?dark:bone,5);
    });
  }
  part(h,len*.55,0,()=>{
   stick([0,h,len*.55],[0,h+.141,len],r*.85,coat,r*.655);
   const y=h+.161,z=len+.048;
   E(0,y,z,.134,.143,.136,coat);
   E(0,y-.05,z+.097,.097,.072,cat?.055:.113,cow?'593935':bone);
   E(0,y-.025,z+(cat?.152:.196),.041,.03,.031,dark,5);
   for(const q of sides){
     stick([q*.072,y+.051,z],[q*(cow?.208:.11),y+(cow?.047:.202),z-.024],.069,coat,.005);
     E(q*.072,y+.031,z+.106,.017,.021,.014,'291e19',5);
     if(cow){
       stick([q*.081,y+.103,z-.024],[q*.157,y+.198,z-.065],.039,bone,.011);
       stick([q*.157,y+.198,z-.065],[q*.14,y+.226,z-.082],.012,bone,.002);
     }
     if(cat)for(let i=0;i<3;i++)stick([q*.03,y-.042,z+.135],[q*.185,y-.085+.04*i,z+.15],.003,bone,.001);
   }
   if(cow||kind==='dog'){
    stick([0,h+.067,len*.78],[0,h+.102,len*.927],r*.83,cow?'623c28':'a73926');
    E(0,h-.028,len+.014,.03,.051,.032,'c39843');
   }
  });
  part(h,-len*.8,3,()=>{
    const up=cow?-.36:cat?.32:.14;
    stick([0,h,-len*.79],[0,h+up,-len-.128],cow?.018:.041,coat,.025);
    stick([0,h+up,-len-.128],[0,h+up+(cow?-.094:.06),-len+(cow?-.139:cat?-.23:.023)],.034,cow?dark:bone,.012);
  });
 }
 return {b,parts,size};
}
function lane(town,seed,length,angle,width){
 for(let j=0;j<16;j++){
   const a=angle+j*2.4,r=j===0?0:.6+j*.22;
   const x=seed.x+r*cos(a),z=seed.z+r*sin(a);
   const v=angle+j%4*.79;
   const to={x:x+length*sin(v),z:z+length*cos(v)};
   if(clearAt(town,x,z,width)&&clearSegment({x,z},to,town.blocks,width)
     &&Math.abs(town.elevation({x,z})-town.elevation(to))<.28
     &&!town.figures.some(f=>Math.hypot(x-f.actor.x,z-f.actor.z)<.58))
     return {x,z,yaw:v,length};
 }
}
function pet(scene,town,kind,path,phase){
 const {b,parts,size}=animal(kind);
 const {x,z,yaw,length}=path;
 const period=kind==='ox'?7:kind==='sparrow'?2.87:4.8;
 let last=-1,base,heading=yaw,progress=0,clock=phase;
 const m=prop(scene,b,(o,eye,state)=>{
   if((eye.x-x)**2+(eye.z-z)**2>26**2||state.night>.72&&kind!=='cat'&&kind!=='dog'){o.visible=false;return}
   o.visible=true;
   const t=state.peopleTime,delta=t-last;
   if(last>=0&&delta<((eye.x-x)**2+(eye.z-z)**2<64?.046:.133))return;
   clock+=last<0?0:Math.min(.31,delta);last=t;
   const u=clock%(period*2)/period,back=u>=1,v=u%1;
   const k=Math.max(0,Math.min(1,(v-.67)/.22));
   heading=yaw+(+back+k*k*(3-2*k))*Math.PI;
   const at=Math.min(1,v/.65);
   progress=(back?1-at:at)*length;
   o.position.x=x+sin(yaw)*progress;o.position.z=z+cos(yaw)*progress;
   o.position.y=town.elevation(o.position)+.008;
   o.rotation.y=heading;
   const attr=o.geometry.attributes.position,arr=attr.array;
   for(const [start,end,h,d,rate] of parts){
     const angle=rate===3?.37*sin(5*clock):rate===0?(.116*sin(3*clock)+.67*k**2):rate*(at<1?.35*sin(progress*12/size):0);
     const s=sin(angle),c=cos(angle);
     for(let i=start;i<end;i+=3){
       const a=base[i+1]-h,b=base[i+2]-d;
       arr[i+1]=h+a*c-b*s;arr[i+2]=d+a*s+b*c;
     }
   }
   attr.needsUpdate=true;
 });
 base=m.geometry.attributes.position.array.slice();
 m.userData.species=kind;
 m.scale.setScalar(size);
 const shadow=new InkBatch();
 shadow.flat(0,0,0,.61*size,.92*size,'523c2a','shade',.56);
 prop(scene,shadow,o=>{o.visible=m.visible;o.position.copy(m.position);o.position.y+=.013;o.rotation.y=heading},true);
}
export function neighbours(scene,town){
 if(town.fauna)return;
 const {start,stop}=town;
 const kinds=stop.year<0?['dog','hen','sparrow']:['cat','dog','ox','hen','sparrow'];
 const paths=[];
 for(const [i,kind] of kinds.entries()){
   const d=[4.2,9.8,16,7,3.5][i],side=[-2.86,3.27,-4.98,5.61,2.19][i];
   const seed={x:start.x+d*sin(start.yaw)+side*cos(start.yaw),z:start.z-d*cos(start.yaw)+side*sin(start.yaw)};
   const path=lane(town,seed,kind==='ox'?3.24:kind==='sparrow'?.76:1.81,start.yaw+.81*i,kind==='ox'?.78:.267);
   if(path){pet(scene,town,kind,path,i*.81);paths.push({kind,...path});}
 }
 town.fauna=paths;
}

