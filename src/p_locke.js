// =====================================================================================
// PC DE TU HABITACIÓN: retos de partida para Exploración
// · Modo Locke (como los retos «Nuzlocke» de los fans y el Pokémon Añil): motes obligatorios, solo el primer
//   Pokémon de cada zona, muerte permanente (Cementerio), cláusulas de duplicados y variocolor, sin objetos en
//   combate, modo Set y rivales más fuertes.
// · Modo Random: Pokémon salvajes y de entrenadores totalmente aleatorios de todas las generaciones.
// Todo se guarda en S.xg (la partida de Exploración), así que no afecta al juego normal.
// =====================================================================================
const LKR=[
  ["mote","🏷️ Motes obligatorios","Cada Pokémon que captures tiene que llevar mote (también tu equipo al activar el reto)."],
  ["first","1️⃣ Solo el primer Pokémon de cada zona","Únicamente puedes capturar el primer Pokémon salvaje que encuentres en cada ruta, cueva o zona. Si huyes, lo debilitas o se escapa, ya no podrás capturar en esa zona."],
  ["death","💀 Muerte permanente","Si un Pokémon se debilita, muere: se va al Cementerio del PC y no puede volver al equipo. No se pueden usar Revivir en combate."],
  ["dupe","♻️ Cláusula de duplicados","Si el primer Pokémon de una zona es de una especie que ya tienes (o que está en el Cementerio), no cuenta y puedes seguir buscando."],
  ["shiny","✨ Cláusula variocolor","Los Pokémon variocolor se pueden capturar siempre, aunque ya hayas usado la captura de esa zona."],
  ["noitem","🎒 Sin objetos en combate","En combate solo puedes usar Poké Balls (nada de pociones ni curas)."],
  ["set","🔁 Modo Set","Cuando el rival va a sacar otro Pokémon, no se te ofrece cambiar el tuyo."],
  ["hard","💪 Rivales más fuertes","Los Pokémon de los entrenadores tienen 2 niveles más."],
  ["leg","👑 Cláusula legendaria","Los legendarios y singulares se pueden capturar siempre: no gastan la captura de la zona ni cuentan como primer encuentro."],
  ["noleg","🚫 Sin legendarios","No puedes usar legendarios ni singulares en tu equipo (incluida tu compañera legendaria de la historia). Puedes capturarlos, pero se quedan en la caja."]];
LKR.push(["nomercy","☠️ Cláusula Sin Piedad","Si todos los Pokémon de tu equipo se debilitan en un combate, pierdes el desafío al instante: la partida termina y tendrás que borrarla para empezar otra."]);
const LKDEF={mote:1,first:1,death:1,dupe:1,shiny:1,noitem:0,set:0,hard:0,leg:1,noleg:0,nomercy:0};
// los retos se eligen al principio: en cuanto bajas de tu habitación por primera vez, ya no se pueden activar
const lkLocked=()=>{try{const t=stSt();return !!(t.f.lkLock||(t.s|0)>0)}catch(e){return true}};
const lkLeg=n=>!!(PM[n]&&PM[n][2]==="L");
const RNDR=[["w","🌿 Pokémon salvajes aleatorios","Cada Pokémon salvaje es de una especie al azar de cualquier generación."],["t","🧢 Entrenadores aleatorios","Los equipos de todos los entrenadores (también líderes, Alto Mando y Equipo Ocaso) son aleatorios. Se mantienen sus niveles."],["l","👑 Incluir legendarios y singulares","Si está apagado, el azar no saca legendarios ni singulares."]];
function lkD(){const X=xgData();if(!X.lk||typeof X.lk!=="object")X.lk={on:0,r:Object.assign({},LKDEF),z:{},dead:[],fail:0};const L=X.lk;L.r=L.r||Object.assign({},LKDEF);L.z=L.z||{};L.dead=L.dead||[];
  if(!X.rnd||typeof X.rnd!=="object")X.rnd={w:0,t:0,l:1};return L}
const rnD=()=>{lkD();return S.xg.rnd};
const lkOn=r=>{const L=lkD();return !!L.on&&(!r||!!L.r[r])};
const lkDead=n=>lkD().dead.some(d=>d.n===n);
const lkEx=()=>typeof XGSW!=="undefined"&&!!XGSW&&typeof EX!=="undefined"&&!!EX.battle;
// ---------- Modo Random ----------
let RNDP=null;
function rndPool(leg){if(!RNDP)RNDP=P.filter(p=>p&&p[0]&&PM[p[0]]&&!/^Mega[ -]|Gigamax|Primigeni|Eternamax|Dinamax/i.test(p[0]));
  return leg?RNDP:RNDP.filter(p=>p[2]!=="L")}
function rndMon(m,leg){const L=rndPool(leg),p=L[Math.floor(Math.random()*L.length)],e=mkEnemy(p,m.l);if(m.sh)e.sh=1;return e}
// ---------- combates de Exploración: azar, niveles y la regla de la primera captura ----------
{const _xb=exBattle;exBattle=function(cfg,npc){
  try{if(cfg&&Array.isArray(cfg.eteam)&&cfg.eteam.length&&!cfg.cap){const R=rnD();
      if(R.w&&cfg.wild)cfg.eteam=cfg.eteam.map(m=>rndMon(m,!!R.l));
      else if(R.t&&cfg.trainer)cfg.eteam=cfg.eteam.map(m=>rndMon(m,!!R.l));
      if(lkOn("hard")&&cfg.trainer)cfg.eteam=cfg.eteam.map(m=>{const e=mkEnemy(m.p,clampL(m.l+2));if(m.sh)e.sh=1;return e})}}catch(e){console.error(e)}
  const pr=_xb.apply(this,arguments);
  try{const L=lkD();if(EX.battle&&L.on&&cfg&&cfg.wild&&cfg.eteam&&cfg.eteam[0]){const m=cfg.eteam[0],sp=m.p[0],z=EX.map,zn=(EX.M&&EX.M.n)||z,st=L.z[z];
    const own=xgRun(()=>S.owned[sp]>0)||lkDead(sp);let lk;
    if(!L.r.first)lk={ok:1};
    else if(L.r.shiny&&m.sh)lk={ok:1,sh:1};
    else if(L.r.leg&&lkLeg(sp))lk={ok:1,leg:1};
    else if(st)lk={ok:0,why:"used",st:st};
    else if(L.r.dupe&&own)lk={ok:0,why:"dupe"};
    else{L.z[z]={p:sp,s:"e",n:zn,t:Date.now()};lk={ok:1,z:z};save();setTimeout(()=>toast("🎯 Primer encuentro en "+zn+": ¡es tu única oportunidad de capturar aquí!"),900)}
    EX.battle.lk=lk}}catch(e){console.error(e)}
  return pr}}
// Poké Balls: se bloquean si la regla no te deja capturar este Pokémon
{const _t=turn;turn=async function(k){try{if(typeof k==="string"&&k.slice(0,2)==="i:"&&B&&B.mode==="s"&&!B.busy&&!B.trainer&&lkEx()&&lkOn()){
    const it=ITEMS.find(i=>i[0]===k.slice(2));if(it&&it[3]&&S.bag[it[0]]>0){const lk=EX.battle.lk||{ok:1},sp=beAct(B.E.sd[1]).p[0];let msg="";
      if(lkDead(sp))msg="🔒 Regla Locke: "+sp+" está en tu Cementerio. No puedes capturar otro.";
      else if(!lk.ok)msg=lk.why==="dupe"?"🔒 Regla Locke: ya tienes un "+sp+". Por la cláusula de duplicados no cuenta: sigue buscando en esta zona.":"🔒 Regla Locke: ya usaste la captura de esta zona ("+(lk.st&&lk.st.p?lk.st.p:"")+"). Solo puedes capturar el primer Pokémon de cada zona.";
      if(msg){B.busy=true;setMenu(false);await say(msg);B.busy=false;setMenu(true);return}}}}catch(e){console.error(e)}
  return _t.apply(this,arguments)}}
// sin objetos / sin Revivir en la Bolsa de combate
{const _sm=setMenu;setMenu=function(v){const r=_sm.apply(this,arguments);try{if(v==="bag"&&lkEx()&&lkOn()){const L=lkD();
  $("menu").querySelectorAll('[data-k^="i:"]').forEach(b=>{const it=ITEMS.find(i=>i[0]===b.dataset.k.slice(2));if(!it)return;if((L.r.noitem&&!it[3])||(L.r.death&&it[5]))b.remove()});
  if(L.r.noitem&&!$("menu").querySelector(".lkno"))$("menu").insertAdjacentHTML("afterbegin",'<p class="lkno mut">🔒 Regla Locke: en combate solo puedes usar Poké Balls.</p>')}}catch(e){}return r}}
// Modo Set: no se ofrece cambiar cuando el rival saca otro Pokémon
{const _as=askShift;askShift=async function(){if(lkEx()&&lkOn("set"))return -1;return _as.apply(this,arguments)}}
// ---------- motes obligatorios ----------
const LKMOTES=["Chispa","Bruma","Pistacho","Ruedas","Galleta","Trueno","Canela","Rocky","Luna","Coco","Nube","Tango","Mango","Brisa","Kiwi","Fuego","Lince","Sombra","Pipo","Nieve","Pepa","Cometa","Toffee","Ámbar","Ciruela","Lucero","Pimienta","Roble"];
async function lkAskMote(sp,why){for(;;){const v=await uiDlg((why||"🏷️ Regla Locke: ponle un mote a ")+sp+". (Si no se te ocurre ninguno, pulsa «Al azar».)",{inp:"",max:12,yes:"Poner mote",no:"🎲 Al azar"});
  let n=v==null?LKMOTES[Math.floor(Math.random()*LKMOTES.length)]:String(v).replace(/[<>]/g,"").trim().slice(0,12);if(n&&n!==sp)return n;if(v==null)return LKMOTES[0]}}
function lkSetMote(sp,n){xgRun(()=>{S.mote=S.mote||{};S.mote[sp]=n});save()}
// ---------- muerte permanente y fin del reto ----------
async function lkDeaths(){if(!lkEx()||!lkOn("death")||EX.noFaint)return;const L=lkD(),sd=B&&B.E&&B.E.sd[0];if(!sd||sd._lkDone)return;sd._lkDone=1;
  const fall=sd.t.filter(t=>t.mh<=0).map(t=>t.p[0]).filter(n=>!lkDead(n));
  for(const n of fall){const k=xgRun(()=>(S.mote&&S.mote[n])||"");L.dead.push({n:n,k:k,l:xgRun(()=>lvd(n).l),z:(EX.M&&EX.M.n)||EX.map,t:Date.now()});
    xgRun(()=>{S.team=(S.team||[]).map(x=>x===n?"":x);S.hp[n]=0});snd("faint");try{await say("💀 "+(k||n)+(k?" ("+n+")":"")+" ha caído en combate. Descansará para siempre en el Cementerio del PC.")}catch(e){}}
  if(fall.length)save();lkWipe()}
function lkWipe(){const L=lkD();if(!L.on||!L.r.death||L.fail)return;const alive=xgRun(()=>Object.keys(S.owned).filter(n=>S.owned[n]>0&&PM[n]&&!lkDead(n)));
  if(!alive.length){L.fail=Date.now();save();setTimeout(()=>uiDlg("☠️ Todos tus Pokémon han caído. Tu reto Locke ha terminado. Puedes verlo en el PC de tu habitación, donde también puedes desactivar el modo Locke.",{alert:true,yes:"Entendido"}),400)}}
// Sin Piedad: si cae todo el equipo en un combate, el desafío (y la partida) se acaba
let LKNM=false;
{const _f0=finish;finish=async function(res){try{if(res==="lose"&&lkEx()&&lkOn("nomercy")&&!EX.noFaint&&!(B&&B.ff)){const sd=B.E.sd[0];if(sd.t.every(t=>t.mh<=0)){const L=lkD();L.fail=Date.now();xgData().lost=Date.now();save();LKNM=true}}}catch(e){console.error(e)}
  const r=await _f0.apply(this,arguments);
  if(LKNM){LKNM=false;try{await say("☠️ Todo tu equipo ha caído. Por la Cláusula Sin Piedad, has perdido el desafío.")}catch(e){}
    if(!window._lkNMShown)setTimeout(async()=>{window._lkNMShown=1;await uiDlg("☠️ Has perdido el desafío. Esta partida de Exploración ha terminado: para volver a jugar, bórrala desde «Borrar partida» y empieza una Partida nueva.",{alert:true,yes:"Entendido"});
      const v=document.querySelector('#menu [data-k="9"]');if(v)v.click();setTimeout(()=>{try{EX.cut=null;EX.battle=null;exToTitle()}catch(e){console.error(e)}},1200)},300)}
  return r}}
{const _f=finish;finish=async function(res){try{if(lkEx()&&lkOn()){
    if(res==="cap"){const L=lkD(),lk=EX.battle.lk,sp=beAct(B.E.sd[1]).p[0];if(lk&&lk.z&&L.z[lk.z])L.z[lk.z].s="c";
      if(L.r.mote&&!xgRun(()=>S.mote&&S.mote[sp])){const n=await lkAskMote(sp);lkSetMote(sp,n);try{await say("¡"+sp+" ahora se llama «"+n+"»!")}catch(e){}}}
    await lkDeaths()}}catch(e){console.error(e)}
  return _f.apply(this,arguments)}}
// huir no pasa por finish: también cuenta para los caídos
{const _t2=turn;turn=async function(k){const r=await _t2.apply(this,arguments);try{if(k==="f"&&B&&!B.trainer&&lkEx()&&lkOn("death")&&$("menu").querySelector('[data-k="9"]'))await lkDeaths()}catch(e){}return r}}
// los caídos no pueden volver al equipo (ni recibir objetos)
window.addEventListener("click",e=>{try{if(!lkOn("death"))return;const box=e.target.closest&&e.target.closest("#exTeam");if(!box)return;const el=e.target.closest("[data-xg],[data-xun],[data-xub],[data-xuse],[data-xgi]");if(!el)return;
  const v=Object.values(el.dataset);const n=v.find(x=>lkDead(x));if(n){e.preventDefault();e.stopImmediatePropagation();snd("ui");toast("🪦 "+n+" está en el Cementerio: no puede volver a luchar.")}}catch(x){}},true);
setInterval(()=>{try{const L=lkD();if(!L.on||!L.r.death||!L.dead.length||(typeof fcd!=="undefined"&&fcd))return;
  const bad=xgRun(()=>(S.team||[]).some(n=>n&&lkDead(n)));if(bad){xgRun(()=>{S.team=S.team.map(n=>n&&lkDead(n)?"":n)});save();const t=$("exTeam");if(t&&!t.hidden)try{xgPanel()}catch(e){}}}catch(e){}},1000);
{const _p=xgPanel;xgPanel=function(){const r=_p.apply(this,arguments);try{if(lkOn("death")){const box=$("exTeam");if(box)box.querySelectorAll(".xgc[data-xg]").forEach(c=>{if(lkDead(c.dataset.xg)){c.classList.add("lkdead");c.title="En el Cementerio";if(!c.querySelector(".lkrip"))c.insertAdjacentHTML("beforeend",'<small class="lkrip">🪦 Cementerio</small>')}})}}catch(e){}return r}}
// ---------- el PC ----------
function lkOpen(){const sc=document.querySelector("#explPB .exscr")||document.querySelector(".exwrap .exscr");if(!sc)return;let d=$("exPC");
  if(!d){d=document.createElement("div");d.id="exPC";d.className="exteam expc";sc.appendChild(d);d.addEventListener("click",lkClick);d.addEventListener("change",lkChange)}
  lkUI();d.hidden=false;snd("ui")}
function lkUI(){const d=$("exPC");if(!d)return;const L=lkD(),R=rnD(),zs=Object.values(L.z).sort((a,b)=>(a.t||0)-(b.t||0)),alive=xgRun(()=>Object.keys(S.owned).filter(n=>S.owned[n]>0&&PM[n]&&!lkDead(n)).length);
  const chk=(attr,on,dis)=>'<input type="checkbox" '+attr+(on?' checked':'')+(dis?' disabled':'')+'>';
  d.innerHTML='<div class="xgh"><b>💻 PC de tu habitación</b><button type="button" class="alt" data-lkx="close">Cerrar</button></div>'+
  '<p class="mut">Retos para tu partida de Exploración, como los que hacen los fans de la saga (por ejemplo, el Pokémon Añil). No afectan al juego normal.</p>'+(lkLocked()?'<p class="lklock">🔐 Los retos se eligen al principio de la partida, antes de bajar de tu habitación. Ya no se pueden activar ni cambiar las reglas (solo desactivarlos). Para jugar con ellos, empieza una <b>Partida nueva</b> desde el menú principal.</p>':'<p class="lklock open">✨ Elige ahora tus retos: en cuanto bajes las escaleras de tu habitación, ya no podrás activarlos ni cambiar las reglas.</p>')+
  '<section class="lksec'+(L.on?' on':'')+'"><label class="lkmain">'+chk('data-lk="on"',L.on,lkLocked()&&!L.on)+'<span><b>🔒 Modo Locke</b><small>'+(L.on?(L.fail?'☠️ Reto terminado: todos tus Pokémon cayeron.':'Activo · '+zs.length+' zonas usadas · '+L.dead.length+' caídos · '+alive+' vivos'):(lkLocked()?'Apagado.':'Apagado. Elige las reglas y actívalo cuando quieras.'))+'</small></span></label>'+
  '<div class="lkrules">'+LKR.map(([k,t,s])=>'<label class="lkr">'+chk('data-lkr="'+k+'"',L.r[k],lkLocked())+'<span><b>'+t+'</b><small>'+s+'</small></span></label>').join("")+'</div></section>'+
  '<section class="lksec'+(R.w||R.t||R.i?' on':'')+'"><b class="lkh">🎲 Modo Random</b><div class="lkrules">'+RNDR.map(([k,t,s])=>'<label class="lkr">'+chk('data-rn="'+k+'"',R[k],lkLocked()&&(!R[k]||k==="l"))+'<span><b>'+t+'</b><small>'+s+'</small></span></label>').join("")+'</div></section>'+
  (L.on||zs.length?'<section class="lksec"><b class="lkh">🗺️ Capturas por zona</b>'+(zs.length?'<div class="lkzs">'+zs.map(z=>'<span class="lkz '+(z.s==="c"?"ok":"ko")+'"><b>'+esc(z.n)+'</b>'+(PM[z.p]?ico(PM[z.p],32):'')+esc(z.p)+' · '+(z.s==="c"?'✅ capturado':'❌ perdido')+'</span>').join("")+'</div>':'<p class="mut">Todavía no has tenido ningún encuentro con el modo Locke activo.</p>')+'</section>':'')+
  (L.dead.length?'<section class="lksec"><b class="lkh">🪦 Cementerio ('+L.dead.length+')</b><div class="lkzs">'+L.dead.map(x=>'<span class="lkz rip">'+(PM[x.n]?ico(PM[x.n],32):'')+'<b>'+esc(x.k||x.n)+'</b>'+(x.k?esc(x.n)+' · ':'')+'Nv'+x.l+' · '+esc(x.z||"")+'</span>').join("")+'</div></section>':'')+
  (L.on&&!lkLocked()?'<div class="jrow"><button type="button" class="alt" data-lkx="reset">↺ Empezar el reto de nuevo</button></div>':'')}
async function lkChange(e){const t=e.target;if(!t||t.type!=="checkbox")return;const L=lkD(),R=rnD();
  if(lkLocked()&&t.checked){t.checked=false;toast("🔐 Los retos solo se pueden activar al principio de la partida.");lkUI();return}
  if(lkLocked()&&t.dataset.lkr){t.checked=!t.checked;lkUI();return}
  if(t.dataset.lk==="on"){if(t.checked){t.checked=false;
      if(!await uiDlg("¿Activar el modo Locke en tu partida de Exploración? Las reglas marcadas se aplican desde ahora. Las reglas quedan fijas en cuanto bajes de tu habitación.",{yes:"¡Activar!",no:"Todavía no"})){lkUI();return}
      L.on=1;L.fail=0;L.since=Date.now();save();snd("lvl");
      if(L.r.mote){const tm=xgRun(()=>(S.team||[]).filter(n=>n&&S.owned[n]&&!(S.mote&&S.mote[n])));for(const n of tm){const k=await lkAskMote(n,"🏷️ Regla Locke: tu equipo también lleva mote. ¿Cómo se llama tu ");lkSetMote(n,k)}}
      toast("🔒 Modo Locke activado. ¡Suerte!")}
    else{t.checked=true;if(!await uiDlg(""+(lkLocked()?"¿Desactivar el modo Locke? No podrás volver a activarlo en esta partida.":"¿Desactivar el modo Locke?"),{yes:"Desactivar",no:"Seguir con el reto",danger:true})){lkUI();return}L.on=0;save();toast("Modo Locke desactivado")}
    lkUI();return}
  if(t.dataset.lkr){L.r[t.dataset.lkr]=t.checked?1:0;save();snd("ui");lkUI();return}
  if(t.dataset.rn){if(lkLocked()&&!t.checked&&!await uiDlg("¿Desactivar esta opción del Modo Random? No podrás volver a activarla en esta partida.",{yes:"Desactivar",no:"Cancelar",danger:true})){lkUI();return}R[t.dataset.rn]=t.checked?1:0;save();snd("ui");toast(t.dataset.rn==="l"?(t.checked?"👑 El azar puede sacar legendarios":"El azar ya no saca legendarios"):"🎲 "+(t.checked?"Activado":"Desactivado")+": "+RNDR.find(x=>x[0]===t.dataset.rn)[1].replace(/^\S+ /,""));lkUI()}}
async function lkClick(e){const b=e.target.closest("[data-lkx]");if(!b)return;e.stopPropagation();
  if(b.dataset.lkx==="close"){$("exPC").hidden=true;snd("ui");try{EX.cv.focus({preventScroll:true})}catch(x){}return}
  if(b.dataset.lkx==="reset"){if(!await uiDlg("¿Empezar el reto Locke de nuevo? Se borran las zonas usadas, el Cementerio se vacía y tus caídos pueden volver al equipo.",{yes:"Empezar de nuevo",no:"Cancelar",danger:true}))return;
    const L=lkD();L.z={};L.dead=[];L.fail=0;L.since=Date.now();save();snd("lvl");lkUI();toast("↺ Reto Locke reiniciado")}}
// el PC se maneja con el mando y el teclado como los demás paneles
XOV_IDS.push("exPC");
// interactuar con el ordenador de tu cuarto
{const _i=exInteract;exInteract=function(){try{if(!EX.dlg&&!EX.mv&&!EX.trans&&EX.map==="casa_up"){const[dx,dy]=EXDIR[EX.f],c=exAt(EX.x+dx,EX.y+dy);
  if(c==="O"&&!EX.npcs.some(n=>n.px===EX.x+dx&&n.py===EX.y+dy)){snd("ui");exSay(["Enciendes tu PC…","«Retos de partida» · Modo Locke y Modo Random."],()=>lkOpen());return}}}catch(e){}return _i.apply(this,arguments)}}
// aviso en pantalla mientras hay un reto activo
setInterval(()=>{try{const sc=document.querySelector("#explPB .exscr");if(!sc)return;let e=$("exLkChip");const L=lkD(),R=rnD(),on=L.on||R.w||R.t||R.i;
  if(!on){if(e)e.remove();return}if(!e){e=document.createElement("div");e.id="exLkChip";e.className="exlkchip";sc.appendChild(e)}
  let t=(L.on?(L.fail?"☠️ Locke terminado":"🔒 Locke"):"")+(R.w||R.t||R.i?(L.on?" · ":"")+"🎲 Random":"");
  if(L.on&&L.r.first&&EX.M&&!/^(casa|centro|tienda|gym_|liga|lab)|_h/.test(EX.map||"")){const z=L.z[EX.map];t+=" · "+(z?(z.s==="c"?"✅ ":"❌ ")+"captura usada aquí":"🎯 captura libre aquí")}
  if(e.textContent!==t)e.textContent=t}catch(x){}},700);
// mando: con un cuadro de texto abierto (mote), A acepta y B pone uno al azar
{const _gp=gpPoll;gpPoll=function(){const dl=document.querySelector(".uidlg .uidin");if(dl){const L=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[],gp=L[0];
  if(gp){const P0=exPad(),pr=i=>i>=0&&!!(gp.buttons[i]&&gp.buttons[i].pressed);const ea=pr(P0.a)&&!GP.prev[P0.a],eb=pr(P0.b)&&!GP.prev[P0.b];
    for(let i=0;i<gp.buttons.length;i++)GP.prev[i]=pr(i);const M=dl.closest(".uidlg");
    if(ea){const y=M.querySelector('[data-u="1"]');if(!dl.value.trim()){const n=M.querySelector('[data-u="0"]');if(n)n.click()}else if(y)y.click()}else if(eb){const n=M.querySelector('[data-u="0"]');if(n)n.click()}return}}
  return _gp.apply(this,arguments)}}
// Sin legendarios: no pueden estar en el equipo de Exploración (se quedan en la caja)
setInterval(()=>{try{if(!lkOn("noleg")||(typeof fcd!=="undefined"&&fcd))return;const tm=xgRun(()=>(S.team||[]).slice());const bad=tm.filter(n=>n&&lkLeg(n));if(!bad.length)return;
  const rest=tm.filter(n=>n&&!lkLeg(n)&&!lkDead(n));if(!rest.length)return;
  xgRun(()=>{S.team=S.team.map(n=>n&&lkLeg(n)?"":n)});save();toast("🚫 Regla Locke «Sin legendarios»: "+bad.join(", ")+" vuelve a la caja.");const t=$("exTeam");if(t&&!t.hidden)try{xgPanel()}catch(e){}}catch(e){}},800);
{const _p2=xgPanel;xgPanel=function(){const r=_p2.apply(this,arguments);try{if(lkOn("noleg")){const box=$("exTeam");if(box)box.querySelectorAll(".xgc[data-xg]").forEach(c=>{if(lkLeg(c.dataset.xg)&&!c.querySelector(".lkrip")){c.classList.add("lkdead");c.title="Regla Locke: sin legendarios";c.insertAdjacentHTML("beforeend",'<small class="lkrip">🚫 Sin legendarios</small>')}})}}catch(e){}return r}}
// bajar de la habitación por primera vez cierra la elección de retos; antes, un aviso para que sepas que existen
{const _l=exLoad;exLoad=function(m){const from=EX.map;const r=_l.apply(this,arguments);try{const t=stSt();
  if(from==="casa_up"&&m==="casa"&&!t.f.lkLock){t.f.lkLock=1;save();const L=lkD(),R=rnD();if(L.on||R.w||R.t||R.i)setTimeout(()=>toast("🔐 Retos fijados para esta partida: "+(L.on?"Locke ":"")+(R.w||R.t||R.i?"Random":"")),600)}
  else if(m==="casa_up"&&!lkLocked()&&!EX._lkHint){EX._lkHint=1;setTimeout(()=>toast("💻 Antes de bajar, puedes activar el Modo Locke o el Modo Random en el PC de tu habitación."),2500)}}catch(e){}return r}}
// si una partida perdió el desafío Sin Piedad, no se puede seguir jugando
setInterval(()=>{try{if(!EX.on||EX.title||!(S.xg&&S.xg.lost)||(typeof fcd!=="undefined"&&fcd))return;exToTitle()}catch(e){}},1500);
// ---------- Modo Random: los Pokémon iniciales del laboratorio también son al azar (distintos en cada partida) ----------
const RST0=["Bulbasaur","Charmander","Squirtle"];
const rndOn=()=>{try{const R=rnD();return !!(R.w||R.t||R.i)}catch(e){return false}};
function rstSync(){try{const f=stSt().f,L=Array.isArray(f.rst)&&f.rst.length===3&&f.rst.every(n=>PM[n])?f.rst:RST0;
  STARTERS.splice(0,STARTERS.length,...L.map(n=>[n,L===RST0?({Bulbasaur:"Planta",Charmander:"Fuego",Squirtle:"Agua"})[n]:tyTxt(PM[n])]));
  Object.keys(RIVAL_OF).forEach(k=>delete RIVAL_OF[k]);L.forEach((n,i)=>{RIVAL_OF[n]=L[(i+1)%3]})}catch(e){console.error(e)}}
function rstRoll(){const f=stSt().f;if(f.st||f.rst||!rndOn())return;const pool=rndPool(!!rnD().l),out=[];
  while(out.length<3){const p=pool[Math.floor(Math.random()*pool.length)];if(p&&!out.includes(p[0]))out.push(p[0])}f.rst=out;save()}
{const _l1=STX.lab1;STX.lab1=function(){try{rstRoll();rstSync()}catch(e){console.error(e)}return _l1.apply(this,arguments)}}
{const _l=exLoad;exLoad=function(m){const r=_l.apply(this,arguments);try{if(m==="lab")rstSync()}catch(e){}return r}}
// =====================================================================================
// MEGAEVOLUCIÓN Y DINAMAX EN EXPLORACIÓN (como en los juegos)
// · Dinamax/Gigamax: hace falta la Maximuñequera (llega con la 1.ª medalla) y solo en «zonas de poder»:
//   combates contra líderes de gimnasio, el Alto Mando y el Campeón. Una vez por combate.
// · Megaevolución: hace falta el Mega-Aro (llega con la 3.ª medalla). Una vez por combate.
// · Cristal Supremo: el botón solo sale si tienes alguno.
// =====================================================================================
const xMedals=()=>{try{return xbCount()}catch(e){return 0}};
const xBossFight=()=>{const b=EX.battle||{},cfg=b.cfg||{},tr=cfg.trainer||(typeof B!=="undefined"&&B&&B.trainer)||"";return /^(Líder|Lider|Alto Mando|Campe)/i.test(tr)};
const xInBattle=()=>typeof XGSW!=="undefined"&&!!XGSW&&typeof EX!=="undefined"&&!!EX.battle;
{const _fb=formBtns;formBtns=function(){if(!xInBattle())return _fb.apply(this,arguments);
  if(!B||B.mode!=="s"||B.formUsed)return "";const m=beAct(B.E.sd[0]);if(!m||m.mh<=0)return "";const base=(m.p0||m.p)[0],X=xgData(),F=FORMS[base]||[];let h="";
  if(X.megaRing){const mg=F.filter(f=>f[1]==="mega"&&f[0]!=="Mega-Rayquaza");mg.forEach(f=>{h+='<button class="frmb mega" data-k="mega:'+esc(f[0])+'">🧬 Megaevolucionar'+(mg.length>1?' ('+esc(f[0].slice(-1))+')':'')+'</button>'})}
  if(X.dmxBand&&xBossFight()&&!m.tera){const gm=F.filter(f=>f[1]==="gmax");h+=gm.length?'<button class="frmb gmax" data-k="gmax:'+esc(gm[0][0])+'">🔴 Gigamax</button>':'<button class="frmb dmax" data-k="dmax">🔴 Dinamax</button>'}
  if((S.bag.crys|0)>0&&typeof supOf==="function")supOf(base).forEach(f=>{h='<button class="frmb sup" data-k="sup:'+esc(f)+'">💠 '+esc(f)+(S.owned[f]>0?'':' 🔓')+' <small>('+(S.bag.crys|0)+' 💎)</small></button>'+h});
  return h}}
// en Exploración no hace falta tener capturada la forma Mega: basta con el Mega-Aro
{const _fd=formDo;formDo=async function(k){if(xInBattle()&&typeof k==="string"){const X=xgData();
    if(/^mega:/.test(k)){if(!X.megaRing)return;const f=k.slice(5),had=S.owned[f];S.owned[f]=1;try{return await _fd.apply(this,arguments)}finally{if(had==null)delete S.owned[f];else S.owned[f]=had}}
    if(/^(dmax|gmax:)/.test(k)&&!(X.dmxBand&&xBossFight()))return}
  return _fd.apply(this,arguments)}}
// la Maximuñequera y el Mega-Aro llegan con las medallas (y se avisa una vez)
setInterval(()=>{try{if(!EX.on||EX.title||EX.cut||EX.dlg||EX.trans||EX.battle||(typeof fcd!=="undefined"&&fcd))return;const X=xgData(),n=xMedals();
  if(n>=1&&!X.dmxBand){X.dmxBand=1;save();snd("lvl");exSay(["📦 ¡Te llega un paquete de la Profesora Vega!","«¡Enhorabuena por tu primera medalla! Te envío una Maximuñequera.»","«Con ella, tus Pokémon pueden dinamaxizarse (o gigamaxizarse) una vez por combate en las zonas de poder: los combates contra líderes de gimnasio, el Alto Mando y el Campeón.»","¡Has conseguido la Maximuñequera!"]);return}
  if(n>=3&&!X.megaRing){X.megaRing=1;save();snd("lvl");exSay(["📦 ¡Otro paquete de la Profesora Vega!","«¡Ya tienes tres medallas! Has demostrado un vínculo muy fuerte con tus Pokémon, así que te envío un Mega-Aro con su Piedra Activadora.»","«Los Pokémon que tengan forma Mega podrán megaevolucionar una vez por combate.»","¡Has conseguido el Mega-Aro!"])}}catch(e){}},2000);
// =====================================================================================
// RENDIRSE ANTE UN ENTRENADOR: ese entrenador deja de detectarte mientras sigas en la misma zona,
// para que puedas alejarte (si quieres la revancha, háblale). Al cambiar de zona vuelve a vigilar.
// =====================================================================================
const XSKIP={m:null,names:[]};
{const _f=finish;finish=async function(res){try{if(res==="lose"&&B&&B.ff&&B.trainer&&typeof EX!=="undefined"&&EX.battle){const m=EX.battle.map||EX.map;
    if(XSKIP.m!==m){XSKIP.m=m;XSKIP.names=[]}if(!XSKIP.names.includes(B.trainer))XSKIP.names.push(B.trainer)}}catch(e){}return _f.apply(this,arguments)}}
const xSkipNpcs=()=>XSKIP.m&&XSKIP.m===EX.map?EX.npcs.filter(n=>XSKIP.names.includes(n.n)):[];
{const _ns=exNpcSight;exNpcSight=function(){const L=xSkipNpcs().filter(n=>!n.beat);if(!L.length)return _ns.apply(this,arguments);L.forEach(n=>{n.beat=true});try{return _ns.apply(this,arguments)}finally{L.forEach(n=>{n.beat=false})}}}
{const _ss=stSight;stSight=function(){const L=xSkipNpcs().filter(n=>n.sight);if(!L.length)return _ss.apply(this,arguments);const s0=L.map(n=>n.sight);L.forEach(n=>{n.sight=0});try{return _ss.apply(this,arguments)}finally{L.forEach((n,i)=>{n.sight=s0[i]})}}}
{const _l=exLoad;exLoad=function(m){if(XSKIP.m&&m!==XSKIP.m){XSKIP.m=null;XSKIP.names=[]}return _l.apply(this,arguments)}}
