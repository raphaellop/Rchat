(() => {
  "use strict";

  const festivalScript = document.createElement("script");
  festivalScript.src = new URL("rchat-newyear.js?v=2027-festival-1", document.currentScript?.src || location.href).href;
  festivalScript.dataset.rchatNewYear = "true";
  document.head.appendChild(festivalScript);

  // Maintenance remains enabled until this central switch is changed to false.
  const MAINTENANCE_ENABLED = false;
  const MAINTENANCE_VERSION = "2026-12-30-cleanup-1";
  if (!MAINTENANCE_ENABLED) return;
  if (window.__RCHAT_MAINTENANCE_RENDERED === MAINTENANCE_VERSION) return;
  window.__RCHAT_MAINTENANCE_ACTIVE = true;
  window.__RCHAT_MAINTENANCE_RENDERED = MAINTENANCE_VERSION;

  const start = () => {
    if (document.getElementById("rchat-maintenance-screen")) return;
    const style = document.createElement("style");
    style.textContent = `
      html.rchat-maintenance-active,html.rchat-maintenance-active body{overflow:hidden!important}
      #rchat-maintenance-screen{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:auto;padding:24px;background:radial-gradient(ellipse at 15% 10%,#2456a866,transparent 42%),radial-gradient(ellipse at 90% 85%,#7137a866,transparent 40%),linear-gradient(145deg,#05091c,#0b1740 58%,#160d38);color:#f5f7ff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
      #rchat-maintenance-screen *{box-sizing:border-box}
      .rchat-maintenance-card{width:min(540px,100%);padding:clamp(25px,6vw,46px);border:1px solid #9dbaff40;border-radius:28px;background:linear-gradient(145deg,#152957e8,#10152feF);box-shadow:0 28px 90px #0008,inset 0 1px #ffffff20;backdrop-filter:blur(20px)}
      .rchat-maintenance-mark{width:72px;height:72px;margin:0 auto 22px;display:grid;place-items:center;border-radius:23px;background:linear-gradient(145deg,#13c9f3,#405df2 55%,#a24be9);box-shadow:0 12px 34px #397cff66;font-size:34px;font-weight:900}
      .rchat-maintenance-kicker{color:#8ce7ff;font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase}
      .rchat-maintenance-card h1{margin:12px 0;font-size:clamp(27px,6vw,38px);line-height:1.12;letter-spacing:-.04em}
      .rchat-maintenance-card p{margin:0 auto;color:#bfcee9;line-height:1.65;font-size:15px}
      .rchat-maintenance-status{display:inline-flex;align-items:center;gap:9px;margin:25px auto 0;padding:12px 16px;border:1px solid #8fcaff38;border-radius:16px;background:#ffffff0b;color:#eaf3ff;font-size:13px;font-weight:750}
      .rchat-maintenance-status:before{content:"";width:8px;height:8px;border-radius:50%;background:#56e6c1;box-shadow:0 0 0 5px #56e6c122}
      .rchat-maintenance-foot{display:block;margin-top:22px;color:#8298c2;font-size:12px}
      @media(prefers-reduced-motion:no-preference){.rchat-maintenance-mark{animation:rchat-maintenance-float 3s ease-in-out infinite}@keyframes rchat-maintenance-float{50%{transform:translateY(-5px)}}}
    `;
    document.head.appendChild(style);
    document.documentElement.classList.add("rchat-maintenance-active");
    const screen=document.createElement("main");
    screen.id="rchat-maintenance-screen";
    screen.setAttribute("role","dialog");
    screen.setAttribute("aria-modal","true");
    screen.setAttribute("aria-labelledby","rchat-maintenance-title");
    screen.innerHTML='<section class="rchat-maintenance-card"><div class="rchat-maintenance-mark" aria-hidden="true">R</div><div class="rchat-maintenance-kicker">RCHAT · MAINTENANCE GÉNÉRALE</div><h1 id="rchat-maintenance-title">Nous remettons Rchat au propre.</h1><p>Nous vérifions les pages, les jeux, les menus et les fonctionnalités pour corriger les bugs, supprimer les doublons et rendre l’interface plus claire et plus fiable.</p><div class="rchat-maintenance-status">Intervention technique en cours</div><small class="rchat-maintenance-foot">La maintenance restera active jusqu’à la fin des vérifications. Merci de patienter avant de revenir sur Rchat.</small></section>';
    (document.body||document.documentElement).appendChild(screen);
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();