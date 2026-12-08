(()=>{"use strict";
const $=id=>document.getElementById(id),root=$("experience"),canvas=$("film"),ctx=canvas.getContext("2d",{alpha:true}),hero=$("hero"),letter=$("letter"),reading=$("reading"),start=$("start"),skip=$("skip"),env=$("envelope"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const DUR=16,DETACH=3.35,TOUCH=6.65;let state="hero",raf=0,clock=0,prev=0,lastPaint=-1000,token=0,assets={},loaded=false,loadFailed=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)},phase=(t,a,b)=>ease((t-a)/(b-a));
const images={master:"rose-master.webp",base:"rose-base.webp",petal:"rose-petal.webp",ocean:"ocean-v4.webp",ship:"ranger-v4.webp",wax:"seal-v4.webp"};
function setState(next){state=next;root.dataset.state=next;for(const s of [hero,letter,reading]){const active=(next==="hero"&&s===hero)||((next==="envelope"||next==="opening"||next==="extract"||next==="unfolding")&&s===letter)||(next==="reading"&&s===reading);const visible=active||(next==="playing"&&s===hero)||(next==="playing"&&s===letter&&clock>=14);s.classList.toggle("shown",visible);s.classList.toggle("interactive",active);s.inert=!active;s.setAttribute("aria-hidden",String(!active))}}
function preload(){return Promise.all(Object.entries(images).map(([k,src])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{assets[k]=im;resolve(true)};im.onerror=()=>resolve(false);im.src=src}))).then(results=>{loaded=results.every(Boolean);loadFailed=!loaded;return loaded})}
const ready=preload();
function resize(){const w=root.clientWidth,h=root.clientHeight,r=Math.min(devicePixelRatio||1,1.5,1050/Math.max(w,h));if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}return {w,h,r}}
function imageRect(){const a=$("hero-photo").getBoundingClientRect(),b=root.getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}}
function roseTransform(t,w,h,r){const u=phase(t,0,2.05),z=mix(1,2.65,u),fx=r.x+r.w*.755,fy=r.y+r.h*.344;return {z,dx:mix(fx,w*.53,u)-fx*z,dy:mix(fy,h*.465,u)-fy*z}}
function rose(t,w,h,r){const c=roseTransform(t,w,h,r);const leave=phase(t,DETACH,5.75);ctx.save();ctx.globalAlpha=1-leave;ctx.translate(c.dx-w*.14*leave,c.dy-h*.92*leave);ctx.scale(c.z,c.z);
if(t<1.95){ctx.drawImage(assets.master,r.x,r.y,r.w,r.h)}else{
ctx.drawImage(assets.base,r.x,r.y,r.w,r.h);
if(t<DETACH){const u=clamp((t-2.05)/(DETACH-2.05)),strength=Math.sin(Math.PI*u),angle=strength*(.065+.038*Math.sin(u*21));const px=r.x+r.w*.615,py=r.y+r.h*.55;ctx.translate(px,py);ctx.rotate(angle);ctx.scale(1-.09*strength,1+.025*strength);ctx.translate(-px,-py);ctx.drawImage(assets.petal,r.x,r.y,r.w,r.h)}}
ctx.restore()}
function oceanView(t,w,h){let wide=phase(t,7.25,11.1);if(t>12.55)wide*=1-phase(t,12.55,14.3);const zoom=mix(4.0,1.10,wide),horizon=mix(-.74,.43,wide)*h;return {wide,zoom,horizon}}
function ocean(t,w,h){const im=assets.ocean,v=oceanView(t,w,h),{wide,zoom,horizon}=v;const s=Math.max(w/im.width,h/im.height)*zoom,dw=im.width*s,dh=im.height*s,dx=(w-dw)/2+Math.sin(t*.24)*Math.min(4,(dw-w)/4),dy=horizon-dh*.53;
ctx.fillStyle="#111d29";ctx.fillRect(0,0,w,h);ctx.drawImage(im,dx,dy,dw,dh);
// Reproject narrow strips of the photograph rather than drawing synthetic wave stripes.
const step=Math.max(7,Math.round(h/83));for(let y=Math.max(0,Math.floor(horizon));y<h;y+=step){const depth=clamp((y-horizon)/(h-horizon||1)),srcY=(y-dy)/s,srcH=(Math.min(step+1,h-y))/s;if(srcY<0||srcY+srcH>=im.height)continue;const shift=(Math.sin(y*.046+t*1.7)*5.5+Math.sin(y*.117-t*1.3)*1.7)*depth;const lift=(Math.sin(y*.075+t*1.5)*1.3+Math.sin(y*.023-t*.8)*.8)*depth;ctx.drawImage(im,0,clamp(srcY+lift,0,im.height-srcH),im.width,srcH,dx+shift,y,dw,Math.min(step+1,h-y))}
// Low-contrast cold grading and broad, seamless atmospheric falloff.
const tone=ctx.createLinearGradient(0,0,0,h);tone.addColorStop(0,"rgba(8,13,22,.06)");tone.addColorStop(.48,"rgba(8,17,27,.12)");tone.addColorStop(1,"rgba(3,8,16,.28)");ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);
if(wide>.40){const fade=phase(wide,.40,.86),sw=Math.min(w*.29,148)*mix(1.12,1,wide),sh=sw*assets.ship.height/assets.ship.width,sx=w*.69-sw/2,sy=horizon+h*.045-sh*.82;
ctx.save();ctx.globalAlpha=.83*fade;ctx.drawImage(assets.ship,sx,sy,sw,sh);ctx.restore();
// Blend contact shadow into the water; never use a rectangular haze overlay.
ctx.save();ctx.globalAlpha=.22*fade;ctx.fillStyle="#101b26";ctx.beginPath();ctx.ellipse(sx+sw*.5,sy+sh*.94,sw*.40,Math.max(1.1,sh*.08),0,0,Math.PI*2);ctx.fill();
for(let k=0;k<9;k++){const a=k/9,part=assets.ship.height/9;ctx.globalAlpha=.15*(1-a)*fade;ctx.save();ctx.translate(sx+Math.sin(t*2+k*.8)*2,sy+sh*.96+k*sh*.035);ctx.scale(1,-1);ctx.drawImage(assets.ship,0,assets.ship.height-(k+1)*part,assets.ship.width,part,0,-sh*.042,sw,sh*.042);ctx.restore()}ctx.restore();
}
const reveal=phase(t,4.4,5.9);if(reveal<1){const edge=mix(1.17,-.26,reveal),g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#100d15");g.addColorStop(clamp(edge-.19),"#100d15");g.addColorStop(clamp(edge+.13),"rgba(16,13,21,0)");g.addColorStop(1,"rgba(16,13,21,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
return v}
function detached(t,w,h,r,v){
const c=roseTransform(DETACH,w,h,r),fx=(r.x+r.w*.755)*c.z+c.dx,fy=(r.y+r.h*.344)*c.z+c.dy;
let x,y,z,angle,flat;
if(t<TOUCH){const p=clamp((t-DETACH)/(TOUCH-DETACH)),u=ease(p);x=mix(fx,w*.50,u)+Math.sin(p*Math.PI*2.2)*w*.11*Math.sin(p*Math.PI);y=mix(fy,h*.665,u)+Math.sin(p*Math.PI)*h*.035;z=mix(c.z,.82,u);angle=Math.sin(p*Math.PI*3.2)*.6*Math.sin(p*Math.PI)+.47*u;flat=mix(1,.40,phase(p,.77,1))}
else{const wide=v.wide;x=w*.5+Math.sin(t*1.3)*w*.006;y=h*(.665+wide*.095)+Math.sin(t*2)*1.2;z=mix(.82,.25,wide);angle=.47+.055*Math.sin(t*1.6);flat=.40}
if(t>=13.75){const q=phase(t,13.75,14.85),target=sealRect();x=mix(x,target.x,q);y=mix(y,target.y,q);z=mix(z,target.size/(r.h*.495)*.9,q);angle=mix(angle,-.05,q);flat=mix(flat,.82,q)}
function drawAt(px,py,zv,scaleY,rot,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);ctx.rotate(rot);ctx.scale(zv,zv*scaleY);ctx.drawImage(assets.petal,-r.w*.755,-r.h*.344,r.w,r.h);ctx.restore()}
if(t>=TOUCH&&t<13.75){const hit=phase(t,TOUCH,TOUCH+.36);drawAt(x,y+6*hit,z,-flat*.54,angle,.15*hit);
const dt=t-TOUCH;if(dt<4.6){ctx.save();for(let i=0;i<3;i++){const a=dt-i*.20;if(a<0)continue;const age=clamp(a/3.7),rr=(11+a*29)*(1-v.wide*.83);ctx.globalAlpha=(1-age)*.48;ctx.strokeStyle="#cbdce1";ctx.lineWidth=.85;ctx.beginPath();ctx.ellipse(w*.5,h*(.665+v.wide*.095),Math.max(1,rr),Math.max(.6,rr*.23),0,0,Math.PI*2);ctx.stroke()}ctx.restore()}}
const wax=phase(t,14.65,15.25);drawAt(x,y,z,flat,angle,1-wax);
if(wax>0){const sr=sealRect();ctx.save();ctx.globalAlpha=wax;ctx.drawImage(assets.wax,sr.x-sr.size/2,sr.y-sr.size/2,sr.size,sr.size);ctx.restore()}}
function sealRect(){const a=$("wax-seal").getBoundingClientRect(),b=root.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2,size:a.width}}
function paint(t){const {w,h,r:dpr}=resize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const r=imageRect();let v=oceanView(t,w,h);
if(t>4.4)v=ocean(t,w,h);if(t<5.75)rose(t,w,h,r);if(t>=DETACH)detached(t,w,h,r,v);
if(t>=14&&!letter.classList.contains("shown")){letter.classList.add("shown")}
canvas.style.opacity=String(1-phase(t,14.7,DUR));
}
function prepareEnvelope(){env.classList.remove("opened");env.disabled=false;env.setAttribute("aria-label","Break the seal and open the envelope");$("envelope-hint").textContent="tap the seal"}
function finish(){token++;cancelAnimationFrame(raf);canvas.hidden=true;canvas.style.opacity="1";skip.hidden=true;hero.classList.remove("shown");prepareEnvelope();setState("envelope");env.focus({preventScroll:true})}
function tick(now){if(state!=="playing")return;if(!prev)prev=now;const dt=Math.min(100,now-prev);prev=now;if(!document.hidden)clock+=dt/1000;
if(now-lastPaint>=1000/30-2||clock>=DUR){lastPaint=now;try{paint(Math.min(clock,DUR))}catch(e){console.warn("Petal rendering fallback",e);finish();return}}
if(clock>=DUR){finish();return}raf=requestAnimationFrame(tick)}
async function play(){if(state!=="hero"||start.disabled)return;start.disabled=true;const k=++token;
if(reduced.matches||!ctx){finish();return}const ok=await Promise.race([ready,new Promise(resolve=>setTimeout(()=>resolve(false),2600))]);if(k!==token)return;if(!ok){finish();return}
clock=0;prev=0;lastPaint=-1000;canvas.hidden=false;canvas.style.opacity="1";setState("playing");skip.hidden=false;try{paint(0)}catch(e){finish();return}raf=requestAnimationFrame(tick)}
async function openLetter(){
 if(state==="envelope"){setState("opening");env.classList.add("opened");env.disabled=true;const k=++token;await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:1430));if(k!==token)return;$("envelope-hint").textContent="take the letter";env.setAttribute("aria-label","Take the letter");setState("extract");env.disabled=false;env.focus({preventScroll:true});return}
 if(state!=="extract")return;
 const k=++token,insert=env.querySelector(".insert"),source=insert.getBoundingClientRect(),target=$("letter-paper"),r=root.getBoundingClientRect();
 reading.scrollTop=0;setState("unfolding");env.disabled=true;
 if(!reduced.matches&&typeof insert.animate==="function"){
  const to=target.getBoundingClientRect(),fly=document.createElement("div");fly.className="flying-paper";fly.setAttribute("aria-hidden","true");fly.style.left=(source.left-r.left)+"px";fly.style.top=(source.top-r.top)+"px";fly.style.width=source.width+"px";fly.style.height=source.height+"px";const image=$("manuscript");
  if(image&&!image.hidden){const pic=document.createElement("img");pic.src=image.src;pic.alt="";fly.append(pic)}
  root.append(fly);const sx=to.width/Math.max(1,source.width),sy=to.height/Math.max(1,source.height);
  try{await fly.animate([{transform:"translate(0,0) rotate(-1.3deg) scale(1,1)"},{transform:"translate(0,-18px) rotate(-3deg) scale(1.03,1.03)",offset:.25},{transform:"translate("+(to.left-source.left)+"px,"+(to.top-source.top)+"px) rotate(0deg) scale("+sx+","+sy+")"}],{duration:1200,easing:"cubic-bezier(.22,.76,.2,1)",fill:"forwards"}).finished}catch(e){}finally{fly.remove()}
 }
 if(k!==token)return;setState("reading");reading.scrollTop=0;reading.focus?.({preventScroll:true});
}
function reset(){token++;cancelAnimationFrame(raf);canvas.hidden=true;skip.hidden=true;prepareEnvelope();start.disabled=false;clock=0;setState("hero");start.focus({preventScroll:true})}
function initLetter(){const d=window.LETTER||{};if(d.image){const img=$("manuscript");img.onload=()=>{img.hidden=false;$("blank-paper").hidden=true};img.onerror=()=>{img.hidden=true;$("blank-paper").hidden=false};img.alt=d.alt||"Handwritten letter";img.src=d.image;const ins=$("insert-image");ins.onload=()=>ins.hidden=false;ins.src=d.image}
if(d.transcript){$("letter-text").textContent=d.transcript;$("transcript").hidden=false;$("transcript").addEventListener("click",()=>{const p=$("letter-text");p.hidden=!p.hidden;$("transcript").textContent=p.hidden?"read text":"hide text";if(!p.hidden)p.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"})})}}
start.addEventListener("click",play);skip.addEventListener("click",finish);env.addEventListener("click",openLetter);$("replay").addEventListener("click",reset);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state==="playing")finish()});document.addEventListener("visibilitychange",()=>{prev=0});reduced.addEventListener?.("change",e=>{if(e.matches&&state==="playing")finish()});
initLetter();setState("hero");
})();