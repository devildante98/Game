// =====================================================================================
// VERSIÓN 8.0 (1/4): utilidades comunes, Diario del entrenador, Pokémon del día, Aspectos para la Poké Ball y
// Especialidades de entrenador.
// =====================================================================================
// ---------- utilidades comunes de la 8.0 ----------
// fecha y hora de España (igual para todos los jugadores)
let V8MF=null;
function v8Mad(t){const o={};(V8MF||(V8MF=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",weekday:"short",hour12:false}))).formatToParts(new Date(t==null?Date.now():t)).forEach(x=>o[x.type]=x.value);
  return{y:+o.year,m:+o.month,d:+o.day,h:(+o.hour)%24,mi:+o.minute,wd:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(o.weekday),day:o.year+"-"+o.month+"-"+o.day}}
const v8Day=t=>v8Mad(t).day;
// número aleatorio a partir de un texto (el mismo para todos con el mismo texto)
function v8Rng(str){let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}let a=h>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// grupo del menú principal (si no existe, se crea después de «after»)
function v8Group(k,n,ic,c,d,after){if(!HUB.some(g=>g.k===k)){const i=HUB.findIndex(g=>g.k===after);HUB.splice(i<0?HUB.length-1:i+1,0,{k,n,ic,c,d,tabs:[]})}return HUB.find(g=>g.k===k)}
function v8Tab(gk,id,label,title,intro,fn,pos){nxPanel(id,title,intro);const g=HUB.find(x=>x.k===gk);if(g&&!g.tabs.some(t=>t[0]===id)){if(pos!=null)g.tabs.splice(pos,0,[id,label]);else g.tabs.push([id,label])}HUBP[id]=gk;HUBR[id]=fn}
// premio en tickets que crece con tu pueblo: lo mayor entre un mínimo y unas horas de tu producción
const v8Tk=(h,min)=>Math.max(min||0,prodH(h));
const v8Nick=()=>{try{return pvClean(pvNick())}catch(e){return "Entrenador"}};
const v8Uid=()=>{try{return(window.FB&&window.FB.uid&&window.FB.uid())||""}catch(e){return ""}};
async function v8Copy(txt){try{await navigator.clipboard.writeText(txt);toast("📋 Copiado. ¡Pégalo en Discord o en el chat!");return true}catch(e){try{const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();toast("📋 Copiado.");return true}catch(x){toast("No se ha podido copiar");return false}}}
// combates de las funciones nuevas: startBattle({..., v8:{done:async res=>{}}}) llama a done al terminar
let V8B=null;
{const _sb=startBattle;startBattle=function(cfg){V8B=cfg&&cfg.v8?cfg.v8:null;const r=_sb.apply(this,arguments);if(V8B&&!fcd)V8B=null;return r}}
{const _ab=afterBattle;afterBattle=async function(res){const v=V8B;V8B=null;const r=await _ab.apply(this,arguments);if(v&&v.done)try{await v.done(res)}catch(e){console.error(e)}return r}}
// contadores de sucesos (capturas, victorias, minijuegos…) para las especialidades y las investigaciones
const v8C=()=>S.v8c||(S.v8c={});
{const _q=qEv;qEv=function(ev,n){const r=_q.apply(this,arguments);try{if(typeof S!=="undefined"&&S&&typeof ev==="string"&&/^[a-z_]{1,12}$/.test(ev)){const c=v8C();c[ev]=(c[ev]||0)+Math.max(1,Math.min(1000,(n|0)||1))}}catch(e){}return r}}
const V8RAR={C:1,R:2,E:3,M:4,L:5},v8Stars=r=>"★".repeat(V8RAR[r]||1);
// solo especies «normales»: sin megas, gigamax ni formas (las formas llevan delante el nombre de la especie: «Darmanitan Modo Daruma»)
const v8Base=p=>{if(!p||p[2]==="M")return false;const n=p[0];if(/Mega-|Gigamax|Dinamax|Primigenio|Eternamax|\(/.test(n))return false;return !(n.includes(" ")&&PM[n.split(" ")[0]])};

// grupo nuevo «Retos» en el menú
v8Group("ret","Retos","🎯","#e2573b","Pokémon del día, retos semanales, rival e investigaciones","act");

// ================= DIARIO DEL ENTRENADOR =================
// Se apuntan solos los grandes momentos (comparando la partida cada pocos segundos, así no se escapa ninguno) y otras
// funciones añaden los suyos con diaryAdd(). Se guardan los 150 más recientes (para que la partida no crezca demasiado).
const DIA_MAX=150;
function diaryAdd(ic,txt,n,sh,k){S.dia=Array.isArray(S.dia)?S.dia:[];S.dia.push({t:Date.now(),ic:String(ic||"📔").slice(0,4),x:String(txt||"").slice(0,160),n:n&&PM[n]?n:undefined,sh:sh?1:undefined,k:k||"o"});
  if(S.dia.length>DIA_MAX)S.dia.splice(0,S.dia.length-DIA_MAX);try{save()}catch(e){}if(nxOpen("diaP"))diaUI()}
function diaSnap(){const sh=Object.keys(S.shiny||{}).filter(n=>S.shiny[n]>0),own=Object.keys(S.owned||{}).filter(n=>S.owned[n]>0&&PM[n]);
  return{sh,leg:own.filter(n=>PM[n][2]==="L"),mf:own.filter(n=>PM[n][2]==="M"),dex:own.length,med:medCount(),lg:Object.values(S.lgDone||{}).reduce((a,b)=>a+(b|0),0),prs:S.prs|0,tw:(S.tw||{}).best|0,cr:(S.trophies||[]).length,pvw:(S.pvp||{}).w|0}}
function diaTick(){if(typeof S==="undefined"||!S||!S.owned)return;const now=diaSnap(),B0=S.diaB;
  if(!B0){S.diaB=now;if(!Array.isArray(S.dia)||!S.dia.length)diaryAdd("📔","Empiezas tu diario de entrenador. ¡A partir de hoy se apuntarán aquí tus grandes momentos!",null,0,"o");return}
  let ch=false;const add=(a,b,c,d,e)=>{diaryAdd(a,b,c,d,e);ch=true};
  const newSh=now.sh.filter(n=>!B0.sh.includes(n));if(newSh.length&&!B0.sh.length)add("✨","¡Tu primer Pokémon variocolor: "+newSh[0]+"!",newSh[0],1,"pk");
  newSh.filter(n=>/[LM]/.test(PM[n][2])).slice(0,3).forEach(n=>add("🌟","¡"+n+" variocolor! Un "+(PM[n][2]==="L"?"legendario":"Pokémon de forma especial")+" brillante para tu colección.",n,1,"pk"));
  const newL=now.leg.filter(n=>!B0.leg.includes(n));if(newL.length&&!B0.leg.length)add("👑","¡Tu primer legendario: "+newL[0]+"!",newL[0],0,"pk");else newL.slice(0,3).forEach(n=>add("👑","Ha llegado un nuevo legendario a tu equipo: "+n+".",n,0,"pk"));
  const newM=now.mf.filter(n=>!B0.mf.includes(n));if(newM.length&&!B0.mf.length)add("💠","¡Tu primera forma especial: "+newM[0]+"!",newM[0],0,"pk");
  [50,100,150,250,400,600,800,1000,1200].forEach(m=>{if(B0.dex<m&&now.dex>=m)add("📚","¡"+m+" Pokémon distintos en tu Pokédex!",null,0,"lg")});
  if(now.med>B0.med)add("🏅","¡Has conseguido tu medalla número "+now.med+"!",null,0,"cb");
  if(now.lg>B0.lg)add("🏆",B0.lg?"¡Has vuelto a ganar la Liga Pokémon! ("+now.lg+" veces)":"¡Has ganado la Liga Pokémon por primera vez! Ya estás en el Salón de la Fama.",null,0,"cb");
  if(now.prs>B0.prs)add("🌟","Has subido a Prestigio "+now.prs+". ¡Una nueva aventura empieza!",null,0,"lg");
  [10,25,50,100].forEach(m=>{if(B0.tw<m&&now.tw>=m)add("🗼",m+" victorias seguidas en la Torre Batalla.",null,0,"cb")});
  if(now.cr>B0.cr)add("🏆","¡Has ganado un trofeo de torneo!",null,0,"cb");
  [1,10,50,100].forEach(m=>{if(B0.pvw<m&&now.pvw>=m)add("⚔️",m===1?"¡Tu primera victoria en PVP!":m+" victorias en PVP.",null,0,"cb")});
  S.diaB=now;if(ch)save()}
setInterval(()=>{try{diaTick()}catch(e){}},4000);
// mejor tirada: un legendario o un variocolor recién salido del gacha (lo dice el servidor al tirar)
const DIA_K=[["all","Todo"],["pk","Pokémon"],["cb","Combates"],["lg","Logros"],["o","Otros"]];
v8Tab("trn","diaP","Diario","📔 Diario del entrenador","Tus grandes momentos, apuntados solos: primeros variocolores y legendarios, medallas, la Liga, récords… Compártelos con tus amigos.",()=>diaUI());
function diaUI(){const b=$("diaPB");if(!b)return;const L=(Array.isArray(S.dia)?S.dia:[]).slice().reverse(),f=NX.diaf||"all",V=L.filter(e=>f==="all"||e.k===f);
  let h='<div class="diatop"><div class="diast"><b>'+L.length+'</b><small>momentos</small></div><div class="diast"><b>'+L.filter(e=>e.k==="pk").length+'</b><small>de Pokémon</small></div><div class="diast"><b>'+L.filter(e=>e.k==="cb").length+'</b><small>de combate</small></div><button class="alt" data-dias="all">📋 Compartir resumen</button></div>'+
    '<div class="diaf">'+DIA_K.map(k=>'<button class="'+(f===k[0]?"on":"")+'" data-diaf="'+k[0]+'">'+k[1]+'</button>').join("")+'</div>';
  if(!V.length)h+='<p class="mut">Todavía no hay nada aquí. ¡Sigue jugando!</p>';
  let mo="";h+='<div class="dial">';V.forEach((e,i)=>{const d=new Date(e.t),m=d.toLocaleDateString("es-ES",{month:"long",year:"numeric"});if(m!==mo){mo=m;h+='<div class="diam">'+esc(m.charAt(0).toUpperCase()+m.slice(1))+'</div>'}
    h+='<div class="diae"><span class="diai">'+esc(e.ic)+'</span><div class="diab"><small>'+d.toLocaleDateString("es-ES",{day:"numeric",month:"short"})+' · '+d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+'</small><p>'+esc(e.x)+'</p></div>'+(e.n&&PM[e.n]?'<span class="diapk">'+icoHD(PM[e.n],56,false,!!e.sh)+'</span>':'')+'<button class="alt diash" data-dias="'+(L.length-1-L.indexOf(e))+'" aria-label="Compartir este momento" title="Compartir">📋</button></div>'});
  b.innerHTML=h+'</div>'}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#diaPB [data-diaf],#diaPB [data-dias]");if(!t)return;
  if(t.dataset.diaf){NX.diaf=t.dataset.diaf;snd("ui");diaUI();return}
  const L=Array.isArray(S.dia)?S.dia:[];if(t.dataset.dias==="all"){const n=L.length,pk=L.filter(x=>x.k==="pk").slice(-3).map(x=>x.x).join("\n· ");v8Copy("📔 Diario de "+v8Nick()+" en Poke Gacha Online: "+n+" grandes momentos."+(pk?"\nÚltimos:\n· "+pk:"")+"\nhttps://pokegachaonline.es");return}
  const x=L[+t.dataset.dias];if(x)v8Copy("📔 "+v8Nick()+" — "+new Date(x.t).toLocaleDateString("es-ES")+": "+x.x+"\nhttps://pokegachaonline.es")});

// ================= POKÉMON DEL DÍA =================
// Una adivinanza al día (la misma para todos, hora de España): 6 intentos con pistas de tipo, generación, rareza y peso.
const PDD_N=6;
const pddPool=()=>P.filter(p=>v8Base(p)&&window._spr&&window._spr[p[0]]);
const pddNum=day=>Math.round((Date.UTC(+day.slice(0,4),+day.slice(5,7)-1,+day.slice(8,10))-Date.UTC(2026,10,25))/864e5)+1;
// (9.36) El Pokémon de cada día lo elige el SERVIDOR (_server/pdd.js; desde la 9.37, uno para cada jugador) y el juego no lo conoce hasta terminar: cada
// intento se manda al servidor, que devuelve las pistas, la racha y el premio. Hace falta tener cuenta.
const pddKg=p=>{try{const id=window._spr[p[0]];const w=typeof WTH!=="undefined"?WTH[id]:null;return w?w/10:null}catch(e){return null}};
function pddSt(){const d=v8Day();S.pdd=S.pdd&&typeof S.pdd==="object"?S.pdd:{st:0,best:0,n:0,w:0};if(S.pdd.d!==d){S.pdd.d=d;S.pdd.g=[];S.pdd.ok=0;S.pdd.done=0}return S.pdd}
const PDD={v:null,busy:0,t:0,rw:null};
const pddOn=()=>!!(v8Uid()&&typeof window.srvAccion==="function");
const PDD_TXT={"pdd-fin":"Ya has terminado el Pokémon del día de hoy.","pdd-nombre":"Ese Pokémon no puede ser el Pokémon del día. Elige uno de la lista.","pdd-repetido":"Ya lo has probado."};
// copia en la partida (para avisos, logros y el aspecto «Trueno»), con lo que dice el servidor
function pddMirror(v){const s=pddSt();s.d=v.d;s.g=v.g.map(x=>x.n);s.ok=v.ok?1:0;s.done=v.fin?1:0;s.st=v.st|0;s.best=Math.max(s.best|0,v.best|0);s.w=v.w|0;if(v.ok)s.last=v.d}
async function pddAct(ac){
  if(!pddOn())return null;let out=null;
  try{const r=await window.srvAccion(Object.assign({k:"pdd"},ac),srvJ,x=>{if(x&&x.pdd){out=x.pdd;const rw=out.rw;if(rw){S.t=(S.t||0)+(rw.t||0);S.bag=S.bag||{};Object.keys(rw.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+rw.it[k]})}}});
    if(!r||!r.ok){if(ac.op!=="ver"){const m=(r&&PDD_TXT[r.why])||(r&&typeof srvErr==="function"&&srvErr(r))||"No se ha podido. Inténtalo en un momento.";if(m)toast("⚠️ "+m)}return null}}
  catch(e){if(ac.op!=="ver")toast("⚠️ No hay conexión con el servidor. Inténtalo en un momento.");return null}
  if(out){PDD.v=out;PDD.t=Date.now();pddMirror(out)}
  return out}
// casillas de un intento: el texto sale de los datos del propio Pokémon probado; el color y la flecha, del servidor
function pddCells(n,c){const g=PM[n];if(!g)return[];const tg=tys(g),K={g:"ok",m:"mid",n:"no"},A={u:"⬆️",d:"⬇️"},w=pddKg(g);
  const v=[0,1].map(i=>tg[i]?EM[tg[i]]+" "+TIPO[tg[i]]:"—").concat(["Gen "+(g[3]|0),v8Stars(g[2]),w==null?"?":(w>=100?Math.round(w):w.toFixed(1).replace(".",","))+" kg"]);
  return v.map((x,i)=>({v:x,k:K[(c[i]||[])[0]]||"no",ar:A[(c[i]||[])[1]]||""}))}
v8Tab("ret","pddP","Pokémon del día","🔎 Pokémon del día","Adivina tu Pokémon de hoy en 6 intentos. Cada intento te da pistas: tipos, generación, rareza y peso. Cada entrenador tiene el suyo, así nadie te puede chivar la respuesta. ¡Cambia cada día a medianoche!",()=>pddUI(),0);
function pddUI(){const b=$("pddPB");if(!b)return;
  if(!pddOn()){b.innerHTML='<p class="mut">🔐 Inicia sesión con tu cuenta para jugar al Pokémon del día. Cada entrenador tiene el suyo y lo comprueba el servidor, así nadie puede hacer trampas.</p>';return}
  const v=PDD.v;
  if(!v||v.d!==v8Day()){b.innerHTML='<p class="mut">Cargando el Pokémon del día…</p>';if(!PDD.busy&&Date.now()-(PDD.rq||0)>4000){PDD.busy=1;PDD.rq=Date.now();pddAct({op:"ver"}).then(x=>{PDD.busy=0;if(x)pddUI();else b.innerHTML='<p class="mut">No se ha podido cargar. <button class="alt" id="pddRe">Reintentar</button></p>'})}return}
  const fin=!!v.fin,ans=v.a&&PM[v.a]?PM[v.a]:null,sil=v.sil&&PM[v.sil]?PM[v.sil]:null;
  let h='<div class="pddtop"><span>🗓️ Reto n.º <b>'+v.n+'</b></span><span>🔥 Racha <b>'+(v.st|0)+'</b></span><span>🏆 Mejor <b>'+(v.best|0)+'</b></span><span>✅ Resueltos <b>'+(v.w|0)+'</b></span></div>'+
    (fin&&ans?'<div class="pddsil rev">'+icoHD(ans,150,false,false)+'</div>':sil?'<div class="pddsil blur" title="Pista: su silueta">'+icoHD(sil,150,false,false)+'</div>':'<div class="pddsil q"><span>❓</span><small class="mut">Su silueta aparecerá como pista en el 5.º intento</small></div>')+
    '<div class="pddgrid"><div class="pddh"><span>Pokémon</span><span>Tipo 1</span><span>Tipo 2</span><span>Generación</span><span>Rareza</span><span>Peso</span></div>';
  v.g.forEach(x=>{const g=PM[x.n];if(!g)return;h+='<div class="pddr"><span class="pddn">'+icoHD(g,34,false,false)+'<b>'+esc(x.n)+'</b></span>'+pddCells(x.n,x.c).map(c=>'<span class="pddc '+c.k+'">'+esc(c.v)+(c.ar?' '+c.ar:'')+'</span>').join("")+'</div>'});
  for(let i=v.g.length;i<PDD_N;i++)h+='<div class="pddr empty"><span class="pddn">'+(i+1)+'</span><span></span><span></span><span></span><span></span><span></span></div>';
  h+='</div>';
  if(!fin)h+='<div class="pddin"><input id="pddQ" list="pddL" placeholder="Escribe un Pokémon…" autocomplete="off" aria-label="Escribe un Pokémon"><button class="red" id="pddGo"'+(PDD.busy?' disabled':'')+'>Probar</button></div><datalist id="pddL"></datalist><small class="mut">Intento '+(v.g.length+1)+' de '+PDD_N+'. ✅ = igual · 🟨 = es su otro tipo · ⬆️⬇️ = el de hoy es mayor o menor.</small>';
  else if(v.imp)h+='<div class="pddres '+(v.ok?'ok':'no')+'"><b>'+(ans?'El de hoy es '+esc(ans[0])+'.':'')+' Hoy ya lo habías jugado antes de que el Pokémon del día pasara al servidor.</b><small class="mut">Este resultado no se puede compartir. Nuevo Pokémon del día en '+pddLeft()+'.</small></div>';
  else{const rw=PDD.rw&&PDD.rw.d===v.d?PDD.rw.rw:null;
    h+='<div class="pddres '+(v.ok?'ok':'no')+'"><b>'+(v.ok?'¡Era '+esc(ans?ans[0]:"")+'! Lo has adivinado en '+v.k+(v.k===1?' intento':' intentos')+'.':'Era <b>'+esc(ans?ans[0]:"")+'</b>. ¡Mañana más!')+'</b>'+(rw?'<small>Premio: '+rwTxt(rw)+'</small>':'')+'<div class="pddbtns"><button id="pddCh">💬 Compartir en el chat</button><button class="alt" id="pddSh">📋 Copiar (sin destripar)</button></div><small class="mut">Nuevo Pokémon del día en '+pddLeft()+'.</small></div>'}
  b.innerHTML=h;const q=$("pddQ");if(q){const dl=$("pddL");q.oninput=()=>{const v=nrm(q.value);if(v.length<2){dl.innerHTML="";return}dl.innerHTML=pddPool().filter(p=>nrm(p[0]).startsWith(v)).slice(0,12).map(p=>'<option value="'+esc(p[0])+'">').join("")};
    q.onkeydown=e=>{if(e.key==="Enter")pddTry()};$("pddGo").onclick=pddTry}
  const sh=$("pddSh");if(sh)sh.onclick=()=>v8Copy(pddShare());const cb=$("pddCh");if(cb)cb.onclick=()=>pddChat()}
document.addEventListener("click",e=>{if(e.target&&e.target.id==="pddRe"){PDD.rq=0;pddUI()}});
const pddLeft=()=>{const m=v8Mad(),left=(24-m.h)*60-m.mi;return Math.floor(left/60)+" h "+(left%60)+" min"};
async function pddTry(){const q=$("pddQ");if(!q||PDD.busy)return;const v=PDD.v;if(!v||v.fin)return;const n=nrm(q.value.trim()),p=pddPool().find(x=>nrm(x[0])===n);
  if(!p){toast("No encuentro ese Pokémon. Elige uno de la lista.");return}if(v.g.some(x=>x.n===p[0])){toast("Ya lo has probado.");return}
  PDD.busy=1;const bt=$("pddGo");if(bt)bt.disabled=true;snd("ui");
  const o=await pddAct({op:"probar",n:p[0]});PDD.busy=0;
  if(!o){pddUI();return}
  if(o.acierto){const a=PM[o.a];PDD.rw=o.rw?{d:o.d,rw:o.rw}:null;snd("lvl");setTimeout(()=>snd("win"),300);try{cry(o.a)}catch(e){}
    toast("🔎 ¡Era "+o.a+"! "+(o.rw?rwTxt(o.rw):"")+(o.st%7===0?" · ¡Racha de "+o.st+" días: Master Ball de regalo!":""));
    if(o.st===7||o.st===30)diaryAdd("🔎","¡Racha de "+o.st+" días acertando el Pokémon del día!",o.a,0,"lg")}
  else if(o.fin)snd("miss");
  save();render();pddUI()}
function pddShare(){const v=PDD.v;if(!v||!v.fin)return "";const em={g:"🟩",m:"🟨",n:"⬛"},q=String(v.q||""),rows=[];for(let i=0;i<q.length;i+=5)rows.push([...q.slice(i,i+5)].map(c=>em[c]||"⬛").join(""));
  return "🔎 Pokémon del día n.º "+v.n+" — "+(v.ok?v.k:"X")+"/"+PDD_N+(v.st>1?" · 🔥"+v.st:"")+"\n"+rows.join("\n")+"\nhttps://pokegachaonline.es"}
// compartir en el chat global: el resultado sale como en Discord, con la cuadrícula de colores (sin destripar)
async function pddChat(){
  const me=typeof chMe==="function"?chMe():null;if(!window.FB||!window.FB.chSend||!me){toast("Inicia sesión para compartirlo en el chat.");return}
  if(Date.now()-CH.last<CH_WAIT){toast("Espera un momento antes de enviar otro mensaje.");return}CH.last=Date.now();
  const v0=PDD.v;if(!v0||!v0.fin||v0.d!==v8Day()){toast("Termina antes el Pokémon del día de hoy.");return}if(v0.imp){toast("El resultado de hoy no se puede compartir.");return}
  const t=pddShare().split("\n").filter(l=>!/^https?:/.test(l)).join(" ").slice(0,CH_MAX);
  const d={u:me,n:pvClean(pvNick()).slice(0,30),cr:typeof myCrown==="function"?myCrown():0,tr:trEnc(myLook()),g:GS.doc&&GS.doc.tag?String(GS.doc.tag).slice(0,4):"",t:t,at:Date.now()};
  // (9.35.1) el resultado va también como datos (pd): el chat dibuja la tarjeta con ellos y no con el texto, y las reglas
  // de Firestore solo aceptan el número del Pokémon del día de hoy. Así no se puede copiar el de otro día y cambiarle el número.
  d.pd={n:v0.n,k:v0.ok?v0.k:0,st:v0.st|0,q:String(v0.q||"")};
  try{await window.FB.chSend("global","global",d);snd("click");toast("💬 ¡Compartido en el chat global!")}catch(e){toast("No se ha podido compartir en el chat.")}}
// tarjeta a partir de los datos del botón; solo vale si el número es el del día en que se envió el mensaje
function pddCardPd(m){const p=m&&m.pd;if(!p||typeof p!=="object")return null;
  const n=p.n|0,k=p.k|0,st=p.st|0,q=String(p.q||"");if(!n||k<0||k>PDD_N||!/^[gmn]*$/.test(q))return null;
  const at=typeof m.at==="number"?m.at:Date.now();if(n!==pddNum(v8Day(at)))return null;
  const rowsN=k||PDD_N;if(q.length!==rowsN*5)return null;if(k&&q.slice(-5)!=="ggggg")return null;
  const E={g:"🟩",m:"🟨",n:"⬛"},C={g:"ok",m:"mid",n:"no"},rows=[];
  for(let i=0;i<q.length;i+=5)rows.push('<span>'+[...q.slice(i,i+5)].map(c=>'<i class="'+C[c]+'">'+E[c]+'</i>').join("")+'</span>');
  return '<span class="chpdd noi18n"><b>🔎 Pokémon del día n.º '+n+' — '+(k||"X")+'/'+PDD_N+(st>1?' · 🔥'+st:'')+'</b><span class="chpddg">'+rows.join("")+'</span><small class="chpddv">✔️ Compartido desde el juego</small></span>'}
// ¿parece un resultado del Pokémon del día escrito o pegado a mano? (cabecera o una fila de 5 casillas de colores)
function pddFake(t){t=String(t||"");return /Pok[eé]mon del d[ií]a\s*n\.?\s*º?\s*\d/i.test(t)||/(?:[🟩🟨⬛]\uFE0F?\s*){5}/u.test(t)}
// un mensaje con el resultado (enviado con el botón o pegado a mano, aunque se hayan perdido los saltos de línea)
// se ve como una tarjeta: cabecera y la cuadrícula de 5 casillas por intento, igual que en Discord
function pddChatCard(t){
  const m=String(t||"").match(/^🔎 Pokémon del día n\.º (\d+) — (\d+|X)\/(\d+)(?: · 🔥(\d+))?\s*((?:[🟩🟨⬛\uFE0F]\s*)+)(.*)$/u);if(!m)return null;
  const sq=[...m[5].replace(/[\s\uFE0F]+/g,"")];if(!sq.length||sq.length%5||sq.length>5*PDD_N)return null;
  const rows=[];for(let i=0;i<sq.length;i+=5)rows.push('<span>'+sq.slice(i,i+5).map(c=>'<i class="'+(c==="🟩"?"ok":c==="🟨"?"mid":"no")+'">'+c+'</i>').join("")+'</span>');
  const rest=m[6].replace(/https?:\/\/(www\.)?pokegachaonline\.es\/?/g,"").trim();
  return '<span class="chpdd noi18n"><b>🔎 Pokémon del día n.º '+esc(m[1])+' — '+esc(m[2])+'/'+esc(m[3])+(m[4]?' · 🔥'+esc(m[4]):'')+'</b><span class="chpddg">'+rows.join("")+'</span></span>'+(rest?_chTxtPdd(rest):'')}
const _chTxtPdd=chTxt;chTxt=function(t,m){
  try{if(m&&m.pd){const c=pddCardPd(m);if(c)return c}}catch(e){}
  // (9.35.1) el texto solo ya no se dibuja como tarjeta: se podía copiar el resultado de otro día y cambiarle el número
  try{if(pddFake(t))return '<span class="chpddx">⚠️ Resultado copiado a mano (no verificado)</span>'+_chTxtPdd(t)}catch(e){}
  return _chTxtPdd(t)};
{const _hb=hubBadges;hubBadges=function(){const o=_hb();try{const s=pddSt();if(pddOn()&&!s.ok&&!s.done&&s.g.length<PDD_N)o.ret=(o.ret|0)+1}catch(e){}return o}}

// ================= ASPECTOS PARA LA POKÉ BALL =================
// Cambian la Poké Ball grande del gacha (y sus destellos al tocarla). Se consiguen con logros, en eventos o comprándolos.
// (9.27) aspectos de temporada: gratis mientras dura cada evento (fechas de Madrid; [mes,día] de inicio y de fin)
const skEv=(a,b)=>()=>{const q=v8Mad(),v=q.m*100+q.d,x=a[0]*100+a[1],y=b[0]*100+b[1];return x<=y?v>=x&&v<=y:(v>=x||v<=y)};
const SKMES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const skFech=(a,b)=>a[1]+" de "+SKMES[a[0]-1]+" al "+b[1]+" de "+SKMES[b[0]-1];
const SKSEA=[
  {k:"xmas",n:"Navideña",ic:"🎄",d:"Gorro de Papá Noel, acebo y copos de nieve.",a:[12,1],b:[1,6]},
  {k:"newyear",n:"Año Nuevo",ic:"🎆",d:"Fuegos artificiales en el cielo de medianoche.",a:[12,28],b:[1,6]},
  {k:"valentine",n:"San Valentín",ic:"💘",d:"Rosa y llena de corazones.",a:[2,7],b:[2,16]},
  {k:"spring",n:"Primavera",ic:"🌸",d:"Flores sobre la hierba recién crecida.",a:[3,20],b:[4,10]},
  {k:"summer",n:"Verano",ic:"☀️",d:"Sol, olas y arena de playa.",a:[7,1],b:[8,31]},
  {k:"pumpkin",n:"Calabaza",ic:"🎃",d:"Una calabaza tallada con murciélagos.",a:[10,15],b:[11,2]}];
// (9.28) fiestas que cambian de fecha cada año: se cuentan desde el domingo de Pascua (cálculo gregoriano)
function skPascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return Date.UTC(y,mo-1,da)}
// [desde, hasta] en días respecto al domingo de Pascua: la de este año o, si ya pasó, la del que viene
const skMovR=(o0,o1)=>{const q=v8Mad(),t=Date.UTC(q.y,q.m-1,q.d);for(const y of [q.y,q.y+1]){const e=skPascua(y),a=e+o0*864e5,b=e+o1*864e5;if(t<=b)return [a,b,t]}return [0,0,t]};
const skMovOk=(o0,o1)=>()=>{const[a,b,t]=skMovR(o0,o1);return t>=a&&t<=b};
const skMovTxt=(o0,o1)=>{const[a,b]=skMovR(o0,o1),A=new Date(a),B=new Date(b);return skFech([A.getUTCMonth()+1,A.getUTCDate()],[B.getUTCMonth()+1,B.getUTCDate()])};
const SKMOV=[
  // Carnaval: del Jueves Lardero al Domingo de Piñata (52 a 42 días antes de Pascua)
  {k:"carnival",n:"Carnaval",ic:"🎭",d:"Antifaz dorado con plumas, confeti y serpentinas.",o:[-52,-42],cuando:"Carnaval"},
  // Pascua: de Domingo de Ramos al domingo después de Pascua
  {k:"easter",n:"Pascua",ic:"🐣",d:"Un huevo de Pascua pintado con zigzag, ondas y lunares.",o:[-7,7],cuando:"Semana Santa y Pascua"}];
// (9.29) fiesta que decora el pueblo (fuera de Navidad), con las mismas fechas que los aspectos de temporada. San Valentín
// manda sobre Carnaval del 12 al 16 de febrero si coinciden. window.EV_FORCE la fija a mano (para probar)
function evDeco(){const f=window.EV_FORCE;if(f!=null)return f;try{const q=v8Mad(),v=q.m*100+q.d;if(v>=212&&v<=216)return "valentine";if(skMovOk(-52,-42)())return "carnival";
  if(skEv([2,7],[2,16])())return "valentine";if(skMovOk(-7,7)())return "easter";if(skEv([10,15],[11,2])())return "halloween";if(skEv([7,1],[8,31])())return "summer"}catch(e){}return ""}
const SKINS=[
  {k:"",n:"Clásica",d:"La de siempre.",how:"Siempre disponible",ok:()=>true},
  {k:"great",n:"Super Ball",d:"Azul con franjas rojas.",how:"En la tienda",price:5e6},
  {k:"ultra",n:"Ultra Ball",d:"Negra y amarilla, para entrenadores serios.",how:"En la tienda",price:5e7},
  {k:"luxury",n:"Lujo Ball",d:"Negra con detalles dorados y rojos.",how:"En la tienda",price:5e8},
  {k:"ice",n:"Hielo",d:"Escarcha brillante que nunca se derrite.",how:"Evento: disponible gratis todo diciembre",ok:()=>v8Mad().m===12,event:1},
].concat(SKSEA.map(e=>({k:e.k,n:e.ic+" "+e.n,d:e.d,how:"Evento: gratis del "+skFech(e.a,e.b),ok:skEv(e.a,e.b),event:1,sea:1})),
  SKMOV.map(e=>({k:e.k,n:e.ic+" "+e.n,d:e.d,get how(){return "Evento de "+e.cuando+": gratis del "+skMovTxt(e.o[0],e.o[1])},ok:skMovOk(e.o[0],e.o[1]),event:1,sea:1})),[
  {k:"gold",n:"Dorada",d:"Oro macizo con un brillo que deslumbra.",how:"Logro: consigue 25 legendarios distintos",ok:()=>Object.keys(S.owned||{}).filter(n=>S.owned[n]>0&&PM[n]&&PM[n][2]==="L").length>=25,prog:()=>[Object.keys(S.owned||{}).filter(n=>S.owned[n]>0&&PM[n]&&PM[n][2]==="L").length,25]},
  {k:"galaxy",n:"Galáctica",d:"Un trocito de universo con estrellas que giran.",how:"Logro: 600 Pokémon distintos en la Pokédex",ok:()=>Object.keys(S.owned||{}).filter(n=>S.owned[n]>0).length>=600,prog:()=>[Object.keys(S.owned||{}).filter(n=>S.owned[n]>0).length,600]},
  {k:"magma",n:"Magma",d:"Roca volcánica con grietas de lava.",how:"Logro: 25 victorias seguidas en la Torre Batalla",ok:()=>((S.tw||{}).best|0)>=25,prog:()=>[(S.tw||{}).best|0,25]},
  {k:"ghost",n:"Fantasma",d:"Translúcida y con niebla morada.",how:"Logro: 1.500 puntos en la Cueva oscura",ok:()=>((mgState().best||{}).cue|0)>=1500,prog:()=>[(mgState().best||{}).cue|0,1500]},
  {k:"leaf",n:"Hoja",d:"Hojas verdes que se mecen con el viento.",how:"Logro: gana 5 concursos Pokémon",ok:()=>((S.con||{}).w|0)>=5,prog:()=>[(S.con||{}).w|0,5]},
  {k:"thunder",n:"Trueno",d:"Electricidad pura recorriendo la superficie.",how:"Logro: racha de 14 días en el Pokémon del día",ok:()=>((S.pdd||{}).best|0)>=14,prog:()=>[(S.pdd||{}).best|0,14]},
  // (9.46) exclusivos del Mercader misterioso: solo se consiguen comprándoselos a él (uno distinto en cada visita)
  {k:"merch",n:"🧳 Maleta",d:"Cuero de viaje con costuras y remaches dorados, como la del mercader.",how:"Exclusiva del Mercader misterioso",mer:1},
  {k:"amber",n:"🧳 Ámbar",d:"Resina dorada con burbujas… y algo atrapado dentro.",how:"Exclusiva del Mercader misterioso",mer:1},
  {k:"aurora",n:"🧳 Aurora",d:"Luces del norte bailando en un cielo estrellado.",how:"Exclusiva del Mercader misterioso",mer:1},
  {k:"sapphire",n:"🧳 Zafiro",d:"Una gema tallada que destella de vez en cuando.",how:"Exclusiva del Mercader misterioso",mer:1},
  {k:"rainbow",n:"Arcoíris",d:"Todos los colores a la vez.",how:"Logro: título Beta-Tester o 50 variocolores",ok:()=>!!S.beta||Object.keys(S.shiny||{}).filter(n=>S.shiny[n]>0).length>=50,prog:()=>[Object.keys(S.shiny||{}).filter(n=>S.shiny[n]>0).length,50]},
]);
// los de logro se quedan para siempre en cuanto se cumple; los de evento hay que recogerlos mientras dura
const skinHas=s=>{if(!s.k||(S.skins&&S.skins[s.k]))return true;if(!s.price&&!s.event&&s.ok&&s.ok()){S.skins=S.skins||{};S.skins[s.k]=1;return true}return false};
function skinApply(){const k=S.skin||"";const cur=SKINS.find(s=>s.k===k);const ok=cur&&skinHas(cur);document.querySelectorAll(".bigball:not(.skprev)").forEach(b=>{SKINS.forEach(s=>{if(s.k)b.classList.toggle("bs-"+s.k,ok&&s.k===k)})})}
setInterval(()=>{try{skinApply()}catch(e){}},1500);
v8Tab("trn","skinP","Aspectos de Poké Ball","🎨 Aspectos para la Poké Ball","Cambia el aspecto de la Poké Ball grande del gacha. Unos se compran, otros se ganan con logros y algunos solo están en eventos.",()=>skinUI());
function skinUI(){const b=$("skinPB");if(!b)return;const cur=S.skin||"";
  b.innerHTML='<div class="skgrid">'+SKINS.map(s=>{const has=skinHas(s),on=s.k===cur&&has,pr=s.prog?s.prog():null;
    return '<div class="skc'+(on?' on':'')+(has?'':s.price?' buy':' lock')+'"><div class="skball"><button type="button" class="bigball skprev'+(s.k?' bs-'+s.k:'')+'" tabindex="-1" aria-hidden="true"></button></div><b>'+esc(s.n)+'</b><small>'+esc(s.d)+'</small><small class="skhow">'+(s.event?'🎉 ':'')+esc(s.how)+'</small>'+
      (pr&&!has?'<div class="bar"><i style="width:'+Math.min(100,pr[0]/pr[1]*100)+'%"></i></div><small class="mut">'+fmt(Math.min(pr[0],pr[1]))+' / '+fmt(pr[1])+'</small>':'')+
      (on?'<span class="skon">✓ Puesta</span>':has?'<button class="red" data-sku="'+s.k+'">Ponérmela</button>':s.price?'<button data-skb="'+s.k+'"'+(S.t<v8Disc(s.price)?' disabled':'')+'>Comprar · '+fmt(v8Disc(s.price))+' 🎟️</button>':s.event&&s.ok()?'<button class="red" data-skb="'+s.k+'">🎁 Conseguir gratis</button>':'<span class="mut">'+(s.event?'📅 Fuera de temporada':s.mer?'🧳 Solo en el Mercader':'🔒 Bloqueada')+'</span>')+'</div>'}).join("")+'</div>'}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#skinPB [data-sku],#skinPB [data-skb]");if(!t)return;
  if(t.dataset.sku!=null){S.skin=t.dataset.sku;save();skinApply();snd("ui");toast("🎨 ¡Aspecto cambiado!");skinUI();return}
  const s=SKINS.find(x=>x.k===t.dataset.skb);if(!s||skinHas(s))return;if(s.event){if(!s.ok())return}else{if(!s.price)return;const pr=v8Disc(s.price);if(S.t<pr){toast("No tienes tickets suficientes.");return}S.t-=pr;qEv("buy",1)}
  S.skins=S.skins||{};S.skins[s.k]=1;S.skin=s.k;save();render();skinApply();snd("lvl");toast("🎨 ¡Ya tienes el aspecto «"+s.n+"»!");diaryAdd("🎨","Nuevo aspecto para la Poké Ball: "+s.n+".",null,0,"o");skinUI()});

// aviso (una vez por temporada) y marca en el menú cuando hay un aspecto de evento por recoger
const skPend=()=>SKINS.filter(s=>s.event&&s.ok()&&!skinHas(s));
{const _hb=hubBadges;hubBadges=function(){const o=_hb.apply(this,arguments);try{const n=skPend().length;if(n)o.trn=(o.trn|0)+n}catch(e){}return o}}
setInterval(()=>{try{if(!S||!S.owned||document.querySelector(".uidlg")||document.body.classList.contains("hubon"))return;const m=$("nxM");if(m&&!m.hidden)return;const tb=$("tutBox");if(tb&&!tb.hidden)return;
  const y=v8Mad().y,s=skPend().sort((a,b)=>(b.sea|0)-(a.sea|0)).find(x=>!(S.skNt&&S.skNt[x.k]===y));if(!s)return;S.skNt=S.skNt||{};S.skNt[s.k]=y;save();
  nxModal('<div class="skball skpop"><button type="button" class="bigball skprev bs-'+s.k+'" tabindex="-1" aria-hidden="true"></button></div><h3>¡Nuevo aspecto de temporada!</h3><p><b>'+esc(s.n)+'</b>: '+esc(s.d)+'</p><small class="mut">🎁 '+esc(s.how.replace(/^Evento[^:]*: /,""))+'. ¡Recógelo antes de que acabe y será tuyo para siempre!</small><button id="skGo" class="red">🎨 Conseguirlo</button>');
  $("skGo").onclick=()=>{nxModalClose();S.skins=S.skins||{};S.skins[s.k]=1;S.skin=s.k;save();render();skinApply();snd("lvl");toast("🎨 ¡Ya tienes el aspecto «"+s.n+"»!");try{diaryAdd("🎨","Nuevo aspecto para la Poké Ball: "+s.n+".",null,0,"o")}catch(e){}}}catch(e){}},15000);

// ================= ESPECIALIDADES DE ENTRENADOR =================
// Criador (huevos), Coleccionista (variocolores) o Estratega (experiencia). Cada una sube de rango (1 a 3) con lo que
// haces en ella y da un título al llegar al rango 3. Se puede cambiar gratis una vez a la semana.
const SPECS={
  B:{n:"Criador",ic:"🥚",c:"#ff9a3c",d:"La Guardería encuentra huevos antes y los huevos necesitan menos combates para eclosionar. Además, más probabilidad de que salgan variocolores.",xp:"huevos eclosionados",need:[0,5,20,50],tit:"🥚 Gran Criador",
    fx:r=>["Huevos un "+r*10+" % antes en la Guardería","Los huevos necesitan "+r+" combate"+(r>1?"s":"")+" menos","Variocolor en huevos ×"+(1+r*.5).toString().replace(".",",")]},
  C:{n:"Coleccionista",ic:"📚",c:"#7a5cff",d:"Más probabilidad de encontrar Pokémon variocolor en combates y en la Exploración.",xp:"Pokémon capturados",need:[0,25,100,300],tit:"📚 Gran Coleccionista",
    fx:r=>["Variocolores salvajes ×"+(1+r*.25).toString().replace(".",","),"Al capturar, "+r*5+" % de probabilidad de una Poké Ball de vuelta"]},
  T:{n:"Estratega",ic:"🧠",c:"#2f8be0",d:"Tus Pokémon ganan más experiencia en los combates.",xp:"combates ganados",need:[0,25,100,300],tit:"🧠 Gran Estratega",
    fx:r=>["+"+r*10+" % de experiencia en combate"]},
  // (8.2) cuatro especialidades más
  X:{n:"Explorador",ic:"🧭",c:"#13a37f",d:"Sacas más partido a la Exploración: los objetos ocultos a veces traen un extra y el tesoro semanal da más premio.",xp:"objetos ocultos encontrados (el tesoro semanal cuenta 10)",need:[0,10,40,100],tit:"🧭 Gran Explorador",
    fx:r=>[r*15+" % de probabilidad de un extra de tickets al encontrar un objeto oculto","Tesoro semanal: +"+r*25+" % de premio"]},
  M:{n:"Jugón",ic:"🎮",c:"#e0447a",d:"Los premios de los minijuegos te dan más tickets.",xp:"partidas de minijuegos",need:[0,20,80,250],tit:"🎮 Gran Jugón",
    fx:r=>["+"+r*10+" % de tickets en los premios de los minijuegos"]},
  S:{n:"Comerciante",ic:"💰",c:"#d6a51a",d:"Consigues mejores precios en el Mercader misterioso, en los muebles de la Base secreta y en los aspectos de la Poké Ball.",xp:"compras en tiendas",need:[0,30,150,500],tit:"💰 Gran Comerciante",
    fx:r=>["−"+r*8+" % en el Mercader misterioso","−"+r*8+" % en muebles de la Base secreta y aspectos de la Poké Ball"]},
  R:{n:"Investigador",ic:"🔬",c:"#5a6ad8",d:"Cada Pokémon nuevo en tu Pokédex te da tickets extra, y las investigaciones de la Profesora y el Pokémon del día dan más premio.",xp:"Pokémon nuevos en la Pokédex",need:[0,15,60,200],tit:"🔬 Gran Investigador",
    fx:r=>["Tickets extra por cada Pokémon nuevo en la Pokédex","+"+r*15+" % en las investigaciones de la Profesora","+"+r*20+" % en el Pokémon del día"]}
};
// de dónde sale la experiencia de cada especialidad
const SPEC_X={B:()=>stt().hatch|0,C:()=>v8C().cap|0,T:()=>v8C().win|0,X:()=>(v8C().fd|0)+10*(S.treN|0),M:()=>v8C().mg|0,S:()=>v8C().buy|0,R:()=>v8C().new|0};
// precio con el descuento del Comerciante
const v8Disc=p=>{let rk=0;try{rk=specRank("S")}catch(e){}return Math.round(p*(1-.08*rk))};
const SPEC_UNLOCK=()=>medCount()>=1||Object.keys(S.owned||{}).filter(n=>S.owned[n]>0).length>=50;
function specSt(){S.spec=S.spec&&typeof S.spec==="object"?S.spec:{k:"",at:0,b:{}};S.spec.b=S.spec.b||{};return S.spec}
const specXp=k=>{const b=specSt().b[k]||0;return Math.max(0,(SPEC_X[k]?SPEC_X[k]():0)-b)};
const specRank=k=>{const s=specSt();if(s.k!==k)return 0;const x=specXp(k),N=SPECS[k].need;return x>=N[3]?3:x>=N[2]?2:1};
Object.keys(SPECS).forEach(k=>TITLES.push(["sp"+k,SPECS[k].tit,()=>((S.spec||{}).best||{})[k]>=3]));
// efectos
{const _dt=dcTake;dcTake=function(){const n0=(S.eggs||[]).length;const r=_dt.apply(this,arguments);try{const rk=specRank("B");if(rk&&(S.eggs||[]).length>n0){const g=S.eggs[S.eggs.length-1];g.need=Math.max(1,g.need-rk);if(!g.sh&&Math.random()<(1/120)*rk*.5)g.sh=1;
  if(S.dc&&S.dc.t)S.dc.t-=DC_T*.1*rk;save()}}catch(e){}return r}}
{const _hh=hhTick;hhTick=function(){const r=_hh.apply(this,arguments);try{const rk=specRank("C");if(rk)SHINY_W*=1+rk*.25}catch(e){}return r}}
{const _gx=gainXp;gainXp=function(p,amt){const rk=specRank("T");return _gx.call(this,p,rk?Math.round(amt*(1+rk*.1)):amt)}}
{const _q2=qEv;qEv=function(ev,n){const r=_q2.apply(this,arguments);try{if(ev==="new"){const rk=specRank("R");if(rk){const k=Math.max(1,Math.min(50,n|0||1)),t=Math.round(v8Tk(.03*rk,20000*rk)*k*RMUL());S.t+=t;if(t)toast("🔬 Investigador: +"+fmt(t)+" 🎟️ por "+(k>1?k+" Pokémon nuevos":"un Pokémon nuevo"))}}
  if(ev==="cap"){const rk=specRank("C");if(rk&&Math.random()<rk*.05){S.bag.pb=(S.bag.pb||0)+1;toast("📚 Coleccionista: ¡recuperas una Poké Ball!")}}
  const s=S.spec;if(s&&s.k){s.best=s.best||{};const rk=specRank(s.k);if(rk>(s.best[s.k]|0)){s.best[s.k]=rk;if(rk>1){toast(SPECS[s.k].ic+" ¡Has subido a "+SPECS[s.k].n+" de rango "+rk+"!");diaryAdd(SPECS[s.k].ic,"Rango "+rk+" de "+SPECS[s.k].n+(rk===3?": ¡título «"+SPECS[s.k].tit+"» desbloqueado!":"."),null,0,"lg")}}}}catch(e){}return r}}
v8Tab("trn","specP","Especialidad","🎓 Especialidades de entrenador","Elige tu camino: Criador, Coleccionista o Estratega. Cuanto más practiques tu especialidad, más sube de rango y mejores son sus ventajas.",()=>specUI());
function specUI(){const b=$("specPB");if(!b)return;const s=specSt(),un=SPEC_UNLOCK(),wk=7*864e5,can=!s.at||Date.now()-s.at>=wk;
  if(!un){b.innerHTML='<div class="spclock">🔒 <b>Se desbloquea al conseguir tu primera medalla o 50 Pokémon distintos.</b><small class="mut">¡Sigue jugando y vuelve pronto!</small></div>';return}
  b.innerHTML=(s.k?'':'<p class="rates">¡Ya puedes elegir tu especialidad! Piénsalo bien: luego solo se puede cambiar una vez a la semana.</p>')+'<div class="spcgrid">'+Object.keys(SPECS).map(k=>{const P2=SPECS[k],on=s.k===k,rk=on?specRank(k):0,x=specXp(k),N=P2.need,nx=rk&&rk<3?N[rk+1]:0;
    return '<div class="spcc'+(on?' on':'')+'" style="--sc:'+P2.c+'"><div class="spci">'+P2.ic+'</div><b>'+P2.n+'</b><small>'+P2.d+'</small>'+
      (on?'<div class="spcrk">'+[1,2,3].map(i=>'<span class="'+(i<=rk?"on":"")+'">★</span>').join("")+'<small>Rango '+rk+'</small></div><ul>'+P2.fx(rk).map(t=>'<li>'+t+'</li>').join("")+'</ul>'+(nx?'<div class="bar"><i style="width:'+Math.min(100,x/nx*100)+'%"></i></div><small class="mut">'+fmt(x)+' / '+fmt(nx)+' '+P2.xp+' para el rango '+(rk+1)+'</small>':'<small class="mut">¡Rango máximo! Título «'+P2.tit+'»</small>')
        :'<ul>'+P2.fx(1).map(t=>'<li>'+t+'</li>').join("")+'</ul><small class="mut">Sube de rango con '+P2.xp+'.</small><button class="red" data-spc="'+k+'"'+(s.k&&!can?' disabled':'')+'>'+(s.k?'Cambiar a '+P2.n:'Elegir '+P2.n)+'</button>')+'</div>'}).join("")+'</div>'+
    (s.k&&!can?'<small class="mut">Podrás cambiar de especialidad en '+Math.ceil((wk-(Date.now()-s.at))/864e5)+' día(s). Al cambiar, el rango vuelve a empezar (los títulos conseguidos no se pierden).</small>':s.k?'<small class="mut">Al cambiar, el rango vuelve a empezar (los títulos conseguidos no se pierden).</small>':'')}
document.addEventListener("click",async e=>{const t=e.target.closest&&e.target.closest("#specPB [data-spc]");if(!t)return;const k=t.dataset.spc,s=specSt();if(!SPECS[k]||!SPEC_UNLOCK())return;
  if(s.k&&s.at&&Date.now()-s.at<7*864e5)return;if(s.k&&!(await askOk("¿Cambiar a "+SPECS[k].n+"? Tu rango empezará de nuevo y no podrás volver a cambiar hasta dentro de 7 días.")))return;
  s.k=k;s.at=Date.now();s.b={};Object.keys(SPEC_X).forEach(q=>{s.b[q]=SPEC_X[q]()});save();snd("lvl");toast(SPECS[k].ic+" ¡Ahora eres "+SPECS[k].n+"!");diaryAdd(SPECS[k].ic,"Has elegido la especialidad de "+SPECS[k].n+".",null,0,"o");try{hhTick()}catch(x){}specUI()});

// (8.2) efectos de las especialidades nuevas
// Explorador: cada objeto oculto cuenta y a veces trae tickets de más (en la partida principal)
{const _fp=fdPick;fdPick=function(){const r=_fp.apply(this,arguments);try{const c=v8C();c.fd=(c.fd|0)+1;const rk=specRank("X");if(rk&&Math.random()<rk*.15){const t=Math.round(v8Tk(.1*rk,50000*rk)*RMUL());const go=()=>{S.t+=t};if(typeof XGSW!=="undefined"&&XGSW){xgOut();try{go()}finally{xgIn()}}else go();save();setTimeout(()=>toast("🧭 Explorador: ¡además encuentras "+fmt(t)+" 🎟️!"),600)}}catch(e){}return r}}
// Jugón: más tickets en los premios de los minijuegos (el premio lo calcula el servidor; el extra se suma al recibirlo)
// (window.srvAccion se crea al iniciar sesión: se envuelve en cuanto existe, una sola vez)
setInterval(()=>{const _sa=window.srvAccion;if(typeof _sa!=="function"||_sa.__v8m)return;const w=function(ac,getJ,apply){if(ac&&ac.k==="minijuego"&&typeof apply==="function"){const ap=apply;apply=function(r){const out=ap.apply(this,arguments);try{const m=r&&r.minijuego,rk=specRank("M");if(rk&&m&&m.premio&&m.premio.t>0){const t=Math.round(m.premio.t*.1*rk*RMUL());S.t+=t;save();setTimeout(()=>{toast("🎮 Jugón: +"+fmt(t)+" 🎟️ extra");try{if(window.cloudFlush)window.cloudFlush(true)}catch(e){}},900)}}catch(e){}return out}}return _sa.call(this,ac,getJ,apply)};w.__v8m=1;window.srvAccion=w},1000);
