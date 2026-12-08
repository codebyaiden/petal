(()=>{"use strict";
const $=id=>document.getElementById(id),root=$("experience"),canvas=$("film"),ctx=canvas.getContext("2d",{alpha:true}),hero=$("hero"),letter=$("letter"),reading=$("reading"),start=$("start"),skip=$("skip"),env=$("envelope"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const DUR=16,DETACH=3.35,TOUCH=6.65;let state="hero",raf=0,clock=0,prev=0,lastPaint=-1000,token=0,assets={},loaded=false,loadFailed=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)},phase=(t,a,b)=>ease((t-a)/(b-a));
const images={master:"rose-master.webp",base:"rose-base.webp",petal:"rose-petal.webp",ocean:"ocean.webp",ship:"ranger.webp",wax:"seal.webp"};
function setState(next){state=next;root.dataset.state=next;for(const s of [hero,letter,reading]){const active=(next==="hero"&&s===hero)||((next==="envelope"||next==="opening")&&s===letter)||(next==="reading"&&s===reading);const visible=active||(next==="playing"&&s===hero)||(next==="playing"&&s===letter&&clock>=14);s.classList.toggle("shown",visible);s.classList.toggle("interactive",active);s.inert=!active;s.setAttribute("aria-hidden",String(!active))}}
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
function oceanView(t,w,h){let wide=phase(t,7.25,11.1);if(t>12.55)wide*=1-phase(t,12.55,14.3);const zoom=mix(4.0,1.10,wide),horizon=mix(-.74,.50,wide)*h;return {wide,zoom,horizon}}
function ocean(t,w,h){const im=assets.ocean,v=oceanView(t,w,h),{wide,zoom,horizon}=v;const s=Math.max(w/im.width,h/im.height)*zoom,dw=im.width*s,dh=im.height*s,dx=(w-dw)/2,dy=horizon-dh*.53;
ctx.fillStyle="#111d29";ctx.fillRect(0,0,w,h);ctx.drawImage(im,dx,dy,dw,dh);
// Reproject narrow strips of the photograph rather than drawing synthetic wave stripes.
const step=Math.max(7,Math.round(h/83));for(let y=Math.max(0,Math.floor(horizon));y<h;y+=step){const depth=clamp((y-horizon)/(h-horizon||1)),srcY=(y-dy)/s,srcH=(Math.min(step+1,h-y))/s;if(srcY<0||srcY+srcH>=im.height)continue;const shift=(Math.sin(y*.046+t*1.9)*2.6+Math.sin(y*.13-t*1.2)*.8)*depth;const lift=Math.sin(y*.075+t*1.6)*depth*.55;ctx.drawImage(im,0,clamp(srcY+lift,0,im.height-srcH),im.width,srcH,dx+shift,y,dw,Math.min(step+1,h-y))}
if(horizon>0){const band=18;for(let y=0;y<horizon;y+=band){let sy=(y-dy)/s,sh=Math.min(band+1,horizon-y)/s;if(sy<0||sy+sh>=im.height)continue;ctx.drawImage(im,0,sy,im.width,sh,dx+Math.sin(t*.18+y*.004)*2,y,dw,Math.min(band+1,horizon-y))}}
ctx.fillStyle="rgba(7,14,25,.20)";ctx.fillRect(0,0,w,h);
if(wide>.54){const fade=phase(wide,.54,.96),sw=Math.min(w*.17,82)*mix(1.35,1,wide),sh=sw*83/240,sx=w*.665-sw/2,sy=horizon+h*.035-sh*.72;
ctx.save();ctx.globalAlpha=.7*fade;ctx.drawImage(assets.ship,sx,sy,sw,sh);ctx.translate(sx+sw/2,sy+sh*.88);ctx.scale(1,-.49);ctx.globalAlpha=.10*fade;ctx.drawImage(assets.ship,-sw/2,-sh,sw,sh);ctx.restore();
const mist=ctx.createLinearGradient(0,sy,0,sy+sh*1.6);mist.addColorStop(0,"rgba(148,158,164,0)");mist.addColorStop(.7,"rgba(148,158,164,.11)");mist.addColorStop(1,"rgba(148,158,164,0)");ctx.fillStyle=mist;ctx.fillRect(sx-sw*.2,sy,sw*1.4,sh*1.6)}
const reveal=phase(t,4.4,5.9);if(reveal<1){const edge=mix(1.17,-.26,reveal),g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#100d15");g.addColorStop(clamp(edge-.19),"#100d15");g.addColorStop(clamp(edge+.13),"rgba(16,13,21,0)");g.addColorStop(1,"rgba(16,13,21,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
return v}
function detached(t,w,h,r,v){
const c=roseTransform(DETACH,w,h,r),fx=(r.x+r.w*.755)*c.z+c.dx,fy=(r.y+r.h*.344)*c.z+c.dy;
let x,y,z,angle,flat;
if(t<TOUCH){const p=clamp((t-DETACH)/(TOUCH-DETACH)),u=ease(p);x=mix(fx,w*.50,u)+Math.sin(p*Math.PI*2.2)*w*.11*Math.sin(p*Math.PI);y=mix(fy,h*.665,u)+Math.sin(p*Math.PI)*h*.035;z=mix(c.z,.72,u);angle=Math.sin(p*Math.PI*3.2)*.6*Math.sin(p*Math.PI)+.47*u;flat=mix(1,.40,phase(p,.77,1))}
else{const wide=v.wide;x=w*.5+Math.sin(t*1.3)*w*.006;y=h*(.665+wide*.095)+Math.sin(t*2)*1.2;z=mix(.72,.14,wide);angle=.47+.055*Math.sin(t*1.6);flat=.40}
if(t>=13.75){const q=phase(t,13.75,14.85),target=sealRect();x=mix(x,target.x,q);y=mix(y,target.y,q);z=mix(z,target.size/(r.h*.495)*.9,q);angle=mix(angle,-.05,q);flat=mix(flat,.82,q)}
function drawAt(px,py,zv,scaleY,rot,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);ctx.rotate(rot);ctx.scale(zv,zv*scaleY);ctx.drawImage(assets.petal,-r.w*.755,-r.h*.344,r.w,r.h);ctx.restore()}
if(t>=TOUCH&&t<13.75){const hit=phase(t,TOUCH,TOUCH+.36);drawAt(x,y+6*hit,z,-flat*.54,angle,.15*hit);
const dt=t-TOUCH;if(dt<4.6){ctx.save();for(let i=0;i<3;i++){const a=dt-i*.20;if(a<0)continue;const age=clamp(a/3.7),rr=(11+a*29)*(1-v.wide*.83);ctx.globalAlpha=(1-age)*.32;ctx.strokeStyle="#cbdce1";ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(w*.5,h*(.665+v.wide*.095),Math.max(1,rr),Math.max(.6,rr*.23),0,0,Math.PI*2);ctx.stroke()}ctx.restore()}}
const wax=phase(t,14.65,15.25);drawAt(x,y,z,flat,angle,1-wax);
if(wax>0){const sr=sealRect();ctx.save();ctx.globalAlpha=wax;ctx.drawImage(assets.wax,sr.x-sr.size/2,sr.y-sr.size/2,sr.size,sr.size);ctx.restore()}}
function sealRect(){const a=$("wax-seal").getBoundingClientRect(),b=root.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2,size:a.width}}
function paint(t){const {w,h,r:dpr}=resize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const r=imageRect();let v=oceanView(t,w,h);
if(t>4.4)v=ocean(t,w,h);if(t<5.75)rose(t,w,h,r);if(t>=DETACH)detached(t,w,h,r,v);
if(t>=14&&!letter.classList.contains("shown")){letter.classList.add("shown")}
canvas.style.opacity=String(1-phase(t,15.18,DUR));
}
function finish(){token++;cancelAnimationFrame(raf);canvas.hidden=true;canvas.style.opacity="1";skip.hidden=true;hero.classList.remove("shown");setState("envelope");env.classList.remove("opened");env.disabled=false;$("open-letter").classList.remove("fading");$("open-letter").disabled=false;$("open-letter").focus({preventScroll:true})}
function tick(now){if(state!=="playing")return;if(!prev)prev=now;const dt=Math.min(100,now-prev);prev=now;if(!document.hidden)clock+=dt/1000;
if(now-lastPaint>=1000/30-2||clock>=DUR){lastPaint=now;try{paint(Math.min(clock,DUR))}catch(e){console.warn("Petal rendering fallback",e);finish();return}}
if(clock>=DUR){finish();return}raf=requestAnimationFrame(tick)}
async function play(){if(state!=="hero"||start.disabled)return;start.disabled=true;const k=++token;
if(reduced.matches||!ctx){finish();return}const ok=await Promise.race([ready,new Promise(resolve=>setTimeout(()=>resolve(false),2600))]);if(k!==token)return;if(!ok){finish();return}
clock=0;prev=0;lastPaint=-1000;canvas.hidden=false;canvas.style.opacity="1";setState("playing");skip.hidden=false;try{paint(0)}catch(e){finish();return}raf=requestAnimationFrame(tick)}
async function openLetter(){if(state!=="envelope")return;setState("opening");env.classList.add("opened");env.disabled=true;$("open-letter").disabled=true;$("open-letter").classList.add("fading");const k=++token;await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:1450));if(k!==token)return;setState("reading");reading.scrollTop=0;$("replay").focus({preventScroll:true})}
function reset(){token++;cancelAnimationFrame(raf);canvas.hidden=true;skip.hidden=true;env.classList.remove("opened");env.disabled=false;$("open-letter").classList.remove("fading");$("open-letter").disabled=false;start.disabled=false;clock=0;setState("hero");start.focus({preventScroll:true})}
function initLetter(){const d=window.LETTER||{};if(d.image){const img=$("manuscript");img.onload=()=>{img.hidden=false;$("blank-paper").hidden=true};img.onerror=()=>{img.hidden=true;$("blank-paper").hidden=false};img.alt=d.alt||"Handwritten letter";img.src=d.image;const ins=$("insert-image");ins.onload=()=>ins.hidden=false;ins.src=d.image}
if(d.transcript){$("letter-text").textContent=d.transcript;$("transcript").hidden=false;$("transcript").addEventListener("click",()=>{const p=$("letter-text");p.hidden=!p.hidden;$("transcript").textContent=p.hidden?"read text":"hide text";if(!p.hidden)p.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"})})}}
start.addEventListener("click",play);skip.addEventListener("click",finish);env.addEventListener("click",openLetter);$("open-letter").addEventListener("click",openLetter);$("replay").addEventListener("click",reset);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state==="playing")finish()});document.addEventListener("visibilitychange",()=>{prev=0});reduced.addEventListener?.("change",e=>{if(e.matches&&state==="playing")finish()});
initLetter();setState("hero");
})();