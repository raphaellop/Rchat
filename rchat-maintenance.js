(() => {
  "use strict";
  const END_AT = 1798621577652;
  const KEY = "rchat-maintenance-20261230";
  if (Date.now() >= END_AT) {
    window.__RCHAT_MAINTENANCE_ACTIVE = false;
    return;
  }
  window.__RCHAT_MAINTENANCE_ACTIVE = true;
  if (document.getElementById("rchat-maintenance-screen")) return;

  const style = document.createElement("style");
  style.textContent = `
    html.rchat-maintenance-active,html.rchat-maintenance-active body{overflow:hidden!important}
    #rchat-maintenance-screen{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:auto;padding:24px;background:radial-gradient(ellipse at 15% 10%,#2456a866,transparent 42%),radial-gradient(ellipse at 90% 85%,#7137a866,transparent 40%),linear-gradient(145deg,#05091c,#0b1740 58%,#160d38);color:#f5f7ff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
    #rchat-maintenance-screen *{box-sizing:border-box}
    .rchat-maintenance-card{width:min(520px,100%);padding:clamp(25px,6vw,46px);border:1px solid #9dbaff40;border-radius:28px;background:linear-gradient(145deg,#152957e8,#10152feF);box-shadow:0 28px 90px #0008,inset 0 1px #ffffff20;backdrop-filter:blur(20px)}
    .rchat-maintenance-mark{width:72px;height:72px;margin:0 auto 22px;display:grid;place-items:center;border-radius:23px;background:linear-gradient(145deg,#13c9f3,#405df2 55%,#a24be9);box-shadow:0 12px 34px #397cff66;font-size:34px;font-weight:900}
    .rchat-maintenance-kicker{color:#8ce7ff;font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase}
    .rchat-maintenance-card h1{margin:12px 0;font-size:clamp(27px,6vw,38px);line-height:1.12;letter-spacing:-.04em}
    .rchat-maintenance-card p{margin:0 auto;color:#bfcee9;line-height:1.65;font-size:15px}
    .rchat-maintenance-count{margin:25px auto 10px;padding:13px 18px;width:max-content;max-width:100%;border:1px solid #8fcaff38;border-radius:16px;background:#ffffff0b;color:#fff;font-size:25px;font-weight:850;font-variant-numeric:tabular-nums;letter-spacing:.08em}
    .rchat-maintenance-progress{height:6px;margin:18px 0 0;overflow:hidden;border-radius:999px;background:#ffffff18}
    .rchat-maintenance-progress span{display:block;width:100%;height:100%;transform-origin:left;background:linear-gradient(90deg,#35d5f5,#6874ff,#b26aff);transition:transform 1s linear}
    .rchat-maintenance-foot{display:block;margin-top:22px;color:#8298c2;font-size:12px}
    @media(prefers-reduced-motion:reduce){.rchat-maintenance-progress span{transition:none}}
  `;
  document.head.appendChild(style);
  document.documentElement.classList.add("rchat-maintenance-active");

  const screen = document.createElement("main");
  screen.id = "rchat-maintenance-screen";
  screen.setAttribute("role","dialog");
  screen.setAttribute("aria-modal","true");
  screen.setAttribute("aria-labelledby","rchat-maintenance-title");
  screen.innerHTML = '<section class="rchat-maintenance-card"><div class="rchat-maintenance-mark" aria-hidden="true">R</div><div class="rchat-maintenance-kicker">RCHAT · MAINTENANCE TECHNIQUE</div><h1 id="rchat-maintenance-title">Maintenance en cours</h1><p>Nous corrigeons des problèmes techniques pour que les jeux et les espaces Rchat fonctionnent correctement. Le site est temporairement indisponible pendant cette intervention.</p><div class="rchat-maintenance-count" id="rchat-maintenance-count" aria-live="off">05:00</div><div class="rchat-maintenance-progress" aria-hidden="true"><span id="rchat-maintenance-progress"></span></div><small class="rchat-maintenance-foot">Merci de votre patience. Rchat sera de nouveau accessible automatiquement à la fin de la maintenance.</small></section>';
  (document.body || document.documentElement).appendChild(screen);

  const count = screen.querySelector("#rchat-maintenance-count");
  const progress = screen.querySelector("#rchat-maintenance-progress");
  const update = () => {
    const remaining = Math.max(0, END_AT - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    count.textContent = String(Math.floor(seconds / 60)).padStart(2,"0") + ":" + String(seconds % 60).padStart(2,"0");
    progress.style.transform = "scaleX(" + Math.max(0,Math.min(1,remaining / (5 * 60 * 1000))) + ")";
    if (remaining <= 0) {
      screen.remove();
      document.documentElement.classList.remove("rchat-maintenance-active");
      try { sessionStorage.removeItem(KEY); } catch (_) {}
      location.reload();
    }
  };
  update();
  const timer = window.setInterval(() => {
    update();
    if (Date.now() >= END_AT) window.clearInterval(timer);
  },1000);
  window.addEventListener("pageshow",update);
})();