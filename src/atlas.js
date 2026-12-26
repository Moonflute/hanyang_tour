import { provinces, stops } from './world/gazetteer.js';
import { national, neighbourhood, project } from './cartography.js';

const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const position = ([x, y]) => `left:${x}%;top:${y}%`;
const point = ({lon,lat}) => position(project([lon,lat]));

// Six leaves pivot about shared creases. Both wrists track the outer edges.
// Temporary folded leaves are inert and removed once the sheet is flat.
function accordion(dialog, opening, done) {
  if(reduced()) { done(); return; }
  const book = dialog.querySelector('.folio');
  const wings = dialog.querySelector('.leaves');
  const hands = dialog.querySelectorAll('.hand');
  const split = 6;
  const width = book.offsetWidth, leaf = width/split;
  const leaves = Array.from({length:split},(_,i)=>{
    const frame=document.createElement('div');
    frame.className='leaf';
    frame.style.width=leaf+.6+'px';
    const copy=book.cloneNode(true);
    copy.style.width=width+'px';
    copy.style.left=-i*leaf+'px';
    copy.style.boxShadow='none';
    copy.style.pointerEvents='none';
    frame.append(copy);
    wings.append(frame);
    return frame;
  });
  book.style.opacity=0;
  dialog.classList.add('folding');
  const duration=opening?670:420;
  const start=performance.now();
  function fold(now){
    const t = Math.max(0,Math.min(1,(now-start)/duration));
    const a = opening?t:1-t;
    const lift=(1-a)**3;
    const angle = 1.392 * (.5+.5*Math.cos(Math.PI*a))**1.16;
    const cos=Math.cos(angle), sin=Math.sin(angle);
    const travel=leaf*cos;
    const y=lift*innerHeight*.78;
    for(const [i,f] of leaves.entries()){
      const x = width*.5+(i-split*.5)*travel;
      const z = i%2 ? -sin*leaf:0;
      f.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateY(${i%2?-angle:angle}rad)`;
      f.style.setProperty('--shade',sin*(i%2?.23:.05));
    }
    for(const [i,hand] of hands.entries()){
      const x=(i?-1:1)*width*(1-cos)*.5;
      hand.style.transform=`translate3d(${x}px,${y}px,0) rotate(${(i?-1:1)*sin*7}deg)`;
    }
    if(t<1 && dialog.open)requestAnimationFrame(fold);
    else {
      wings.replaceChildren();
      hands.forEach(hand=>hand.style.transform='');
      book.style.opacity='';
      dialog.classList.remove('folding');
      done();
    }
  }
  requestAnimationFrame(fold);
}

export function atlas(dialog, town, player, audio, record, travel, jump) {
  const $ = s => dialog.querySelector('.folio '+s);
  const book=dialog.querySelector('.folio');
  const land=$('.land'), register=$('.register');
  let province=0, local=false, busy=false, pending=null;
  function mark(i){
    const focus=land.querySelector('.focus');
    if(!focus)return;
    focus.style.cssText = point(stops[i]);
    focus.hidden=false;
    land.querySelector('.spot-name').textContent=stops[i].name;
  }
  function showProvince(id){
    province=id;
    const p=provinces[province];
    for(const elem of land.querySelectorAll('[data-province]')) {
      elem.setAttribute('aria-pressed',+elem.dataset.province===id);
    }
    const locations=stops.filter(x=>x.province===id);
    register.innerHTML=`
      <div class="district"><h3>${p.name}</h3><i>${p.hanja}</i></div>
      <p class="verse">${p.verse}</p>
      <div class="entries">${locations.map(s=>`
        <button data-stop="${s.id}"><b>${s.name}</b><span>${s.landmark}</span>${town.stop===s?'<i class="now">현 위치</i>':record.has(s.id)?'<i class="visited">遊</i>':'<i> › </i>'}</button>`).join('')}</div>
      <p class="atlas-hint">지명을 누르면 그곳으로 떠납니다</p>`;
    for (const [i,button] of [...register.querySelectorAll('[data-stop]')].entries()) {
      const s=locations[i];
      button.onpointerenter=button.onfocus=()=>mark(s.number);
      button.onclick=()=>hide(()=>travel(s));
    }
    mark(province===town.stop.province?town.stop.number:locations[0].number);
  }
  function country(){
    land.style.backgroundImage='url('+national()+')';
    land.innerHTML=`<span class="north">北</span><span class="sea-name">東 海</span>
      <span class="focus"><span class="spot-name"></span></span>
      ${provinces.map(p=>`<button style="${position(p.label)}" data-province="${p.id}">${p.name}</button>`).join('')}`;
    for(const b of land.querySelectorAll('[data-province]')){
      b.onclick=()=>{audio.effect('paper',.34);showProvince(+b.dataset.province);};
    }
    showProvince(province);
  }
  function village(){
    const locations=town.places.filter(p=>!p.night||document.body.dataset.hour==='night');
    const {image,coord}=neighbourhood(town,player,locations);
    land.style.backgroundImage='url('+image+')';
    land.innerHTML=locations.map(({x,z,name},i)=>
      `<button class="local-point" data-to="${i}" title="${name}" style="${position(coord(x,z))}" aria-label="${name}">${i+1}</button>`).join('');
    register.innerHTML=`
      <div class="district"><h3>${town.stop.name}</h3><i>邑圖</i></div>
      <p class="verse">${town.stop.landmark}</p>
      <div class="entries short">${locations.map(({name,night},i)=>
        `<button data-to="${i}"><i>${i+1}</i><b>${name}</b>${night?'<small>달밤</small>':''}</button>`).join('')}</div>
      <p class="atlas-hint"><span>▲</span> 내가 선 자리 · 지명을 눌러 이동</p>`;
    for(const b of book.querySelectorAll('[data-to]')){
      const i=+b.dataset.to;
      const mark=on=>book.querySelectorAll('[data-to="'+i+'"]').forEach(btn=>btn.classList.toggle('selected',on));
      b.onfocus=b.onpointerenter=()=>mark(true);
      b.onblur=b.onpointerleave=()=>mark(false);
      b.onclick=()=>hide(()=>jump(locations[i].arrival));
    }
  }
  function display(detail) {
    local=detail;
    book.classList.toggle('detail',local);
    $('.national').setAttribute('aria-pressed',!local);
    $('.local').setAttribute('aria-pressed',local);
    $('.local').textContent=town.stop.name+' 고을도';
    if(local)village();else country();
  }
  function hide(next){
    if(!dialog.open)return;
    if(busy){pending=()=>hide(next);return;}
    busy=true;
    audio.effect('paper',.7);
    accordion(dialog,false,()=>{
      dialog.close();
      busy=false;
      pending=null;
      next?.();
    });
  }
  function present(){
    if(busy)return;
    province=town.stop.province;
    display(false);
    dialog.showModal();
    audio.effect('paper');
    busy=true;
    accordion(dialog,true,()=>{
      busy=false;
      pending?.();
      pending=null;
    });
  }
  $('.national').onclick=()=>display(false);
  $('.local').onclick=()=>display(true);
  $('.close').onclick=()=>hide();
  dialog.onclick=e=>{if(e.target===dialog)hide();};
  dialog.oncancel=e=>{e.preventDefault();hide();};
  return {present,hide};
}
