(()=>{"use strict";
const init=()=>{
 const hero=document.querySelector(".ch-future-hero");if(!hero)return;
 const slides=[...hero.querySelectorAll(".ch-hero-slide")],dots=[...hero.querySelectorAll("[data-go-slide]")],count=hero.querySelector(".ch-hero-count"),pause=hero.querySelector(".ch-hero-pause"),particles=hero.querySelector(".ch-ambient-particles");
 if(!slides.length)return;
 let active=0,paused=window.matchMedia("(prefers-reduced-motion: reduce)").matches,timer=null;
 const show=(n)=>{active=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle("is-active",i===active);s.setAttribute("aria-hidden",i===active?"false":"true")});dots.forEach((d,i)=>{d.classList.toggle("is-active",i===active);d.setAttribute("aria-pressed",i===active?"true":"false")});if(count)count.innerHTML=String(active+1).padStart(2,"0")+" <i>/ 03</i>"};
 const stop=()=>{if(timer)clearInterval(timer);timer=null};
 const start=()=>{stop();if(!paused)timer=setInterval(()=>show(active+1),6500)};
 dots.forEach(d=>d.addEventListener("click",()=>{show(Number(d.dataset.goSlide));start()}));
 if(pause)pause.addEventListener("click",()=>{paused=!paused;pause.textContent=paused?"▶":"Ⅱ";pause.setAttribute("aria-pressed",String(paused));pause.setAttribute("aria-label",paused?"Play campaign animation":"Pause campaign animation");start()});
 hero.addEventListener("mouseenter",stop);hero.addEventListener("mouseleave",start);hero.addEventListener("focusin",stop);hero.addEventListener("focusout",start);
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 if(particles){const frag=document.createDocumentFragment();for(let i=0;i<34;i++){const p=document.createElement("i");p.style.setProperty("--x",Math.random()*100+"%");p.style.setProperty("--delay",-Math.random()*18+"s");p.style.setProperty("--duration",12+Math.random()*16+"s");p.style.setProperty("--drift",(Math.random()*90-45)+"px");p.className="ch-particle";frag.appendChild(p)}particles.appendChild(frag)}
 show(0);start();
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();