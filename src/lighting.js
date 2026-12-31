// Tabulate lamp falloff once. The sky, fog and water share one palette.
import * as THREE from 'three';

export function lightField(lamps) {
  const pixels = new Uint8Array(640*976);
  for (const [s, a, o, l] of lamps) {
    const c = s * 3 + 320;
    const h = o * 3 + 564;
    const d = (l * 49 + 4.2)*.75;
    const u = Math.min(1, 2.2 / (0.85 + a)) * 226;
    for (let p = Math.max(0, Math.floor(h - d)); p < Math.min(h + d, 976); p++)
      for (let g = Math.max(0, Math.floor(c - d)); g < Math.min(c + d, 640); g++) {
        const _ = ((g - c) ** 2 + (p - h) ** 2) / d ** 2;
        if (_ < 1) {
          pixels[p * 640 + g] = Math.min(255, pixels[p * 640 + g] + u * (1 - _) ** 3);
        }
      }
  }
  const texture = new THREE.DataTexture(pixels, 640, 976, THREE.RedFormat);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
const scenery = `
  uniform vec4 track;
  uniform vec2 pass;
  vec2 course(vec2 v){
    return vec2(dot(vec2(track.x,-track.y),v),dot(track.yx,v));
  }
  vec2 alongRoad(vec2 pos){
    return course(pos-track.zw);
  }
`;
export const surfaceLighting = `
  ${scenery}
  uniform sampler2D lights;
  uniform vec4 mood;
  uniform float clipLevel,shoreX;
  uniform vec2 waterBand;
  uniform vec4 handLight, movingLamp, climate;
  vec3 illuminate(vec3 rgb,vec3 pos,vec2 coord){
    float evening=mood.x,night=mood.y,rain=mood.z,haze=mood.w;
    if(evening+night+rain+haze==0.)return clamp(rgb,0.,1.);
    float grey=dot(rgb,vec3(.3,.56,.14));
    float lamp=texture2D(lights,(pos.xz*3.+vec2(320.,564.))/vec2(640.,976.)).r;
    lamp *= 1.-smoothstep(2.9,5.6,pos.y);
    float energy=.59*evening+night+.22*rain;
    if(movingLamp.w>.5&&energy>.01){
      vec3 offset=pos-movingLamp.xyz;
      float spread=max(0.,1.-dot(offset,offset)*.128);
      lamp+=.918*spread*spread;
    }
    if(handLight.w>.5){
      vec3 offset=pos-handLight.xyz;
      lamp+=1.27*pow(max(0.,1.-dot(offset,offset)/21.),2.);
    }
    vec3 outInk=rgb*(1.-.105*rain-.055*haze);
    outInk=mix(outInk,vec3(grey)*vec3(.85,.96,1.),(rain+haze)*.36);
    vec3 twilight=rgb*vec3(.93,.77,.64)+vec3(.028,.035,.082);
    vec3 moon=mix(rgb,vec3(grey),.57)*vec3(.258,.37,.52)+vec3(.018,.035,.066);
    outInk=mix(outInk,twilight,evening);
    outInk=mix(outInk,moon,night);
    outInk+=lamp*energy*vec3(.67,.34,.114)*(.19+grey);
    // The texture atlas distinguishes paper lanterns from wooden window lattices.
    if(coord.x<.125 && coord.y>.75 && coord.y<.875){
      vec3 lit=vec3(1.,.51,.21)+vec3(.11,.35,.14)*(rgb.r-.67)*2.3;
      outInk=mix(rgb,lit,min(1.,1.55*energy));
    }else if(coord.x<.125 && coord.y>.25 && coord.y<.5){
      float litPaper=smoothstep(.19,.57,grey);
      outInk+=vec3(.83,.368,.062)*litPaper*min(1.,energy)*(.76+.21*sin(pos.x*3.28+pos.z*1.82));
    }
    return clamp(outInk,0.,1.);
  }
`;
export const atmosphere = `
  ${scenery}
  uniform vec4 mood;
  uniform float clockTime,reflectedWater,alpine;
  uniform vec2 waterBand;
  uniform vec4 climate;
  uniform vec3 eye;
  uniform sampler2D reflection;
  uniform vec4 glints[3];
  vec3 mistColor(){
    vec3 col=mix(sheet,vec3(.759,.802,.794),mood.z*.87+mood.w*.52);
    col=mix(col,vec3(.974,.721,.545),mood.x*.91);
    return mix(col,vec3(.214,.299,.425)+mood.w*vec3(.082,.09,.093),mood.y);
  }
  float fogFactor(float dist, float grain){
    float density=.023*climate.w+.017*mood.z+.048*mood.w;
    float fog=1.-exp(-pow(dist*density,1.85));
    fog+=grain*(.14+.2*mood.w)*smoothstep(3.,18.,dist);
    return clamp(fog,0.,1.)*.967;
  }
  vec3 horizon(vec3 ray,float angle,vec4 noise,float offset){
    float lat=asin(clamp(ray.y,-1.,1.));
    float bearing=angle+offset;
    vec2 uv=vec2((bearing+.99)/PI,.068+lat*1.445);
    float pigment=clamp((.888-grey(texture2D(mountains,uv).rgb))*.98,-.02,.71);
    float second=clamp((.888-grey(texture2D(mountains,vec2((bearing-.19)/PI,.105+lat*1.72)).rgb))*.95,-.02,.72);
    pigment=mix(pigment,second,smoothstep(.46,1.15,angle)*(1.-smoothstep(2.31,3.06,angle))*.73);
    pigment*=smoothstep(-.01,.13,lat)*(1.-smoothstep(.51,.61,lat));
    pigment*=1.-climate.y*.82*smoothstep(.07,.64,-ray.z);
    float rise=smoothstep(.04,.73,lat);
    float veil=1.-.53*mood.z-.83*mood.w;
    float d=mood.x,n=mood.y;
    vec3 skyDay=sheet-vec3(1.03,.998,.945)*pigment;
    vec3 skySun=mix(vec3(1.,.826,.621),vec3(.859,.464,.372),rise);
    skySun=mix(skySun,vec3(.35,.32,.43),smoothstep(.35,.9,lat));
    skySun-=pigment*vec3(1.01,.828,.545);
    vec3 skyMoon=mix(vec3(.27,.371,.491),vec3(.046,.083,.177),rise);
    skyMoon-=pigment*vec3(.41,.528,.546);
    vec2 star=vec2(angle,lat)*147.;
    vec2 cell=fract(star)-.5;
    float sparkle=texture2D(paper,(floor(star)+.5)/1024.).b;
    skyMoon+=smoothstep(.968,1.,sparkle)*(1.-smoothstep(.052,.239,length(cell)))*smoothstep(.28,.57,lat)*.62;
    vec3 col=mix(mix(skyDay,skySun,d),skyMoon,n);
    col=mix(col,mistColor(),1.-veil);
    float sunYaw=.114+(d+n)*.646;
    vec3 sun=normalize(vec3(sin(sunYaw),.414-.056*d-.037*n,-cos(sunYaw)));
    float radius=distance(ray,sun)+(noise.g-.5)*.0026;
    float disc=1.-smoothstep(.043+.012*d,.0446+.012*d,radius);
    float halo=exp(-radius*9.)*veil;
    col+=halo*(d*vec3(.34,.17,.059)+n*vec3(.292,.316,.342));
    vec3 orb=mix(mix(vec3(.807,.282,.189),vec3(1.,.95,.739),d),vec3(1.,.965,.818),n);
    orb+=(noise.r-.5)*.19+(noise.w-.5)*.09;
    float under=1.-smoothstep(.024,.185,pigment);
    col=mix(col,orb,disc*(.86+noise.r*.11)*under*veil*veil);
    return mix(col,col*vec3(.95,.989,1.06),climate.x);
  }
  vec3 sky(vec3 ray,float angle,vec4 noise){
    vec3 local=vec3(0.);
    if(pass.x<1.)local=horizon(ray,angle,noise,climate.z-.37*eye.x/40.);
    if(pass.x==0.)return local;
    vec2 road=course(ray.xz);
    vec3 parallel=horizon(vec3(road.x,ray.y,road.y),atan(road.x,-road.y),noise,pass.y);
    return mix(local,parallel,pass.x);
  }
  // Circular rings born at different moments in each cell of the wet ground.
  float rings(vec2 coord){
    vec2 id=floor(coord), delta=fract(coord)-.5;
    vec4 seed=texture2D(paper,(id+.5)/1024.);
    delta+=(seed.zw-.5)*.3;
    float age=fract(clockTime*1.12+seed.b*41.);
    float r=length(delta);
    return (1.-smoothstep(.004,.022,abs(r-age*.36)))*(1.-age)*smoothstep(.35,.69,seed.g);
  }
  vec3 water(vec3 ray,vec2 uv,vec4 noise,float depth){
    float range=(eye.y+1.08)/max(.00001,-ray.y);
    vec2 world=eye.xz+ray.xz*min(110.,range);
    vec2 flatPos=world;
    float shoreZ=world.y;
    world=mix(world,alongRoad(world),pass.x);
    vec4 swell=texture2D(paper,world*vec2(.052,.101)-vec2(clockTime*.018,.002*clockTime));
    vec4 fine=texture2D(paper,world*vec2(.139,.181)+vec2(-clockTime*.029,.005*clockTime));
    float wave=(swell.a-.5)*.49+(swell.g-.5)*.23+(fine.r-.5)*.58+(fine.g-.5)*.29;
    float ring=0.;
    if(mood.z>.01)ring=rings(world*1.24)*mood.z;
    vec2 ref=vec2(uv.x,1.-uv.y)+vec2((fine.r-.5)*.026,wave*.137-ring*.035);
    vec4 reflected=texture2D(reflection,ref);
    vec3 up=vec3(ray.x,-ray.y,ray.z);
    vec3 skyColor=sky(up,atan(ray.x,-ray.z),noise);
    vec3 mirror=(reflectedWater<.5||reflected.a<.008)?skyColor:mix(reflected.rgb,mistColor(),fogFactor((1.-reflected.a)*100.,0.));
    vec3 bed=mix(vec3(.418,.517,.505),vec3(.462,.38,.33),mood.x);
    bed=mix(bed,vec3(.065,.12,.163),mood.y);
    float lake=alpine*(1.-smoothstep(-29.,-19.,world.x))*(1.-smoothstep(-8.,-5.,world.y));
    bed=mix(bed,vec3(.066,.393,.493)*(.93-.69*mood.y),lake);
    float gloss=(.77-.47*abs(ray.y))*(1.-.42*lake);
    vec3 color=mix(bed,mirror,gloss);
    color+=vec3(.09,.103,.116)*(wave*1.45+fine.g-.5);
    float glint=smoothstep(.636,.815,swell.a)*smoothstep(.44,.68,fine.r);
    color+=mix(vec3(.39,.35,.31),vec3(.114,.143,.148),mood.y)*(glint+.53*ring);
    float edge=min(shoreZ-waterBand.x,waterBand.y-shoreZ);
    float foam=(shoreZ<-82.||shoreZ>25.)?1.:smoothstep(0.,.19,edge);
    color+=climate.y*vec3(.25,.21,.16)*(1.-mood.y*.75)*(1.-smoothstep(.1,.25,abs(edge+.4*wave-(1.+sin(clockTime*1.5))*.49)));
    color*=.78+.22*foam;
    float energy=.5*mood.x+mood.y;
    if(energy>.03){
      float shine=0.;
      for(int i=0;i<3;i++){
        vec4 lamp=glints[i];
        if(dot(lamp.zw,lamp.zw)<.5)break;
        vec2 delta=flatPos-lamp.xy;
        float len=dot(delta,lamp.zw);
        float width=dot(delta,vec2(lamp.w,-lamp.z))+.88*wave;
        float f=max(0.,1.-6.3*width*width-.188*len*len);
        shine+=f*f;
      }
      color+=vec3(1.,.53,.134)*energy*shine*clamp(.57+wave*4.1,.06,1.26);
    }
    return mix(color,mistColor(),fogFactor(depth,.5-noise.r)*.73);
  }
`;
