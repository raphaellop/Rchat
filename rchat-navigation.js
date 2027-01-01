(() => {
  "use strict";
  if (!document.querySelector('script[src*="rchat-maintenance.js"]')) {
    const maintenanceScript = document.createElement("script");
    maintenanceScript.src = new URL("rchat-maintenance.js?v=20261230-cleanup-1", document.currentScript?.src || location.href).href;
    maintenanceScript.dataset.rchatMaintenance = "true";
    document.head.appendChild(maintenanceScript);
  }
  if (window.__rchatExplorerReady) return;
  window.__rchatExplorerReady = true;
  const isInstalledApp = () => window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || window.navigator.standalone === true;
  if (isInstalledApp()) {
    document.documentElement.classList.add("rchat-installed-app");
    document.body.classList.add("is-installed-app");
    const appStyle = document.createElement("style");
    appStyle.id = "rchat-installed-app-style";
    appStyle.textContent = [
      "body.is-installed-app{padding-bottom:calc(88px + env(safe-area-inset-bottom))!important}",
      "body.is-installed-app>footer{display:none!important}",
      "body.is-installed-app #rchat-explorer-toggle{display:none!important}",
      "body.is-installed-app #rchat-explorer-panel{display:none!important}",
      "body.is-installed-app .app-dock{position:fixed!important;inset:auto 12px calc(10px + env(safe-area-inset-bottom,0px)) 12px!important;top:auto!important;z-index:2147483000!important;transform:none!important;translate:none!important;will-change:auto!important}",
      "body.is-installed-app .site-header,body.is-installed-app .top,body.is-installed-app .topbar{padding-top:env(safe-area-inset-top)}",
      "#rchat-app-dock{position:fixed;z-index:9998;left:12px;right:12px;bottom:calc(9px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;padding:8px;border:1px solid rgba(135,169,255,.35);border-radius:21px;background:rgba(5,12,39,.96);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 12px 40px #0009}",
      "#rchat-app-dock a{min-width:0;min-height:51px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:5px 2px;border-radius:14px;color:#aebde8;font:700 10px/1.2 system-ui,sans-serif;text-decoration:none;-webkit-tap-highlight-color:transparent}",
      "#rchat-app-dock a[aria-current=page]{color:#fff;background:linear-gradient(145deg,#1765df88,#713de088)}",
      "#rchat-app-dock .dock-icon{font-size:19px;line-height:1.1}",
      "#rchat-app-dock a:active{transform:scale(.95)}",
      "#rchat-app-dock{position:fixed!important;inset:auto 12px calc(10px + env(safe-area-inset-bottom,0px)) 12px!important;top:auto!important;z-index:2147483000!important;transform:none!important;translate:none!important;will-change:auto!important;}",
      "#rchat-app-dock a{position:relative;z-index:1;}",
      "@supports(height:100dvh){#rchat-app-dock{bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}}",
      "@media(min-width:700px){#rchat-app-dock{left:50%;right:auto;width:min(520px,calc(100% - 32px));transform:translateX(-50%)!important}}",
      "@media(prefers-reduced-motion:reduce){#rchat-app-dock a{transition:none}}"
    ].join("");
    document.head.appendChild(appStyle);
    const existingHomeDock = document.querySelector(".app-dock,.app-profile-dock");
    if (existingHomeDock) {
      // Keep the dock inside <body>: its fixed-position rules are scoped to body.is-installed-app.
      // Moving it to <html> breaks those selectors and makes the dock scroll with the page.
      document.body.appendChild(existingHomeDock);
    }
    const currentPage = location.pathname.split("/").pop() || "index.html";
    if (currentPage !== "index.html" && !document.getElementById("rchat-app-dock") && !document.querySelector(".app-dock,.app-profile-dock")) {
      const dock = document.createElement("nav");
      dock.id = "rchat-app-dock";
      dock.setAttribute("aria-label", "Navigation de l’application Rchat");
      const items = [["⌂","Accueil","index.html"],["▤","Chat","chat.html"],["✉","CODE CHAT","conversations.html"],["⚄","Dice Defense","dice-defense.html"],["✓","Défis","defis.html"],["◉","Profil","profil.html"]];
      items.forEach(([icon,label,href]) => {
        const link = document.createElement("a");
        link.href = href;
        if (href === currentPage) link.setAttribute("aria-current","page");
        const glyph = document.createElement("span"); glyph.className = "dock-icon"; glyph.setAttribute("aria-hidden","true"); glyph.textContent = icon;
        const caption = document.createElement("span"); caption.textContent = label;
        link.append(glyph,caption); dock.appendChild(link);
      });
      document.body.appendChild(dock);
    }
  }
  if (!document.querySelector('script[data-rchat-app-missions]')) {
    const missionScript = document.createElement("script");
    missionScript.src = new URL("rchat-app-missions.js?v=2", location.href).href;
    missionScript.defer = true;
    missionScript.dataset.rchatAppMissions = "true";
    document.head.appendChild(missionScript);
  }
  const groups = [
    { title: "Réseau social", links: [["⌂","Accueil","index.html"],["◉","Chat communautaire","chat.html"],["✉","CODE CHAT","conversations.html"]] },
    { title: "Communauté", links: [["◎","Publications","communaute.html"],["▦","Événements","evenements-communautaires.html"],["✦","RchatIA","https://rchatia.raphaelgonthier.workers.dev/",true]] },
    { title: "Mon espace", links: [["♙","Mon profil","profil.html"],["✧","Rchat+","premium.html"]] },
    { title: "Jeux — espace séparé", links: [["⚄","Dice Defense","dice-defense.html"],["♟","Échecs","chess.html"],["◇","Labyrinthe","labyrinthe.html"],["●","Jeu1436 · Rchat Pile","jeu1436.html"],["◉","Labo des billes","evenements.html"],["✦","Animations R.R.","RR_animations_premium(1).html"],["✓","Défis","defis.html"]] },
    { title: "Informations et aide", links: [["↻","Nouveautés","mises-a-jour.html"],["▤","Widget Rchat","widget.html"],["⚑","Charte","charte.html"],["§","Conditions d’utilisation","conditions.html"],["⌑","Confidentialité","confidentialite.html"],["⚙","Administration","administrateur.html"]] }
  ];
  const style = document.createElement("style");
  style.id = "rchat-explorer-style";
  style.textContent = "#rchat-explorer-search{display:block;width:100%;height:46px;margin:12px 0 4px;padding:0 14px;border:1px solid rgba(139,174,255,.28);border-radius:13px;background:rgba(255,255,255,.065);color:#f4f7ff;font:600 13px system-ui,sans-serif;outline:none}#rchat-explorer-search:focus{border-color:#75e8e4;box-shadow:0 0 0 3px #75e8e422}#rchat-explorer-search::placeholder{color:#91a5ca}#rchat-explorer-empty{display:none;margin:12px 4px;padding:14px;border:1px dashed #829bd455;border-radius:12px;color:#aab8d2;text-align:center;font:600 12px system-ui,sans-serif}#rchat-explorer-panel .rchat-explorer-group[hidden],#rchat-explorer-panel .rchat-explorer-links a[hidden]{display:none!important}.rchat-explorer-recent{padding:10px 2px 2px}.rchat-explorer-recent h2{margin:0 0 7px;padding:0 7px;color:#8fa8d4;font:800 10px/1.4 system-ui,sans-serif;letter-spacing:.13em;text-transform:uppercase}.rchat-explorer-shortcut{margin-left:auto;color:#91a5ca;font:600 10px system-ui,sans-serif}#rchat-explorer-toggle{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:42px;padding:0 15px;border:1px solid rgba(143,178,255,.28);border-radius:13px;background:linear-gradient(135deg,rgba(39,91,170,.94),rgba(83,57,151,.94));color:#fff;font:700 13px/1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.2);white-space:nowrap;transition:transform .16s,border-color .16s}#rchat-explorer-toggle:hover{transform:translateY(-1px);border-color:rgba(127,225,255,.65)}#rchat-explorer-toggle:focus-visible,#rchat-explorer-panel a:focus-visible{outline:3px solid #78edff;outline-offset:3px}#rchat-explorer-toggle .rchat-menu-symbol{font-size:17px;line-height:1}#rchat-explorer-panel{position:fixed;z-index:10000;top:82px;right:clamp(12px,3vw,34px);width:min(370px,calc(100vw - 24px));max-height:min(78vh,720px);overflow:auto;padding:14px;border:1px solid rgba(153,183,255,.24);border-radius:20px;background:rgba(7,13,31,.97);color:#f4f7ff;box-shadow:0 26px 90px rgba(0,0,0,.55);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);opacity:0;visibility:hidden;transform:translateY(-8px) scale(.985);transform-origin:top right;transition:opacity .16s,transform .16s,visibility .16s}#rchat-explorer-panel.open{opacity:1;visibility:visible;transform:translateY(0) scale(1)}.rchat-explorer-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 4px 12px;border-bottom:1px solid rgba(163,190,255,.14)}.rchat-explorer-head strong{font:800 15px/1.2 system-ui,sans-serif}#rchat-explorer-close{width:34px;height:34px;border:1px solid rgba(163,190,255,.18);border-radius:10px;background:rgba(255,255,255,.06);color:#dce8ff;font-size:19px;cursor:pointer}.rchat-explorer-group{padding:12px 2px 2px}.rchat-explorer-group h2{margin:0 0 7px;padding:0 7px;color:#8fa8d4;font:800 10px/1.4 system-ui,sans-serif;letter-spacing:.13em;text-transform:uppercase}.rchat-explorer-links{display:grid;grid-template-columns:1fr 1fr;gap:5px}.rchat-explorer-links a{display:flex;align-items:center;gap:9px;min-height:42px;padding:8px 10px;border:1px solid transparent;border-radius:11px;color:#dce7ff;text-decoration:none;font:650 12px/1.25 system-ui,sans-serif;transition:background .15s,border-color .15s}.rchat-explorer-links a:hover{background:rgba(105,151,255,.13);border-color:rgba(124,166,255,.18)}.rchat-explorer-links a[aria-current=page]{background:linear-gradient(110deg,rgba(41,104,210,.32),rgba(115,72,194,.24));border-color:rgba(126,182,255,.24);color:#fff}.rchat-explorer-icon{display:grid;place-items:center;flex:0 0 27px;width:27px;height:27px;border-radius:9px;background:rgba(123,158,255,.13);color:#8feaff;font-size:14px}.rchat-explorer-foot{margin:12px 4px 2px;padding-top:10px;border-top:1px solid rgba(163,190,255,.12);color:#8498bd;font:500 10px/1.45 system-ui,sans-serif}.rchat-explorer-header{position:relative;display:flex;align-items:center;gap:12px}#rchat-explorer-toggle{flex:0 0 auto}@media(max-width:720px){#rchat-explorer-toggle{min-height:39px;padding:0 12px;font-size:12px}#rchat-explorer-panel{top:calc(env(safe-area-inset-top,0px) + 66px);right:10px;width:min(370px,calc(100vw - 20px));max-height:calc(82vh - env(safe-area-inset-top,0px))}.rchat-explorer-links a{min-height:40px;padding:7px 8px;font-size:11px}}@media(prefers-reduced-motion:reduce){#rchat-explorer-toggle,#rchat-explorer-panel,#rchat-explorer-links a{transition:none}}";
  document.head.appendChild(style);
  const header = document.querySelector("header,.top,.topbar,.app-header,.navbar");
  const host = header && (header.querySelector(":scope > nav") || header.querySelector(".header-inner,.topbar,.top,.header-content") || header);
  if (host) {
    host.classList.add("rchat-explorer-header");
    // Keep the logo and account actions; collapse only the old page-to-page links.
    host.querySelectorAll(".navlinks a,.nav a,nav a").forEach(link => { if (!link.closest(".brand,.brand-link,.logo")) link.hidden = true; });
    host.querySelectorAll(".navlinks #menu,nav #menu").forEach(menu => { menu.hidden = true; });
  }
  const toggle = document.createElement("button");
  toggle.id = "rchat-explorer-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded","false");
  toggle.setAttribute("aria-controls","rchat-explorer-panel");
  toggle.innerHTML = '<span class="rchat-menu-symbol" aria-hidden="true">☰</span><span>Explorer</span>';
  const panel = document.createElement("section");
  panel.id = "rchat-explorer-panel";
  panel.setAttribute("aria-label","Explorer Rchat");
  panel.setAttribute("aria-hidden","true");
  panel.innerHTML = '<div class="rchat-explorer-head"><strong>Explorer Rchat</strong><span class="rchat-explorer-shortcut">⌘ K / Ctrl K</span><button id="rchat-explorer-close" type="button" aria-label="Fermer le menu">×</button></div>';
  const search = document.createElement("input");
  search.id = "rchat-explorer-search";
  search.type = "search";
  search.placeholder = "Rechercher une page, un jeu…";
  search.setAttribute("aria-label","Rechercher dans les pages Rchat");
  search.setAttribute("autocomplete","off");
  panel.appendChild(search);
  const empty = document.createElement("div");
  empty.id = "rchat-explorer-empty";
  empty.textContent = "Aucune page ne correspond à cette recherche.";
  empty.setAttribute("role","status");
  panel.appendChild(empty);
  const current = location.pathname.split("/").pop() || "index.html";
  groups.forEach(group => {
    const section = document.createElement("section");
    section.className = "rchat-explorer-group";
    section.dataset.groupTitle = group.title.toLocaleLowerCase("fr");
    const heading = document.createElement("h2");
    heading.textContent = group.title;
    const links = document.createElement("div");
    links.className = "rchat-explorer-links";
    group.links.forEach(([icon,label,href,external]) => {
      const a = document.createElement("a");
      a.href = href;
      if (external) { a.target="_blank"; a.rel="noopener noreferrer"; }
      if (!external && href === current) a.setAttribute("aria-current","page");
      const glyph = document.createElement("span");
      glyph.className="rchat-explorer-icon";
      glyph.setAttribute("aria-hidden","true");
      glyph.textContent=icon;
      const name=document.createElement("span");
      name.textContent=label;
      a.dataset.searchText=(label+" "+href+" "+group.title).toLocaleLowerCase("fr");
      if(!external)a.addEventListener("click",()=>rememberPage(href));
      a.append(glyph,name);
      links.appendChild(a);
    });
    section.append(heading,links);
    panel.appendChild(section);
  });
  const recentSection=document.createElement("section");
  recentSection.className="rchat-explorer-recent";
  recentSection.hidden=true;
  const recentTitle=document.createElement("h2");
  recentTitle.textContent="Récemment ouvertes";
  const recentLinks=document.createElement("div");
  recentLinks.className="rchat-explorer-links";
  recentSection.append(recentTitle,recentLinks);
  panel.insertBefore(recentSection,panel.querySelector(".rchat-explorer-group"));
  const rememberPage=href=>{
    try{const old=JSON.parse(localStorage.getItem("rchat-explorer-recent")||"[]");const recent=[href,...(Array.isArray(old)?old:[]).filter(x=>x!==href)].slice(0,4);localStorage.setItem("rchat-explorer-recent",JSON.stringify(recent))}catch{}
  };
  const renderRecent=()=>{
    recentLinks.replaceChildren();
    let saved=[];
    try{saved=JSON.parse(localStorage.getItem("rchat-explorer-recent")||"[]")}catch{}
    const known=groups.flatMap(g=>g.links).filter(x=>!x[3]);
    const entries=(Array.isArray(saved)?saved:[]).map(href=>known.find(x=>x[2]===href)).filter(Boolean).slice(0,4);
    recentSection.hidden=!entries.length||!!search.value.trim();
    entries.forEach(([icon,label,href])=>{
      const a=document.createElement("a");a.href=href;
      const glyph=document.createElement("span");glyph.className="rchat-explorer-icon";glyph.setAttribute("aria-hidden","true");glyph.textContent=icon;
      const name=document.createElement("span");name.textContent=label;a.append(glyph,name);recentLinks.append(a);
    });
  };
  recentLinks.addEventListener("click",event=>{const a=event.target.closest("a");if(a)rememberPage(a.getAttribute("href"))});
  const foot=document.createElement("div");
  foot.className="rchat-explorer-foot";
  foot.textContent="Les jeux restent séparés des espaces de discussion.";
  panel.appendChild(foot);
  if(host) host.appendChild(toggle); else { toggle.style.position="fixed"; toggle.style.top="14px"; toggle.style.right="14px"; } if(!host) document.body.appendChild(toggle);
  document.body.appendChild(panel);
  const filterPages=()=>{
    const query=search.value.trim().toLocaleLowerCase("fr");
    let total=0;
    panel.querySelectorAll(".rchat-explorer-group").forEach(section=>{
      let shown=0;
      section.querySelectorAll(".rchat-explorer-links a").forEach(a=>{
        const match=!query||a.dataset.searchText.includes(query);
        a.hidden=!match;if(match)shown++;
      });
      section.hidden=shown===0;total+=shown;
    });
    empty.style.display=total?"none":"block";
    recentSection.hidden=!!query||recentSection.hidden;
  };
  search.addEventListener("input",filterPages);
  const close=()=>{panel.classList.remove("open");panel.setAttribute("aria-hidden","true");toggle.setAttribute("aria-expanded","false");};
  const open=()=>{renderRecent();const rect=toggle.getBoundingClientRect();panel.style.top=Math.max(12,Math.min(rect.bottom+9,window.innerHeight-100))+"px";panel.classList.add("open");panel.setAttribute("aria-hidden","false");toggle.setAttribute("aria-expanded","true");};
  toggle.addEventListener("click",()=>panel.classList.contains("open")?close():open());
  document.addEventListener("keydown",event=>{
    const target=event.target;
    const typing=target instanceof HTMLElement&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){
      event.preventDefault();
      if(panel.classList.contains("open")){close()}else{open();search.focus()}
    }else if(event.key==="/"&&!typing&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      event.preventDefault();open();search.focus();
    }
  });
  const explorerHead=panel.querySelector(".rchat-explorer-head");
  explorerHead.querySelector("#rchat-explorer-close").addEventListener("click",close);
  search.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      const first=[...panel.querySelectorAll(".rchat-explorer-links a")].find(a=>!a.hidden);
      if(first)first.click();
    }
  });
  
  document.addEventListener("pointerdown",event=>{if(!panel.contains(event.target)&&!toggle.contains(event.target))close();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&panel.classList.contains("open")){close();toggle.focus();}});
  window.addEventListener("resize",close,{passive:true});
  if (!document.querySelector('script[data-rchat-notifications]')) {
    const notificationScript = document.createElement("script");
    notificationScript.src = new URL("rchat-notifications.js?v=1", document.currentScript?.src || location.href).href;
    notificationScript.defer = true;
    notificationScript.dataset.rchatNotifications = "true";
    document.head.appendChild(notificationScript);
  }
})();