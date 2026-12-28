// One band of the existing lettering sheet. Eaves need the outline of each tile,
// but the small brushwork on the ends costs no extra triangles.
export const margin=276;
const panels={
  lotus:[0,0,584,106], stone:[0,110,584,164],
  door:[588,0,154,274], bars:[746,0,154,274],
  end:[904,0,128,128], batten:[904,136,374,136], blossom:[1036,0,242,128]
};
export function ornament(b,name,x,y,z,width,height,tint='ffffff'){
  b.panel(x,y,z,width,height,tint);
  motif(b,name);
}
let atlasY, atlasHeight;
export function register(y,h){atlasY=y;atlasHeight=h}
export function motif(b,name){
  const [x,y,w,h]=panels[name];
  b.panelCoords(2+(x+3)/1280,(atlasY+y+3)/atlasHeight,2+(x+w-3)/1280,(atlasY+y+h-3)/atlasHeight);
}

export function decorate(c,top){
  let seed=5133;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const ink='#352e28', red='#9f4935', pine='#2d534c', milk='#ffe4b3', blue='#35515c';
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function flower(x,y,r,stone=false){
    c.save();c.translate(x,y);
    for(let j=0;j<8;j++){
      c.rotate(Math.PI/4);
      for(const [k,color] of [[1,stone?'#30302d':ink],[.87,stone?'#999891':milk],[.73,stone?'#646766':red],[.53,stone?'#807f76':'#e2a562']]){
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*.34,r*.68,0,r*k);c.quadraticCurveTo(r*.34,r*.68,0,0);
        c.fillStyle=color;c.fill();
      }
    }
    dot(0,0,r*.33,stone?ink:pine);dot(0,0,r*.208,stone?'#a9a89a':milk);c.restore();
  }
  for(const [key,[x,y,w,h]] of Object.entries(panels)){
    c.save();c.translate(x,top+y);c.beginPath();c.rect(0,0,w,h);c.clip();
    if(key==='end'){
      dot(64,64,60,'#3c3934');dot(64,64,55,'#a4a096');dot(64,64,50,'#5c5c59');flower(64,64,49,true);
    }else if(key==='stone'){
      rect(0,0,w,h,'#655f54');
      for(let row=0;row<5;row++){
        let l=-rand()*74;
        while(l<w){
          const m=45+rand()*84,t=row*33;
          c.beginPath();c.moveTo(l+4,t+2);c.lineTo(l+m-6,t+rand()*4);
          c.lineTo(l+m-2,t+8);c.lineTo(l+m-rand()*6,t+29);c.lineTo(l+5,t+32);c.lineTo(l,t+24);c.closePath();
          c.fillStyle=['#beb39c','#9b9388','#a9a596','#c7beae','#9c9b91'][Math.floor(rand()*5)];c.fill();
          rect(l+6,t+3,m*.6,2,'#e8d6b57a');
          for(let i=0;i<9;i++)rect(l+rand()*m,t+rand()*33,rand()*16,rand()*2+1,'#433e373d');
          l+=m;
        }
      }
      for(let i=0;i<135;i++)dot(rand()*w,h-rand()**2*58,rand()*6,'#41472e66');
    }else if(key==='door'||key==='bars'){
      rect(0,0,w,h,'#ebdec2');
      for(let i=0;i<320;i++)rect(rand()*w,rand()*h,rand()*12,1,i%2?'#a877472b':'#ffffff78');
      const wood=(X,Y,W,H)=>{rect(X+2,Y+2,W+1,H+1,'#4b2b1f87');rect(X,Y,W,H,'#644b37');rect(X,Y,W>H?W:1,W>H?1:H,'#be9261')};
      for(let i=0;i<=6;i++)wood(5+i*23,4,4,267);
      for(let i=0;i<=10;i++)if(key==='door'||i<3||i>7)wood(4,5+i*26,146,4);
      for(let j of [0,1]){
        wood(j*144,0,10,274);wood(0,j*264,154,10);wood(0,58+j*154,154,5);
        if(key==='bars')for(let i=0;i<3;i++)wood(17+i*46,10+j*206,3,50);
      }
    }else{
      rect(0,0,w,h,pine);
      for(let j of [0,1]){
        rect(0,j*(h-14),w,14,red);rect(0,j*(h-23)+9,w,5,milk);rect(0,j*(h-31)+14,w,3,'#72aca0');
      }
      const n=key==='lotus'?5:key==='batten'?3:2;
      for(let j=0;j<n;j++){
        const mid=(j+.5)*w/n;
        for(let side of [-1,1])for(let k=0;k<3;k++){
          c.beginPath();c.moveTo(mid,h/2);
          c.quadraticCurveTo(mid+side*41,15+10*k,mid+side*60,h/2);
          c.quadraticCurveTo(mid+side*41,h-15-10*k,mid,h/2);
          c.fillStyle=[milk,blue,'#86ae8c'][k];c.fill();
        }
        dot(mid,h/2,38,ink);dot(mid,h/2,36,blue);flower(mid,h/2,38);
      }
    }
    c.restore();
  }
}

// Accessories stay on the raised sill or hang from a post inside its footprint.
export function lintel(b,x,y,variant){
  const z=.283;
  b.stick([x,y,z],[x+.035,y-.29,z+.02],.012,'524332',.012,4);
  if(variant%2){
    for(let i=0;i<5;i++){
      const u=x+(i-2)*.053;
      b.stick([x+.03,y-.16,z],[u,y-.38,z+.023],.019,'aa8a55',.031,4);
      b.stick([u,y-.38,z+.023],[u+.039,y-.59-(i%2)*.088,z+.068],.045,i%2?'9c3324':'b45232',.006,5);
    }
  }else{
    for(const d of [-1,1]){
      const u=x+d*.094;
      b.stick([x,y-.1,z],[u,y-.31,z],.016,'6f5330',.022,4);
      b.box(u,y-.482,z+.032,.135,.326,.056,'be9a66','weave');
      for(let k=0;k<3;k++)b.box(u,y-.4-k*.069,z+.065,.15,.035,.043,'896639','weave',false);
    }
  }
}
export function doorstep(b,x,reverse){
  const d=reverse?-1:1;
  b.stick([x,.485,.45],[x+d*.29,1.79,.24],.022,'755531',.025,5,'timber');
  for(let i=-3;i<=3;i++){
    const a=x+.057*d;
    b.stick([a,.882,.393],[x+i*.052,.471,.485],.012,'ba9056',.036,4,'weave');
  }
  b.box(x+.035*d,.775,.442,.176,.054,.064,'674532');
  b.box(x+.036*d,.735,.447,.185,.018,.064,'a94126');
}
