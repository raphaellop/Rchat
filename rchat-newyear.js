(() => {
"use strict";
if (window.__RCHAT_NEW_YEAR_FESTIVAL) return;
const now = new Date();
const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
if (day !== "2026-12-31" && day !== "2027-01-01") return;
window.__RCHAT_NEW_YEAR_FESTIVAL = true;
const start = () => {
 if (!document.body || document.getElementById("rchat-newyear-festival")) return;
 const style = document.createElement("style");
 style.id = "rchat-newyear-style";
 style.textContent = '#rchat-newyear-festival{position:fixed;inset:0;z-index:2147483000;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 48%,rgba(9,17,53,.54),rgba(3,6,24,.72) 70%,rgba(1,3,14,.82));color:#fff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}#rchat-newyear-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#rchat-newyear-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 25%,rgba(1,3,16,.22) 100%)}#rchat-newyear-title{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(92vw,900px);text-align:center;pointer-events:none;padding:clamp(18px,3vw,34px);border:1px solid rgba(176,211,255,.2);border-radius:30px;background:linear-gradient(145deg,rgba(8,19,55,.48),rgba(14,10,49,.32));box-shadow:0 24px 90px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.14);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}#rchat-newyear-kicker{display:block;opacity:0;transform:translateY(12px);font-size:clamp(11px,1.5vw,15px);font-weight:850;letter-spacing:.38em;text-transform:uppercase;color:#bcecff;text-shadow:0 0 18px #42caff;animation:rchatNYReveal .9s .35s cubic-bezier(.2,.8,.2,1) forwards}#rchat-newyear-message{display:block;margin:16px auto 5px;max-width:760px;font-size:clamp(25px,5vw,52px);font-weight:850;line-height:1.16;letter-spacing:-.035em;color:#f8fbff;text-shadow:0 3px 0 rgba(5,16,50,.8),0 0 18px rgba(79,192,255,.72),0 0 42px rgba(121,92,255,.42)}#rchat-newyear-message span{display:block;opacity:0;transform:translateY(20px);animation:rchatNYReveal 1.15s cubic-bezier(.16,1,.3,1) forwards}#rchat-newyear-message span:nth-child(1){animation-delay:1.25s}#rchat-newyear-message span:nth-child(2){animation-delay:2.55s}#rchat-newyear-year{display:block;margin:12px auto 0;font-size:clamp(88px,20vw,190px);font-weight:1000;line-height:.95;letter-spacing:-.085em;white-space:nowrap;opacity:0;transform:translateY(22px) scale(.88);background:linear-gradient(180deg,#fff 2%,#fff5c8 19%,#ffc64f 42%,#e98716 68%,#fff0a8 86%,#fff 100%);background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-stroke:1px rgba(255,246,194,.5);filter:drop-shadow(0 3px 0 #8b3d08) drop-shadow(0 0 13px #ffbd45) drop-shadow(0 0 35px rgba(255,139,32,.7));animation:rchatNYYear 1.5s 4.1s cubic-bezier(.16,1,.3,1) forwards}#rchat-newyear-close{position:absolute;top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));width:46px;height:46px;border:1px solid rgba(255,255,255,.55);border-radius:50%;background:rgba(7,12,35,.76);color:#fff;font-size:28px;line-height:1;cursor:pointer;pointer-events:auto;display:grid;place-items:center;box-shadow:0 0 22px #79baff55;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .22s,background .22s}#rchat-newyear-close:hover{transform:rotate(90deg) scale(1.08);background:rgba(48,66,130,.92)}#rchat-newyear-close:focus-visible{outline:3px solid #9deaff;outline-offset:4px}@keyframes rchatNYReveal{to{opacity:1;transform:translateY(0)}}@keyframes rchatNYYear{to{opacity:1;transform:translateY(0) scale(1)}}@media(max-width:520px){#rchat-newyear-title{top:49%;width:calc(100vw - 28px);padding:24px 12px;border-radius:23px}#rchat-newyear-message{font-size:clamp(24px,7vw,37px)}#rchat-newyear-year{font-size:clamp(82px,24vw,125px)}#rchat-newyear-kicker{letter-spacing:.25em}}@media(prefers-reduced-motion:reduce){#rchat-newyear-kicker,#rchat-newyear-message span,#rchat-newyear-year{animation:none;opacity:1;transform:none}#rchat-newyear-close{transition:none}}';
 document.head.appendChild(style);
 const overlay = document.createElement("div");
 overlay.id = "rchat-newyear-festival";
 overlay.setAttribute("role","region");
 overlay.setAttribute("aria-label","Festival de feux d’artifice pour la nouvelle année 2027");
 overlay.innerHTML = '<canvas id="rchat-newyear-canvas" aria-hidden="true"></canvas><div id="rchat-newyear-vignette" aria-hidden="true"></div><div id="rchat-newyear-title"><span id="rchat-newyear-kicker">UNE NOUVELLE ANNÉE COMMENCE</span><div id="rchat-newyear-message"><span>Rchat vous souhaite</span><span>une bonne année</span></div><span id="rchat-newyear-year">2027</span></div><button id="rchat-newyear-close" type="button" aria-label="Arrêter les feux d’artifice" title="Fermer le festival">×</button>';
 document.body.appendChild(overlay);
 const canvas = overlay.querySelector("canvas");
 const ctx = canvas.getContext("2d",{alpha:true});
 const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let width=0,height=0,raf=0,lastLaunch=0,lastAutoBurst=0,particles=[],rockets=[],stars=[],running=true;
 const palette=["#7ceaff","#91aaff","#d9a0ff","#fff0a6","#ff8fc9","#a4ffd7","#ffffff","#ffad62"];
 const resize=()=>{
  const dpr=Math.min(window.devicePixelRatio||1,1.7);
  width=window.innerWidth;height=window.innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  canvas.style.width=width+"px";canvas.style.height=height+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(95,Math.round(width*height/11500))},()=>({x:Math.random()*width,y:Math.random()*height,r:.4+Math.random()*1.15,phase:Math.random()*Math.PI*2}));
 };
 const explode=(x,y,color,scale=1)=>{
  const count=Math.round((65+Math.random()*45)*scale),shape=Math.random(),rotation=Math.random()*Math.PI*2;
  for(let i=0;i<count;i++){
   const angle=rotation+Math.PI*2*i/count,irregular=.78+Math.random()*.42;
   let speed=(1.45+Math.random()*3.5)*scale*irregular;if(shape>.72)speed*=i%2?.62:1.12;
   particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:62+Math.random()*42,max:104,size:.8+Math.random()*1.8,color,gravity:.018+Math.random()*.025,drag:.982+Math.random()*.012,twinkle:Math.random()*6});
  }
  for(let i=0;i<13;i++){const a=Math.random()*Math.PI*2,s=2+Math.random()*3.8;particles.push({x,y,px:x,py:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:34+Math.random()*28,max:62,size:2+Math.random()*1.5,color:"#fff8d8",gravity:.025,drag:.986,twinkle:0});}
 };
 const launch=(targetX,targetY,color)=>{
  const x=width*(.08+Math.random()*.84),y=height+12,dx=targetX-x,dy=targetY-y,distance=Math.hypot(dx,dy)||1,speed=7+Math.random()*2.2;
  rockets.push({x,y,px:x,py:y,vx:dx/distance*speed,vy:dy/distance*speed,targetY, color,life:distance/speed});
 };
 const launchRandom=()=>launch(width*(.09+Math.random()*.82),height*(.10+Math.random()*.52),palette[Math.floor(Math.random()*palette.length)]);
 const draw=(time)=>{
  if(!running||!overlay.isConnected)return;
  ctx.clearRect(0,0,width,height);
  for(const s of stars){ctx.globalAlpha=.22+(Math.sin(time*.0014+s.phase)+1)*.22;ctx.fillStyle="#d9efff";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  if(time-lastLaunch>420){launchRandom();if(Math.random()>.36)launchRandom();lastLaunch=time;}
  if(time-lastAutoBurst>1250){explode(width*(.12+Math.random()*.76),height*(.09+Math.random()*.52),palette[Math.floor(Math.random()*palette.length)],.8+Math.random()*.5);lastAutoBurst=time;}
  ctx.globalCompositeOperation="lighter";
  for(let i=rockets.length-1;i>=0;i--){
   const r=rockets[i];r.px=r.x;r.py=r.y;r.x+=r.vx;r.y+=r.vy;r.vy+=.035;r.life--;
   ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.shadowBlur=12;ctx.shadowColor=r.color;ctx.beginPath();ctx.moveTo(r.px,r.py);ctx.lineTo(r.x,r.y);ctx.stroke();
   if(r.life<=0||r.y<=r.targetY){explode(r.x,r.y,r.color,.9+Math.random()*.5);rockets.splice(i,1);}
  }
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy;p.vx*=p.drag;p.vy=p.vy*p.drag+p.gravity;p.life--;
   if(p.life<=0){particles.splice(i,1);continue;}
   ctx.globalAlpha=Math.min(1,p.life/18,p.life/p.max+.12);ctx.strokeStyle=p.color;ctx.lineWidth=p.size*.75;ctx.shadowBlur=11;ctx.shadowColor=p.color;ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
   if((p.life+p.twinkle)%7<2){ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(p.x,p.y,p.size*.8,0,Math.PI*2);ctx.fill();}
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.globalCompositeOperation="source-over";
  if(particles.length>1700)particles.splice(0,particles.length-1700);
  if(rockets.length>14)rockets.splice(0,rockets.length-14);
  raf=requestAnimationFrame(draw);
 };
 const onEscape=e=>{if(e.key==="Escape")close();};
 const close=()=>{
  running=false;cancelAnimationFrame(raf);document.removeEventListener("keydown",onEscape);window.removeEventListener("resize",resize);overlay.remove();document.getElementById("rchat-newyear-style")?.remove();
 };
 overlay.querySelector("#rchat-newyear-close").addEventListener("click",close);
 document.addEventListener("keydown",onEscape);
 resize();
 if(!reduced){for(let i=0;i<5;i++)explode(width*(.12+Math.random()*.76),height*(.12+Math.random()*.48),palette[i%palette.length],.85+Math.random()*.35);for(let i=0;i<3;i++)launchRandom();raf=requestAnimationFrame(draw);}
 window.addEventListener("resize",resize,{passive:true});
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();