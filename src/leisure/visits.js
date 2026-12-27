import {sights} from './fair.js';
import {houses,roomsFor,interior} from './houses.js';
import {boughs} from './almanac.js';
const $=q=>document.querySelector(q);
export function visits({scene,town,ui,player,state,ambience,refresh,wind,reduce}){
 const book=$('#visitsDialog'),shelf=book.querySelector('.listings'),actions=$('#indoors');
 let street;
 function stand(){
   state.seated=false;$('#sit').textContent='앉기';refresh();
 }
 function swap(world,next,point){
   scene.paper?.fast?.queue?.cancel();
   scene.scene=next.scene;scene.lamps=next.lamps;
   scene.inkTime.initial=true;
   scene.prepare(world);
   wind();
   stand();
   state.sitHeight=0;
   document.body.classList.toggle('indoors',!!state.indoor);
   actions.hidden=!state.indoor;
   ui.teleport(point);
   ambience.update(true);
 }
 function leave(){
   if(!street)return;
   state.indoor=state.room=null;
   scene.release(scene.scene);
   swap(town,street,street.point);
   street=null;$('#participate').onclick=null;
 }
 function enter(kind){
   if(state.sailing||state.aloft||state.indoor)return;
   const draft=Object.assign(Object.create(scene),{scene:new scene.scene.constructor(),lamps:[]});
   const room=interior(draft,town.stop,kind);
   boughs(draft,room);
   street={scene:scene.scene,lamps:scene.lamps,point:{...player}};
   state.room=kind;
   const [title,action,line,clip]=houses[kind];
   state.indoor=title;
   const go=$('#participate');
   go.textContent=action;
   go.onclick=()=>{
      ui.farewell(line,title);
     ambience.effect(clip,.7);
     if(kind==='inn'||kind==='porch'){
      Object.assign(player,{x:0,z:1.19,yaw:0,pitch:-.34});
      if(!state.seated)$('#sit').click();
     }else if(kind==='royal')Object.assign(player,{x:0,z:1.35,yaw:0,pitch:.034});
     else if(kind==='clay'){
       room.work=(room.work||0)+.68;
       if(!reduce){
        let last=performance.now();
        const spin=now=>{
          if(scene.town!==room||room.spin!==spin)return;
          room.work+=.007*Math.min(90,now-last);last=now;refresh();
          if(now<until)requestAnimationFrame(spin);
        };
        const until=last+2210;room.spin=spin;requestAnimationFrame(spin);
       }
     }
     refresh();
   };
   swap(room,draft,room.start);
   ambience.effect('paper',.26);
 }
 $('#sit').onclick=()=>{
  if(state.seated)return stand();
  state.seated=true;$('#sit').textContent='일어나기';refresh();
 };
 $('#outside').onclick=leave;
 function group(name,items,choose){
   if(!items.length)return;
   const h=document.createElement('h3');h.textContent=name;shelf.append(h);
   const box=document.createElement('div');
   for(const [key,label,detail] of items){
    const button=document.createElement('button'),sub=document.createElement('small');
    button.dataset.visit=key;
    button.textContent=label;sub.textContent=detail;button.append(sub);
    button.onclick=()=>{book.close();choose(key);};
    box.append(button);
   }
   shelf.append(box);
 }
 $('#visits').onclick=()=>{
  if(state.indoor||state.aloft||state.sailing)return;
  const rooms=roomsFor(town.stop);
  shelf.replaceChildren();
  book.querySelector('p').textContent=town.stop.name+'에서 잠시 쉬어 가세요.';
  group('문 안으로',rooms.map(k=>[k,...houses[k].slice(0,2)]),enter);
  if(town.fair)group('저잣거리',town.fair.keys.map(k=>[k,...sights[k].slice(0,2)]),key=>{
   if(state.night>=.53)$('button[data-hour="day"]').click();
   if(state.rain>=.7)$('button[data-sky="clear"]').click();
   town.fair.pick=key;town.fair.until=state.peopleTime+96;
   ui.teleport({...town.fair.site.point,pitch:key==='rope'?.11:-.068});
   ui.farewell(sights[key][2],sights[key][0]);
   if(['drums','masks'].includes(key))ambience.effect('drum',.86);
  });
  if(!shelf.childElementCount)book.querySelector('p').textContent='이 시대의 풍경은 길을 따라 둘러보세요. 조선의 고을에서는 주막과 공방에도 들를 수 있어요.';
  ui.open(book);
  book.scrollTop=0;
 };
 ui.enterHouse=enter;
 return {leave,stand};
}
