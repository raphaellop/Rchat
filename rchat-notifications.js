(() => {
  "use strict";
  if (window.RchatNotifications) return;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = document.createElement("div");
  host.className = "rchat-lottie-toast-host";
  host.setAttribute("aria-live", "polite");
  host.setAttribute("aria-relevant", "additions text");
  host.setAttribute("aria-atomic", "false");
  document.addEventListener("DOMContentLoaded", () => {
    if (!host.isConnected) document.body.appendChild(host);
  }, { once: true });
  if (document.body) document.body.appendChild(host);

  let lottiePromise;
  function loadLottie() {
    if (window.lottie) return Promise.resolve(window.lottie);
    if (lottiePromise) return lottiePromise;
    lottiePromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js";
      script.async = true;
      script.onload = () => resolve(window.lottie || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
    return lottiePromise;
  }

  const pulseAnimation = {
    v: "5.7.4", fr: 30, ip: 0, op: 34, w: 96, h: 96,
    nm: "Rchat notification pulse", ddd: 0, assets: [],
    layers: [{
      ddd: 0, ind: 1, ty: 4, nm: "Notification pulse", sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [0] }, { t: 5, s: [90] }, { t: 26, s: [0] }] },
        r: { a: 0, k: 0 }, p: { a: 0, k: [48, 48, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 1, k: [{ t: 0, s: [42, 42, 100] }, { t: 13, s: [112, 112, 100] }, { t: 32, s: [132, 132, 100] }] }
      },
      ao: 0,
      shapes: [
        { ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [62, 62] }, nm: "Ring" },
        { ty: "st", c: { a: 0, k: [0.38, 0.68, 1, 1] }, o: { a: 0, k: 100 }, w: 5, lc: 2, lj: 2, nm: "Blue outline" },
        { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 }, sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 } }
      ],
      ip: 0, op: 34, st: 0, bm: 0
    }]
  };

  function animateIcon(container) {
    if (reducedMotion) {
      container.textContent = "✦";
      container.style.color = "#9bc8ff";
      container.style.fontSize = "27px";
      return;
    }
    loadLottie().then((lottie) => {
      if (!lottie || !container.isConnected) {
        container.textContent = "✦";
        container.style.color = "#9bc8ff";
        container.style.fontSize = "27px";
        return;
      }
      try {
        lottie.loadAnimation({ container, renderer: "svg", loop: false, autoplay: true, animationData: pulseAnimation });
      } catch (_) {
        container.textContent = "✦";
      }
    });
  }

  function show(message, options = {}) {
    const card = document.createElement("div");
    card.className = "rchat-lottie-toast";
    card.setAttribute("role", options.role || "status");
    const icon = document.createElement("div");
    icon.className = "rchat-lottie-icon";
    icon.setAttribute("aria-hidden", "true");
    const copy = document.createElement("div");
    copy.className = "rchat-lottie-copy";
    copy.textContent = String(message ?? "");
    const close = document.createElement("button");
    close.className = "rchat-lottie-close";
    close.type = "button";
    close.setAttribute("aria-label", "Fermer la notification");
    close.textContent = "×";
    card.append(icon, copy, close);
    host.appendChild(card);
    animateIcon(icon);
    requestAnimationFrame(() => card.classList.add("is-visible"));
    let timer = window.setTimeout(dismiss, Math.max(1800, Math.min(7000, options.duration || 3600)));
    function dismiss() {
      window.clearTimeout(timer);
      card.classList.remove("is-visible");
      card.classList.add("is-leaving");
      window.setTimeout(() => card.remove(), reducedMotion ? 0 : 360);
    }
    close.addEventListener("click", dismiss);
    return { close: dismiss, element: card };
  }

  window.RchatNotifications = Object.freeze({ show });
})();
