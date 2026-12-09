(()=>{"use strict";
const el=document.getElementById("cat-canvas"),button=document.getElementById("cat"),next=document.getElementById("cat-next");if(!el||!button||!next)return;
const g=el.getContext("2d");if(!g)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),root=document.getElementById("experience");
const coats=[
{name:"Calico cat",base:"#ddd9cc",light:"#f8f4e8",dark:"#a6a69e",patch:"#c7823c",other:"#504d45",nose:"#cc9d9a",eyes:"#62899a"},
{name:"Black cat",base:"#292831",light:"#43404a",dark:"#171820",patch:"#35313d",other:"#211f2a",nose:"#9971a0",eyes:"#d4a44b"},
{name:"Ginger cat",base:"#ba8259",light:"#e0b48a",dark:"#926040",patch:"#d59860",other:"#8d583c",nose:"#c68c87",eyes:"#7c9a72"}];
let coat=Math.floor(Math.random()*3),awakeAt=-Infinity,pose=0,frame=0,last=-100,active=false,inView=typeof IntersectionObserver==="undefined",origin=performance.now(),lastLabel="";
function shade(hex,k){const c=parseInt(hex.slice(1),16);return "rgb("+[c>>16,(c>>8)&255,c&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(",")+")"}
const lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function transform(v,center,yaw=0,pitch=0){let x=v[0]-center[0],y=v[1]-center[1],z=v[2]-center[2];let a=Math.cos(pitch),b=Math.sin(pitch),p=x*a-y*b,q=x*b+y*a;return [center[0]+p*Math.cos(yaw)-z*Math.sin(yaw),center[1]+q,center[2]+p*Math.sin(yaw)+z*Math.cos(yaw)]}
function render(time){const dt=(time-awakeAt)/1000,wake=dt>=0&&dt<8;const rise=wake?smooth(dt/.5)*(1-smooth((dt-6.7)/1.1)):0;const t=reduced.matches?0:(time-origin)/1000;
const breath=reduced.matches?0:Math.sin(t*2.0)*.075;const stretch=wake&&pose%3===2?Math.sin(Math.PI*smooth((dt-.45)/2.5))*1.6:0;const c=coats[coat],faces=[];
const s=5.75;function project(v){const [x,y,z]=v;return [142+(x*.91-z*.61)*s,83+(-y*.93+x*.24+z*.40)*s]}
function depth(vertices){return vertices.reduce((n,v)=>n+v[0]*.65+v[2]*.75+v[1]*.28,0)/vertices.length}function face(vertices,color,order=depth(vertices)){faces.push({v:vertices,c:color,depth:order})}
function box(x,y,z,l,h,d,col,tx=null,patches=[]){const p=(a,b,c)=>tx?tx([a,b,c]):[a,b,c];const A=p(x,y,z),B=p(x+l,y,z),C=p(x+l,y,z+d),D=p(x,y,z+d),E=p(x,y+h,z),F=p(x+l,y+h,z),G=p(x+l,y+h,z+d),H=p(x,y+h,z+d);
const top=[E,F,G,H],front=[B,C,G,F],sideFace=[D,C,G,H];face(top,shade(col,1.14));face(front,shade(col,.80));face(sideFace,shade(col,.94));
for(const q of patches){const [side,a,b,ww,hh,color]=q;let v;if(side==="top")v=[p(x+a,y+h+.025,z+b),p(x+a+ww,y+h+.025,z+b),p(x+a+ww,y+h+.025,z+b+hh),p(x+a,y+h+.025,z+b+hh)];else if(side==="side")v=[p(x+a,y+b,z+d+.025),p(x+a+ww,y+b,z+d+.025),p(x+a+ww,y+b+hh,z+d+.025),p(x+a,y+b+hh,z+d+.025)];else v=[p(x+l+.025,y+b,z+a),p(x+l+.025,y+b,z+a+ww),p(x+l+.025,y+b+hh,z+a+ww),p(x+l+.025,y+b+hh,z+a)];face(v,color,depth(side==="top"?top:side==="side"?sideFace:front)+.0001+faces.length*.0000001)}}
const bodyPatches=coat===0?[["top",1,0,4,3,c.patch],["top",4,3,5,3,c.other],["top",10,0,4,4,c.patch],["side",2,2,4,2,c.patch],["side",9,1,4,3,c.other]]:coat===2?[["top",2,0,1.1,7,c.other],["top",6,0,1.1,7,c.other],["top",10,0,1,7,c.other],["side",3,1,1,3,c.other],["side",8,2,1,2,c.other]]:[["top",2,1,4,2,c.patch],["top",9,2,3,3,c.other]];

box(-10,0,-3.1,5,1.7,2.3,c.dark);box(-9,0,1.7,5,1.8,2.4,c.base);
box(3+stretch,0,-3.1,5.7,1.5,2.1,c.base);box(4+stretch,0,1.3,6,1.6,2.2,c.light);
box(-10,1.2+breath,-3.5,15+stretch,4.8+breath,7,c.base,null,bodyPatches);
const pivot=[5+stretch,2.3,0];const yaw=wake?(.42*Math.sin(dt*1.18)+.15)*rise:0;const pitch=-.29*rise+.06*Math.sin(t*1.3)*rise;const headTx=v=>transform(v,pivot,yaw,pitch);
const headP=coat===0?[["top",0,0,3,3,c.patch],["top",3,3,3,3,c.other],["side",0,3,3,2,c.patch],["front",0,3,2.3,2,c.patch]]:coat===2?[["top",1,0,1,6,c.other],["top",4,0,1,6,c.other],["side",0,3,1.3,2,c.other]]:[["top",1,1,3,3,c.patch]];
const blink=wake&&(Math.sin(dt*2.0)<-.93||rise<.18),open=wake&&!blink;
for(const z of [.7,4.0]){headP.push(["front",z,2.95,1.55,open?1.00:.23,open?c.eyes:coat===1?"#cead5d":c.dark]);if(open)headP.push(["front",z+.5,3.02,.52,.88,"#151a20"])}
box(4.5+stretch,1.6+rise*.6,-3.15,6.2,5.5,6.3,c.base,headTx,headP);
const hy=1.6+rise*.6;box(5+stretch,hy+5.3,-3.1,2.0,2.1,1.65,c.dark,headTx,[["front",.25,.3,1.1,1.1,c.nose]]);box(5+stretch,hy+5.3,1.45,2.0,2.1,1.65,c.base,headTx,[["front",.25,.3,1.1,1.1,c.nose]]);

box(10.55+stretch,hy+.8,-1.75,1.05,1.7,3.5,c.light,headTx,[["front",1.15,.85,1.2,.67,c.nose]]);
const tailBase=[-10.3,2.0,-.3];const swing=(reduced.matches?0:Math.sin(t*1.55))* .28+(wake?rise*(.42+.22*Math.sin(dt*2.4)):0);let pos=tailBase;
for(let i=0;i<6;i++){const angle=.11+i*.17+swing*(i/5),length=2.05;const nx=pos[0]-length*Math.cos(angle),nz=pos[2]+length*Math.sin(angle),ny=pos[1]+Math.sin(i*.63+t*1.1)*.22+(rise*i*.17);const center=[(pos[0]+nx)/2,(pos[1]+ny)/2,(pos[2]+nz)/2];const tx=v=>transform(v,center,-angle,0);box(center[0]-1.1,center[1]-.65,center[2]-.65,2.2,1.3,1.3,i%2===0?c.dark:c.patch,tx);pos=[nx,ny,nz]}
g.clearRect(0,0,el.width,el.height);g.save();g.scale(el.width/280,el.height/140);
const grad=g.createRadialGradient(136,95,3,136,95,93);grad.addColorStop(0,"rgba(8,5,5,.37)");grad.addColorStop(1,"rgba(8,5,5,0)");g.save();g.translate(136,95);g.scale(1,.29);g.translate(-136,-95);g.fillStyle=grad;g.fillRect(35,0,202,190);g.restore();
faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){g.beginPath();f.v.forEach((v,i)=>{const p=project(v);i?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.fillStyle=f.c;g.fill();}
g.restore();const label=coats[coat].name+(wake?", awake":", sleeping");if(label!==lastLabel){lastLabel=label;button.setAttribute("aria-label",label)}
}
function tick(t){if(!active)return;if(!document.hidden&&t-last>=(Number.isFinite(awakeAt)&&t-awakeAt<8000?32:65)){last=t;render(t)}frame=requestAnimationFrame(tick)}
function update(){const on=root.dataset.state==="reading"&&!document.hidden&&inView;if(on&&!active){active=true;render(performance.now());if(!reduced.matches)frame=requestAnimationFrame(tick)}else if(!on&&active){active=false;cancelAnimationFrame(frame)}}
button.addEventListener("click",()=>{awakeAt=performance.now();pose++;render(reduced.matches?awakeAt+1500:awakeAt)});let switching=false;next.addEventListener("click",async()=>{if(switching)return;switching=true;next.disabled=true;
 if(!reduced.matches&&typeof el.animate==="function"){try{await el.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(3px)"}],{duration:140,fill:"forwards"}).finished}catch(e){}}
 coat=(coat+1)%coats.length;awakeAt=-Infinity;render(performance.now());
 if(!reduced.matches&&typeof el.animate==="function"){try{const a=el.animate([{opacity:0,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],{duration:240,fill:"forwards"});await a.finished;for(const old of el.getAnimations())old.cancel()}catch(e){}}
 switching=false;next.disabled=false;
});
new MutationObserver(update).observe(root,{attributes:true,attributeFilter:["data-state"]});document.addEventListener("visibilitychange",update);reduced.addEventListener?.("change",()=>{active=false;cancelAnimationFrame(frame);update()});if(typeof IntersectionObserver!=="undefined"){new IntersectionObserver(entries=>{inView=entries.some(e=>e.isIntersecting);update()},{root:document.getElementById("reading"),threshold:0}).observe(button)}update();render(performance.now());
})();