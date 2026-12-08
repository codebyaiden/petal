(()=>{"use strict";const root=document.getElementById("experience"),island=document.getElementById("music-island"),toggle=document.getElementById("music-toggle"),panel=document.getElementById("music-panel"),host=document.getElementById("spotify-host"),name=document.getElementById("music-title"),link=document.getElementById("music-link");if(!island)return;
const albums=[{name:"Volume Alpha",id:"3Gt7rOjcZQoHCfnKl5AkK7"},{name:"Volume Beta",id:"7CYDRyFCKtAYJBSpfovLyX"}];let current=0,expanded=false,frame=null,loadVersion=0,loadingTimer=0;const loading=document.getElementById("music-loading");
const tabs=[...island.querySelectorAll("[data-album]")];
function loadAlbum(){
 if(!frame)return;const a=albums[current],version=++loadVersion;clearTimeout(loadingTimer);frame.classList.remove("ready");loading.hidden=false;loading.textContent="loading music…";host.setAttribute("aria-busy","true");
 frame.title="C418 – Minecraft "+a.name;
 frame.onload=()=>{if(version!==loadVersion)return;clearTimeout(loadingTimer);loadingTimer=setTimeout(()=>{if(version!==loadVersion||!frame)return;frame.classList.add("ready");loading.hidden=true;host.setAttribute("aria-busy","false")},450)};
 loadingTimer=setTimeout(()=>{if(version!==loadVersion)return;loading.textContent="Open in Spotify to listen";host.setAttribute("aria-busy","false")},12000);
 frame.src="https://open.spotify.com/embed/album/"+a.id+"?theme=0";
}
function select(i){if(i===current&&frame)return;current=i;const a=albums[i];name.textContent="Minecraft · "+a.name;link.href="https://open.spotify.com/album/"+a.id;tabs.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));if(frame)loadAlbum()}
function make(){if(frame)return;frame=document.createElement("iframe");frame.width="100%";frame.height="352";frame.allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";frame.setAttribute("allowfullscreen","");frame.referrerPolicy="strict-origin-when-cross-origin";loadAlbum();host.append(frame);}
function expand(value){expanded=value;island.classList.toggle("expanded",value);toggle.setAttribute("aria-expanded",String(value));panel.inert=!value;panel.setAttribute("aria-hidden",String(!value));if(value)make();}
toggle.addEventListener("click",()=>expand(!expanded));document.addEventListener("pointerdown",e=>{if(expanded&&!island.contains(e.target))expand(false)});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&expanded){expand(false);toggle.focus()}});tabs.forEach((b,i)=>b.addEventListener("click",()=>select(i)));
new MutationObserver(()=>{if(root.dataset.state!=="reading"){expand(false);if(frame){loadVersion++;clearTimeout(loadingTimer);frame.remove();frame=null;loading.hidden=true;host.setAttribute("aria-busy","false");}}}).observe(root,{attributes:true,attributeFilter:["data-state"]});select(0);expand(false);
})();