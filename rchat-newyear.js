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
    style.textContent = `
      #rchat-newyear-festival{position:fixed;inset:0;z-index:2147483000;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 48%,rgba(25,34,88,.35),rgba(3,5,20,.16) 58%,rgba(1,3,14,.32));pointer-events:none;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
      #rchat-newyear-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      #rchat-newyear-title{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(90vw,850px);text-align:center;pointer-events:none;animation:rchatNYGlow 2.4s ease-in-out infinite alternate}
      #rchat-newyear-kicker{display:block;font-size:clamp(12px,2vw,19px);font-weight:900;letter-spacing:.42em;text-transform:uppercase;color:#e5f7ff;text-shadow:0 0 16px #59caff,0 0 34px #397cff}
      #rchat-newyear-year{display:block;margin:4px 0;font-size:clamp(100px,25vw,250px);font-weight:1000;line-height:.98;letter-spacing:-.085em;background:linear-gradient(180deg,#fff 5%,#b8f5ff 27%,#8caaff 55%,#e0aaff 78%,#fff 100%);background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.32);filter:drop-shadow(0 0 12px #63bfff) drop-shadow(0 0 36px #895bff);white-space:nowrap}
      #rchat-newyear-subtitle{display:block;font-size:clamp(15px,3vw,25px);font-weight:800;letter-spacing:.18em;color:#fff;text-shadow:0 0 14px #4bdcff,0 0 30px #a25cff}
      #rchat-newyear-close{position:absolute;top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));width:43px;height:43px;border:1px solid rgba(255,255,255,.55);border-radius:50%;background:rgba(7,12,35,.76);color:#fff;font-size:27px;line-height:1;cursor:pointer;pointer-events:auto;display:grid;place-items:center;box-shadow:0 0 22px #79baff55;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .2s,background .2s}
      #rchat-newyear-close:hover{transform:rotate(90deg) scale(1.08);background:rgba(48,66,130,.92)}
      #rchat-newyear-close:focus-visible{outline:3px solid #9deaff;outline-offset:4px}
      @keyframes rchatNYGlow{from{filter:drop-shadow(0 0 8px #398bff55)}to{filter:drop-shadow(0 0 25px #a55cff88)}}
      @media(prefers-reduced-motion:reduce){#rchat-newyear-title{animation:none}#rchat-newyear-close{transition:none}}
    `;
    document.head.appendChild(style);
    const overlay = document.createElement("div");
    overlay.id = "rchat-newyear-festival";
    overlay.setAttribute("role","region");
    overlay.setAttribute("aria-label","Festival de feux d’artifice pour la nouvelle année 2027");
    overlay.innerHTML = '<canvas id="rchat-newyear-canvas" aria-hidden="true"></canvas><div id="rchat-newyear-title"><span id="rchat-newyear-kicker">RCHAT PRÉSENTE</span><span id="rchat-newyear-year">2027</span><span id="rchat-newyear-subtitle">BONNE ANNÉE !</span></div><button id="rchat-newyear-close" type="button" aria-label="Arrêter les feux d’artifice" title="Fermer le festival">×</button>';
    document.body.appendChild(overlay);

    const canvas = overlay.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width=0,height=0,raf=0,lastLaunch=0,bursts=0,particles=[];
    const resize=()=>{
      const dpr=Math.min(window.devicePixelRatio||1,1.6);
      width=window.innerWidth;height=window.innerHeight;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      canvas.style.width=width+"px";canvas.style.height=height+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const colors=["#72e7ff","#8faaff","#d9a0ff","#fff2a1","#ff91c9","#a4ffd7","#ffffff"];
    const burst=(x,y)=>{
      const color=colors[Math.floor(Math.random()*colors.length)];
      const count=42+Math.floor(Math.random()*28);
      for(let i=0;i<count;i++){
        const angle=Math.PI*2*i/count+(Math.random()-.5)*.12;
        const speed=1.2+Math.random()*4.1;
        particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:55+Math.random()*38,max:93,size:1.2+Math.random()*2.2,color,gravity:.035+Math.random()*.025});
      }
      bursts++;
    };
    const launchRandom=()=>{
      burst(width*(.12+Math.random()*.76),height*(.10+Math.random()*.52));
    };
    const frame=(time)=>{
      if(!overlay.isConnected)return;
      ctx.globalCompositeOperation="destination-out";
      ctx.fillStyle="rgba(0,0,0,.19)";
      ctx.fillRect(0,0,width,height);
      ctx.globalCompositeOperation="lighter";
      if(!reduced && time-lastLaunch>620 && bursts<4){launchRandom();lastLaunch=time;}
      if(!reduced && time-lastLaunch>780){launchRandom();lastLaunch=time;}
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.986;p.vy=p.vy*.986+p.gravity;p.life--;
        if(p.life<=0){particles.splice(i,1);continue;}
        ctx.globalAlpha=Math.max(0,p.life/p.max);
        ctx.fillStyle=p.color;ctx.shadowBlur=13;ctx.shadowColor=p.color;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;
      if(particles.length>900)particles.splice(0,particles.length-900);
      raf=requestAnimationFrame(frame);
    };
    const onEscape=(e)=>{if(e.key==="Escape"&&overlay.isConnected)close();};
    const close=()=>{
      document.removeEventListener("keydown",onEscape);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize",resize);
      overlay.remove();
      document.getElementById("rchat-newyear-style")?.remove();
    };
    overlay.querySelector("#rchat-newyear-close").addEventListener("click",close);
    document.addEventListener("keydown",onEscape);
    resize();window.addEventListener("resize",resize,{passive:true});
    if(!reduced){launchRandom();launchRandom();raf=requestAnimationFrame(frame);}
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();