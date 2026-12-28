/* Rchat Hub — secours d'affichage indépendant du script principal */
(()=>{'use strict';
const apps=[
['Communauté','communaute.html','assets/app-icons/communaute.svg','Publications, commentaires et réactions.'],
['Chat','chat.html','assets/app-icons/chat.svg','Le salon pour discuter avec les membres.'],
['CODE CHAT','conversations.html','assets/app-icons/code-chat.svg','Conversations privées et groupes.'],
['Événements','evenements-communautaires.html','assets/app-icons/evenements.svg','Découvre les rendez-vous de la communauté.'],
['Défis','defis.html','assets/app-icons/defis.svg','Relève les défis Rchat.'],
['Échecs','chess.html','assets/app-icons/echecs.svg','Joue une partie contre un membre.'],
['Labo des billes','evenements.html','assets/app-icons/labo-billes.svg','Explore le laboratoire interactif.'],
['RchatIA','ia.html','assets/app-icons/rchatia.svg','Découvre l’assistant RchatIA.'],
['Profil','profil.html','assets/app-icons/profil.svg','Gère ton profil et tes préférences.'],
['Rchat+','premium.html','assets/app-icons/rchat-plus.svg','Découvre les options Rchat+.'],
['Administration','administrateur.html','assets/app-icons/administration.svg','Espace réservé au staff.']];
function renderFallback(){const root=document.getElementById('groups');if(!root||root.querySelector('.app-card'))return;const groups=[['La communauté',apps.slice(0,4)],['Découvrir & participer',apps.slice(4,8)],['Mon espace',apps.slice(8)]];root.innerHTML=groups.map(([title,list])=>'<section class="group"><div class="group-head"><h3>'+title+'</h3></div><div class="app-grid">'+list.map(([name,url,icon,desc])=>'<a class="app-card" href="'+url+'"><div class="app-icon"><img class="app-logo" src="'+icon+'" alt=""></div><h3>'+name+'</h3><span class="app-status">Ouvrir ↗</span><p>'+desc+'</p></a>').join('')+'</div></section>').join('');const total=document.getElementById('appTotal');if(total)total.textContent=apps.length;}
function init(){document.documentElement.style.setProperty('filter','none','important');document.body.style.setProperty('filter','none','important');const root=document.getElementById('groups');if(root){root.style.setProperty('visibility','visible','important');root.style.setProperty('opacity','1','important');root.style.setProperty('filter','none','important');if(!root.querySelector('.app-card'))renderFallback()}const menu=document.getElementById('menuButton'),links=document.getElementById('mainLinks');if(menu&&links&&!menu.dataset.rescueBound){menu.dataset.rescueBound='1';menu.addEventListener('click',()=>{const open=links.classList.toggle('mobile-open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'✕ Fermer':'☰ Menu'})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('error',()=>{try{init()}catch(e){console.error('Rchat Hub rescue:',e)}});
})();