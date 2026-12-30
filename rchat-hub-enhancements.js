(()=> {
'use strict';
const KEY='rchat-hub-favorites-v1';
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.name==='string'&&typeof x.href==='string'):[]}catch{return[]}};
let favorites=read();
const style=document.createElement('style');
style.textContent=`
#hubFavorites{margin:0 0 22px;padding:17px 18px;border:1px solid var(--line);border-radius:20px;background:var(--glass);backdrop-filter:blur(14px)}
#hubFavorites[hidden]{display:none}
.hub-fav-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
.hub-fav-head strong{font-size:.95rem}.hub-fav-head small{color:var(--muted);font-size:.78rem}
.hub-fav-list{display:flex;gap:9px;flex-wrap:wrap}
.hub-fav-link{display:inline-flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:#ffffff0b;font-size:.82rem;font-weight:800}
.hub-fav-link:hover{border-color:var(--cyan);background:#ffffff14}
.app-shell{position:relative;min-width:0;height:100%}.app-shell>.app-card{width:100%;height:100%;padding-right:60px}
.app-shell.featured-shell{grid-column:span 2}
.hub-fav-toggle{position:absolute;z-index:5;right:12px;top:12px;width:36px;height:36px;border:1px solid var(--line);border-radius:12px;background:#0b1434e8;color:#b8c8e8;font-size:21px;cursor:pointer}
.hub-fav-toggle[aria-pressed=true]{color:#ffd77b;border-color:#ffd77b88;background:#ffd77b18}
.hub-fav-toggle:hover{transform:scale(1.06)}
@media(max-width:430px){.app-shell.featured-shell{grid-column:auto}}
`;
document.head.append(style);
const groups=document.getElementById('groups');
if(!groups)return;
const panel=document.createElement('section');
panel.id='hubFavorites';panel.hidden=true;
panel.innerHTML='<div class="hub-fav-head"><strong>★ Mes favoris</strong><small>Accès rapide à tes modules préférés</small></div><div class="hub-fav-list"></div>';
groups.parentNode.insertBefore(panel,groups);
const list=panel.querySelector('.hub-fav-list');
function renderFavorites(){
 const entries=favorites.map(favorite=>[...document.querySelectorAll('#groups .app-card')].find(a=>a.querySelector('h3')?.textContent.trim()===favorite.name)).filter(Boolean);
 panel.hidden=favorites.length===0;
 list.replaceChildren();
 entries.forEach(a=>{const link=document.createElement('a');link.className='hub-fav-link';link.href=a.getAttribute('href');link.textContent='★ '+a.querySelector('h3').textContent;list.append(link)});
 if(favorites.length&&!entries.length){const note=document.createElement('small');note.textContent='Tes favoris seront visibles ici dès que leurs modules seront chargés.';list.append(note)}
}
function decorate(){
 groups.querySelectorAll('.app-card').forEach(card=>{
  if(card.dataset.favoriteReady)return;
  card.dataset.favoriteReady='1';
  const shell=document.createElement('div');shell.className='app-shell'+(card.classList.contains('featured')?' featured-shell':'');
  card.parentNode.insertBefore(shell,card);shell.append(card);
  const name=card.querySelector('h3')?.textContent.trim();const href=card.getAttribute('href');if(!name||!href)return;
  const btn=document.createElement('button');btn.type='button';btn.className='hub-fav-toggle';btn.dataset.favName=name;
  btn.setAttribute('aria-label','Ajouter aux favoris : '+name);btn.title='Ajouter aux favoris';
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   favorites=favorites.some(x=>x.name===name)?favorites.filter(x=>x.name!==name):[...favorites,{name,href}];
   try{localStorage.setItem(KEY,JSON.stringify(favorites))}catch{}
   updateButtons();renderFavorites();
  });
  shell.append(btn);
 });
 updateButtons();renderFavorites();
}
function updateButtons(){
 groups.querySelectorAll('.hub-fav-toggle').forEach(btn=>{
  const on=favorites.some(x=>x.name===btn.dataset.favName);btn.textContent=on?'★':'☆';btn.setAttribute('aria-pressed',String(on));
  btn.setAttribute('aria-label',(on?'Retirer des favoris : ':'Ajouter aux favoris : ')+btn.dataset.favName);
  btn.title=on?'Retirer des favoris':'Ajouter aux favoris';
 });
}
new MutationObserver(decorate).observe(groups,{childList:true,subtree:true});
decorate();
})();