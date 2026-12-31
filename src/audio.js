// Procedural wind, water, rainfall, birds and footfalls.
import { forked, onSpur, bankSide, forkWidth } from './world/slopes.js';
import { branch, local, world, bend, middle, halfSpan, length } from './world/connections.js';
import { isSpan } from './world/waybook.js';
import { river, shelter, bridges } from './places.js';

// Unit vectors are in the horizontal plane of the visitor, whose forward
// direction is (sin yaw, -cos yaw). Leave a little of each source in both ears.
export function directionAt(player,x,z){
 const dx=x-player.x,dz=z-player.z;
 return .88*(dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw))/Math.max(1.4,Math.hypot(dx,dz));
}
const files={
  royal:'./sound/royal.mp3',cannon:'./sound/cannon.mp3',fort:'./sound/fort.mp3',
  inn:'./sound/inn.mp3',reed:'./sound/reed.mp3',woodbell:'./sound/woodbell.mp3',
  morning:'./sound/morning.mp3', moon:'./sound/moon.mp3',
  crickets:'./sound/crickets.mp3', market:'./sound/market.mp3', sea:'./sound/sea.mp3',
  harbor:'./sound/harbor.mp3',tram:'./sound/tram.mp3', coin:'./sound/coin.mp3', paper:'./sound/paper.mp3',
  tea:'./sound/tea.mp3', mallet:'./sound/mallet.mp3',
  drum:'./sound/drum.mp3', magpie:'./sound/magpie.mp3'
};

export class Ambience {
  enabled = false;
  muted = false;
  samples = new Map();
  effects = new Set();
  layers = new Map();
  unavailable = new Set();
  music = .46;
  nature = .85;
  constructor(state, player, town) {
    this.town=town;
    this.state = state;
    this.player = player;
  }
  setup() {
    const ctx = (this.context = new AudioContext());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.score=ctx.createGain();
    this.surroundings=ctx.createGain();
    this.score.connect(this.master);
    this.surroundings.connect(this.master);
    this.volume(this.music,this.nature);
    const noise = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate));
    const data = noise.getChannelData(0);
    for (let h = 0; h < data.length; h++) data[h] = Math.random() * 2 - 1;
    const air = ctx.createBufferSource();
    air.buffer = noise;
    air.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    const gain = ctx.createGain();
    gain.gain.value = 0.063;
    air.connect(filter).connect(gain).connect(this.surroundings);
    const lfo = ctx.createOscillator();
    const amount = ctx.createGain();
    amount.gain.value = 260;
    lfo.frequency.value = 0.082;
    lfo.connect(amount).connect(filter.frequency);
    lfo.start();
    air.start();
    this.brook=ctx.createStereoPanner?.()??ctx.createGain();
    this.brook.connect(this.surroundings);
    const water = (h, d, u, p) => {
      const g = ctx.createBufferSource();
      const _ = ctx.createBiquadFilter();
      const m = ctx.createGain();
      g.buffer = noise;
      g.loop = true;
      g.playbackRate.value = u;
      _.type = 'bandpass';
      _.frequency.value = h;
      _.Q.value = d;
      const f = ctx.createOscillator();
      const E = ctx.createGain();
      f.frequency.value = p;
      E.gain.value = h * 0.21;
      f.connect(E).connect(_.frequency);
      m.gain.value = 0;
      g.connect(_).connect(m).connect(h===917||h===2360?this.brook:this.surroundings);
      g.start(0, Math.random());
      f.start();
      return m.gain;
    };
    this.stream = water(917, 1.23, 0.74, 0.187);
    this.spray = water(2360, 2.62, 1.21, 0.35);
    this.rain = water(3950, 0.77, 0.95, 0.131);
    this.drops = water(1470, 0.53, 1.08, 0.271);
  }
  buffer(name) {
    if (this.unavailable.has(name)) return Promise.resolve(null);
    if (!this.layers.has(name)) {
      // Keep the most recent short sounds. A source that is still playing
      // holds its own buffer. Loops live only for the duration of their fade.
      this.effects.delete(name);
      this.effects.add(name);
      if (this.effects.size > 5) {
        const oldest = this.effects.values().next().value;
        this.effects.delete(oldest);
        this.samples.delete(oldest);
      }
    }
    if(!this.samples.has(name)){
      const ctx=this.context;
      const take=fetch(files[name])
        .then(res=>{if(!res.ok)throw new Error(name);return res.arrayBuffer();})
        .then(bytes=>ctx.decodeAudioData(bytes))
        .catch(()=>{
          if (this.samples.get(name) === take) this.unavailable.add(name);
          return null;
        });
      this.samples.set(name,take);
    }
    return this.samples.get(name);
  }
  // A filtered impulse and a short spring resonance. One buffer shared by
  // every detent, with a limit on the number of clicks during a fast sweep.
  tick(accent) {
    const ctx=this.context;
    if(!this.enabled||this.muted||!ctx||ctx.state!=='running'||this.nature<=0)return;
    if(ctx.currentTime<this.nextTick)return;
    this.nextTick=ctx.currentTime+.047;
    if(!this.catchSound) {
      const b=ctx.createBuffer(1,Math.round(ctx.sampleRate*.057),ctx.sampleRate);
      const out=b.getChannelData(0);
      for(let i=0;i<out.length;i++){
        const t=i/ctx.sampleRate;
        const snap=(Math.random()-.5)*Math.exp(-610*t);
        const spring=(.19*Math.sin(t*15820)+.14*Math.sin(t*8260))*Math.exp(-127*t);
        out[i]=snap+spring+(t>.007?.2*Math.sin(t*5110)*Math.exp(-280*(t-.007)):0);
      }
      this.catchSound=b;
    }
    const src=ctx.createBufferSource(),volume=ctx.createGain();
    src.buffer=this.catchSound;
    src.playbackRate.value=(accent?1.16:.92)+Math.random()*.06;
    volume.gain.value=accent?.63:.42;
    src.connect(volume).connect(this.surroundings);
    src.start();
  }
  requestDrum(){
    if(this.enabled)return this.effect('drum',.82);
    // An explicit request for this short drum phrase leaves music and
    // ambient sound off. Reuse the sample without starting the other layers.
    if(this.muted||!this.nature)return;
    const take=this.drum??=new Audio(files.drum);
    take.volume=this.nature*.54;
    take.currentTime=0;
    take.play().catch(()=>{});
  }
  async effect(name,strength=1,pan=0) {
    if(!this.enabled||this.muted||!this.nature||!(name in files))return;
    const ctx=this.context,start=ctx.currentTime,place=this.town.stop;
    const event=this.state.tour;
    const take=this.buffer(name);
    const clip=await take;
    if(!clip||ctx.currentTime-start>1||this.muted||!this.enabled||!this.nature||this.samples.get(name)!==take)return;
    const src=ctx.createBufferSource(), gain=ctx.createGain();
    src.buffer=clip;
    gain.gain.value=strength*(name==='coin'?.78:.98);
    src.playbackRate.value=name==='paper'?1.04+Math.random()*.16:1;
    if(pan&&ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner();
      stereo.pan.value=pan;
      src.connect(gain).connect(stereo).connect(this.surroundings);
    }else src.connect(gain).connect(this.surroundings);
    if(name==='cannon'){
      if(this.state.tour!==event||!event?.active||this.state.holdScene)return;
      src.playbackRate.value=(event.speed<1?.8:1)*(event.info.kind==='siege'?1.17:.98);
      this.boom?.stop();
      this.boom=src;
      src.onended=()=>{if(this.boom===src)this.boom=null;};
    }
    if(name==='tram'||name==='harbor'){
      if(this.fieldStop!==place||this.town.stop!==place)return;
      this.fieldClip?.stop();
      this.fieldClip=src;
      src.onended=()=>{if(this.fieldClip===src)this.fieldClip=null;};
    }
    src.start();
  }
  // Load only audible loops. Stop silent sources and release the previous
  // score a few seconds after a time change, even if the camera stays still.
  layer(name,level,music=false,pan=0) {
    const ctx=this.context;
    let layer=this.layers.get(name);
    if(level<.005)level=0;
    if(!layer) {
      if(!level||this.unavailable.has(name))return;
      const gain=ctx.createGain();
      gain.gain.value=0;
      const bus=music?this.score:this.surroundings;
      const stereo=ctx.createStereoPanner?.();
      if(stereo)gain.connect(stereo).connect(bus);
      else gain.connect(bus);
      layer={gain,level:0,stereo};
      this.layers.set(name,layer);
      this.buffer(name).then(clip=>{
        if(this.layers.get(name)!==layer)return;
        if(!clip)return this.releaseLayer(name,layer);
        const src=ctx.createBufferSource();
        src.buffer=clip;
        src.loop=true;
        src.connect(gain);
        layer.src=src;
        src.start();
      });
    }
    if(level && layer.stereo&&layer.pan!==pan){
      layer.stereo.pan.setTargetAtTime(pan,ctx.currentTime,.112);
      layer.pan=pan;
    }
    if(layer.level===level)return;
    layer.level=level;
    layer.gain.gain.setTargetAtTime(level,ctx.currentTime,music?.68:.34);
    clearTimeout(layer.release);
    if(!level)layer.release=setTimeout(()=>this.releaseLayer(name,layer), music?4100:2400);
  }
  releaseLayer(name, layer) {
    if (this.layers.get(name) !== layer) return;
    clearTimeout(layer.release);
    layer.src?.stop();
    layer.src?.disconnect();
    layer.gain.disconnect();
    layer.stereo?.disconnect();
    this.layers.delete(name);
    this.samples.delete(name);
  }
  // Called after the master fade. Reopening a suspended context alone
  // would otherwise resume the previous place's loops and retain its score.
  releaseSounds() {
    for (const [name, layer] of this.layers) this.releaseLayer(name, layer);
    this.boom?.stop();
    this.fieldClip?.stop();
    this.boom = this.fieldClip = this.battle = this.fieldStop = null;
    this.shotTime = 0;
    this.effects.clear();
    this.samples.clear();
    this.unavailable.clear();
  }
  birds() {
    clearTimeout(this.birdTimer);
    this.birdTimer = null;
    if (this.enabled && !this.muted && this.nature > 0) {
      this.birdTimer = setTimeout(() => this.sing(), 4000 + Math.random() * 9700);
    }
  }
  volume(music,nature){
    this.music=music;
    this.nature=nature;
    if(!this.context)return;
    const time=this.context.currentTime;
    this.score.gain.setTargetAtTime(music,time,.1);
    this.surroundings.gain.setTargetAtTime(nature,time,.1);
    this.birds();
    this.update(true);
  }

  async toggle() {
    if (!this.context) {
      this.setup();
    }
    await this.context.resume();
    this.enabled = !this.enabled;
    this.fade();
    this.birds();
    this.update(true);
    clearTimeout(this.powerDown);
    if(!this.enabled)this.powerDown=setTimeout(()=>{
      if(this.enabled)return;
      this.releaseSounds();
      this.context.suspend().catch(()=>{});
    },850);
  }
  update(force = false) {
    if(this.battle&&this.battle!==this.state.tour){
      this.boom?.stop();this.boom=null;
      this.battle=null;this.shotTime=0;
    }
    if(this.fieldStop!==this.town.stop){
      this.fieldClip?.stop();
      this.fieldClip=null;
      this.fieldStop=this.town.stop;
      this.nextBell=0;
    }
    if (!this.enabled || this.muted) return;
    const time = this.context.currentTime;
    if (!force && this.changed != null && time - this.changed < 0.07) return;
    this.changed = time;
    const excursion=this.state.tour?.world;
    const {water,coast,stall,stop}=excursion||this.town;
    const {x,z}=this.player;
    const room=!excursion&&this.state.room;
    const pan=(a,b)=>directionAt(this.player,a,b);
    const arrive=water?Math.max(0,1-Math.max(0,water[0]-z,z-water[1])/(coast?32:12)):0;
    let near=coast?arrive*.27:arrive;
    for(const [l,t,r,b] of (excursion||this.town).pools??[]){
      near=Math.max(near,.61-.086*Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b)));
    }
    if(!excursion&&this.town.trail && x<-21){
      const proximity=(u,v,range)=>Math.max(0,1-Math.hypot(x-u,z-v)/range);
      if(this.town.cascade) near+=.86*proximity(-41.71,-7.61,30);
      if(stop.id==='damyang')near+=.512*proximity(-37,3.79,13);
      if(stop.id==='hwangju')near=Math.max(near,.86*proximity(-44.51,0,21));
      if(stop.id==='gapsan')near*=.311;
    }
    if(!room&&this.nature>0 && (stop.id==='pyeongchang'||stop.id==='myohyang')){
      const dx=37.84-x, dz=(stop.id==='pyeongchang'?-3.626:-6.393)-z;
      const d=Math.hypot(dx,dz,this.state.altitude||0);
      if(d<18&&time>=(this.nextChime??0)){
        this.nextChime=time+6.7+Math.random()*10.7;
        this.chime(.19+.69*(1-d/18),.79*(dx*Math.cos(this.player.yaw)+dz*Math.sin(this.player.yaw))/Math.max(d,1));
      }
    }
    const under=room?.84:this.state.aloft?0:shelter(this.player,(excursion||this.town).roofShade);
    const {rain,night,dusk}=this.state;
    const rail=(excursion||this.town).transport;
    const event=this.state.tour;
    const running=event?.active&&!this.state.holdScene;
    const audible=running&&this.nature>0;
    const distant=!room&&!event&&this.town.atWar;
    const quiet=event?.war||distant||[476,1251,1592,1593,1597,1600,1919,1935,1944].includes(stop.year);
    const war=event?.war&&audible,level=event?.intensity??1;
    this.layer('fort',war?level*.93:distant&&this.nature>0?.24:0,false,pan(0,-17));
    if(!war||this.battle!==event){this.boom?.stop();this.boom=null;}
    if(war&&event.info.year>=1592&&event.info.kind!=='migration'){
      const t=event.elapsed,last=this.battle===event?this.shotTime:0;
      const sea=event.info.kind==='navy',period=sea?5.8:5.17;
      // Use the scene clock instead of timers. Rewinding cannot queue a backlog.
      if(last<t&&t-last<.53&&t<31){
        for(const side of [-1,1]){
          const offset=sea?(side<0?0:2.16):side*.64;
          if(Math.floor((t+offset)/period)>Math.floor((last+offset)/period)){
            const sx=side*(sea?9:5.61),sz=sea?-13:0;
            this.effect('cannon',.48*level/(1+Math.hypot(sx-x,sz-z)*.061),pan(sx,sz));
          }
        }
      }
    }
    if(audible&&event.info&&event.elapsed>this.shotTime&&event.elapsed-this.shotTime<.53){
      const key=event.info.key;
      const craft=key==='atlas'||key==='letters';
      const clip=craft?'paper':key==='reclaim'?'mallet':event.war&&event.info.year<1592?'drum':null;
      const n=craft?1/.109:3.4;
      if(clip&&Math.floor(event.elapsed/n)>Math.floor(this.shotTime/n))this.effect(clip,.32,pan(0,-2));
    }
    this.battle=event;this.shotTime=event?.elapsed??0;
    if(!room&&this.nature>0&&rail?.tram&&time>(this.nextBell??0)&&Math.hypot(rail.car.position.x-x,rail.z-z)<10){
      this.effect('tram',quiet?.21:.39,pan(rail.car.position.x,rail.z));
      this.nextBell=time+22;
    }
    if(!room&&this.nature>0&&stop.year>=1887&&coast&&z<3&&time>this.nextBell){
      this.effect('harbor',.38,pan(6,-2));
      this.nextBell=time+31;
    }
    const crowd=!quiet&&stall?Math.max(0,1-Math.hypot(x-stall.x,z-stall.z)/13):0;
    const bank=water?(water[0]+water[1])*.5:0;
    let channel=room?0:pan(x,bank), surf=0;
    const edge=!room&&!excursion&&branch(this.town,this.player);
    if(edge&&!edge.water){
      const [u]=local(edge,this.player);
      const gap=Math.abs(u-middle);
      if(edge.kind==='coast'&&gap<54){
        const x0=Math.max(26,Math.min(length-26,u));
        const source=world(edge,x0,bankSide(edge)*12.3);
        surf=.85*Math.min(1,(54-gap)*.09);
        channel=pan(source.x,source.z);
      }else if(isSpan(edge.kind)&&gap<42){
        const side=edge.kind==='falls'?(edge.index%2?-1:1):bankSide(edge);
        const source=world(edge,middle,side*(edge.kind==='falls'?10:2));
        const strength=1-Math.max(0,gap-halfSpan*.64)/36;
        channel=pan(source.x,source.z);
        near=Math.max(near,strength*(edge.kind==='falls'?1.23:.82));
      }
      if(this.nature>0&&['pine','blossom','bamboo'].includes(edge.kind)&&time>=(this.nextChime??0)){
        const v=edge.reverse?109.7:34.3;
        const bell=world(edge,v,bend(edge,v)+bankSide(edge)*(forkWidth(edge,v)+.97));
        const d=Math.hypot(x-bell.x,z-bell.z,this.state.altitude||0);
        if(d<11){
          this.chime(.24+.44*(1-d/11),pan(bell.x,bell.z));
          this.nextChime=time+7.6+Math.random()*5;
        }
      }
    }
    if(this.brook.pan && this.channel!==channel) {
      this.channel=channel;
      this.brook.pan.setTargetAtTime(channel,time,.18);
    }
    const perch=!excursion&&this.town.seat;
    const reed=room?+(room==='porch'||room==='shrine'):perch?Math.max(0,1-Math.hypot(x-perch.x,z-perch.z)/10):0;
    const music=!quiet&&this.music>0&&(!event?.info||running);
    const band=this.state.tour?.band;
    const hear=band==null?0:Math.max(0,1-Math.hypot(x,band-z)/39);
    this.layer('royal',music?1.14*hear**1.26:0,true,hear?pan(0,band):0);
    const oldLevel=band==null?(1-reed)*(room?.43:1):0;
    this.layer('morning',music?.83*(1-night)*oldLevel:0,true);
    this.layer('moon',music?1.1*night*oldLevel:0,true);
    this.layer('reed',music?.56*reed:0,true,room?pan(-2,-5):perch?pan(perch.x,perch.z):0);
    this.layer('inn',room==='inn'&&this.nature>0?.85:0,false,pan(-2.8,-1.8));
    this.layer('crickets',this.nature>0?(night+.31*dusk)*(1-rain*.78)*(room?.38:1.45):0);
    this.layer('sea',!room&&this.nature>0?Math.max(surf,coast?arrive*.84:0,this.state.sailing?.81:0):0,false,channel);
    this.layer('market',!room&&this.nature>0?crowd*(1-night*.88)*(1-.44*rain)*.63:0,false,stall?pan(stall.x,stall.z):0);
    const fair=!excursion&&this.town.fair;
    if(!room&&this.nature>0&&fair?.play&&time>(this.nextRound??0)){
      const {site,active}=fair;
      const d=Math.hypot(x-site.x,z-site.z);
      if(d<16&&['masks','drums','ssireum'].includes(active)){
        this.effect(active==='ssireum'?'mallet':'drum',.58*(1-d/16),pan(site.x,site.z));
        this.nextRound=time+13;
      }
    }
    if(room)near=0;
    if (near !== this.near) {
      this.near = near;
      this.stream.setTargetAtTime(0.09 * near * near, time, 0.21);
      this.spray.setTargetAtTime(0.047 * near * near, time, 0.27);
    }
    const shower=this.state.magic?.kind==='shower'?Math.sin(Math.PI*this.state.magic.elapsed/8.6):0;
    const rainfall = Math.max(this.state.rain,shower);
    if (this.rainfall !== rainfall || this.under !== under) {
      this.rainfall = rainfall;
      this.under = under;
      this.rain.setTargetAtTime(0.074 * rainfall * (1 - 0.85 * under), time, 0.17);
      this.drops.setTargetAtTime(0.116 * rainfall * (1 - 0.38 * under), time, 0.27);
    }
  }
  pause(muted) {
    this.muted = muted;
    this.birds();
    if(muted)this.drum?.pause();
    if(this.context){
      if(muted)this.context.suspend().catch(()=>{});
      else if(this.enabled)this.context.resume().catch(()=>{});
    }
    this.fade();
  }
  fade() {
    if (this.context) {
      this.master.gain.setTargetAtTime(
        this.enabled && !this.muted ? 0.67 : 0,
        this.context.currentTime,
        0.13
      );
    }
  }
  sing() {
    if (!this.state.room && this.enabled && !this.muted && this.nature && this.state.rain < 0.35 && this.state.night < 0.38) {
      const e = this.context;
      const t = 1560 + Math.random() * 1150;
      for (let n = 0; n < 3; n++) {
        const r = e.createOscillator();
        const s = e.createGain();
        const a = e.currentTime + 0.21 * n;
        r.frequency.setValueAtTime(t * (n === 2 ? 1.25 : 1), a);
        r.frequency.exponentialRampToValueAtTime(t * 1.37, a + 0.051);
        r.frequency.exponentialRampToValueAtTime(t * (n === 2 ? 0.81 : 1.07), a + 0.167);
        s.gain.setValueAtTime(0.0001, a);
        s.gain.exponentialRampToValueAtTime(0.017, a + 0.035);
        s.gain.exponentialRampToValueAtTime(0.0001, a + 0.172);
        const perch=this.town.trees?.[0];
        if(perch&&e.createStereoPanner){
          const stereo=e.createStereoPanner();
          stereo.pan.value=directionAt(this.player,perch[0],perch[1]);
          r.connect(s).connect(stereo).connect(this.surroundings);
        }else r.connect(s).connect(this.surroundings);
        r.start(a);
        r.stop(a + 0.18);
      }
    }
    this.birds();
  }
  // A single wind-bell strike. Inharmonic modes in a bronze shell die
  // out at different rates. No samples, sequencing or running audio loop.
  chime(weight=.91,pan=0){
    if(!this.enabled || this.muted || !this.nature)return;
    const ctx=this.context, now=ctx.currentTime;
    if(now-(this.lastChime??-1)<.41)return;
    this.lastChime=now;
    const out=ctx.createStereoPanner?.()??ctx.createGain();
    if(out.pan)out.pan.value=pan;
    out.connect(this.surroundings);
    const tone=1+Math.random()*.014;
    for(const [hz,gain,tail] of [[1214,.052,3.71],[1218,.017,2.194],[2398,.026,1.365],[3386,.014,.56],[4758,.022,.198],[6941,.008,.07]]){
      const source=ctx.createOscillator(),env=ctx.createGain();
      source.frequency.value=hz*tone;
      env.gain.setValueAtTime(0,now);
      env.gain.linearRampToValueAtTime(gain*weight,now+.003);
      env.gain.exponentialRampToValueAtTime(.00001,now+tail);
      source.connect(env).connect(out);
      source.start(now);
      source.stop(now+tail+.002);
      if(hz===1214)source.onended=()=>out.disconnect();
    }
  }
  // A short dry contact, followed by the low resonance of the wooden mallet.
  mill() {
    if (!this.enabled || this.muted || this.nature===0) return;
    const d = Math.hypot(this.player.x+40.862,this.player.z-1.238,this.state.altitude||0);
    if (d>=18) return;
    const ctx=this.context, t=ctx.currentTime;
    const near=(1-d/18)**1.5;
    const tap=(source,level,length)=>{
      const envelope=ctx.createGain();
      envelope.gain.setValueAtTime(0,t);
      envelope.gain.linearRampToValueAtTime(level*near,t+.004);
      envelope.gain.exponentialRampToValueAtTime(.0001,t+length);
      source.connect(envelope).connect(this.surroundings);
    };
    const wood=ctx.createOscillator();
    wood.frequency.setValueAtTime(199,t);
    wood.frequency.exponentialRampToValueAtTime(69,t+.114);
    tap(wood,.24,.284);
    wood.start(t);
    wood.stop(t+.286);
    const hit=ctx.createBufferSource();
    hit.buffer=this.noise;
    const filter=ctx.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=1421;
    hit.connect(filter);
    tap(filter,.47,.14);
    hit.start(t,Math.random());
    hit.stop(t+.144);
  }
  step() {
    if (!this.enabled || this.muted || !this.nature) return;
    const ctx = this.context;
    const time = ctx.currentTime;
    const way=branch(this.town,this.player);
    const crossing=way&&isSpan(way.kind)&&Math.abs(local(way,this.player)[0]-middle)<halfSpan;
    const span=crossing?{kind:way.kind==='stone'?'stone':'timber'}:this.town.stop.id==='hanyang'?bridges.find(
      (l) => Math.abs(this.player.x - l.x) < l.half && Math.abs(this.player.z - river.z) < l.span
    ):this.town.crossings.some(([l,a,r,b])=>this.player.x>l&&this.player.x<r&&this.player.z>a&&this.player.z<b)?{kind:this.town.bridgeKind}:null;
    const hall=this.state.room?[0,0,5,4,'timber']:this.town.roofShade?.find(([x,z,w,h])=>Math.abs(this.player.x-x)<w&&Math.abs(this.player.z-z)<h);
    const wood=hall?hall[4]==='timber':span?.kind==='timber';
    let stony=false;
    if(way&&forked(way)){
      const [u,v]=local(way,this.player);
      stony=(way.kind==='crag'||way.kind==='falls')&&onSpur(way,u,v-bend(way,u));
    }
    const snow=(way?.kind==='snow'||this.state.season==='winter'||!!this.town.snow&&this.state.season==='local') && !wood && !hall && !span;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime((span || hall ? (wood ? 650 : 2120) : snow ? 710 : stony ? 2360 : 1170) + Math.random() * 520, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + (span || hall || stony ? 0.066 : 0.115));
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(snow?.186:stony?.21:.28, time + (snow?.038:stony?.009:.018));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.192);
    noise.connect(filter).connect(gain).connect(this.surroundings);
    noise.start(time, Math.random());
    noise.stop(time + 0.21);
    if (wood) {
      const l = ctx.createOscillator();
      const c = ctx.createGain();
      l.frequency.setValueAtTime(191 + Math.random() * 31, time);
      l.frequency.exponentialRampToValueAtTime(94, time + 0.086);
      c.gain.setValueAtTime(0.062, time);
      c.gain.exponentialRampToValueAtTime(0.0001, time + 0.125);
      l.connect(c).connect(this.surroundings);
      l.start(time);
      l.stop(time + 0.13);
    }
  }
}
