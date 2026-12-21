// =====================================================================================
// (9.57) BUZÓN: envía objetos de tu Mochila a otro jugador escribiendo su apodo (solo objetos: ni Pokémon ni tickets).
// El paquete le llega a su buzón (Social → 📬 Buzón) y lo recoge cuando quiera. Si no lo recoge en 7 días, vuelve solo
// a quien lo envió. Todo lo hace el servidor (_server/buzon.js): quita los objetos, crea el paquete, lo entrega o lo
// devuelve, así que no se pueden duplicar ni inventar objetos. Aquí solo se enseña y se aplica lo mismo que guardó él.
// =====================================================================================
const BZ_DIAS=7,BZ_DIA=10,BZ_TIPOS=8,BZ_MAX=999;
const BZ={in:[],out:[],sel:{},q:"",nick:"",busy:false,unsub:null,seen:null,outAt:0,watchUid:""};
const BZ_TXT={"bz-limite":"Hoy ya has enviado "+BZ_DIA+" paquetes. ¡Vuelve mañana!","bz-nuevo":"Tu cuenta tiene que tener al menos 1 día para poder enviar paquetes.",
  "bz-nick":"Escribe el apodo de quien va a recibir el paquete.","bz-no-existe":"No hay ningún jugador con ese apodo.","bz-tu-mismo":"No puedes enviarte un paquete a ti.",
  "bz-objetos":"Elige entre 1 y "+BZ_TIPOS+" objetos distintos (máximo "+BZ_MAX+" de cada uno).",
  "bz-faltan":"No tienes tantos objetos guardados. Si acabas de conseguirlos, espera a que se guarde la partida (☁️) y vuelve a intentarlo.",
  "bz-caducado":"Ese paquete ha caducado y vuelve a quien lo envió.","bz-nada":"Ese paquete ya no está (lo han recogido, cancelado o devuelto)."};
const bzOn=()=>typeof srvOn==="function"&&srvOn()&&!!(window.FB&&window.FB.bzIn);
// la Mochila de tu partida normal (aunque estés en la Exploración)
const bzBag=()=>{const sw=typeof XGSW!=="undefined"&&XGSW?XGSW:null;return (sw?sw.bag:S.bag)||{}};
const bzName=k=>{try{return IN(k)}catch(e){return k}};
const bzIt=it=>Object.keys(it||{}).map(k=>'<span class="bzit" title="'+esc(bzName(k))+'">'+(typeof itemIco==="function"?itemIco(k,26):"")+'<b>'+esc(bzName(k))+'</b> ×'+(it[k]|0)+'</span>').join("");
const bzTxtIt=it=>Object.keys(it||{}).map(k=>bzName(k)+" ×"+(it[k]|0)).join(", ");
const bzLeft=exp=>{const ms=exp-(window.srvNow?window.srvNow():Date.now());if(ms<=0)return "caducado";const d=Math.floor(ms/864e5),h=Math.ceil(ms%864e5/36e5);return d>0?d+" d "+(h<24?h+" h":""):h+" h"};
const bzLive=()=>{const t=window.srvNow?window.srvNow():Date.now();return BZ.in.filter(x=>x.exp>t)};
// aplica en tu partida lo mismo que ha hecho el servidor (en la Mochila normal, aunque estés en la Exploración)
function bzApply(o,sign){
  const xg=typeof XGSW!=="undefined"&&XGSW&&typeof xgOut==="function";if(xg)xgOut();
  try{S.bag=S.bag||{};for(const k in o.it||{})S.bag[k]=(S.bag[k]||0)+sign*(o.it[k]|0)}
  finally{if(xg&&typeof xgIn==="function")xgIn()}
  save();try{render()}catch(e){}
}
function bzAct(ac){return window.srvAccion({k:"buzon",...ac},srvJ,r=>{const o=r.buzon;if(!o)return;bzApply(o,o.op==="env"?-1:1)})}
const bzErr=r=>(r&&BZ_TXT[r.why])||srvErr(r);

// ---- escuchar lo que te llega y devolver solo lo caducado que enviaste ----
function bzWatch(){
  if(!bzOn())return;const u=window.FB.uid();if(BZ.watchUid===u)return;
  if(BZ.unsub){try{BZ.unsub()}catch(e){}}BZ.unsub=null;BZ.watchUid=u;BZ.seen=null;
  const un=window.FB.bzIn(l=>{
    BZ.in=l.sort((a,b)=>b.at-a.at);
    const ids=new Set(l.map(x=>x.id));
    if(BZ.seen){const nw=l.filter(x=>!BZ.seen.has(x.id));if(nw.length){snd("lvl");toast("📬 ¡Te ha llegado "+(nw.length>1?nw.length+" paquetes":"un paquete de "+pvClean(nw[0].dn))+"! Recógelo en Social → 📬 Buzón.")}}
    BZ.seen=ids;
    try{if($("bzP")&&$("bzP").closest("#hubB"))bzUI()}catch(e){}
    try{if(typeof tabBadgeUI==="function")tabBadgeUI()}catch(e){}
  });
  if(BZ.watchUid===u)BZ.unsub=un;else try{un()}catch(e){}
  bzReturn();
}
async function bzLoadOut(){if(!bzOn())return BZ.out;try{BZ.out=(await window.FB.bzOut()).sort((a,b)=>b.at-a.at);BZ.outAt=Date.now()}catch(e){}return BZ.out}
// los paquetes tuyos que nadie ha recogido en 7 días vuelven a tu Mochila
async function bzReturn(){
  if(!bzOn()||BZ.busy)return;await bzLoadOut();
  const t=window.srvNow?window.srvNow():Date.now(),old=BZ.out.filter(x=>x.exp<t);if(!old.length)return;
  BZ.busy=true;
  try{const r=await bzAct({op:"vol",ids:old.slice(0,20).map(x=>x.id)});
    if(r&&r.ok&&r.buzon){const o=r.buzon;BZ.out=BZ.out.filter(x=>!o.l.some(y=>y.id===x.id));
      toast("📬 "+(o.l.length>1?o.l.length+" paquetes que enviaste no se han recogido":"Tu paquete para "+pvClean(o.l[0].pn)+" no se ha recogido")+" en "+BZ_DIAS+" días: vuelven a tu Mochila ("+bzTxtIt(o.it)+").")}}
  catch(e){}finally{BZ.busy=false;try{if($("bzP")&&$("bzP").closest("#hubB"))bzUI()}catch(e){}}
}
setInterval(()=>{try{bzWatch()}catch(e){}},5000);
setInterval(()=>{try{bzReturn()}catch(e){}},15*60*1000);

// ---- pantalla ----
function bzUI(fresh){
  const box=$("bzPB");if(!box)return;
  if(!bzOn()){box.innerHTML='<p class="mut">Inicia sesión con tu cuenta para usar el buzón.</p>';return}
  bzWatch();
  if(fresh&&Date.now()-BZ.outAt>20000)bzLoadOut().then(()=>bzUI());
  const live=bzLive(),bag=bzBag(),q=nrm(BZ.q||"");
  const keys=Object.keys(bag).filter(k=>(bag[k]|0)>0&&(!q||nrm(bzName(k)).includes(q))).sort((a,b)=>bzName(a).localeCompare(bzName(b),"es"));
  for(const k in BZ.sel)if(!((bag[k]|0)>0))delete BZ.sel[k];
  const nSel=Object.keys(BZ.sel).length;
  box.innerHTML=
    '<h3 class="bzh">📥 Recibidos'+(live.length?' <i class="bzn">'+live.length+'</i>':'')+'</h3>'+
    (live.length?(live.length>1?'<button type="button" class="red" data-bz="all"'+(BZ.busy?' disabled':'')+'>📥 Recogerlo todo</button>':'')+
      '<div class="bzl">'+live.map(x=>'<div class="bzc"><div class="bzct"><b>De '+esc(pvClean(x.dn))+'</b><small class="mut">⏳ '+bzLeft(x.exp)+'</small></div><div class="bzits">'+bzIt(x.it)+'</div><button type="button" data-bz="rec" data-id="'+esc(x.id)+'"'+(BZ.busy?' disabled':'')+'>📥 Recoger</button></div>').join("")+'</div>'
      :'<p class="mut">No tienes paquetes. Cuando alguien te envíe objetos, aparecerán aquí.</p>')+
    '<h3 class="bzh">📤 Enviar un paquete</h3>'+
    '<input id="bzNick" class="wchq" maxlength="16" placeholder="Apodo de quien lo recibe" aria-label="Apodo de quien recibe el paquete" value="'+esc(BZ.nick)+'">'+
    '<input id="bzQ" class="wchq" placeholder="🔎 Buscar objeto…" aria-label="Buscar objeto" value="'+esc(BZ.q)+'">'+
    '<div class="bzpick">'+(keys.length?keys.map(k=>{const v=BZ.sel[k]|0;return '<label class="bzrow'+(v?' on':'')+'"><span class="bzii">'+(typeof itemIco==="function"?itemIco(k,32):"")+'</span><span class="bzin"><b>'+esc(bzName(k))+'</b><small class="mut">Tienes ×'+(bag[k]|0)+'</small></span><input type="number" min="0" max="'+Math.min(BZ_MAX,bag[k]|0)+'" value="'+v+'" data-bzq="'+esc(k)+'" aria-label="Cantidad de '+esc(bzName(k))+'"></label>'}).join(""):'<p class="mut">'+(q?'Ningún objeto con ese nombre.':'Tu Mochila está vacía.')+'</p>')+'</div>'+
    '<div class="bzsend"><small class="mut">'+(nSel?'En el paquete: '+esc(bzTxtIt(BZ.sel)):'Elige la cantidad de cada objeto (hasta '+BZ_TIPOS+' distintos).')+'</small><button type="button" class="red" data-bz="env"'+(BZ.busy||!nSel?' disabled':'')+'>📤 Enviar</button></div>'+
    '<h3 class="bzh">📦 Enviados sin recoger</h3>'+
    (BZ.out.length?'<div class="bzl">'+BZ.out.map(x=>'<div class="bzc"><div class="bzct"><b>Para '+esc(pvClean(x.pn))+'</b><small class="mut">⏳ '+bzLeft(x.exp)+'</small></div><div class="bzits">'+bzIt(x.it)+'</div><button type="button" class="alt" data-bz="can" data-id="'+esc(x.id)+'"'+(BZ.busy?' disabled':'')+'>↩️ Cancelar</button></div>').join("")+'</div>'
      :'<p class="mut">No tienes paquetes pendientes de recoger.</p>')+
    '<p class="mut bznote">📌 Solo se pueden enviar objetos (ni Pokémon ni tickets). Si no se recoge en '+BZ_DIAS+' días, el paquete vuelve solo a quien lo envió. Puedes enviar '+BZ_DIA+' paquetes al día.</p>';
}
document.addEventListener("input",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#bzP"))return;
  if(t.id==="bzNick"){BZ.nick=t.value;return}
  if(t.id==="bzQ"){BZ.q=t.value;const p=t.selectionStart;bzUI();const n=$("bzQ");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}return}
  const k=t.dataset&&t.dataset.bzq;if(k==null)return;const bag=bzBag();let v=Math.max(0,Math.min(BZ_MAX,bag[k]|0,Math.floor(+t.value)||0));
  if(v&&!BZ.sel[k]&&Object.keys(BZ.sel).length>=BZ_TIPOS){v=0;t.value=0;toast("Un paquete lleva como mucho "+BZ_TIPOS+" objetos distintos.")}
  if(v)BZ.sel[k]=v;else delete BZ.sel[k];
  const row=t.closest(".bzrow");if(row)row.classList.toggle("on",!!v);
  const n=Object.keys(BZ.sel).length,s=$("bzP").querySelector(".bzsend");if(s){s.querySelector("small").textContent=n?"En el paquete: "+bzTxtIt(BZ.sel):"Elige la cantidad de cada objeto (hasta "+BZ_TIPOS+" distintos).";s.querySelector("button").disabled=BZ.busy||!n}});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("#bzP [data-bz]");if(!b||b.disabled||BZ.busy)return;
  if(!bzOn()){toast("Inicia sesión con tu cuenta para usar el buzón.");return}
  if(typeof fcd!=="undefined"&&fcd){toast("Termina el combate primero.");return}
  const a=b.dataset.bz;
  if(a==="env"){
    const nick=String(BZ.nick||"").trim(),it=Object.assign({},BZ.sel);
    if(!nick){toast(BZ_TXT["bz-nick"]);try{$("bzNick").focus()}catch(x){}return}
    if(!Object.keys(it).length){toast(BZ_TXT["bz-objetos"]);return}
    if(pvClean(nick).toLowerCase()===pvClean(S.nick||"").toLowerCase()){toast(BZ_TXT["bz-tu-mismo"]);return}
    if(!await askOk("¿Enviar a "+pvClean(nick)+" este paquete? "+bzTxtIt(it)+". Si no lo recoge en "+BZ_DIAS+" días, volverá a tu Mochila.",{yes:"📤 Enviar"}))return;
    BZ.busy=true;bzUI();
    try{if(window.cloudFlush)await window.cloudFlush(true)}catch(x){}
    try{const r=await bzAct({op:"env",nick:nick,it:it});
      if(r&&r.ok&&r.buzon){const o=r.buzon;BZ.sel={};BZ.out.unshift({id:o.id,pn:o.pn,it:o.it,exp:o.exp,at:Date.now()});snd("throw");toast("📤 Paquete enviado a "+pvClean(o.pn)+". Hoy te quedan "+Math.max(0,o.max-o.n)+" envíos.")}
      else{const m=bzErr(r);if(m)toast(m)}}
    catch(x){toast(SRV_RED)}finally{BZ.busy=false;bzUI()}
    return}
  if(a==="rec"||a==="all"){
    const t=window.srvNow?window.srvNow():Date.now(),ids=a==="all"?bzLive().slice(0,20).map(x=>x.id):[b.dataset.id];
    BZ.busy=true;bzUI();
    try{const r=await bzAct({op:"rec",ids:ids});
      if(r&&r.ok&&r.buzon){const o=r.buzon;BZ.in=BZ.in.filter(x=>!o.l.some(y=>y.id===x.id));snd("lvl");toast("📥 Has recogido: "+bzTxtIt(o.it)+".")}
      else{const m=bzErr(r);if(m)toast(m)}}
    catch(x){toast(SRV_RED)}finally{BZ.busy=false;bzUI()}
    return}
  if(a==="can"){
    const x=BZ.out.find(y=>y.id===b.dataset.id);if(!x)return;
    if(!await askOk("¿Cancelar el paquete para "+pvClean(x.pn)+"? Los objetos vuelven a tu Mochila."))return;
    BZ.busy=true;bzUI();
    try{const r=await bzAct({op:"vol",ids:[x.id],c:1});
      if(r&&r.ok&&r.buzon){const o=r.buzon;BZ.out=BZ.out.filter(y=>!o.l.some(z=>z.id===y.id));toast("↩️ Paquete cancelado: "+bzTxtIt(o.it)+" vuelve a tu Mochila.")}
      else{const m=bzErr(r);if(m)toast(m);if(r&&r.why==="bz-nada")BZ.out=BZ.out.filter(y=>y.id!==x.id)}}
    catch(y){toast(SRV_RED)}finally{BZ.busy=false;bzUI()}
  }});
// pestaña en Social (después de Amigos) y avisos
v8Tab("soc","bzP","📬 Buzón","📬 Buzón","Envía objetos de tu Mochila a otros jugadores con su apodo. Les llegan aquí, a su buzón, y si no los recogen en "+BZ_DIAS+" días vuelven a ti.",()=>bzUI(true));
{const g=HUB.find(x=>x.k==="soc");if(g){g.d="Amigos, buzón, chat, intercambios y gremio";const i=g.tabs.findIndex(t=>t[0]==="bzP"),j=g.tabs.findIndex(t=>t[0]==="frP");if(i>=0&&j>=0&&i!==j+1){const t=g.tabs.splice(i,1)[0];g.tabs.splice(g.tabs.findIndex(t=>t[0]==="frP")+1,0,t)}}}
{const _tb=tabBadges;tabBadges=function(){const o=_tb.apply(this,arguments);try{const n=bzLive().length;if(n)o.bzP=n}catch(e){}return o}}
{const _hb=hubBadges;hubBadges=function(){const o=_hb.apply(this,arguments);try{const n=bzLive().length;if(n)o.soc=(typeof o.soc==="number"?o.soc:0)+n}catch(e){}return o}}
