(()=>{"use strict";
const $=id=>document.getElementById(id), reduced=matchMedia("(prefers-reduced-motion: reduce)"), root=$("experience"), petal=$("petal"), skip=$("skip");let generation=0, anim=[], sea=null;
const NS="http://www.w3.org/2000/svg";
function el(tag,attrs={},parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n;}
function makeRose(){
 const s=$("rose"),defs=el("defs",{},s);
 function grad(id,stops,attrs={}){let g=el("linearGradient",{id,x1:".4",y1:"1",x2:".55",y2:"0",...attrs},defs);for(const [offset,color] of stops)el("stop",{offset,"stop-color":color},g)}
 grad("stemInk",[[0,"#0a1c17"],[.48,"#405749"],[.7,"#687868"],[1,"#162720"]],{x1:0,y1:0,x2:1,y2:0});
 grad("leafInk",[[0,"#13221e"],[.48,"#394c3d"],[1,"#687965"]],{x1:0,y1:1,x2:1,y2:0});
 const shadow=el("filter",{id:"petalShade",x:"-25%",y:"-25%",width:"150%",height:"160%"},defs);el("feDropShadow",{dx:0,dy:2,stdDeviation:2,"flood-color":"#19080e","flood-opacity":".55"},shadow);
 el("path",{d:"M181 191C161 261 197 324 162 450",fill:"none",stroke:"url(#stemInk)","stroke-width":5.8,"stroke-linecap":"round"},s);
 el("path",{d:"M178 246Q173 311 166 440",fill:"none",stroke:"#9ca188","stroke-opacity":".28","stroke-width":.9},s);
 for(const [x,y,flip,rot] of [[174,282,-1,-18],[180,337,1,12]]){const g=el("g",{transform:"translate("+x+" "+y+") scale("+flip+" 1) rotate("+rot+")"},s);el("path",{d:"M0 2Q24 -23 68 -35",fill:"none",stroke:"#65715e","stroke-width":2},g);el("path",{d:"M12 -9C17 -28 30 -43 68 -35Q65 -5 38 3Q22 7 12 -9Z",fill:"url(#leafInk)",stroke:"#495b4c","stroke-width":".6"},g);el("path",{d:"M12 -9Q40 -19 68 -35M27 -15l6 -16m4 12 17 -3m-6 -4 6 -10",fill:"none",stroke:"#a0ad8e","stroke-opacity":".3","stroke-width":".6"},g)}
 el("path",{d:"M180 211 143 172 168 185 177 159 189 186 214 174 191 210Z",fill:"#354239"},s);
 const flower=el("g",{transform:"translate(179 170) rotate(-11) scale(1 .88)"},s);
 let rng=77;function rand(){rng=(rng*1664525+1013904223)>>>0;return rng/4294967296}
 const rings=[{n:7,r:119,w:91,base:15,tone:0},{n:8,r:97,w:74,base:9,tone:1},{n:7,r:74,w:53,base:5,tone:2},{n:6,r:51,w:38,base:2,tone:3},{n:4,r:30,w:24,base:0,tone:4}];
 const palette=[["#250b16","#602036","#a5536a","#d28493"],["#260b19","#75253f","#b45c70","#d58b96"],["#220915","#692139","#aa4e64","#d18490"],["#1d0811","#5b182e","#a1475b","#c87987"],["#180710","#491428","#8c354b","#bc6b7d"]];
 for(let k=0;k<rings.length;k++){const ring=rings[k],pal=palette[k];for(let i=0;i<ring.n;i++){const a=i*360/ring.n+k*23+(rand()-.5)*12,r=ring.r*(.91+rand()*.16),w=ring.w*(.89+rand()*.19),b=ring.base;const id="rg"+k+"_"+i;const left=-w*(.92+rand()*.14),right=w*(.88+rand()*.2),tip=-r;grad(id,[[0,pal[0]],[.37,pal[1]],[.79,pal[2]],[1,pal[3]]],{x1:".42",y1:"1",x2:".58",y2:"0"});const g=el("g",{transform:"rotate("+a+") translate(0 "+(-b)+")",filter:"url(#petalShade)"},flower);const d="M "+(-w*.12)+" 11 C "+(-w*.58)+" "+(-r*.23)+" "+left+" "+(-r*.57)+" "+(-w*.73)+" "+(-r*.82)+" C "+(-w*.58)+" "+(-r*.99)+" "+(-w*.24)+" "+(-r*1.04)+" "+(w*.04)+" "+(-r*.93)+" C "+(w*.38)+" "+(-r*1.08)+" "+(w*.81)+" "+(-r*.89)+" "+right+" "+(-r*.65)+" C "+(w*.86)+" "+(-r*.36)+" "+(w*.31)+" "+(-r*.07)+" "+(w*.10)+" 11 Q 0 17 "+(-w*.12)+" 11Z";el("path",{d,fill:"url(#"+id+")",stroke:pal[2],"stroke-opacity":".31","stroke-width":".65"},g);
 el("path",{d:"M "+(-w*.73)+" "+(-r*.82)+" C "+(-w*.58)+" "+(-r*.99)+" "+(-w*.24)+" "+(-r*1.04)+" "+(w*.04)+" "+(-r*.93)+" C "+(w*.38)+" "+(-r*1.08)+" "+(w*.81)+" "+(-r*.89)+" "+right+" "+(-r*.65),fill:"none",stroke:pal[3],"stroke-opacity":".65","stroke-width":"1.1","stroke-linecap":"round"},g);
 for(let j=0;j<7;j++){const vx=(j-3)*w*.13;el("path",{d:"M "+(vx*.08)+" 3 Q "+(vx*.8)+" "+(-r*.43)+" "+(vx*1.7)+" "+(-r*(.72+rand()*.13)),fill:"none",stroke:"#f4c1c5","stroke-opacity":".08","stroke-width":".5"},g)}
 if(k===0&&i===3)g.id="detaching-petal";
 }}
 el("ellipse",{cx:0,cy:0,rx:11,ry:8,fill:"#2a0916",opacity:.65},flower);
}
function scene(id){for(const section of document.querySelectorAll(".scene")){const on=section.id===id;section.classList.toggle("active",on);section.setAttribute("aria-hidden",String(!on));section.inert=!on;}}
function later(ms,token){return new Promise(resolve=>setTimeout(()=>resolve(token===generation),ms))}
function motion(node,frames,opts){const a=node.animate(frames,opts);anim.push(a);return a.finished.catch(()=>{})}
function clear(){generation++;for(const a of anim)a.cancel();anim=[];root.classList.remove("playing");petal.style.opacity=0;skip.hidden=true;$("ripple").classList.remove("hit");if(sea)sea.stop();$("detaching-petal")?.setAttribute("opacity","1")}
function letter(){clear();scene("letter");$("envelope").classList.remove("opened");$("open-letter").hidden=false;$("open-letter").style.visibility="";$("open-letter").disabled=false;$("envelope").disabled=false;$("open-letter").focus({preventScroll:true})}
async function play(){if(root.classList.contains("playing"))return;if(reduced.matches){letter();return}clear();const token=generation;root.classList.add("playing");$("start").disabled=true;skip.hidden=false;const p=$("detaching-petal");const bounds=p.getBoundingClientRect();const x=bounds.left+bounds.width*.5-34,y=bounds.top+bounds.height*.55-40;const cx=innerWidth*.5-34,cy=root.clientHeight*.68-40;
 if(!await later(340,token))return;p.setAttribute("opacity","0");petal.style.opacity=1;
 const falling=motion(petal,[{transform:"translate("+x+"px,"+y+"px) rotate(-32deg) scale(.87)"},{transform:"translate("+(x+28)+"px,"+(y+55)+"px) rotate(31deg) scale(.81)",offset:.22},{transform:"translate("+(cx-54)+"px,"+(cy-95)+"px) rotate(-63deg) scale(.56)",offset:.65},{transform:"translate("+cx+"px,"+cy+"px) rotate(15deg) scale(.35,.22)"}],{duration:2850,easing:"cubic-bezier(.33,.14,.43,1)",fill:"forwards"});
 if(!await later(1450,token))return;scene("ocean");sea?.start();await falling;if(token!==generation)return;$("ripple").classList.add("hit");
 const float=motion(petal,[{transform:"translate("+cx+"px,"+cy+"px) rotate(15deg) scale(.35,.22)"},{transform:"translate("+(cx+10)+"px,"+(cy+3)+"px) rotate(21deg) scale(.35,.21)"},{transform:"translate("+(cx+18)+"px,"+(cy-1)+"px) rotate(11deg) scale(.35,.22)"}],{duration:3800,easing:"ease-in-out",fill:"forwards"});await float;if(token!==generation)return;
 scene("letter");const seal=document.querySelector(".seal").getBoundingClientRect();const sx=seal.left+seal.width/2-34,sy=seal.top+seal.height/2-40;
 await motion(petal,[{transform:"translate("+(cx+18)+"px,"+(cy-1)+"px) rotate(11deg) scale(.35,.22)",opacity:1},{transform:"translate("+sx+"px,"+sy+"px) rotate(0deg) scale(.9,.9)",opacity:.9,offset:.75},{transform:"translate("+sx+"px,"+sy+"px) scale(.85,.65)",opacity:0}],{duration:1050,easing:"cubic-bezier(.22,.76,.24,1)",fill:"forwards"});if(token===generation)letter();
}
async function open(){if($("envelope").classList.contains("opened"))return;const token=generation;$("envelope").classList.add("opened");$("open-letter").style.visibility="hidden";$("envelope").disabled=true;if(!await later(reduced.matches?0:1450,token))return;scene("reading");$("reading").scrollTop=0;$("replay").focus({preventScroll:true})}
function reset(){clear();scene("hero");$("start").disabled=false;$("envelope").classList.remove("opened");$("open-letter").hidden=false;$("envelope").disabled=false;$("start").focus({preventScroll:true})}
function initLetter(){const data=window.LETTER||{};if(data.image){const img=$("manuscript");img.onload=()=>{img.hidden=false;$("blank-paper").hidden=true};img.onerror=()=>{img.hidden=true;$("blank-paper").hidden=false};img.src=data.image;img.alt=data.alt||"Handwritten letter"}if(data.transcript){$("letter-text").textContent=data.transcript;$("transcript").hidden=false;$("transcript").onclick=()=>{const t=$("letter-text");t.hidden=!t.hidden;$("transcript").textContent=t.hidden?"read text":"hide text";if(!t.hidden)t.scrollIntoView({behavior:reduced.matches?"instant":"smooth",block:"nearest"})}}}
function ocean(){
 const c=$("sea"),gl=c.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power",preserveDrawingBuffer:false});if(!gl){c.hidden=true;return null}
 const vertex="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
 const frag=`precision mediump float;
 uniform vec2 resolution;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(3.3,1.7);a*=.5;}return f;}
 vec3 sky(vec2 p){float h=max(p.y,0.);vec3 base=mix(vec3(.53,.59,.60),vec3(.095,.15,.205),smoothstep(0.,.65,h));float cloud=fbm(vec2(p.x*3.1,p.y*5.1)+vec2(time*.009,0.));float mask=smoothstep(.36,.72,cloud);vec3 col=mix(base,vec3(.19,.25,.30),mask*.83);float glow=exp(-dot(p-vec2(-.35,.22),p-vec2(-.35,.22))*7.);col+=glow*vec3(.22,.19,.13)*(1.-mask*.7);return col;}
 float wave(vec2 p){return sin(p.x*1.5+p.y*.8+time*.76)*.17+sin(p.x*2.7-p.y*1.9-time*.52)*.07+sin(p.y*5.0+p.x*.65+time*.91)*.035+sin(p.x*8.3-p.y*3.7-time*1.1)*.017;}
 void main(){vec2 uv=gl_FragCoord.xy/resolution;vec2 p=vec2((uv.x-.5)*resolution.x/resolution.y,uv.y-.51);vec3 col;
 if(p.y>0.){col=sky(p);}
 else {float z=.52/max(-p.y,.012);vec2 pos=vec2(p.x*z,z);float w=wave(pos);float dx=wave(pos+vec2(.07,0.))-w;float dz=wave(pos+vec2(0.,.07))-w;vec3 n=normalize(vec3(-dx*5.,1.,-dz*5.));float fres=pow(1.-clamp(dot(n,normalize(vec3(-p.x,-p.y,-.85))),0.,1.),3.);vec3 reflection=sky(vec2(p.x+n.x*.5,-p.y+n.z*.6));vec3 deep=vec3(.045,.09,.125);col=mix(deep,reflection,clamp(.20+fres*.65,0.,.9));float streak=pow(max(0.,sin(pos.y*5.+w*7.+pos.x*.6+time*.75)),15.);col+=streak*vec3(.08,.10,.10)*smoothstep(.015,.28,-p.y);float fog=exp(-(-p.y)*21.);col=mix(col,vec3(.46,.53,.56),fog*.88);}
 float vig=1.-smoothstep(.22,.95,length((uv-.5)*vec2(.9,1.1)));col*=.63+.37*vig;col+=(hash(gl_FragCoord.xy)-.5)*.018;gl_FragColor=vec4(col,1.);
 }`;
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("link");}catch(e){c.hidden=true;return null}
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);const r=gl.getUniformLocation(program,"resolution"),t=gl.getUniformLocation(program,"time");let raf=0,running=false,last=0,start=0;
 function size(){const w=root.clientWidth,h=root.clientHeight,ratio=Math.min(1.25,devicePixelRatio||1,950/Math.max(w,h));c.width=Math.max(1,Math.floor(w*ratio));c.height=Math.max(1,Math.floor(h*ratio));gl.viewport(0,0,c.width,c.height);gl.uniform2f(r,c.width,c.height)}
 function frame(now){if(!running)return;if(!document.hidden&&now-last>32){gl.uniform1f(t,(now-start)/1000);gl.drawArrays(gl.TRIANGLES,0,6);last=now}raf=requestAnimationFrame(frame)}
 addEventListener("resize",()=>{if(running)size()});c.addEventListener("webglcontextlost",e=>{e.preventDefault();running=false;cancelAnimationFrame(raf);c.hidden=true});
 return {start(){if(running||c.hidden)return;size();running=true;start=performance.now();last=0;raf=requestAnimationFrame(frame)},stop(){running=false;cancelAnimationFrame(raf)}};
}
makeRose();initLetter();scene("hero");try{sea=ocean()}catch(e){$("sea").hidden=true} $("start").addEventListener("click",play);skip.addEventListener("click",letter);$("envelope").addEventListener("click",open);$("open-letter").addEventListener("click",open);$("replay").addEventListener("click",reset);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!skip.hidden)letter()});})();
