(()=>{"use strict";
const $=id=>document.getElementById(id),root=$("experience"),canvas=$("film"),ctx=canvas.getContext("2d",{alpha:true}),hero=$("hero"),letter=$("letter"),reading=$("reading"),start=$("start"),skip=$("skip"),env=$("envelope"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const DUR=11.8,DETACH=2.75,TOUCH=5.05;let state="hero",raf=0,clock=0,prev=0,lastPaint=-1000,token=0,assets={},loaded=false,loadFailed=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)},phase=(t,a,b)=>ease((t-a)/(b-a));
const images={master:"rose-master.webp",base:"rose-base.webp",petal:"rose-petal.webp",ocean:"ocean-v4.webp",ship:"ranger-v5.webp",wet:"rose-petal-wet.webp",seal:"seal-v4.webp"};
function setState(next){state=next;root.dataset.state=next;for(const s of [hero,letter,reading]){const active=(next==="hero"&&s===hero)||((next==="envelope"||next==="opening"||next==="extract"||next==="unfolding")&&s===letter)||(next==="reading"&&s===reading);const visible=active||(next==="playing"&&s===hero)||(next==="playing"&&s===letter&&clock>=10.55);s.classList.toggle("shown",visible);s.classList.toggle("interactive",active);s.inert=!active;s.setAttribute("aria-hidden",String(!active))}}
function preload(){return Promise.all(Object.entries(images).map(([k,src])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{assets[k]=im;resolve(true)};im.onerror=()=>resolve(false);im.src=src}))).then(results=>{loaded=results.every(Boolean);loadFailed=!loaded;return loaded})}
const ready=preload();
function resize(){const w=root.clientWidth,h=root.clientHeight,r=Math.min(devicePixelRatio||1,1.5,1050/Math.max(w,h));if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}return {w,h,r}}
function imageRect(){const a=$("hero-photo").getBoundingClientRect(),b=root.getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}}
function roseTransform(t,w,h,r){const u=phase(t,0,1.65),z=mix(1,2.18,u),fx=r.x+r.w*.755,fy=r.y+r.h*.344;return {z,dx:mix(fx,w*.53,u)-fx*z,dy:mix(fy,h*.465,u)-fy*z}}
function rose(t,w,h,r){const c=roseTransform(t,w,h,r);const leave=phase(t,DETACH+.06,4.65);ctx.save();ctx.globalAlpha=1-leave;ctx.translate(c.dx-w*.14*leave,c.dy-h*.92*leave);ctx.scale(c.z,c.z);
if(t<1.65){ctx.drawImage(assets.master,r.x,r.y,r.w,r.h)}else{
ctx.drawImage(assets.base,r.x,r.y,r.w,r.h);
if(t<DETACH){const u=clamp((t-1.65)/(DETACH-1.65)),strength=Math.sin(Math.PI*u),angle=strength*(.075+.022*Math.sin(u*19));const px=r.x+r.w*.615,py=r.y+r.h*.55;ctx.translate(px+r.w*.009*strength,py-r.h*.007*strength);ctx.rotate(angle);ctx.scale(1-.035*strength,1+.02*strength);ctx.translate(-px,-py);ctx.drawImage(assets.petal,r.x,r.y,r.w,r.h)}}
ctx.restore()}
function oceanView(t,w,h){
 const wide=phase(t,TOUCH+.55,8.65),horizon=mix(-.22,.385,wide)*h,im=assets.ocean;
 const s=Math.max((w+28)/im.width,(h-horizon+15)/(im.height*.47),(horizon+10)/(im.height*.53));
 return {wide,horizon,s,dx:(w-im.width*s)/2,dy:horizon-im.height*.53*s};
}
function ocean(t,w,h,v){
 const im=assets.ocean,{wide,horizon,s,dx,dy}=v,dw=im.width*s,dh=im.height*s;
 ctx.save();ctx.globalAlpha=phase(t,3.1,4.9);ctx.drawImage(im,dx,dy,dw,dh);
 const step=Math.max(5,Math.ceil(h/88));
 for(let y=Math.max(0,Math.ceil(horizon));y<h;y+=step){
  const d=clamp((y-horizon)/(h-horizon)),src=(y-dy)/s,sh=Math.min(step+1,h-y)/s;
  if(src<0||src+sh>im.height)continue;
  const shift=(Math.sin(y*.048+t*1.12)*1.65+Math.sin(y*.091-t*.8)*.65)*d,lift=Math.sin(y*.07+t*.95)*.6*d;
  ctx.drawImage(im,0,clamp(src+lift,0,im.height-sh),im.width,sh,dx+shift,y,dw,Math.min(step+1,h-y));
 }
 if(wide>.12){
  const f=phase(wide,.12,.7),sw=Math.min(w*.145,h*.095),sh=sw*assets.ship.height/assets.ship.width,sx=w*.69-sw/2,waterY=horizon+h*.078,sy=waterY-sh*.91;
  ctx.save();ctx.globalAlpha=.17*f;ctx.fillStyle="#0b202c";ctx.beginPath();ctx.ellipse(sx+sw*.5,waterY+1,sw*.52,Math.max(1,sh*.14),0,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=.16*f;ctx.translate(sx,waterY+1);ctx.scale(1,-.38);ctx.drawImage(assets.ship,0,-sh,sw,sh);ctx.restore();
  ctx.save();ctx.globalAlpha=.64*f;ctx.drawImage(assets.ship,sx,sy,sw,sh);ctx.restore();
 }
 const tone=ctx.createLinearGradient(0,0,0,h);tone.addColorStop(0,"rgba(16,23,31,.07)");tone.addColorStop(.44,"rgba(13,23,30,.04)");tone.addColorStop(1,"rgba(3,9,15,.36)");ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);
 const vg=ctx.createRadialGradient(w*.5,h*.57,Math.min(w,h)*.14,w*.5,h*.5,Math.max(w,h)*.69);vg.addColorStop(0,"rgba(6,9,14,0)");vg.addColorStop(1,"rgba(6,9,14,.24)");ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);ctx.restore();
}
function detached(t,w,h,r,v){
 const c=roseTransform(DETACH,w,h,r),fx=(r.x+r.w*.755)*c.z+c.dx,fy=(r.y+r.h*.344)*c.z+c.dy,wide=v.wide,waterX=w*.5,waterY=mix(.68,.69,wide)*h;
 let x,y,z,angle,flat;
 if(t<TOUCH){
  const p=clamp((t-DETACH)/(TOUCH-DETACH)),u=ease(p),sway=Math.sin(p*Math.PI);
  x=mix(fx,waterX,u)+Math.sin(p*Math.PI*2.4)*w*.105*sway;y=mix(fy,waterY,u)-h*.025*Math.sin(p*Math.PI*2)*sway;
  z=mix(c.z,.68,u);angle=Math.sin(p*Math.PI*3.1)*.65*sway+.40*u;
  flat=Math.max(.22,mix(1,.28,phase(p,.73,1))-.43*Math.pow(Math.sin(p*Math.PI*2.4),2)*sway);
 }else{
  const age=t-TOUCH,bob=Math.sin(age*2.4)*Math.exp(-age*.65);
  x=waterX+Math.sin(age*.9)*w*.005;y=waterY+bob*2;z=.68*mix(1,.48,wide);angle=.40+.045*bob;flat=.28+.045*bob;
 }
 const closing=phase(t,9.05,10.35);
 x=mix(x,w*.5,closing);y=mix(y,h*.69,closing);z=mix(z,z*.88,closing);angle=mix(angle,.48,closing);flat=mix(flat,.28,closing);
 const opacity=1-phase(t,9.6,10.52);
 function drawAt(px,py,zv,scaleY,rot,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);ctx.rotate(rot);ctx.scale(zv,zv*scaleY);
  const wet=phase(t,TOUCH-.06,TOUCH+.42);ctx.globalAlpha=alpha*(1-wet);ctx.drawImage(assets.petal,-r.w*.755,-r.h*.344,r.w,r.h);
  if(wet>0){ctx.globalAlpha=alpha*wet;ctx.drawImage(assets.wet,-r.w*.755,-r.h*.344,r.w,r.h)}ctx.restore();
 }
 if(t>=TOUCH&&closing<1){
  const age=t-TOUCH,fade=1-closing;
  ctx.save();ctx.globalAlpha=.22*fade;ctx.fillStyle="#10242c";ctx.beginPath();ctx.ellipse(x,y+2,Math.max(2,r.w*z*.17),Math.max(1,r.w*z*.035),0,0,Math.PI*2);ctx.fill();ctx.restore();
  drawAt(x,y+3,z,-flat*.58,angle,.13*fade);
  if(age<3.4){ctx.save();for(let i=0;i<3;i++){const dt=age-i*.19;if(dt<0||dt>3.4)continue;const rr=(7+dt*31)*mix(1,.53,wide);ctx.globalAlpha=(1-dt/3.4)*.35*fade;ctx.strokeStyle="#c3d6dc";ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,y+2,Math.max(1,rr),Math.max(.6,rr*.23),0,0,Math.PI*2);ctx.stroke()}ctx.restore()}
 }
 drawAt(x,y,z,flat,angle,opacity);
}
function sealRect(){const a=$("wax-seal").getBoundingClientRect(),b=root.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2,size:a.width}}
function paint(t){
 const {w,h,r:dpr}=resize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const r=imageRect(),v=oceanView(t,w,h);
 if(t<10.55){
  if(t>3.1)ocean(t,w,h,v);
  if(t<4.65)rose(t,w,h,r);
  if(t>=DETACH)detached(t,w,h,r,v);
  const dark=phase(t,9.62,10.52);
  if(dark>0){ctx.globalAlpha=dark;ctx.fillStyle="#09090e";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
  canvas.style.opacity="1";
 }else{
  letter.classList.add("shown");ctx.fillStyle="#09090e";ctx.fillRect(0,0,w,h);canvas.style.opacity=String(1-phase(t,10.55,DUR));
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
 if(k!==token)return;setState("reading");reading.scrollTop=0;reading.focus?.({preventScroll:true});
}
function reset(){const p=$("letter-text");p.hidden=true;$("transcript").textContent="read text";token++;cancelAnimationFrame(raf);canvas.hidden=true;skip.hidden=true;prepareEnvelope();start.disabled=false;clock=0;hero.style.visibility="";setState("hero");start.focus({preventScroll:true})}
function initLetter(){const d=window.LETTER||{};if(d.image){const img=$("manuscript");img.onload=()=>{img.hidden=false;$("blank-paper").hidden=true;if(d.transcript)$("transcript").hidden=false};img.onerror=()=>{img.hidden=true;$("blank-paper").hidden=false;$("transcript").hidden=!d.transcript};img.alt=d.alt||"Handwritten letter";img.src=d.image;const ins=$("insert-image");ins.onload=()=>ins.hidden=false;ins.src=d.image}
if(d.transcript){$("letter-text").textContent=d.transcript;$("transcript").hidden=!d.image;$("transcript").addEventListener("click",()=>{const p=$("letter-text");p.hidden=!p.hidden;$("transcript").textContent=p.hidden?"read text":"hide text";if(!p.hidden)p.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"})})}}
start.addEventListener("click",play);skip.addEventListener("click",finish);env.addEventListener("click",openLetter);$("replay").addEventListener("click",reset);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state==="playing")finish()});document.addEventListener("visibilitychange",()=>{prev=0});reduced.addEventListener?.("change",e=>{if(e.matches&&state==="playing")finish()});
initLetter();setState("hero");
})();