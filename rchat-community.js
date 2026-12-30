(() => {
"use strict";
const path=(()=>{try{return decodeURIComponent(location.pathname.split("/").pop()||"index.html")}catch{return"index.html"}})();
// Pendant la maintenance, ne pas injecter de navigation, de fonds ou de bandeaux concurrents.
if (window.__RCHAT_MAINTENANCE_ACTIVE) return;
document.body.dataset.rchatPage=path==="evenements.html"?"labo":path==="ia.html"?"ia":path.replace(/\.html$/i,"");
const landscapes=[
"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=2400&q=85",
"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2400&q=85"];
const key="rchat-scenic-wallpaper-v1",today=new Date().toISOString().slice(0,10);
const pick=avoid=>{const choices=landscapes.filter(url=>url!==avoid);return choices[Math.floor(Math.random()*choices.length)]||landscapes[0]};
let wallpaper="";
try{const saved=JSON.parse(localStorage.getItem(key)||"null");wallpaper=saved&&saved.date===today&&landscapes.includes(saved.url)?saved.url:pick("")}catch{wallpaper=pick("")}
function applyWallpaper(url,save=true){
wallpaper=url;document.documentElement.style.setProperty("--rchat-wallpaper",'url("'+url+'")');
const photo=document.getElementById("photo");
if(photo){let custom=false;try{custom=!!JSON.parse(localStorage.getItem("rchat-hub-bg")||"{}").img}catch{}if(!custom){photo.style.backgroundImage='url("'+url+'")';photo.style.opacity=".62"}}
if(save){try{localStorage.setItem(key,JSON.stringify({date:today,url}))}catch{}}
}
applyWallpaper(wallpaper,true);
const maintenanceCompleteKey="rchat-maintenance-complete-2026-12-30";
if(path==="index.html"&&!window.__RCHAT_MAINTENANCE_ACTIVE){
let seen=false;try{seen=localStorage.getItem(maintenanceCompleteKey)==="1"}catch{}
if(!seen){
const banner=document.createElement("aside");banner.className="rchat-global-announcement";banner.setAttribute("role","status");
banner.innerHTML='<span class="rchat-ann-dot" aria-hidden="true"></span><div class="rchat-ann-copy"><strong>Rchat est de retour !</strong> La maintenance est terminée. Les pages et fonctionnalités ont été vérifiées et améliorées. Merci pour ta patience.</div><button type="button" aria-label="Masquer cette annonce">×</button>';
banner.querySelector("button").addEventListener("click",()=>{banner.remove();try{localStorage.setItem(maintenanceCompleteKey,"1")}catch{}});
document.body.insertBefore(banner,document.body.firstChild);
}}
const announcementKey="rchat-announcement-4.0-dismissed";
if(path==="index.html"){
let dismissed=false;try{dismissed=localStorage.getItem(announcementKey)==="1"}catch{}
if(!dismissed){
const banner=document.createElement("aside");banner.className="rchat-global-announcement";banner.setAttribute("role","status");
banner.innerHTML='<span class="rchat-ann-dot" aria-hidden="true"></span><div class="rchat-ann-copy"><strong>Rchat 4.0 est arrivé !</strong> Les espaces sont mieux organisés : publications, groupes privés, événements, sondages et profils enrichis.</div><a href="index.html#rchat40">Voir toutes les nouveautés</a><button type="button" aria-label="Masquer cette annonce">×</button>';
banner.querySelector("button").addEventListener("click",()=>{banner.remove();try{localStorage.setItem(announcementKey,"1")}catch{}});
document.body.insertBefore(banner,document.body.firstChild);
}}
function link(href,label){const active=path===href;return'<a href="'+href+'"'+(active?' class="active" aria-current="page"':"")+'>'+label+'</a>'}
function group(label,items){const active=items.some(item=>item[0]===path);return'<details'+(active?' open':"")+'><summary>'+label+'</summary><div class="rchat-nav-menu">'+items.map(item=>link(item[0],item[1])).join("")+'</div></details>'}
function navMarkup(){return link("index.html","Accueil")+group("Communauté",[["chat.html","Chat public"],["communaute.html","Publications"],["conversations.html","CODE CHAT · Groupes privés"],["evenements-communautaires.html","Événements"]])+group("Découvrir",[["defis.html","Défis"],["evenements.html","Labo des billes"],["ia.html","RchatIA"]])+group("Mon espace",[["profil.html","Mon profil"],["premium.html","Rchat+"],["administrateur.html","Administration"]])+'<button class="rchat-wallpaper-button" type="button" data-rchat-wallpaper>↻ Paysage</button>'}
const mainLinks=document.getElementById("mainLinks");
if(mainLinks){const navRight=document.querySelector(".nav-right");if(navRight&&!navRight.querySelector("[data-rchat-wallpaper]")){const b=document.createElement("button");b.className="ghost";b.type="button";b.dataset.rchatWallpaper="";b.textContent="↻ Paysage";navRight.insertBefore(b,navRight.firstChild)}}
const existing=[...document.querySelectorAll("header nav.primary-nav,header nav.nav")];
const usable=existing.filter(nav=>!nav.closest(".app")&&!nav.closest(".sidebar"));
usable.forEach(nav=>{nav.classList.add("rchat-global-nav");nav.setAttribute("aria-label","Navigation principale");nav.innerHTML=navMarkup()});
if(!usable.length&&path!=="index.html"&&path!=="evenements.html"&&path!=="RR_animations_premium(1).html"){
const shell=document.createElement("div");shell.className="rchat-global-shell";
shell.innerHTML='<a class="rchat-shell-brand" href="index.html"><span class="rchat-shell-mark">R</span><span>Rchat · Communauté</span></a><nav class="rchat-global-nav" aria-label="Navigation principale">'+navMarkup()+'</nav>';
const app=document.querySelector(".app"),banner=document.querySelector(".rchat-global-announcement");if(app&&app.parentNode===document.body)document.body.insertBefore(shell,app);else if(banner)banner.insertAdjacentElement("afterend",shell);else document.body.insertBefore(shell,document.body.firstChild);
}
document.addEventListener("click",event=>{const button=event.target.closest("[data-rchat-wallpaper]");if(button)applyWallpaper(pick(wallpaper),true)});
})();