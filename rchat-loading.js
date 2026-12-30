(() => {
  if (window.__RCHAT_MAINTENANCE_ACTIVE || window.__rchatLoadingInstalled || typeof window.fetch !== "function") return;
  window.__rchatLoadingInstalled = true;

  const style = document.createElement("style");
  style.textContent = `
    .rchat-wait {
      position: fixed;
      z-index: 2147483647;
      top: max(12px, env(safe-area-inset-top));
      left: 50%;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 9px 13px;
      border: 1px solid rgba(156, 190, 255, .24);
      border-radius: 999px;
      background: rgba(8, 15, 35, .94);
      color: #eef5ff;
      box-shadow: 0 12px 35px rgba(0, 0, 0, .28);
      font: 650 12px/1.2 system-ui, sans-serif;
      pointer-events: none;
      opacity: 0;
      transform: translate(-50%, -8px) scale(.97);
      transition: opacity .16s ease, transform .16s ease;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .rchat-wait[hidden] { display: none; }
    .rchat-wait.is-visible { opacity: 1; transform: translate(-50%, 0) scale(1); }
    .rchat-wait__spinner {
      width: 14px;
      height: 14px;
      flex: 0 0 14px;
      border: 2px solid rgba(255, 255, 255, .22);
      border-top-color: #92a8ff;
      border-right-color: #60e4e4;
      border-radius: 50%;
      animation: rchat-wait-spin .62s linear infinite;
    }
    .rchat-wait__dots { display: inline-flex; gap: 3px; }
    .rchat-wait__dots i {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: #79e7e6;
      animation: rchat-wait-dot .72s ease-in-out infinite alternate;
    }
    .rchat-wait__dots i:nth-child(2) { animation-delay: .12s; }
    .rchat-wait__dots i:nth-child(3) { animation-delay: .24s; }
    @keyframes rchat-wait-spin { to { transform: rotate(360deg); } }
    @keyframes rchat-wait-dot { to { opacity: .35; transform: translateY(-2px); } }
    @media (prefers-reduced-motion: reduce) {
      .rchat-wait, .rchat-wait__spinner, .rchat-wait__dots i {
        animation: none;
        transition: none;
      }
    }
  `;
  document.head.appendChild(style);

  const indicator = document.createElement("div");
  indicator.className = "rchat-wait";
  indicator.setAttribute("role", "status");
  indicator.setAttribute("aria-live", "polite");
  indicator.setAttribute("aria-atomic", "true");
  indicator.hidden = true;
  indicator.innerHTML = '<span class="rchat-wait__spinner" aria-hidden="true"></span><span>Chargement</span><span class="rchat-wait__dots" aria-hidden="true"><i></i><i></i><i></i></span>';

  let pending = 0;
  let showTimer;
  let hideTimer;

  function show() {
    if (pending === 0) return;
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", show, { once: true });
      return;
    }
    if (!indicator.isConnected) document.body.appendChild(indicator);
    indicator.hidden = false;
    requestAnimationFrame(() => indicator.classList.add("is-visible"));
  }

  function start() {
    pending += 1;
    if (pending !== 1) return;
    clearTimeout(hideTimer);
    showTimer = setTimeout(show, 240);
  }

  function finish() {
    pending = Math.max(0, pending - 1);
    if (pending !== 0) return;
    clearTimeout(showTimer);
    if (indicator.hidden) return;
    indicator.classList.remove("is-visible");
    hideTimer = setTimeout(() => {
      if (pending === 0) indicator.hidden = true;
    }, 180);
  }

  const nativeFetch = window.fetch;
  window.fetch = function (...args) {
    start();
    try {
      return nativeFetch.apply(this, args).finally(finish);
    } catch (error) {
      finish();
      throw error;
    }
  };
})();
