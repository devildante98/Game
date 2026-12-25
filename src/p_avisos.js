// =====================================================================================
// AVISOS EN PANTALLA DE LO QUE ESTÁ A PUNTO DE PASAR (9.65)
// · Ventana (una vez por cosa y cuenta):
//   - Sorteos: cuando falta un día o menos para que cierren. A quien no se ha apuntado le invita a apuntarse; a quien ya
//     está apuntado le recuerda cuándo se sortea. Otro aviso cuando falta menos de una hora.
//   - Códigos de regalo: cuando se publica uno nuevo y cuando a uno que no has canjeado le queda un día o menos.
//   - Día de la Comunidad: el día antes y una hora antes. Eventos de temporada: el día antes de empezar y su último día.
//   - Último día del Torneo semanal (y de la Guerra de Gremios, si estás en un gremio) y del pase de temporada.
// · Aviso corto arriba (se puede silenciar en Ajustes › Juego): 10 minutos antes de cada hora feliz y cuando se abre la
//   inscripción de cada partida de Supervivencia.
// Nunca interrumpen: esperan a que acabes el combate o cierres otras ventanas, y salen de uno en uno.
// =====================================================================================
const AV={cd:null,cdAt:0,busy:false,from:Date.now()-7*864e5};
const AV_DAY=864e5,AV_H=36e5;
function avSeen(){S.avSeen=S.avSeen||{};return S.avSeen}
function avMark(k){const s=avSeen(),n=Date.now();s[k]=n;for(const x in s)if(n-s[x]>40*AV_DAY)delete s[x];try{save()}catch(e){}}
const avHas=k=>!!avSeen()[k];
const avHora=t=>new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Madrid"});
const avFecha=t=>new Date(t).toLocaleDateString("es-ES",{timeZone:"Europe/Madrid"});
function avDia(t){const n=AV.now||Date.now();return avFecha(t)===avFecha(n)?"hoy":avFecha(t)===avFecha(n+AV_DAY)?"mañana":"el "+new Date(t).toLocaleDateString("es-ES",{weekday:"long",timeZone:"Europe/Madrid"})}
const avCuando=t=>avDia(t)+" a las "+avHora(t);
function avQueda(ms){ms=Math.max(0,ms);const h=Math.floor(ms/AV_H),m=Math.ceil(ms%AV_H/6e4);return h?h+" h"+(m&&h<6?" "+m+" min":""):m+" min"}
// medianoche de hoy en España (en ms)
function avMid(t){const o=madridParts(t),d=new Date(t);return t-((+o.hour%24)*AV_H+(+o.minute)*6e4)-(d.getSeconds()*1e3+d.getMilliseconds())}
const avLogged=()=>{try{return !!(window.FB&&window.FB.uid&&window.FB.uid())}catch(e){return false}};
const avFree=()=>typeof evpFree==="function"&&evpFree()&&!$("evpM")&&!$("rfAnnM")&&!$("rfWinM")&&!$("rfEdM");

// ---------- lo que toca avisar ahora (en orden de importancia) ----------
function avRaffles(){const out=[];if(typeof RF==="undefined"||!avLogged())return out;const now=Date.now();
  // resultado de cada sorteo para todos (a los ganadores ya les sale su propia ventana para reclamar el premio):
  // a quien se apuntó, «suerte la próxima»; a quien no, una invitación a apuntarse al siguiente (con botón si ya hay otro abierto)
  const me=window.FB.uid();RF.list.filter(r=>r.st==="done"&&r.drawAt&&now-r.drawAt<3*AV_DAY&&Array.isArray(r.wn)&&r.wn.length&&!(Array.isArray(r.win)&&r.win.includes(me))).forEach(r=>{const k="rfw_"+r.id,inn=RF.inn[r.id];if(avHas(k)||inn==null)return;
    const W=r.wn.map(n=>pvClean(n||"Entrenador")),pr=typeof rfPrize==="function"?rfPrize(r):"",many=W.length>1;
    const nx=RF.list.find(x=>x.st==="open"&&x.end>now+6e4&&RF.inn[x.id]===false);
    const tail=inn?"No te ha tocado esta vez, pero gracias por participar. ¡Suerte en el próximo!":
      "Tú no te habías apuntado a este. ¡Que no se te escape el próximo! Apuntarse es gratis y solo participa quien se apunta."+(nx?" Ya hay otro abierto: «"+(nx.tt||"Sorteo")+"».":" Te avisaremos en cuanto haya otro.");
    out.push({k,cls:"rf",ic:"🏆",kind:"🎉 RESULTADO DEL SORTEO",t:(many?"¡Ya tenemos ganadores":"¡Ya tenemos ganador")+" de «"+(r.tt||"Sorteo")+"»!",
      d:(many?"Los ganadores son: ":"Le ha tocado a: ")+W.join(", ")+". Premio: "+pr+". ¡Enhorabuena! "+tail,
      when:"Sorteado "+avCuando(r.drawAt),goT:nx?"🎟️ Apuntarme al siguiente":"Ver sorteos",go:nx?()=>avJoin(nx.id):()=>hubOpen("mas","rafP")})});
  RF.list.filter(r=>r.st==="open"&&r.end>now).forEach(r=>{const left=r.end-now,inn=RF.inn[r.id];if(inn==null||left>AV_DAY)return;
    const last=left<=AV_H,k=(last?"rf1_":"rf24_")+r.id;if(avHas(k))return;
    const pr=typeof rfPrize==="function"?rfPrize(r):"",tt="«"+(r.tt||"Sorteo")+"»";
    out.push({k,also:last?["rf24_"+r.id]:[],cls:"rf",ic:inn?"🎟️":"⏰",kind:inn?"🎉 RECORDATORIO DEL SORTEO":"🎉 ¡ÚLTIMA OPORTUNIDAD!",
      t:inn?(last?"¡Falta menos de una hora para el sorteo!":"¡Ya queda poco para el sorteo!"):(last?"¡Menos de una hora para apuntarte!":"¡Último día para apuntarte al sorteo!"),
      d:inn?"Ya estás apuntado a "+tt+". Premio: "+pr+". Cuando cierre se sortea entre todos los apuntados: si te toca, te saldrá un aviso para reclamarlo.":
        tt+": "+pr+". Solo participa quien se apunta, y es gratis. ¡No te quedes fuera!",
      when:"Cierra "+avCuando(r.end)+" (quedan "+avQueda(left)+")",
      goT:inn?"Ver sorteos":"🎟️ ¡Apuntarme!",go:inn?()=>hubOpen("mas","rafP"):()=>avJoin(r.id)})});
  return out}
async function avJoin(id){try{await window.FB.rfJoin(id,pvClean(pvNick()));RF.inn[id]=true;snd("ui");toast("🎟️ ¡Te has apuntado al sorteo! Mucha suerte.");try{rfRefresh()}catch(e){}}
  catch(x){toast("No te has podido apuntar ("+((x&&x.code)||"error")+"). Puede que ya haya cerrado.")}}
function avCodes(){const out=[];if(!AV.cd||!avLogged())return out;const now=Date.now(),mine=S.codes||{};
  AV.cd.forEach(c=>{if(c.on===false||mine[c.id]||(c.until&&c.until<=now)||(c.max&&(c.n||0)>=c.max))return;
    const pr=typeof codePrizeTxt==="function"?codePrizeTxt({t:c.t,it:c.it,mon:c.mon,sh:c.sh}):"",soon=c.until&&c.until-now<=AV_DAY;
    const go=()=>{try{hubOpen(HUBP.codeP||"mas","codeP")}catch(e){}setTimeout(()=>{const i=$("codeIn");if(i&&typeof codeRedeem==="function"){i.value=c.id;codeRedeem()}},450)};
    const uses=c.max?" Quedan "+Math.max(0,c.max-(c.n||0))+" de "+c.max+" usos: ¡corre!":"";
    if(soon&&!avHas("cdx_"+c.id))out.push({k:"cdx_"+c.id,also:["cdn_"+c.id],cls:"cd",ic:"⌛",kind:"🎁 CÓDIGO DE REGALO",t:"¡El código "+c.id+" caduca pronto!",d:"Todavía no lo has canjeado. Premio: "+pr+"."+uses,when:"Caduca "+avCuando(c.until)+" (quedan "+avQueda(c.until-now)+")",goT:"🎁 Canjear ahora",go});
    else if(!soon&&(+c.at||0)>now-7*AV_DAY&&!avHas("cdn_"+c.id))out.push({k:"cdn_"+c.id,cls:"cd",ic:"🎁",kind:"🎁 ¡NUEVO CÓDIGO DE REGALO!",t:c.id,d:"Premio: "+pr+". Cada cuenta lo puede canjear una vez."+uses,when:c.until?"Válido hasta "+avCuando(c.until):"",goT:"🎁 Canjear ahora",go})});
  return out}
function avCommunity(now){const out=[];if(typeof hhSlots!=="function")return out;now=now||Date.now();
  hhSlots(1).filter(s=>s.k==="cd"&&s.a>now&&s.a-now<=AV_DAY).forEach(s=>{const left=s.a-now,last=left<=AV_H,k=(last?"cd1_":"cd24_")+s.a;if(avHas(k))return;const i=hhInfo(s),n=s.mon?s.mon[0]:"";
    out.push({k,also:last?["cd24_"+s.a]:[],cls:"cd",ic:s.mon?ico(s.mon,96):"🎉",kind:"🎉 DÍA DE LA COMUNIDAD",t:last?"¡En menos de una hora empieza el Día de la Comunidad de "+n+"!":"Día de la Comunidad de "+n+" "+avDia(s.a),
      d:i[1],when:"De "+avHora(s.a)+" a "+avHora(s.b)+", "+avDia(s.a)+" (empieza en "+avQueda(left)+")",goT:"📅 Ver calendario",go:()=>hubOpen("act","calP")})});
  return out}
function avSeasonOn(t){if(typeof EVENTS==="undefined")return null;const o=madridParts(t),v=(+o.month)*100+(+o.day);return EVENTS.find(e=>{const a=e.a[0]*100+e.a[1],b=e.b[0]*100+e.b[1];return a<=b?v>=a&&v<=b:(v>=a||v<=b)})||null}
function avSeason(now){const out=[];now=now||Date.now();const cur=avSeasonOn(now),nx=avSeasonOn(now+AV_DAY),y=madridParts(now).year,tp=e=>(e.t||[]).map(t=>(EM[t]||"")+" "+(TIPO[t]||t)).join(" y ");
  const mid=avMid(now)+AV_DAY;
  if(nx&&nx!==cur&&!avHas("evs_"+nx.n+y))out.push({k:"evs_"+nx.n+y,cls:"ev",ic:(nx.n.match(/^\S+/)||["🎊"])[0],kind:"🎊 EVENTO DE TEMPORADA",t:"Mañana empieza el evento de "+nx.n.replace(/^\S+\s*/,""),
    d:"Durante el evento salen más Pokémon de tipo "+tp(nx)+" en las tiradas y en los combates.",when:"Empieza a las 00:00 (dentro de "+avQueda(mid-now)+")",goT:"📅 Ver calendario",go:()=>hubOpen("act","calP")});
  if(cur&&nx!==cur&&!avHas("eve_"+cur.n+y))out.push({k:"eve_"+cur.n+y,cls:"ev",ic:(cur.n.match(/^\S+/)||["🎊"])[0],kind:"🎊 EVENTO DE TEMPORADA",t:"¡Último día del evento de "+cur.n.replace(/^\S+\s*/,"")+"!",
    d:"Aprovecha hoy: salen más Pokémon de tipo "+tp(cur)+" en las tiradas y en los combates.",when:"Termina a las 23:59 (quedan "+avQueda(mid-now)+")",goT:"🎰 Ir al Gacha",go:()=>{if(typeof gmOpen==="function"&&gmOn())gmOpen("stage")}});
  return out}
function avWeek(){const out=[];if(typeof tourEndsIn!=="function")return out;const now=Date.now(),left=tourEndsIn();if(left<=0||left>AV_DAY)return out;const w=tourWeek(),k="tour_"+w;if(avHas(k))return out;
  const g=typeof tourGameOf==="function"?tourGameOf(w):null,gg=typeof GS!=="undefined"&&GS&&GS.gid;
  out.push({k,cls:"tour",ic:"🏆",kind:"🏆 ÚLTIMO DÍA DE LA SEMANA",t:"¡Último día del Torneo semanal"+(gg?" y de la Guerra de Gremios":"")+"!",
    d:"Mejora tu marca en el torneo"+(g?" ("+g.n+")":"")+" antes de que se repartan los premios"+(gg?". Y usa tus ataques de hoy en la Guerra: ¡cada territorio cuenta para tu gremio!":"."),
    when:"Termina "+avCuando(now+left)+" (quedan "+avQueda(left)+")",goT:gg?"⚔️ Ir a la Guerra":"🏆 Ir al torneo",go:gg?()=>hubOpen("soc","ggP"):()=>hubOpen("mg","mgP")});return out}
function avPass(t){const out=[];const now=new Date(t||Date.now()),e=new Date(now.getFullYear(),now.getMonth()+1,1).getTime(),left=e-now.getTime(),k="pass_"+now.getFullYear()+"_"+now.getMonth();
  if(left>0&&left<=AV_DAY&&!avHas(k)&&typeof HUBP!=="undefined"&&HUBP.passP)out.push({k,cls:"pass",ic:"🎫",kind:"🎫 PASE DE TEMPORADA",t:"¡Último día del pase de temporada!",
    d:"Reclama los premios que te falten antes de que empiece la temporada nueva: después ya no se pueden recoger.",when:"Termina esta noche, a las 23:59 (quedan "+avQueda(left)+")",goT:"🎫 Ver el pase",go:()=>hubOpen("prg","passP")});
  return out}
function avNext(){for(const f of [avRaffles,avCodes,avCommunity,avSeason,avWeek,avPass]){try{const L=f();if(L.length)return L[0]}catch(e){}}return null}

// ---------- avisos cortos (arriba, sin parar el juego) ----------
function avMini(o){if(typeof O!=="undefined"&&O.avQuiet)return;let b=$("avMini");if(b)b.remove();b=document.createElement("div");b.id="avMini";b.setAttribute("role","status");
  b.innerHTML='<span class="avmi">'+o.ic+'</span><span class="avmt">'+esc(o.t)+'</span>'+(o.go?'<button type="button" class="red mini" data-avm="go">'+esc(o.goT)+'</button>':'')+'<button type="button" class="avmx" data-avm="x" aria-label="Cerrar">✕</button>';
  document.body.appendChild(b);try{snd("ui")}catch(e){}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-avm]");if(!x)return;b.remove();if(x.dataset.avm==="go")try{o.go()}catch(y){}});
  setTimeout(()=>{if(b.isConnected)b.remove()},15000)}
function avMiniNext(now){now=now||Date.now();
  try{const s=hhSlots(1).find(s=>s.k!=="cd"&&s.a>now&&s.a-now<=10*6e4&&!avHas("hh_"+s.a));if(s){const i=hhInfo(s);return{k:"hh_"+s.a,ic:"⏰",t:"En "+avQueda(s.a-now)+" empieza la hora feliz: "+i[0].replace(/^\S+\s*/,"")+" ("+avHora(s.a)+"–"+avHora(s.b)+")",goT:"Ver",go:()=>hubOpen("act","hhP")}}}catch(e){}
  try{if(typeof HUBP!=="undefined"&&HUBP.svP){const m=avMid(now);for(const d of [0,1])for(const h of [13,17,20,22]){const st=m+d*AV_DAY+h*AV_H,op=st-30*6e4;
    if(now>=op&&now<op+5*6e4&&!avHas("sv_"+st))return{k:"sv_"+st,ic:"👑",t:"¡Ya te puedes apuntar a la Supervivencia de las "+avHora(st)+"! Empieza en "+avQueda(st-now)+".",goT:"Apuntarme",go:()=>hubOpen("onl","svP")}}}}catch(e){}
  return null}

// ---------- códigos nuevos: solo se piden los publicados después del último visto (casi siempre, 0 documentos) ----------
async function avCodeLoad(){if(AV.busy||!avLogged()||!(window.FB&&window.FB.codePubSince))return;if(AV.cd&&Date.now()-AV.cdAt<5*6e4)return;AV.busy=true;
  try{const L=await window.FB.codePubSince(AV.from);AV.cdAt=Date.now();
    const keep=(AV.cd||[]).filter(c=>!L.some(x=>x.id===c.id));AV.cd=keep.concat(L);if(L.length)AV.from=Math.max(AV.from,...L.map(c=>+c.at||0));
    // los que ya conocías (por la lista pública) también cuentan para el aviso de «caduca pronto»
    if(typeof CPUB!=="undefined"&&CPUB.L)CPUB.L.forEach(c=>{if(!AV.cd.some(x=>x.id===c.id))AV.cd.push(c)})}catch(e){AV.cdAt=Date.now();if(!AV.cd)AV.cd=[]}finally{AV.busy=false}}
// la primera vez que entras con una cuenta, también se mira la lista de códigos activos para avisar de los que caducan pronto
setTimeout(()=>{try{if(avLogged()&&typeof codePubLoad==="function")codePubLoad()}catch(e){}},20000);

function avTick(){try{if(typeof S==="undefined"||!S)return;
  if(avFree()){const o=avNext();if(o){avMark(o.k);(o.also||[]).forEach(avMark);evpShow(o);return}}
  if(!$("avMini")&&!(typeof fcd!=="undefined"&&fcd)){const m=avMiniNext();if(m){avMark(m.k);avMini(m)}}}catch(e){}}
setTimeout(()=>{avCodeLoad();setInterval(avTick,15000);setInterval(avCodeLoad,60000)},25000);

// ---------- Ajustes › Juego: silenciar los avisos cortos ----------
setInterval(()=>{const op=$("optp"),ref=op&&op.querySelector('[data-o="lite"]');if(!ref||op.querySelector('[data-o="avQuiet"]'))return;
  ref.closest("label").insertAdjacentHTML("afterend",'<label><input type="checkbox" data-o="avQuiet"> Silenciar los avisos cortos (horas felices e inscripción de la Supervivencia)</label>');
  const c=op.querySelector('[data-o="avQuiet"]');if(c)c.checked=!!O.avQuiet},3000);
