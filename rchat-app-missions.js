(() => {
  "use strict";
  if (window.__rchatAppMissionsStarted) return;
  const installed = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;
  if (!installed()) return;
  window.__rchatAppMissionsStarted = true;

  const SUPABASE_URL = "https://iqqllfcwdisomsyypeuu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_XE9etqdqqg7BmLronBNgTw_1tkHblfk";
  let client = null;
  let authListenerBound = false;

  function loadSupabase() {
    if (window.supabase?.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-rchat-supabase]');
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.dataset.rchatSupabase = "true";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function showFallback(title, body, points) {
    const message = title + " · +" + points + " points — " + body;
    if (window.RchatNotifications?.show) {
      window.RchatNotifications.show(message, { duration: 6500 });
      return;
    }
    let node = document.getElementById("rchat-app-mission-toast");
    if (!node) {
      node = document.createElement("div");
      node.id = "rchat-app-mission-toast";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      node.style.cssText = "position:fixed;z-index:10020;left:14px;right:14px;bottom:calc(94px + env(safe-area-inset-bottom));max-width:520px;margin:auto;padding:16px 18px;border:1px solid #78caff66;border-radius:18px;background:linear-gradient(135deg,#10285c,#29205e);color:#fff;box-shadow:0 18px 55px #0009;font:600 14px/1.45 system-ui,sans-serif";
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.hidden = false;
    clearTimeout(node._hideTimer);
    node._hideTimer = setTimeout(() => { node.hidden = true; }, 6500);
  }

  async function celebrate(mission) {
    const title = mission.title || "Mission accomplie !";
    const body = mission.body || "Tu viens de débloquer une récompense.";
    const points = Number(mission.points) || 0;
    if ("Notification" in window && Notification.permission === "granted" && "serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.showNotification("Bravo ! " + title, {
            body: body + "  +" + points + " points",
            icon: "./rchat-icon-192.png",
            badge: "./rchat-icon-192.png",
            tag: "rchat-mission-" + String(mission.key || "reward"),
            renotify: false,
            data: { url: "./index.html" }
          });
          return;
        }
      } catch (error) {
        console.warn("[Rchat missions] Notification système indisponible:", error);
      }
    }
    showFallback(title, body, points);
  }

  async function sync(missionKey) {
    if (!installed() || !missionKey) return;
    try {
      if (!client) {
        await loadSupabase();
        if (!window.supabase?.createClient) return;
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      }
      if (!authListenerBound) {
        authListenerBound = true;
        client.auth.onAuthStateChange((event, session) => {
          if (event === "SIGNED_IN" && session?.user) window.setTimeout(() => sync("app_first_launch"), 0);
        });
      }
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData?.session) return;
      const { data, error } = await client.rpc("rchat_app_mission_sync", {
        p_is_installed: true,
        p_mission_key: missionKey
      });
      if (error) {
        console.warn("[Rchat missions] Synchronisation impossible:", error.message);
        return;
      }
      const missions = Array.isArray(data?.missions) ? data.missions : [];
      for (const mission of missions) await celebrate(mission);
    } catch (error) {
      console.warn("[Rchat missions] Erreur:", error);
    }
  }

  window.RchatAppMissions = Object.freeze({ sync });
  const start = () => sync("app_first_launch");
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();