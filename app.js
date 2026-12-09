(()=>{"use strict";
const $=id=>document.getElementById(id),root=$("experience"),canvas=$("film"),ctx=canvas.getContext("2d",{alpha:true}),hero=$("hero"),letter=$("letter"),reading=$("reading"),start=$("start"),skip=$("skip"),env=$("envelope"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const DUR=15.7,DETACH=3.35,TOUCH=6.65;let state="hero",raf=0,clock=0,prev=0,lastPaint=-1000,token=0,assets={},loaded=false,loadFailed=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)},phase=(t,a,b)=>ease((t-a)/(b-a));
const images={master:"rose-master.webp",base:"rose-base.webp",petal:"rose-petal.webp",ocean:"ocean-v4.webp",ship:"ranger-v5.webp",wet:"rose-petal-wet.webp",seal:"seal-v4.webp"};
function setState(next){state=next;root.dataset.state=next;for(const s of [hero,letter,reading]){const active=(next==="hero"&&s===hero)||((next==="envelope"||next==="opening"||next==="extract"||next==="unfolding")&&s===letter)||(next==="reading"&&s===reading);const visible=active||(next==="playing"&&s===hero)||(next==="playing"&&s===letter&&clock>=13.55);s.classList.toggle("shown",visible);s.classList.toggle("interactive",active);s.inert=!active;s.setAttribute("aria-hidden",String(!active))}}
function preload(){return Promise.all(Object.entries(images).map(([k,src])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{assets[k]=im;resolve(true)};im.onerror=()=>resolve(false);im.src=src}))).then(results=>{loaded=results.every(Boolean);loadFailed=!loaded;return loaded})}
const ready=preload();
function resize(){const w=root.clientWidth,h=root.clientHeight,r=Math.min(devicePixelRatio||1,1.5,1050/Math.max(w,h));if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}return {w,h,r}}
function imageRect(){const a=$("hero-photo").getBoundingClientRect(),b=root.getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}}
function roseTransform(t,w,h,r){const u=phase(t,0,2.05),z=mix(1,2.18,u),fx=r.x+r.w*.755,fy=r.y+r.h*.344;return {z,dx:mix(fx,w*.53,u)-fx*z,dy:mix(fy,h*.465,u)-fy*z}}
function rose(t,w,h,r){const c=roseTransform(t,w,h,r);const leave=phase(t,DETACH+.14,5.75);ctx.save();ctx.globalAlpha=1-leave;ctx.translate(c.dx-w*.14*leave,c.dy-h*.92*leave);ctx.scale(c.z,c.z);
if(t<1.95){ctx.drawImage(assets.master,r.x,r.y,r.w,r.h)}else{
ctx.drawImage(assets.base,r.x,r.y,r.w,r.h);
if(t<DETACH){const u=clamp((t-2.05)/(DETACH-2.05)),strength=Math.sin(Math.PI*u),angle=strength*(.075+.022*Math.sin(u*19));const px=r.x+r.w*.615,py=r.y+r.h*.55;ctx.translate(px+r.w*.009*strength,py-r.h*.007*strength);ctx.rotate(angle);ctx.scale(1-.035*strength,1+.02*strength);ctx.translate(-px,-py);ctx.drawImage(assets.petal,r.x,r.y,r.w,r.h)}}
ctx.restore()}
function oceanView(t,w,h){
 let wide=phase(t,7.35,10.95);if(t>12.55)wide*=1-phase(t,12.55,14.25);
 const horizon=mix(-.18,.43,wide)*h;return{wide,horizon};
}
function ocean(t,w,h){
 const im=assets.ocean,v=oceanView(t,w,h),{wide,horizon}=v;
 const s=Math.max((w+16)/im.width,(h-horizon+12)/(im.height*.47),(horizon+8)/(im.height*.53)),dw=im.width*s,dh=im.height*s,dx=(w-dw)/2+Math.sin(t*.24)*3,dy=horizon-dh*.53;
 ctx.drawImage(im,dx,dy,dw,dh);
 const step=Math.max(4,Math.round(h/112));
 const cy=h*(.665+wide*.095),age=t-TOUCH;
 for(let y=Math.max(0,Math.floor(horizon));y<h;y+=step){
   const d=clamp((y-horizon)/(h-horizon||1)),srcY=(y-dy)/s,srcH=Math.min(step+1,h-y)/s;
   const impact=age>=0&&age<3.4?Math.sin((Math.abs(y-cy)-age*21)*.24)*Math.exp(-Math.pow((Math.abs(y-cy)-age*21)/32,2))*(1-age/3.4):0;
   if(srcY<0||srcY+srcH>=im.height)continue;
   const shift=(Math.sin(y*.035+t*1.25)*4.1+Math.sin(y*.11-t*.95)*1.25+impact*3.4)*d;
   const lift=(Math.sin(y*.061+t*1.2)*.8+impact*1.9)*d;
   ctx.drawImage(im,0,clamp(srcY+lift,0,im.height-srcH),im.width,srcH,dx+shift,y,dw,Math.min(step+1,h-y));
 }
 const tone=ctx.createLinearGradient(0,0,0,h);tone.addColorStop(0,"rgba(8,13,22,.07)");tone.addColorStop(.45,"rgba(8,17,27,.13)");tone.addColorStop(1,"rgba(3,8,16,.24)");ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);

 if(wide>.4){
   const fade=phase(wide,.4,.88),sw=Math.min(w*.23,128)*mix(.85,1,wide),sh=sw*assets.ship.height/assets.ship.width,sx=w*.68-sw/2,sy=horizon+h*.018-sh*.82;
   ctx.save();ctx.globalAlpha=.17*fade;ctx.fillStyle="#111b24";ctx.beginPath();ctx.ellipse(sx+sw*.5,sy+sh*.99,sw*.48,Math.max(1,sh*.10),0,0,Math.PI*2);ctx.fill();
   ctx.globalAlpha=.11*fade;ctx.translate(sx+sw*.5,sy+sh*.98);ctx.scale(1,-.35);ctx.drawImage(assets.ship,-sw/2,-sh,sw,sh);ctx.restore();
   ctx.save();ctx.globalAlpha=.79*fade;ctx.drawImage(assets.ship,sx,sy,sw,sh);ctx.restore();
 }
 const reveal=phase(t,4.4,5.9);if(reveal<1){const edge=mix(1.17,-.26,reveal),g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#100d15");g.addColorStop(clamp(edge-.19),"#100d15");g.addColorStop(clamp(edge+.13),"rgba(16,13,21,0)");g.addColorStop(1,"rgba(16,13,21,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 return v;
}
function detached(t,w,h,r,v){
const c=roseTransform(DETACH,w,h,r),fx=(r.x+r.w*.755)*c.z+c.dx,fy=(r.y+r.h*.344)*c.z+c.dy;
let x,y,z,angle,flat;
if(t<TOUCH){const p=clamp((t-DETACH)/(TOUCH-DETACH)),u=ease(p),sway=Math.sin(p*Math.PI);x=mix(fx,w*.50,u)+Math.sin(p*Math.PI*2.35)*w*.105*sway;y=mix(fy,h*.665,p*p*(3-2*p))-h*.045*Math.sin(p*Math.PI*2)*sway;z=mix(c.z,.82,u);angle=Math.sin(p*Math.PI*3.1)*.72*sway+.47*u;flat=Math.max(.16,mix(1,.40,phase(p,.72,1))-.52*Math.pow(Math.sin(p*Math.PI*2.4),2)*sway)}
else{const wide=v.wide;x=w*.5+Math.sin(t*1.3)*w*.006;y=h*(.665+wide*.095)+Math.sin(t*2)*1.2;z=mix(.82,.25,wide);angle=.47+.055*Math.sin(t*1.6);flat=.40}
if(t>=13.55){const q=phase(t,13.55,14.75),target=sealRect();x=mix(x,target.x,q);y=mix(y,target.y,q);z=mix(z,target.size/(r.h*.495)*.9,q);angle=mix(angle,-.05,q);flat=mix(flat,.82,q)}
function drawAt(px,py,zv,scaleY,rot,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);ctx.rotate(rot);ctx.scale(zv,zv*scaleY);const wet=phase(t,TOUCH-.12,TOUCH+.7);ctx.globalAlpha=alpha*(1-wet);ctx.drawImage(assets.petal,-r.w*.755,-r.h*.344,r.w,r.h);if(wet>0){ctx.globalAlpha=alpha*wet;ctx.drawImage(assets.wet,-r.w*.755,-r.h*.344,r.w,r.h)}ctx.restore()}
if(t>=TOUCH&&t<13.75){const hit=phase(t,TOUCH,TOUCH+.36);drawAt(x,y+6*hit,z,-flat*.54,angle,.15*hit);
const dt=t-TOUCH;
 if(dt<3.5){ctx.save();for(let i=0;i<3;i++){const a=dt-i*.18;if(a<0)continue;const age=clamp(a/3.5),rr=(8+a*26)*(1-v.wide*.80);ctx.strokeStyle="#bed2da";ctx.lineWidth=.65;ctx.globalAlpha=(1-age)*.20;for(let j=0;j<3;j++){const start=j*2.1+.35*Math.sin(t+j);ctx.beginPath();ctx.ellipse(x,y+1,Math.max(1,rr),Math.max(.6,rr*.25),0,start,start+1.25);ctx.stroke()}}ctx.restore()}}
 const sealMix=phase(t,14.05,14.75);drawAt(x,y,z,flat,angle,1-sealMix);if(sealMix>0){const sr=sealRect(),size=sr.size*mix(.88,1,sealMix);ctx.save();ctx.globalAlpha=sealMix;ctx.drawImage(assets.seal,sr.x-size/2,sr.y-size/2,size,size);ctx.restore()}
}
function sealRect(){const a=$("wax-seal").getBoundingClientRect(),b=root.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2,size:a.width}}
function paint(t){
 const {w,h,r:dpr}=resize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const r=imageRect();let v=oceanView(t,w,h);
 if(t<14.85){
  if(t>4.4)v=ocean(t,w,h);if(t<5.75)rose(t,w,h,r);
  if(t>=DETACH)detached(t,w,h,r,v);
  if(t>=13.55){letter.classList.add("shown");const fade=phase(t,13.75,14.85),sr=sealRect(),radius=Math.max(w,h)*mix(.92,.04,fade),g=ctx.createRadialGradient(sr.x,sr.y,Math.max(1,radius*.25),sr.x,sr.y,Math.max(2,radius));g.addColorStop(0,"rgba(9,9,14,0)");g.addColorStop(1,"rgba(9,9,14,"+fade*.72+")");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  canvas.style.opacity=String(1-phase(t,14.15,14.85));
 }else{
  letter.classList.add("shown");canvas.style.opacity="0";
 }
}
function prepareEnvelope(){env.classList.remove("opened");env.disabled=false;env.setAttribute("aria-label","Break the seal and open the envelope");$("envelope-hint").textContent="tap the seal"}
function finish(){token++;cancelAnimationFrame(raf);canvas.hidden=true;canvas.style.opacity="1";skip.hidden=true;hero.classList.remove("shown");hero.style.visibility="hidden";prepareEnvelope();setState("envelope");env.focus({preventScroll:true})}
function tick(now){if(state!=="playing")return;if(!prev)prev=now;const dt=Math.min(100,now-prev);prev=now;if(!document.hidden)clock+=dt/1000;
if(now-lastPaint>=1000/30-2||clock>=DUR){lastPaint=now;try{paint(Math.min(clock,DUR))}catch(e){console.warn("Petal rendering fallback",e);finish();return}}
if(clock>=DUR){finish();return}raf=requestAnimationFrame(tick)}
async function play(){if(state!=="hero"||start.disabled)return;start.disabled=true;const k=++token;
if(reduced.matches||!ctx){finish();return}const ok=await Promise.race([ready,new Promise(resolve=>setTimeout(()=>resolve(false),2600))]);if(k!==token)return;if(!ok){finish();return}
clock=0;prev=0;lastPaint=-1000;canvas.hidden=false;canvas.style.opacity="1";setState("playing");skip.hidden=false;try{paint(0)}catch(e){finish();return}raf=requestAnimationFrame(tick)}
async function openLetter(){
 if(state==="envelope"){setState("opening");env.classList.add("opened");env.disabled=true;const k=++token;await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:1730));if(k!==token)return;$("envelope-hint").textContent="take the letter";env.setAttribute("aria-label","Take the letter");setState("extract");env.disabled=false;env.focus({preventScroll:true});return}
 if(state!=="extract")return;
 const k=++token,insert=env.querySelector(".insert"),source=insert.getBoundingClientRect(),target=$("letter-paper"),r=root.getBoundingClientRect();
 reading.scrollTop=0;setState("unfolding");env.disabled=true;
 if(!reduced.matches&&typeof insert.animate==="function"){
  const to=target.getBoundingClientRect(),fly=document.createElement("div");fly.className="flying-paper";fly.setAttribute("aria-hidden","true");
  fly.style.left=(to.left-r.left)+"px";fly.style.top=(to.top-r.top)+"px";fly.style.width=to.width+"px";fly.style.height=to.height+"px";const image=$("manuscript");
  if(image&&!image.hidden){const pic=document.createElement("img");pic.src=image.src;pic.alt="";fly.append(pic)}else if($("blank-paper")?.cloneNode){const preview=$("blank-paper").cloneNode(true);preview.removeAttribute("id");preview.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));fly.append(preview)}
  const scale=source.width/Math.max(1,to.width),clip=clamp(1-source.height/Math.max(1,to.height*scale))*100;
  const dx=source.left-to.left,dy=source.top-to.top;root.append(fly);
  try{await fly.animate([
   {transform:"translate("+dx+"px,"+dy+"px) rotate(-1.3deg) scale("+scale+")",clipPath:"inset(0 0 "+clip+"% 0)"},
   {transform:"translate("+dx+"px,"+(dy-20)+"px) rotate(-2deg) scale("+scale+")",clipPath:"inset(0 0 "+Math.max(0,clip*.65)+"% 0)",offset:.28},
   {transform:"translate(0,0) rotate(0deg) scale(1)",clipPath:"inset(0 0 0 0)"}
  ],{duration:1450,easing:"cubic-bezier(.22,.76,.2,1)",fill:"forwards"}).finished}catch(e){}finally{fly.remove()}
 }
 if(k!==token)return;setState("reading");const sig=$("signature");if(sig&&!$("blank-paper").hidden)sig.src="signature.svg?v=6&take="+token;reading.scrollTop=0;reading.focus?.({preventScroll:true});
}
function reset(){const sig=$("signature");if(sig)sig.removeAttribute("src");token++;cancelAnimationFrame(raf);canvas.hidden=true;skip.hidden=true;prepareEnvelope();start.disabled=false;clock=0;hero.style.visibility="";setState("hero");start.focus({preventScroll:true})}
function initLetter(){const d=window.LETTER||{};if(d.image){const img=$("manuscript");img.onload=()=>{img.hidden=false;$("blank-paper").hidden=true;if(d.transcript)$("transcript").hidden=false};img.onerror=()=>{img.hidden=true;$("blank-paper").hidden=false;$("transcript").hidden=true};img.alt=d.alt||"Handwritten letter";img.src=d.image;const ins=$("insert-image");ins.onload=()=>ins.hidden=false;ins.src=d.image}
if(d.transcript){$("letter-text").textContent=d.transcript;$("transcript").hidden=!d.image;$("transcript").addEventListener("click",()=>{const p=$("letter-text");p.hidden=!p.hidden;$("transcript").textContent=p.hidden?"read text":"hide text";if(!p.hidden)p.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"})})}}
start.addEventListener("click",play);skip.addEventListener("click",finish);env.addEventListener("click",openLetter);$("replay").addEventListener("click",reset);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state==="playing")finish()});document.addEventListener("visibilitychange",()=>{prev=0});reduced.addEventListener?.("change",e=>{if(e.matches&&state==="playing")finish()});
initLetter();setState("hero");
})();