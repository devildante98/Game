// =====================================================================================
// MODERACIÓN Y PROTECCIÓN: reportes, panel de administrador, silenciar / expulsar,
// limpiar clasificaciones y comprobaciones contra valores imposibles
// Firestore: reports/{id}, bans/{uid} (admins/{uid} ya existe)
// =====================================================================================
var MOD={admin:false,ban:null,reports:null,bans:null,flags:null,unsub:null};
const MOD_WHY=["Insultos o acoso","Spam o publicidad","Contenido inapropiado","Trampas","Otro"];
function modInit(){if(MOD.on||!window.FB||!window.FB.uid||!window.FB.uid()||!window.FB.modIsAdmin)return;MOD.on=1;
  if(!$("sugAdm").hidden){MOD.admin=true;modTab()}
  window.FB.modIsAdmin().then(a=>{MOD.admin=MOD.admin||!!a;if(MOD.admin){modTab();if(CH.open)chRender(true)}}).catch(()=>{});
  try{MOD.unsub=window.FB.banWatch(b=>{MOD.ban=b;})}catch(e){}}
setInterval(modInit,3000);
const banActive=b=>!!(b&&((b.until|0)===0||b.until>Date.now()));
const banTxt=b=>(b.until|0)===0?"de forma permanente":"hasta el "+new Date(b.until).toLocaleString("es",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
// el jugador silenciado no puede escribir en el chat
{const _s=chSend;chSend=async function(pk){if(banActive(MOD.ban)){chFlash("🔇 Estás silenciado en el chat "+banTxt(MOD.ban)+(MOD.ban.why?" ("+MOD.ban.why+")":"")+".");return}return _s.apply(this,arguments)}}
{const _s=chSendImg;chSendImg=async function(f){if(banActive(MOD.ban)){chFlash("🔇 Estás silenciado en el chat "+banTxt(MOD.ban)+".");return}return _s.apply(this,arguments)}}
{const _s=chSendInv;chSendInv=async function(k){if(banActive(MOD.ban)){chFlash("🔇 Estás silenciado en el chat "+banTxt(MOD.ban)+".");return}return _s.apply(this,arguments)}}
{const _s=mkSell;mkSell=async function(){if(banActive(MOD.ban)&&MOD.ban.all){toast("⛔ Tu cuenta no puede usar el mercadillo "+banTxt(MOD.ban)+".");return}return _s.apply(this,arguments)}}
// ---- reportar un mensaje ----
document.addEventListener("click",e=>{
  const r=e.target.closest&&e.target.closest("[data-chrep]");
  if(r){const m=chFindMsg(r.dataset.chrep);if(!m)return;nxModal('<div class="hofb">🚩</div><h3>Reportar mensaje de '+esc(pvClean(m.n||""))+'</h3><p class="mut">«'+esc(String(m.t||(m.img?"📷 Foto":m.inv?"✉️ Invitación":"")).slice(0,140))+'»</p><div class="modwhy">'+MOD_WHY.map((w,i)=>'<button data-mrw="'+i+'">'+w+'</button>').join("")+'</div><button class="alt" id="mrX">Cancelar</button>');
    $("mrX").onclick=nxModalClose;document.querySelectorAll("[data-mrw]").forEach(b=>b.onclick=async()=>{nxModalClose();try{await window.FB.reportAdd({mid:m.id,key:chKey(),u:m.u,un:pvClean(m.n||"").slice(0,30),t:String(m.t||"").slice(0,300),img:m.img?1:0,why:MOD_WHY[+b.dataset.mrw],by:window.FB.uid(),byn:pvClean(pvNick()).slice(0,30),at:Date.now()});toast("🚩 Gracias. Un moderador revisará el mensaje.")}catch(x){toast("No se ha podido enviar el reporte.")}});return}
  const d=e.target.closest&&e.target.closest("[data-chadel]");
  if(d&&MOD.admin){const k=chKey(),[tp,id]=k==="global"?["global","global"]:k.split(":");window.FB.chDel(tp,id,d.dataset.chadel).then(()=>toast("🗑️ Mensaje borrado")).catch(()=>toast("No se ha podido borrar"))}
});
// ---- panel de moderación (solo administradores) ----
function modTab(){nxPanel("modP","🛠️ Moderación","Solo lo ves tú porque eres administrador. Revisa los reportes, silencia o expulsa jugadores y quita marcas falsas de las clasificaciones.");
  const g=HUB.find(x=>x.k==="mas");if(g&&!g.tabs.some(t=>t[0]==="modP"))g.tabs.push(["modP","🛠️ Moderación"]);HUBP.modP="mas";HUBR.modP=()=>modUI(true)}
async function modUI(force){
  const box=$("modPB");if(!box||!MOD.admin)return;
  if(force||!MOD.reports){box.innerHTML='<small class="mut">Cargando…</small>';try{MOD.reports=await window.FB.reportList();MOD.bans=await window.FB.banList();MOD.flags=window.FB.flagList?await window.FB.flagList().catch(()=>null):null}catch(e){box.innerHTML='<p class="mut">No se han podido cargar los datos ('+((e&&e.code)||"error")+'). Revisa las reglas de Firestore.</p>';return}}
  const R=MOD.reports||[],Bn=(MOD.bans||[]).filter(banActive);
  box.innerHTML='<h3 class="shh">🚩 Reportes ('+R.length+')</h3>'+(R.length?R.map(r=>'<div class="modr"><div><b>'+esc(r.un||"?")+'</b> <small class="mut">reportado por '+esc(r.byn||"?")+' · '+esc(r.why||"")+' · '+new Date(r.at||0).toLocaleString("es")+'</small><p>'+(r.img?'📷 ':'')+esc(r.t||"(sin texto)")+'</p></div><div class="modb">'+
      '<button class="alt mini" data-mdm="'+esc(r.id)+'">🗑️ Borrar mensaje</button><button class="mini" data-mban="'+esc(r.u)+'" data-mbn="'+esc(r.un||"")+'" data-mbt="24">🔇 Silenciar 24 h</button><button class="mini" data-mban="'+esc(r.u)+'" data-mbn="'+esc(r.un||"")+'" data-mbt="168">🔇 7 días</button><button class="red mini" data-mban="'+esc(r.u)+'" data-mbn="'+esc(r.un||"")+'" data-mbt="0" data-mball="1">⛔ Expulsar</button><button class="alt mini" data-mrd="'+esc(r.id)+'">✅ Descartar</button></div></div>').join(""):'<small class="mut">No hay reportes pendientes. 🎉</small>')+
    '<h3 class="shh">🔇 Jugadores sancionados ('+Bn.length+')</h3>'+(Bn.length?Bn.map(b=>'<div class="modr"><div><b>'+esc(b.n||b.id)+'</b> <small class="mut">'+(b.all?'⛔ Expulsado (chat, mercadillo y clasificaciones)':'🔇 Silenciado en el chat')+' '+banTxt(b)+(b.why?' · '+esc(b.why):'')+'</small></div><div class="modb"><button class="alt mini" data-munb="'+esc(b.id)+'">Quitar sanción</button></div></div>').join(""):'<small class="mut">Nadie está sancionado.</small>')+
    modFlagsHTML()+
    '<h3 class="shh">🏆 Clasificaciones</h3><small class="mut">En las clasificaciones del Torneo semanal y de los minijuegos verás un botón 🗑️ junto a cada jugador para quitar marcas imposibles o hechas con trampas.</small>'+
    '<h3 class="shh">💾 Copias de seguridad</h3><small class="mut">Actívalas en la consola de Firebase → Firestore → <b>Recuperación ante desastres</b> → «Crear programación» (diaria). Así podrás recuperar los datos si algo se borra por error.</small>';
}
// guardados que el servidor ha rechazado (progreso imposible) o ha guardado pero le han parecido raros
const MOD_FL={rechazado:["⛔","Rechazado: no se guardó y volvió a su última partida buena"],sospechoso:["⚠️","Guardado, pero raro"],"primera subida rara":["🆕","Primera subida a la nube, rara (puede venir de jugar sin cuenta)"],"primera subida rechazada":["⛔","Primera subida rechazada: partida sin cuenta imposible; la cuenta empieza de cero"]};
function modFlagsHTML(){const F=MOD.flags;
  if(!F)return '<h3 class="shh">🛡️ Revisión de guardados</h3><small class="mut">No se han podido cargar (se activa cuando el servidor está publicado).</small>';
  return '<h3 class="shh">🛡️ Revisión de guardados ('+F.length+')</h3><small class="mut">El servidor revisa cada guardado. Aquí aparecen los que tienen progreso imposible o raro.</small>'+(F.length?F.map(f=>{const t=MOD_FL[f.estado]||["❔",String(f.estado||"")],dt=f.datos||{};
    return '<div class="modr"><div><b>'+t[0]+' '+esc(f.n||"(sin apodo)")+'</b> <small class="mut">'+esc(t[1])+' · '+(f.at?new Date(f.at).toLocaleString("es"):"")+' · '+esc(String(f.uid||"").slice(0,10))+'…</small><p>'+(Array.isArray(f.motivos)?f.motivos.slice(0,5).map(esc).join("<br>"):"")+'</p>'+
      ((dt.t0!=null||dt.t1!=null)?'<small class="mut">Tickets '+fmt(+dt.t0||0)+' → '+fmt(+dt.t1||0)+(dt.dt!=null?' en '+Math.round((+dt.dt||0)/60)+' min':'')+(dt.mercado?' · mercadillo +'+fmt(+dt.mercado||0):'')+'</small>':'')+'</div><div class="modb">'+
      '<button class="alt mini" data-mfl="'+esc(f.id)+'">✅ Revisado</button><button class="red mini" data-mban="'+esc(f.uid||"")+'" data-mbn="'+esc(f.n||"")+'" data-mbt="0" data-mball="1">⛔ Expulsar</button></div></div>'}).join(""):'<small class="mut">Ningún guardado raro. 🎉</small>')}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("#modPB button");if(!b||!MOD.admin)return;const d=b.dataset;
  try{
    if(d.mdm){const r=(MOD.reports||[]).find(x=>x.id===d.mdm);if(r&&r.key){const [tp,id]=r.key==="global"?["global","global"]:r.key.split(":");await window.FB.chDel(tp,id,r.mid).catch(()=>{})}await window.FB.reportDel(d.mdm);toast("🗑️ Mensaje borrado")}
    else if(d.mban){const h=+d.mbt,why=await askText("Motivo (lo verá el jugador):",h?"Mal comportamiento en el chat":"Trampas o abuso")||"";await window.FB.banSet(d.mban,{n:String(d.mbn||"").slice(0,30),until:h?Date.now()+h*36e5:0,all:d.mball?1:0,why:why.slice(0,80),by:window.FB.uid(),at:Date.now()});toast(h?"🔇 Jugador silenciado":"⛔ Jugador expulsado")}
    else if(d.mrd){await window.FB.reportDel(d.mrd);toast("✅ Reporte descartado")}
    else if(d.munb){await window.FB.banDel(d.munb);toast("Sanción quitada")}
    else if(d.mfl){await window.FB.flagDel(d.mfl);toast("✅ Marcado como revisado")}
  }catch(x){toast("No se ha podido completar ("+((x&&x.code)||"error")+")")}
  modUI(true)});
// ---- quitar entradas de las clasificaciones (administrador) ----
function modRankBtns(){if(!MOD.admin)return;document.querySelectorAll(".tourl .tourr").forEach(r=>{if(r.querySelector(".modrk"))return;const p=r.querySelector("[data-prof]");if(!p)return;const b=document.createElement("button");b.className="modrk alt mini";b.textContent="🗑️";b.title="Quitar de la clasificación (moderación)";b.dataset.mrk=p.dataset.prof;r.appendChild(b)})}
setInterval(()=>{try{modRankBtns()}catch(e){}},1500);
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-mrk]");if(!b||!MOD.admin)return;const u=b.dataset.mrk,box=b.closest("#mgrPB")?"mgr":"tour";
  if(!await askOk("¿Quitar a este jugador de esta clasificación?"))return;const w=tourWeek(),key=box==="mgr"?MGR_KEY(w,MGR.g):w;
  try{await window.FB.tourDel(key,u);toast("🗑️ Quitado de la clasificación");if(box==="mgr"){MGR.at[MGR.g]=0;mgrUI(true)}else{TR_.at=0;await tourLoad(true);mgUI()}}catch(x){toast("No se ha podido quitar ("+((x&&x.code)||"error")+")")}});
// ---- expulsados: fuera de clasificaciones ----
{const _ts=tourSubmit;tourSubmit=function(id,sc){if(banActive(MOD.ban)&&MOD.ban.all)return "";return _ts(id,sc)}}
{const _ms=mgrSubmit;mgrSubmit=function(id,sc){if(banActive(MOD.ban)&&MOD.ban.all)return "";return _ms(id,sc)}}

// =====================================================================================
// COMPROBACIONES CONTRA VALORES IMPOSIBLES (protección básica en el propio juego)
// =====================================================================================
// minijuegos con un máximo fijo (tienen un número de rondas)
const MG_MAX={who:6000,mem:1700,dig:400,fish:3000,thr:2500,exc:2500};
// minijuegos sin final (hasta que chocas o fallas): no tienen tope; solo se descarta lo imposible para el tiempo jugado
const MG_RATE={run:s=>s*420+3000,wgt:s=>{const n=s/.45+3;return 175*n+5*n*n},hl:s=>{const n=s/.45+3;return 175*n+5*n*n}};
const mgOk=(id,sc)=>{if(MG_MAX[id]&&sc>MG_MAX[id])return false;const f=MG_RATE[id];if(f&&MG.t0){const secs=Math.max(0,(Date.now()-MG.t0)/1000);if(sc>f(secs))return false}return true};
{const _ms=mgrSubmit;mgrSubmit=function(id,sc){if(!mgOk(id,sc))return "";return _ms(id,sc)}}
{const _ts=tourSubmit;tourSubmit=function(id,sc){if(!mgOk(id,sc))return "";return _ts(id,sc)}}
function sanity(){let fix=0;
  if(!(S.t>=0)||!isFinite(S.t)){S.t=0;fix++}if(S.t>1e15){S.t=1e15;fix++}
  for(const n in S.owned){const c=S.owned[n];if(!PM[n]||!(c>0)||!isFinite(c)){delete S.owned[n];fix++}else if(c>99999){S.owned[n]=99999;fix++}}
  for(const n in S.lv){const d=S.lv[n];if(!d||!(d.l>=1)||d.l>100||!isFinite(d.l)){S.lv[n]={l:Math.max(1,Math.min(100,(d&&d.l)|0||1)),x:0};fix++}}
  for(const k in S.bag){const q=S.bag[k];if(!(q>=0)||!isFinite(q)){S.bag[k]=0;fix++}else if(q>999999){S.bag[k]=999999;fix++}}
  if(fix)save();return fix}
setTimeout(sanity,3000);setInterval(sanity,60000);
// si el panel de sugerencias de administrador aparece después, también activa la moderación
setInterval(()=>{try{if(!MOD.admin&&$("sugAdm")&&!$("sugAdm").hidden){MOD.admin=true;modTab();if(typeof CH!=="undefined"&&CH.open)chRender(true)}}catch(e){}},3000);

// =====================================================================================
// ACELERADOR DE PÁGINAS: el freno está en p_clock.html (el juego solo ve el tiempo real).
// Aquí se apunta cuánto tiempo y cuántos tickets se le han frenado, y se avisa al administrador
// con un reporte automático (uno al día como mucho) en Moderación → Reportes.
// =====================================================================================
function spdCheck(){const K=window.PGC_SPD;if(!K||!K.on)return;
  const sec=Math.round((K.blk||0)/1000),prev=S.spd||{};
  // lo frenado en esta sesión (en segundos de juego y en tickets de producción automática)
  if(sec>(prev.cur|0)||prev.sess!==K.at){const add=prev.sess===K.at?sec-(prev.cur|0):sec;
    S.spd={sess:K.at,cur:sec,sec:(prev.sec|0)+Math.max(0,add),tk:Math.round((prev.tk||0)+Math.max(0,add)*tps()),peak:Math.max(prev.peak||1,K.peak||1),n:(prev.n|0)+(prev.sess===K.at?0:1),first:prev.first||Date.now()};save()}
  // aviso al administrador: solo si el acelerador se ha medido varias veces y claramente (no un salto de reloj)
  const d=today();
  if(K.on&&K.n>=4&&K.peak>=1.6&&S.spdRep!==d&&window.FB&&window.FB.reportAdd&&window.FB.uid&&window.FB.uid()){S.spdRep=d;save();const s=S.spd||{},nm=pvClean(pvNick()).slice(0,30);
    window.FB.reportAdd({u:window.FB.uid(),un:nm,by:window.FB.uid(),byn:"🤖 Sistema",why:"⏩ Acelerador de páginas",
      t:("Su navegador va ×"+(K.peak||1).toFixed(1)+" más rápido que la hora real. El juego ya lo frena: solo cuenta el tiempo real. "+
        "Frenado hasta ahora: "+Math.round((s.sec|0)/60)+" min de juego ≈ "+fmt(s.tk||0)+" 🎟️ que habría generado de más. "+
        "Producción actual: "+fmt(tps())+" 🎟️/s · Tickets: "+fmt(S.t)+" · Tiempo jugado: "+Math.floor((S.ptime||0)/3600)+" h").slice(0,300),
      img:0,at:Date.now()}).catch(()=>{S.spdRep=""})}}
setInterval(()=>{try{spdCheck()}catch(e){}},20000);
// ================= PARTIDA EDITADA A MANO: aviso al administrador =================
// La partida se guarda firmada. Si al cargarla la firma no cuadra, alguien ha cambiado los datos a mano.
function sigReport(){try{if(typeof SIG0==="undefined"||SIG0!=="bad")return;const d=today();
  if(S.sigRep===d||!window.FB||!window.FB.reportAdd||!window.FB.uid||!window.FB.uid())return;S.sigRep=d;S.sigBad=(S.sigBad|0)+1;save();
  window.FB.reportAdd({u:window.FB.uid(),un:pvClean(pvNick()).slice(0,30),by:window.FB.uid(),byn:"🤖 Sistema",why:"💾 Partida editada a mano",
    t:("Los datos guardados de su partida se han modificado fuera del juego (la firma no coincide). Tickets: "+fmt(S.t)+" · Pokémon: "+Object.keys(S.owned||{}).length+" · Producción: "+fmt(tps())+" 🎟️/s · Veces detectado: "+S.sigBad).slice(0,300),img:0,at:Date.now()}).catch(()=>{S.sigRep=""})}catch(e){}}
setTimeout(sigReport,15000);setInterval(sigReport,120000);
