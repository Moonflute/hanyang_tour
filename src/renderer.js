// Render pigment and depth, then set down outlines, washes and the dry paper grain.
import {seasonInk} from './leisure/almanac.js';
import * as THREE from 'three';
import { surfaceLighting, atmosphere, lightField } from './lighting.js';
import { reflections } from './life/glints.js';
import { river } from './places.js';
import {branch,advance,frameFor,ease} from './world/connections.js';
import { animateTrail } from './world/trails.js';
import { usePaper } from './display.js';
import { InkTime } from './ink-time.js';

const inkVertex = `
  attribute vec4 tint;
  #ifdef FIGURE
    attribute float joint;
    uniform mat4 bones[13];
  #endif
  varying vec2 st;
  varying vec4 pigment;
  varying vec3 world;
  void main() {
    st = uv;
    pigment = tint;
    vec4 point = vec4(position,1.);
    #ifdef FIGURE
      point=bones[int(joint)]*point;
    #endif
    vec4 p = modelMatrix * point;
    world = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`;
const inkFragment = `
  ${surfaceLighting}
  uniform sampler2D atlas, letters;
  uniform float spirit;
  uniform sampler2D paper;
  varying vec2 st;
  varying vec4 pigment;
  varying vec3 world;
  void main() {
    if(world.y<clipLevel)discard;
    if(pigment.a<.001){
      if(clipLevel>-2.)discard;
      // Use a dark teal key so bilinear samples across the bank read as ink.
      gl_FragColor=vec4(0.,.196,.2,clamp(1.-length(cameraPosition-world)/100.,.01,1.));
      return;
    }
    vec2 coords=st;
    #ifndef FIGURE
    if(gl_FrontFacing && st.x>.5 && st.x<1. && st.y>.5 && st.y<.75){
      coords.x=(floor(st.x*16.)+1.-fract(st.x*16.))/16.;
    }
    #endif
    vec4 paint = coords.x>1.9?texture2D(letters,coords-vec2(2.,0.)):texture2D(atlas,coords);
    #ifdef SHADOW
      if(world.y<.12 && world.x<shoreX && world.z>waterBand.x && world.z<waterBand.y)discard;
      gl_FragColor=vec4(mix(pigment.rgb,vec3(.07,.095,.13),mood.y),paint.a*pigment.a);
    #else
      if(paint.a < .44) discard;
      float d = length(cameraPosition-world);
      vec3 color = paint.rgb * pigment.rgb;
      // The differing scales of wet and dry pigment stay registered to the object.
      vec2 uv = world.xz + world.y*vec2(.381,1.03);
      vec4 pool = texture2D(paper,uv*.24);
      vec4 dry = texture2D(paper,uv*1.1);
      if(pass.x>.001){
        vec2 roadUv=alongRoad(world.xz)+world.y*vec2(.381,1.03);
        pool=mix(pool,texture2D(paper,roadUv*.24),pass.x);
        dry=mix(dry,texture2D(paper,roadUv*1.1),pass.x);
      }
      float density = (pool.x-.5)*.40+(dry.x-.5)*.21+(pool.y-.5)*.20+(dry.a-.5)*.11;
      color += density*(.34+1.1*color*(1.-color));
      color += (1.-smoothstep(.39,.54,paint.a))*.14;
      #ifdef FIGURE
        vec3 ink=illuminate(color,world,st);
        if(spirit>.5){
          float reveal=smoothstep(.29,.65,mood.y);
          if(pool.b>reveal)discard;
          ink=mix(ink,color*vec3(.93,.83,.73),.53);
        }
        gl_FragColor=vec4(ink,clamp(1.-d/100.,.01,1.));
      #else
        gl_FragColor = vec4(illuminate(color,world,st),clamp(1.-d/100.,.01,1.));
      #endif
    #endif
  }
`;
const finish = `
  varying vec2 st;
  uniform sampler2D scene, paper, mountains, inkTime;
  uniform float strength;
  uniform vec2 resolution;
  uniform mat3 viewBasis;
  uniform vec2 opticalShift;
  uniform float tanHalfFov, aspect, journey, motion, turn, intro;
  const vec3 sheet = vec3(.978,.962,.908);
  const vec3 soot = vec3(.070,.074,.073);
  const float PI = 3.14159265;
  float grey(vec3 c){return dot(c,vec3(.296,.587,.117));}
  ${atmosphere}
  void main() {
    vec2 px=1./resolution;
    vec2 pos=(st*2.-1.+opticalShift)*tanHalfFov*vec2(aspect,1.);
    vec3 ray=normalize(viewBasis * vec3(pos,-1.));
    vec2 page=st*resolution/1024.;
    vec4 pulp=texture2D(paper,page);
    vec4 fibers=texture2D(paper,page*2.37+vec2(.3,.6));
    vec2 ragged = vec2(pulp.g+fibers.r,pulp.a+fibers.g)-1.;
    // Preserve the legibility of the nearby latticework and fine faces.
    vec2 p=st+ragged*px*1.67;
    vec4 sample0=texture2D(scene,p);
    float d=(1.-sample0.a)*100.;
    vec3 color;
    float edge=0.;
    bool air=sample0.a<.004;
    float angle=d>8.?atan(ray.x,-ray.z):0.;
    bool stream=sample0.r<.011 && abs(sample0.g-.196)<.016 && abs(sample0.b-.2)<.016;
    if(stream){
      color=water(ray,p,pulp,d);
    }else if(air){
      color=sky(ray,angle,pulp);
    }else{
      vec2 spread=px*(.93+pulp.r*.6);
      vec3 l=texture2D(scene,p-vec2(spread.x,0.)).rgb;
      vec3 r=texture2D(scene,p+vec2(spread.x,0.)).rgb;
      vec3 b=texture2D(scene,p-vec2(0.,spread.y)).rgb;
      vec3 t=texture2D(scene,p+vec2(0.,spread.y)).rgb;
      vec3 avg=(l+r+b+t)*.25;
      float line=grey(avg)-grey(sample0.rgb);
      edge=smoothstep(.029,.23,line+.09*abs(grey(l-r))+.09*abs(grey(t-b)));
      color=mix(sample0.rgb,avg,.13);
      color=mix(color,soot,edge*(.54+pulp.g*.44));
      float tone=grey(color);
      float red=smoothstep(.16,.37,color.r-color.g);
      float shift=max(mood.x,mood.y);
      color=mix(vec3(tone),color,mix(.41+red*.54,1.,shift))+vec3(.014,.008,-.002)*(1.-shift);
      color=mix((color-.55)*1.13+.51,color,mood.y*.92+mood.x*.38);
      if(mood.z>.01 && ray.y<-.011){
        float groundDist=-eye.y/ray.y;
        float road=1.-smoothstep(.19,.44,abs(d-groundDist));
        if(road>.01){
          vec2 floorPos=eye.xz+groundDist*ray.xz;
          floorPos=mix(floorPos,alongRoad(floorPos),pass.x);
          vec4 wet=texture2D(paper,floorPos*.117);
          float pool=smoothstep(.36,.568,wet.r+.113*wet.g);
          vec3 sheen=mix(mistColor(),vec3(1.,.692,.325),smoothstep(.13,.42,color.r-color.b));
          vec2 echo=vec2(p.x+ragged.x*.015,clamp(p.y+.57*(1.-p.y)+wet.g*.02,.0,.994));
          vec4 reflected=texture2D(scene,echo);
          if(reflected.a>.02)sheen=mix(sheen,reflected.rgb,.62);
          color=mix(color*.748,sheen,.23*pool*(.58+wet.g));
          color+=vec3(.26)*mood.z*pool*rings(floorPos*1.34)*road;
          color=mix(sample0.rgb,color,road*mood.z);
        }
      }
      color=clamp(color,soot*(1.-mood.y*.66),sheet);
      color=mix(color,mistColor(),fogFactor(d,.5-pulp.x));
    }
    // Brush marks span the horizon in world directions, never covering the
    // foreground. Further strokes catch up with the walker after a turn or stop.
    if(d>8.){
      float farField=smoothstep(8.,air?42.:27.,d);
      ray.xz=mix(ray.xz,course(ray.xz),pass.x);
      vec2 projected=ray.xz*(.27+ray.y*.45);
      vec4 wash=texture2D(paper,projected*2.33+ray.y*vec2(.23,.95));
      vec4 bands=texture2D(paper,vec2(ray.x-ray.z*.5,ray.y*2.3)+wash.r*.058);
      float wave=sin(dot(ray.xz,vec2(6.3,3.5))-journey*.68+d*.062+wash.r*1.7);
      float unevenness=(wash.r-.5)*1.14+(bands.a-.5)*.83+(pulp.g-.5)*.14;
      float fresh=1.-texture2D(inkTime,vec2(angle/(2.*PI)+.5,.5)).r;
      float sweep=motion*(.53+.273*wave)+turn*.28;
      sweep=max(sweep, strength*1.29*fresh);
      float wet=.982-abs(sweep)+unevenness-intro*(1.37+.23*ray.x);
      float fill=smoothstep(.02,.58,wet);
      float outline=smoothstep(-.41,.008,wet);
      float bleed=smoothstep(-.06,.09,wet)*(1.-smoothstep(.09,.21,wet));
      vec3 drawn=mix(mistColor(),color,.095+.165*outline+fill*.74);
      drawn-=outline*(1.-fill)*edge*.191+bleed*(mistColor()-color)*.26;
      color=mix(color,drawn,farField);
    }
    // Cold black ink and warm, slightly mottled hanji.
    float v=grey(color);
    color+=vec3(.009,.004,-.013)*(1.-v);
    color+=(pulp.z-.5)*.047+(pulp.g-.5)*.042+(fibers.a-.5)*.023+(pulp.r-.5)*.065;
    color*=1.-(.053*1.43*1.43)*dot(st-.5,st-.5);
    gl_FragColor=vec4(color,1.);
  }
`;

// Rotate about the actual waterline. The reflected scene uses the
// same transform. All the moored craft share a slow passing swell.
const centre = new THREE.Vector3();
function rockBoat(o,time){
  const [x,z,weight]=o.userData.mooring;
  const phase=time*1.34+x*.29+z*.183;
  const roll=(Math.cos(phase)*.0141+Math.sin(time*2.17+x*.217)*.0046)*weight;
  const pitch=Math.sin(phase*.749)*.0096*weight;
  o.rotation.set(roll,0,pitch,'ZXY');
  centre.set(x,river.level,z);
  o.position.copy(centre).applyQuaternion(o.quaternion).negate().add(centre);
  o.position.y+=.054*Math.sin(phase)*weight;
}

export class Painting {
  constructor(display, art) {
    this.display = display;
    this.art = art;
    this.renderer = display.gpu;
    const { atlas, panorama, paper } = art;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(57, 1, 0.042, 105);
    this.camera.rotation.order = 'YXZ';
    this.lamps = [];
    const mood = {
      value: new THREE.Vector4()
    };
    const waterBand = { value:new THREE.Vector2(-41,-31) };
    const climate = { value:new THREE.Vector4() };
    const track = {value:new THREE.Vector4(1,0,0,0)};
    const pass = {value:new THREE.Vector2(0,0)};
    const options = {
      uniforms: {
        letters:{value:art.letters},
        atlas: {
          value: atlas
        },
        paper: {
          value: paper
        },
        mood, waterBand, shoreX:{value:120}, climate, track,pass,
        handLight:{value:new THREE.Vector4()},
        movingLamp:{value:new THREE.Vector4()},
        lights: {
          value: null
        },
        clipLevel: {
          value: -5
        }
      },
      vertexShader: inkVertex,
      fragmentShader: inkFragment,
      side: THREE.DoubleSide
    };
    this.ink = new THREE.ShaderMaterial(options);
    this.figment=[0,1].map(spirit=>new THREE.ShaderMaterial({
      ...options,
      defines:{FIGURE:1},
      uniforms:{...options.uniforms, bones:{value:null},spirit:{value:spirit}}
    }));
    this.shade = new THREE.ShaderMaterial({
      ...options,
      defines: {
        SHADOW: 1
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor
    });
    this.shade.forceSinglePass = true;
    const target = (this.target = new THREE.WebGLRenderTarget(4, 4));
    this.mirror = new THREE.WebGLRenderTarget(4, 4);
    this.reflected = this.camera.clone();
    this.frustum = new THREE.Frustum();
    this.viewProjection = new THREE.Matrix4();
    this.waterBounds = new THREE.Box3(
      new THREE.Vector3(-80, river.level, river.z - river.half - 0.04),
      new THREE.Vector3(80, river.level, river.z + river.half + 0.04)
    );
    this.pass = new THREE.Scene();
    this.lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    this.inkTime = new InkTime();
    this.settings = {
      eye: {
        value: this.camera.position
      },
      mood, waterBand, climate,track,pass,
      reflectedWater:{value:0},
      glints:{value:new Float32Array(12)},
      alpine:{value:0},
      clockTime: {
        value: 0
      },
      reflection: {
        value: this.mirror.texture
      },
      inkTime: {
        value: this.inkTime.texture
      },
      strength: {
        value: 1
      },
      scene: {
        value: target.texture
      },
      paper: {
        value: paper
      },
      mountains: {
        value: panorama
      },
      opticalShift:{value:new THREE.Vector2()},
      viewBasis: {
        value: new THREE.Matrix3()
      },
      resolution: {
        value: new THREE.Vector2()
      },
      tanHalfFov: {
        value: 1
      },
      aspect: {
        value: 1
      },
      journey: {
        value: 0
      },
      motion: {
        value: 0
      },
      turn: {
        value: 0
      },
      intro: {
        value: 1
      }
    };
    const material = new THREE.ShaderMaterial({
      uniforms: this.settings,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: finish
    });
    this.pass.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
    if (this.renderer && !display.failed) {
      display.canvas.dataset.renderer = 'webgl2';
      this.resize();
    } else this.switchToPaper();
  }
  switchToPaper() {
    const { zoom, view } = this.camera;
    const offset = view?.enabled && { ...view };
    this.paper = usePaper(this.display, this.art);
    this.renderer = null;
    this.resize();
    if (offset) this.lensAt(zoom, offset.offsetX, offset.offsetY, offset.fullWidth, offset.fullHeight);
    else if (zoom !== 1) this.lensAt(zoom, 0, 0);
    this.display.onPaper?.();
  }
  add(batch, shadow = false) {
    if (!batch.count) return;
    if (batch.lamps) {
      this.lamps.push(...batch.lamps);
    }
    const mesh = new THREE.Mesh(batch.geometry(), shadow ? this.shade : this.ink);
    this.scene.add(mesh);
    return mesh;
  }
  resize(quality = 1) {
    const screenWidth = Math.max(1, innerWidth);
    const screenHeight = Math.max(1, innerHeight);
    const aspect = screenWidth / screenHeight;
    const scale = quality * Math.min(devicePixelRatio || 1, 1.65, this.display.limit / Math.max(screenWidth, screenHeight),
      Math.sqrt(2400000 / (screenWidth * screenHeight)));
    const width = Math.max(1, Math.round(screenWidth * scale));
    const height = Math.max(1, Math.round(screenHeight * scale));
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 70 : 57;
    this.lensAt(1,0,0);
    if (this.paper) {
      this.paper.resize(screenWidth, screenHeight, quality);
      return;
    }
    try {
      this.renderer.setSize(width, height, false);
      this.target.setSize(width, height);
      this.mirror.setSize(Math.max(2, Math.round(width * 0.44)), Math.max(2, Math.round(height * 0.44)));
    } catch (error) {
      console.warn('WebGL resize failed', error);
      this.switchToPaper();
      return;
    }

    this.settings.aspect.value = aspect;
    this.settings.resolution.value.set(width, height);
  }
  lensAt(zoom, x, y, width=innerWidth, height=innerHeight) {
    const lens=this.camera;
    lens.zoom=zoom;
    if(x||y) lens.setViewOffset(width,height,x,y,width,height);
    else lens.clearViewOffset();
    const matrix=lens.projectionMatrix.elements;
    this.settings.tanHalfFov.value=1/matrix[5];
    this.settings.opticalShift.value.set(matrix[8],matrix[9]);
  }
  release(scene) {
    for(const mesh of scene.children){
      if(mesh.userData.baseMesh&&mesh.userData.baseMesh!==mesh.geometry)mesh.userData.baseMesh.dispose();
      mesh.geometry.dispose();
    }
    scene.clear();
  }
  clear() {
    this.release(this.scene);
    this.lamps.length=0;
    this.ink.uniforms.lights.value?.dispose();
    this.ink.uniforms.lights.value=null;
    if(this.inkTime)this.inkTime.initial=true;
  }
  prepare(town) {
    if (this.paper) this.paper.base = null;
    this.town=town;
    if(town&&this.waterBounds) {
      const [lo,hi]=town.water??[0,0];
      this.ink.uniforms.shoreX.value=town.shoreX??120;
      this.waterBounds.min.z=lo-.05;
      this.waterBounds.max.z=hi+.05;
      this.settings.waterBand.value.set(lo,hi);
      this.settings.climate.value.set(+!!town.snow,+!!town.coast, town.stop.number*1.583, town.haze??1);
      this.settings.alpine.value=town.stop.id==='gapsan'?1:0;
      this.extraWater=(town.pools??[]).map(([x,z,u,w])=>new THREE.Box3(new THREE.Vector3(x,river.level,z),new THREE.Vector3(u,river.level,w)));
      this.hasWater=!!town.water;
    }
    this.ink.uniforms.lights.value?.dispose();
    this.ink.uniforms.lights.value = lightField(this.lamps);
    for (const e of this.scene.children) {
      const t = e.geometry;
      if (!t.boundingBox) {
        t.computeBoundingBox();
      }
    }
  }
  render(state, onlyRipples = false) {
    if (this.display.failed && !this.paper) this.switchToPaper();
    if (this.paper) onlyRipples = false;
    seasonInk(this,state.season);
    const uniforms = this.settings;
    this.camera.updateMatrixWorld();
    uniforms.viewBasis.value.setFromMatrix4(this.camera.matrixWorld);
    for (const r of ['motion', 'turn', 'journey', 'intro', 'strength']) uniforms[r].value = state[r];
    uniforms.clockTime.value = state.time;
    if (!onlyRipples) {
      const r = this.camera;
      const s = r.position;
      uniforms.mood.value.set(state.dusk, state.night, this.town.indoor?0:state.rain, state.fog);
      this.ink.uniforms.handLight.value.set(s.x,s.y-.4,s.z,state.lamp?1:0);
      const lamp=this.town.tableLamp??this.town.movingLamp;
      const glow=this.ink.uniforms.movingLamp.value;
      if(lamp && Math.abs(s.x-lamp[0])+Math.abs(s.z-lamp[2])<31)glow.set(lamp[0],lamp[1],lamp[2],1);
      else glow.w=0;
      const edge=branch(this.town,s);
      const distance=edge?advance(edge,s):0;
      const t=ease((distance-21)/30);
      const town=this.town;
      if(t>0){
        const [x,z,yaw]=frameFor(edge);
        uniforms.track.value.set(Math.round(Math.cos(yaw)),Math.round(Math.sin(yaw)),x,z);
      }
      uniforms.pass.value.set(t,edge?edge.index*.831:0);
      uniforms.climate.value.set((state.season==='winter'||(town.snow&&state.season==='local'))?1-t:0,(town.coast?1-t:0)+(edge?.water?t:0),town.stop.number*1.583,
        (town.haze??1)*(1-t)+(edge?.water?1.13:1.34)*t);
      const a = state.fog > 0.8 ? 39 : 62;
      this.machineVisible=false;
      this.performing=false;
      const rail=town.transport;
      if(rail?.tram&&!rail.controlled){
        const t=state.peopleTime??0;
        const delta=Math.min(.16,Math.max(0,t-(rail.last??t)));rail.last=t;
        if(Math.abs(s.z-rail.z)>1.96){
          rail.phase=(rail.phase??-.47)+delta*.143;
          rail.car.position.x=15.4*Math.sin(rail.phase);
        }
        this.performing=Math.abs(s.z-rail.z)<29;
      }
      for (const o of this.scene.children) {
        if(o.userData.living){
          o.userData.living(o,s,state);
          if(o.visible && o.userData.flora)this.machineVisible=true;
          else if(o.visible && state.living&&!o.userData.still) this.performing=true;
          continue;
        }
        if(o.userData.machine){
          const {x,y,z}=o.userData.machine;
          o.visible=(x-s.x)**2+(z-s.z)**2<34*34;
          if(o.visible){
            const live=o.userData.machine.kind.startsWith('lion-');
            if(live)animateTrail(o,state.peopleTime??0,town.salute);
            else animateTrail(o,state.time);
            if((x-s.x)**2+(z-s.z)**2<22*22){
              if(live)this.performing=true;
              else this.machineVisible=true;
            }
          }
          continue;
        }
        const l = o.geometry.boundingBox;
        if(distance>54&&o.userData.road!==edge.index){
          o.visible=false;
          continue;
        }
        const floating=o.userData.mooring;
        const c = o.userData.actor!=null||o.userData.boat||(!floating&&o.position.y<0)?o.position.distanceTo(s):l.distanceToPoint(s);
        if(floating&&c<a)rockBoat(o,state.time);
        const person=o.userData.actor!=null;
        const atFeet=person&&(s.x-o.position.x)**2+(s.z-o.position.z)**2<.118;
        o.visible=(!o.userData.dayOnly||state.night<=.31)&&!atFeet&&c<(person?Math.min(a,32):a)&&(!o.userData.night||state.night>.29);
      }
      this.frustum.setFromProjectionMatrix(
        this.viewProjection.multiplyMatrices(r.projectionMatrix, r.matrixWorldInverse)
      );
      this.showRiver = this.hasWater && this.waterBounds.distanceToPoint(s)<19 &&
        this.frustum.intersectsBox(this.waterBounds);
      if(!this.showRiver)this.showRiver=this.extraWater?.some(b=>b.distanceToPoint(s)<22&&this.frustum.intersectsBox(b))??false;
      uniforms.reflectedWater.value=Number(this.showRiver);
      if(this.showRiver)reflections(uniforms.glints.value,this.lamps,town,s,state);
      else uniforms.glints.value.fill(0);
      if (this.paper) {
        this.paper.render(this, state);
        return;
      }
    }
    // Scene construction and UI errors must never be mistaken for a GPU failure.
    try {
      this.paintGPU(onlyRipples);
      if (!this.checkedGPU) {
        this.checkedGPU = true;
        const gl = this.renderer.getContext();
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) this.display.failed = true;
      }
    } catch (error) {
      console.warn('WebGL draw failed', error);
      this.display.failed = true;
    }
    if (this.display.failed) {
      this.switchToPaper();
      this.render(state);
    }
  }
  paintGPU(onlyRipples) {
    if (!onlyRipples) {
      const r = this.camera;
      if (this.showRiver) {
        const o = this.reflected;
        o.copy(r);
        // Vertical offsets flip with the waterline.
        if(o.view?.enabled) {
          o.view.offsetY=-o.view.offsetY;
          o.updateProjectionMatrix();
        }
        o.position.y = 2 * river.level - r.position.y;
        o.rotation.x = -r.rotation.x;
        this.ink.uniforms.clipLevel.value = river.level + 0.001;
        this.renderer.setRenderTarget(this.mirror);
        this.renderer.render(this.scene, o);
        this.ink.uniforms.clipLevel.value = -5;
      }
      this.renderer.setRenderTarget(this.target);
      this.renderer.render(this.scene, r);
    }
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.pass, this.lens);
  }
}
