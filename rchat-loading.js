(() => {
  "use strict";
  if (window.__rchatLoadingInstalled || typeof window.fetch !== "function") return;
  window.__rchatLoadingInstalled = true;

  const style = document.createElement("style");
  style.textContent = `
    #rchat-page-loader{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 18% 12%,rgba(74,112,255,.2),transparent 40%),radial-gradient(ellipse at 85% 82%,rgba(65,218,235,.13),transparent 38%),rgba(4,9,24,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);opacity:1;visibility:visible;transition:opacity .24s ease,visibility .24s ease}
    #rchat-page-loader.is-leaving{opacity:0;visibility:hidden;pointer-events:none}
    #rchat-page-loader .loader-card{display:flex;flex-direction:column;align-items:center;gap:15px;min-width:190px;padding:27px 32px;border:1px solid rgba(210,229,255,.2);border-radius:24px;background:linear-gradient(145deg,rgba(30,48,91,.76),rgba(8,16,39,.88));box-shadow:0 24px 80px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12)}
    #rchat-page-loader .loader-mark{position:relative;width:76px;height:76px;display:grid;place-items:center;border-radius:24px;background:linear-gradient(145deg,#b9ccff,#819eff 58%,#83eaf4);color:#071126;font:800 31px system-ui,sans-serif;box-shadow:0 10px 35px rgba(111,151,255,.3),inset 0 1px 0 rgba(255,255,255,.7);animation:rchat-loader-breathe 1.15s ease-in-out infinite}
    #rchat-page-loader .loader-orbit{position:absolute;inset:-13px;border:1.5px solid rgba(128,234,255,.22);border-radius:50%;animation:rchat-loader-spin 1.25s linear infinite}
    #rchat-page-loader .loader-orbit:before,#rchat-page-loader .loader-orbit:after{content:"";position:absolute;width:8px;height:8px;border-radius:50%;background:#83eaf4;box-shadow:0 0 13px #83eaf4}
    #rchat-page-loader .loader-orbit:before{top:7px;left:11px}
    #rchat-page-loader .loader-orbit:after{right:1px;bottom:15px;width:5px;height:5px;background:#a9bdff;box-shadow:0 0 12px #a9bdff}
    #rchat-page-loader .loader-caption{color:#f3f7ff;font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}
    #rchat-page-loader .loader-caption:after{content:"";display:inline-block;width:18px;text-align:left;animation:rchat-loader-dots 1s steps(4,end) infinite}
    @keyframes rchat-loader-spin{to{transform:rotate(360deg)}}
    @keyframes rchat-loader-breathe{50%{transform:scale(.94);filter:brightness(1.12)}}
    @keyframes rchat-loader-dots{0%{content:""}25%{content:"."}50%{content:".."}75%,100%{content:"..."}}
    @media(prefers-reduced-motion:reduce){#rchat-page-loader *,#rchat-page-loader *:before,#rchat-page-loader *:after{animation:none!important;transition:none!important}}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "rchat-page-loader";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.setAttribute("aria-label", "Chargement de Rchat");
  overlay.innerHTML = '<div class="loader-card"><div class="loader-mark" aria-hidden="true">R<span class="loader-orbit"></span></div><div class="loader-caption">Rchat se prépare</div></div>';
  (document.documentElement || document).appendChild(overlay);

  const startedAt = performance.now();
  let pending = 0;
  let loaded = document.readyState === "complete";
  let hideTimer = 0;
  let maxTimer = 0;
  let finished = false;

  function scheduleHide() {
    if (!loaded || pending > 0 || finished) return;
    clearTimeout(hideTimer);
    const remaining = Math.max(0, 480 - (performance.now() - startedAt));
    hideTimer = setTimeout(() => {
      if (!loaded || pending > 0 || finished) return;
      finished = true;
      overlay.classList.add("is-leaving");
      setTimeout(() => overlay.remove(), 280);
      clearTimeout(maxTimer);
    }, remaining);
  }

  const nativeFetch = window.fetch;
  window.fetch = function (...args) {
    pending += 1;
    clearTimeout(hideTimer);
    try {
      return nativeFetch.apply(this, args).finally(() => {
        pending = Math.max(0, pending - 1);
        scheduleHide();
      });
    } catch (error) {
      pending = Math.max(0, pending - 1);
      scheduleHide();
      throw error;
    }
  };

  window.addEventListener("load", () => {
    loaded = true;
    scheduleHide();
  }, { once: true });
  maxTimer = setTimeout(() => {
    if (finished) return;
    finished = true;
    overlay.classList.add("is-leaving");
    setTimeout(() => overlay.remove(), 280);
  }, 10000);
})();
