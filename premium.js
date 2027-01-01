const SUPABASE_URL="https://iqqllfcwdisomsyypeuu.supabase.co",SUPABASE_KEY="sb_publishable_XE9etqdqqg7BmLronBNgTw_1tkHblfk";const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);const $=id=>document.getElementById(id);let user=null,isPlus=false;
function toast(s){$("toast").textContent=s;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",3200)}
function preview(){const c=$("nameColor").value;$("namePreview").style.color=c;$("avatarPreview").style.borderColor=c;$("avatarPreview").style.boxShadow=$("avatarFrame").value==="glow"?`0 0 22px ${c}66`:"none";$("avatarPreview").style.borderStyle=$("avatarFrame").value==="orbit"?"dashed":"solid";$("avatarPreview").style.borderWidth=$("avatarFrame").value==="none"?"1px":"2px";$("avatarPreview").style.background=$("profileEffect").value==="neon"?`${c}22`:"#a98cff20";$("avatarPreview").style.borderRadius=$("avatarFrame").value==="orbit"?"50%":"16px";$("avatarPreview").style.filter=$("profileEffect").value==="soft-glow"?`drop-shadow(0 0 8px ${c}88)`:"none";const bubbleColors={aurora:"linear-gradient(135deg,#25204e,#173c58)",ocean:"linear-gradient(135deg,#102d55,#075b70)",sunset:"linear-gradient(135deg,#4b244e,#6b3b38)",mono:"linear-gradient(135deg,#202938,#30394b)"};$("avatarPreview").style.backgroundImage=bubbleColors[$("bubbleTheme").value]||bubbleColors.aurora;const bubble=$("bubblePreview");if(bubble){bubble.style.background=bubbleColors[$("bubbleTheme").value]||bubbleColors.aurora;bubble.style.borderColor=c+"66";bubble.style.boxShadow=$("profileEffect").value==="neon"?`0 0 20px ${c}44`:"none";bubble.textContent=$("messageSignature").value.trim()||"Ton message prend les couleurs de ton thème.";}}
["nameColor","avatarFrame","profileEffect","bubbleTheme","messageSignature"].forEach(id=>$(id).addEventListener("input",preview));["nameColor","avatarFrame","profileEffect","bubbleTheme"].forEach(id=>$(id).addEventListener("change",preview));
const presets={aurora:{color:"#d9baff",frame:"glow",effect:"soft-glow",bubble:"aurora"},ocean:{color:"#78efff",frame:"orbit",effect:"soft-glow",bubble:"ocean"},sunset:{color:"#ffd58a",frame:"gold",effect:"neon",bubble:"sunset"},minimal:{color:"#ffffff",frame:"none",effect:"none",bubble:"mono"}};
document.querySelectorAll("[data-preset]").forEach(button=>button.addEventListener("click",()=>{const p=presets[button.dataset.preset];if(!p)return;$("nameColor").value=p.color;$("avatarFrame").value=p.frame;$("profileEffect").value=p.effect;$("bubbleTheme").value=p.bubble;document.querySelectorAll("[data-preset]").forEach(x=>x.classList.toggle("selected",x===button));preview();}));

let savedPresets=[];
function presetValue(){return {user_id:user.id,title:$("presetTitle").value.trim(),name_color:$("nameColor").value,avatar_frame:$("avatarFrame").value,profile_effect:$("profileEffect").value,bubble_theme:$("bubbleTheme").value,signature:$("messageSignature").value.trim()};}
function renderSavedPresets(){
 const list=$("savedPresets");list.replaceChildren();
 $("presetCount").textContent=savedPresets.length+" / 12";
 if(!savedPresets.length){const empty=document.createElement("div");empty.className="saved-empty";empty.textContent="Aucun look enregistré. Crée ton premier style ci-dessus.";list.append(empty);return;}
 savedPresets.forEach(item=>{
  const row=document.createElement("article");row.className="saved-item";
  const swatch=document.createElement("span");swatch.className="saved-swatch";swatch.style.background=item.name_color;swatch.style.boxShadow="0 0 16px "+item.name_color+"55";
  const info=document.createElement("div");info.className="saved-item-info";
  const title=document.createElement("strong");title.textContent=item.title;
  const meta=document.createElement("small");meta.textContent=item.bubble_theme.toUpperCase()+" · "+item.avatar_frame+" · "+item.profile_effect;
  info.append(title,meta);
  const actions=document.createElement("div");actions.className="saved-actions";
  const apply=document.createElement("button");apply.type="button";apply.className="saved-apply";apply.textContent="Appliquer";apply.addEventListener("click",()=>applyPreset(item));
  const remove=document.createElement("button");remove.type="button";remove.className="saved-delete";remove.textContent="Supprimer";remove.addEventListener("click",()=>deletePreset(item.id,remove));
  actions.append(apply,remove);row.append(swatch,info,actions);list.append(row);
 });
}
function applyPreset(item){
 $("nameColor").value=item.name_color;$("avatarFrame").value=item.avatar_frame;$("profileEffect").value=item.profile_effect;$("bubbleTheme").value=item.bubble_theme;$("messageSignature").value=item.signature||"";
 document.querySelectorAll("[data-preset]").forEach(x=>x.classList.remove("selected"));preview();
 $("presetNotice").textContent="« "+item.title+" » est appliqué. Pense à enregistrer ton identité pour l'utiliser dans le chat.";
}
async function loadSavedPresets(){
 const {data,error}=await db.from("rchat3_plus_presets").select("id,title,name_color,avatar_frame,profile_effect,bubble_theme,signature,created_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(12);
 if(error){$("presetNotice").textContent="Chargement indisponible : "+error.message;return;}
 savedPresets=data||[];renderSavedPresets();
}
$("savePreset").addEventListener("click",async()=>{
 if(!isPlus||!user)return;
 const payload=presetValue();const button=$("savePreset");
 if(!payload.title){$("presetNotice").textContent="Donne un nom à ton look avant de l'enregistrer.";return;}
 if(savedPresets.length>=12){$("presetNotice").textContent="Tu as atteint la limite de 12 looks affichés. Supprime-en un avant d'en ajouter.";return;}
 button.disabled=true;button.textContent="Enregistrement…";
 const {data,error}=await db.from("rchat3_plus_presets").insert(payload).select("id,title,name_color,avatar_frame,profile_effect,bubble_theme,signature,created_at").single();
 button.disabled=false;button.textContent="＋ Enregistrer";
 if(error){$("presetNotice").textContent="Enregistrement impossible : "+error.message;return;}
 savedPresets.unshift(data);$("presetTitle").value="";renderSavedPresets();$("presetNotice").textContent="Look enregistré dans ton espace Rchat+.";
});
async function deletePreset(id,button){
 if(!isPlus||!user)return;
 button.disabled=true;
 const {error}=await db.from("rchat3_plus_presets").delete().eq("id",id).eq("user_id",user.id);
 if(error){button.disabled=false;$("presetNotice").textContent="Suppression impossible : "+error.message;return;}
 savedPresets=savedPresets.filter(x=>x.id!==id);renderSavedPresets();$("presetNotice").textContent="Look supprimé de ton espace.";
}

async function start(){const {data:{session}}=await db.auth.getSession();if(!session){$("authGate").innerHTML='Tu dois être connecté pour consulter ton statut. <a href="chat.html">Ouvrir le chat</a>';$("statusPill").textContent="✦ Espace membre";return}user=session.user;$("authGate").textContent="Compte connecté";const {data,error}=await db.from("rchat3_premium").select("status,expires_at").eq("user_id",user.id).eq("status","active").gt("expires_at",new Date().toISOString()).maybeSingle();if(error){$("premiumInfo").textContent="Vérification impossible : "+error.message;return}isPlus=!!data;if(!isPlus){$("statusPill").textContent="✦ Accès non actif";$("premiumInfo").textContent="Ton compte n'a pas d'accès Rchat+ actif pour le moment. L'administration peut attribuer cet accès.";$("identityNotice").textContent="Les options de personnalisation sont verrouillées tant que ton accès Premium n'est pas actif.";return}$("statusPill").textContent="✦ RCHAT+ ACTIF";const expiry=new Date(data.expires_at),remaining=Math.max(0,Math.ceil((expiry.getTime()-Date.now())/86400000));$("premiumInfo").textContent="Ton accès est actif jusqu’au "+expiry.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})+". Il reste "+remaining+" jour"+(remaining>1?"s":"")+" d’accès.";$("saveIdentity").disabled=false;$("identityNotice").textContent="Tes modifications seront visibles dans le chat après actualisation.";const {data:identity}=await db.from("rchat3_plus_identity").select("name_color,avatar_frame,profile_effect,bubble_theme,signature").eq("user_id",user.id).maybeSingle();if(identity){$("nameColor").value=identity.name_color||"#d9baff";$("avatarFrame").value=identity.avatar_frame||"none";$("profileEffect").value=identity.profile_effect||"none";$("bubbleTheme").value=identity.bubble_theme||"aurora";$("messageSignature").value=identity.signature||"";preview()}else preview();await loadSavedPresets();}
let savingIdentity=false;
$("saveIdentity").onclick=async()=>{
 const button=$("saveIdentity");
 if(!isPlus||!user||savingIdentity)return;
 savingIdentity=true;button.disabled=true;button.textContent="Enregistrement…";
 const payload={user_id:user.id,name_color:$("nameColor").value,avatar_frame:$("avatarFrame").value,profile_effect:$("profileEffect").value,bubble_theme:$("bubbleTheme").value,signature:$("messageSignature").value.trim(),updated_at:new Date().toISOString()};
 try{
  const {error}=await db.from("rchat3_plus_identity").upsert(payload,{onConflict:"user_id"});
  if(error)throw error;
  const sync=await db.from("rchat3_profiles").update({name_color:payload.name_color}).eq("id",user.id);
  toast(sync.error?"Identité Rchat+ enregistrée, mais couleur du profil non synchronisée : "+sync.error.message:"Identité Rchat+ enregistrée.");
 }catch(error){toast("Enregistrement impossible : "+(error?.message||"erreur inconnue"));}
 finally{savingIdentity=false;button.disabled=!isPlus;button.textContent="Enregistrer mon identité";}
};
start();
