// =====================================================================================
// MISIONES SECUNDARIAS DE LA EXPLORACIÓN (9.6) · motor
// Cada misión la da un personaje (a menudo un vecino que ya existía) y tiene varias etapas:
//  talk  → hablar con alguien (puede estar en otro mapa o incluso en otra región)
//  fight → combatir contra alguien
//  find  → encontrar algo brillante en el suelo (no tapa el paso: se examina mirando hacia ello)
//  visit → llegar a un mapa
//  have  → enseñar un Pokémon de cierta especie o tipo de tu equipo
//  dex   → tener registradas N especies · badge → tener N medallas
//  back  → volver con quien te dio la misión (recompensa)
// Los personajes nuevos se colocan solos en la casilla libre más cercana a la indicada, lejos de puertas y de
// otros personajes, para no tapar caminos. El progreso se guarda junto al de la historia (stSt().q).
// Marcadores: ❗ amarillo = misión disponible · ❓ azul = aquí avanza o se entrega una misión.
// =====================================================================================
const QD={};// se rellena en p_v8n.js
const qSt=()=>{const s=stSt();s.q=s.q&&typeof s.q==="object"?s.q:{};return s.q};
const qOf=id=>qSt()[id]||null;
const qDone=id=>!!(qOf(id)&&qOf(id).r);
const qActive=id=>{const o=qOf(id);return !!(o&&!o.r)};
const qReqOk=q=>{const r=q.req||{};if((stSt().s|0)<(r.s||0))return false;if(r.b&&xbCount()<r.b)return false;if(r.q&&!(Array.isArray(r.q)?r.q:[r.q]).every(qDone))return false;return true};
const qStage=id=>{const o=qOf(id),q=QD[id];return o&&!o.r&&q?q.st[o.s]:null};
const qGiver=q=>Object.assign({k:"giver"},q.g);
// quién hace falta para la etapa actual (si es «back» o «have» sin sitio, es quien da la misión)
const qWho=(q,st)=>st.at?st.at:(["back","have","dex","badge","fight","talk"].includes(st.k)?q.g:null);
const qSame=(a,b)=>a&&b&&a.m===b.m&&a.n===b.n;
// ---------- colocación segura de los personajes nuevos ----------
const QFREE=c=>!EXBLK.includes(c)&&!(EX.M.w&&EX.M.w[c])&&!"~TdgIHY".includes(c);
// casillas a las que se llega andando desde donde has entrado (sin Surf, Corte ni Fuerza)
function qReach(){const k=EX.map+":"+EX.grid.length;if(EX._qr&&EX._qr.k===k&&EX._qr.has(EX.y*999+EX.x))return EX._qr;const H=EX.grid.length,W=EX.grid[0].length,S0=new Set([EX.y*999+EX.x]),Q=[[EX.x,EX.y]];
  while(Q.length){const[x,y]=Q.shift();for(const[dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,kk=b*999+a;if(a<0||b<0||a>=W||b>=H||S0.has(kk))continue;const c=EX.grid[b][a];if(EXBLK.includes(c)||c==="~"||(EX.M.w&&EX.M.w[c]))continue;S0.add(kk);Q.push([a,b])}}
  S0.k=k;EX._qr=S0;return S0}
function qSpot(x,y){const R=qReach(),H=EX.grid.length,W=EX.grid[0].length,taken=(a,b)=>EX.npcs.some(n=>n.px===a&&n.py===b)||(a===EX.x&&b===EX.y);
  const nearDoor=(a,b)=>[[0,1],[0,-1],[1,0],[-1,0],[0,2]].some(([dx,dy])=>{const c=(EX.grid[b+dy]||[])[a+dx];return c&&EX.M.w&&EX.M.w[c]});
  const roomy=(a,b)=>[[0,1],[0,-1],[1,0],[-1,0]].filter(([dx,dy])=>{const c=(EX.grid[b+dy]||[])[a+dx];return c&&QFREE(c)}).length>=3;
  for(let r=0;r<12;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const a=x+dx,b=y+dy;
    if(a<1||b<1||a>=W-1||b>=H-1)continue;const c=EX.grid[b][a];if(!QFREE(c)||!R.has(b*999+a)||taken(a,b)||nearDoor(a,b)||!roomy(a,b))continue;return[a,b]}
  return null}
// los objetos de las etapas «find» se colocan una vez en una casilla libre cerca de la indicada y se recuerdan
function qFP(id){const st=qStage(id),o=qOf(id);if(!st||st.k!=="find"||!st.at||st.at.m!==EX.map)return null;
  if(o.fp&&o.fp[0]===EX.map&&o.fp[3]===o.s)return o.fp;const p=qSpot(st.at.x,st.at.y);if(!p)return null;o.fp=[EX.map,p[0],p[1],o.s];save();return o.fp}
// ---------- personajes de misión en el mapa actual ----------
function qNPCsFor(m){const L=[],seen=new Set(),add=(qid,who,role)=>{if(!who||who.m!==m||seen.has(who.n))return;
    if(EX.npcs.some(n=>!n.qst&&n.n===who.n))return;// ya existe en el mapa (un vecino de siempre): se usa ese
    const p=qSpot(who.x,who.y);if(!p)return;seen.add(who.n);
    L.push({sid:"q:"+qid+":"+role,qst:1,x:p[0],y:p[1],f:who.f||"d",n:who.n,look:exNpcLook("q-"+who.n),t:[],sight:0,txt:"",id:"q:"+m+":"+who.n,story:1,still:1,beat:true,px:p[0],py:p[1],f0:who.f||"d"})};
  for(const id in QD){const q=QD[id],o=qOf(id);
    if(!o){if(qReqOk(q))add(id,q.g,"g");continue}
    if(o.r){if(q.stay)add(id,q.g,"g");continue}
    add(id,q.g,"g");const st=q.st[o.s];if(st&&st.at&&st.k!=="find")add(id,st.at,"s"+o.s)}
  return L}
{const _n=stNPCs;stNPCs=function(m){const L=_n.apply(this,arguments);try{if(EX.M&&EX.map===m){const keep=EX.npcs;EX.npcs=keep.filter(n=>!n.story).concat(L);const Q=qNPCsFor(m);EX.npcs=keep;return L.concat(Q)}}catch(e){console.error(e)}return L}}
// ---------- qué marcador lleva cada personaje ----------
function qMark(n){let mk=null;const me={m:EX.map,n:n.n};
  for(const id in QD){const q=QD[id],o=qOf(id);
    if(!o){if(qReqOk(q)&&qSame(q.g,me))mk=mk||"!";continue}
    if(o.r)continue;const st=q.st[o.s];if(!st||st.k==="find"||st.k==="visit")continue;
    if(qSame(qWho(q,st),me))return "?"}
  return mk}
// ---------- dibujo: marcadores ❗/❓ y objetos brillantes de las etapas «find» ----------
{const _x=exExtraEnts;exExtraEnts=function(ents,g,cx,cy,ts){const r=_x.apply(this,arguments);
  try{if(!EX.M||EX.title)return r;const t=performance.now();
    EX.npcs.forEach(n=>{const mk=qMark(n);if(!mk)return;const p=exNpcPos(n),X=p.x*EXTL-cx+16,Y=p.y*EXTL-cy-22+Math.sin(t/260)*2;
      ents.push({y:p.y+.9,d:()=>{g.save();g.textAlign="center";g.textBaseline="middle";g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(X,Y+11,7,2.5,0,0,7);g.fill();
        g.fillStyle=mk==="!"?"#ffd23f":"#5ab4ff";g.strokeStyle="#1d1530";g.lineWidth=3;g.beginPath();g.arc(X,Y,9,0,7);g.fill();g.stroke();
        g.fillStyle="#1d1530";g.font="bold 13px sans-serif";g.fillText(mk,X,Y+1);g.restore()}})});
    for(const id in QD){const fp=qFP(id);if(!fp)continue;const X=fp[1]*EXTL-cx+16,Y=fp[2]*EXTL-cy+16;
      ents.push({y:fp[2]-.01,d:()=>{const k=Math.sin(t/180),a=.65+.35*k,r=7+2*k;g.save();g.globalAlpha=.35*a;g.fillStyle="#fff7a0";g.beginPath();g.arc(X,Y,r+5,0,7);g.fill();g.globalAlpha=a;g.fillStyle="#ffe46a";
        g.beginPath();g.moveTo(X,Y-r-4);g.lineTo(X+3,Y-3);g.lineTo(X+r+4,Y);g.lineTo(X+3,Y+3);g.lineTo(X,Y+r+4);g.lineTo(X-3,Y+3);g.lineTo(X-r-4,Y);g.lineTo(X-3,Y-3);g.closePath();g.fill();
        g.strokeStyle="rgba(120,80,0,.6)";g.lineWidth=1;g.stroke();g.fillStyle="#fff";g.fillRect(X-1.5,Y-1.5,3,3);g.restore()}})}
  }catch(e){}return r}}
// ---------- avisos ----------
function qBanner(t1,t2,cls){const sc=(EX.cv&&EX.cv.closest(".exscr"))||document.querySelector(".exwrap .exscr");if(!sc)return;let b=$("exQBan");
  if(!b){b=document.createElement("div");b.id="exQBan";b.className="exqban";sc.appendChild(b)}
  b.className="exqban "+(cls||"");b.innerHTML='<small>'+esc(t1)+'</small><b>'+esc(t2)+'</b>';b.hidden=false;b.classList.remove("in");void b.offsetWidth;b.classList.add("in");clearTimeout(b._t);b._t=setTimeout(()=>{b.hidden=true},3200)}
const qTxt=(arr,o)=>(arr||[]).map(x=>typeof x==="function"?x(o):x);
const qSay=(nm,lines)=>sSay(nm?S_(nm,...lines):lines);
// ---------- avanzar ----------
async function qAdvance(id){const q=QD[id],o=qOf(id);o.s++;o.t=Date.now();qSt()._pin=id;save();
  const st=q.st[o.s];if(st){qBanner("📜 "+q.n,"🧭 "+st.o,"upd");if(st.k==="dex"||st.k==="badge")await qCheckAuto(id)}else await qFinish(id);stRefresh();qHud()}
async function qFinish(id){const q=QD[id],o=qOf(id);if(o.r)return;o.r=1;o.t=Date.now();save();
  const txt=sGive(q.rw||{t:20000});let extra="";if(q.mon&&PM[q.mon.n]){await pkGive({n:q.mon.n,l:q.mon.l||20,s:q.mon.s?1:0},false);extra=" y a "+q.mon.n+(q.mon.s?" ✨":"")}
  qBanner("✅ Misión completada",q.n,"done");await sSay(["¡Misión completada: «"+q.n+"»!","Recibes "+txt+extra+"."]);qHud()}
// etapas que se cumplen solas (número de especies o de medallas)
async function qCheckAuto(id){const st=qStage(id);if(!st)return;if(st.k==="dex"&&qDexN()>=st.n){await qAdvance(id)}else if(st.k==="badge"&&xbCount()>=st.n){await qAdvance(id)}}
const qDexN=()=>P.filter(p=>hasP(p[0])).length;
// (9.15.2) se mira el equipo de Exploración, no el de la partida normal
const qHasOk=st=>{const T=(typeof xgRun==="function"?xgRun:f=>f())(()=>(S.team||[]).filter(n=>n&&S.owned[n]&&PM[n]));if(st.sp)return (Array.isArray(st.sp)?st.sp:[st.sp]).some(s=>T.includes(s));if(st.ty)return T.some(n=>tys(PM[n]).includes(st.ty));return false};
// ---------- hablar con alguien de una misión ----------
async function qTalk(n){const me={m:EX.map,n:n.n};
  // 1) etapas activas que se resuelven con esta persona
  for(const id in QD){const q=QD[id],o=qOf(id);if(!o||o.r)continue;const st=q.st[o.s];if(!st||st.k==="find"||st.k==="visit")continue;if(!qSame(qWho(q,st),me))continue;
    if(st.k==="talk"||st.k==="back"){await qSay(n.n,qTxt(st.say,o));await qAdvance(id);return true}
    if(st.k==="have"){if(qHasOk(st)){await qSay(n.n,qTxt(st.say,o));await qAdvance(id)}else await qSay(n.n,qTxt(st.need||["Todavía no llevas en tu equipo lo que te pedí."],o));return true}
    if(st.k==="dex"){if(qDexN()>=st.n){await qSay(n.n,qTxt(st.say,o));await qAdvance(id)}else await qSay(n.n,["Llevas "+qDexN()+" especies registradas. ¡Necesito ver "+st.n+"!"]);return true}
    if(st.k==="badge"){if(xbCount()>=st.n){await qSay(n.n,qTxt(st.say,o));await qAdvance(id)}else await qSay(n.n,qTxt(st.need||["Vuelve cuando tengas "+st.n+" medallas."],o));return true}
    if(st.k==="fight"){await qSay(n.n,qTxt(st.say,o));const r=await sBattle(sTr(st.team,st.b||0,n.n),"trainer");
      if(r===true){await qSay(n.n,qTxt(st.win||["¡Qué combate!"],o));await qAdvance(id)}else if(r===false)await qSay(n.n,qTxt(st.lose||["¡Vuelve cuando quieras la revancha!"],o));return true}}
  // 2) misión disponible
  for(const id in QD){const q=QD[id];if(qOf(id)||!qReqOk(q)||!qSame(q.g,me))continue;
    await qSay(n.n,qTxt(q.intro));const c=await sChoice("«"+q.n+"»",[{t:"✅ Aceptar la misión"},{t:"Ahora no"}]);
    if(c!==0){await qSay(n.n,["Vale… Si cambias de idea, aquí estaré."]);return true}
    qSt()[id]={s:0,t:Date.now()};qSt()._pin=id;save();snd("lvl");qBanner("📜 Nueva misión",q.n,"new");
    const st=q.st[0];if(st&&st.k!=="back"&&st.k!=="talk"&&st.k!=="fight")await sSay(["🧭 "+st.o]);
    if(st&&(st.k==="dex"||st.k==="badge"))await qCheckAuto(id);
    return true}
  // 3) misión ya hecha: frase de después
  for(const id in QD){const q=QD[id];if(qDone(id)&&qSame(q.g,me)&&q.after){await qSay(n.n,qTxt([exPick(q.after)]));return true}}
  // 4) (9.44.1) sin nada nuevo que hacer, siempre contesta: te recuerda lo que falta de su misión, te da las gracias o te
  // saluda (antes, a quien solo está por una misión no se le podía volver a hablar mientras estaba en curso)
  for(const id in QD){const q=QD[id],o=qOf(id);if(!o||o.r||!qSame(q.g,me))continue;const st=q.st[o.s],ob=st&&st.o?st.o.charAt(0).toLowerCase()+st.o.slice(1):"";
    await qSay(n.n,qTxt(["¿Qué tal va lo de «"+q.n+"»?",ob?"Recuerda: "+ob+".":"¡Cuento contigo!"],o));return true}
  if(n.qst){if(Object.keys(QD).some(id=>qDone(id)&&qSame(QD[id].g,me))){await qSay(n.n,[exPick(["¡Gracias otra vez por tu ayuda!","Todavía me acuerdo de lo que hiciste por mí. ¡Gracias!","¡Hola de nuevo! Me alegra verte."])]);return true}
    await qSay(n.n,[exPick(["¡Hola! Ahora tengo mucho que hacer… Vuelve más adelante.","¿Qué tal tu viaje? Quizá más adelante te pida un favor.","¡Hola! Hace un día estupendo, ¿verdad?"])]);return true}
  return false}
// ---------- buscar objetos: se examinan mirando hacia ellos (o pisándolos) ----------
async function qFind(x,y){for(const id in QD){const st=qStage(id),fp=qFP(id);if(!fp||fp[1]!==x||fp[2]!==y)continue;
  snd("lvl");await qSay(null,qTxt(st.say,qOf(id)));await qAdvance(id);return true}return false}
{const _i=exInteract;exInteract=function(){if(!EX.dlg&&!EX.mv&&!EX.trans&&!EX.cut&&!EX.choice&&EX.M){const[dx,dy]=EXDIR[EX.f],x=EX.x+dx,y=EX.y+dy,n=EX.npcs.find(q=>q.px===x&&q.py===y);
    if(n&&n.n&&(qMark(n)||n.qst||Object.keys(QD).some(id=>qDone(id)&&qSame(QD[id].g,{m:EX.map,n:n.n})&&QD[id].after&&Math.random()<.5))){n.f=OPP[EX.f];let used=false;stRun(async()=>{used=await qTalk(n)}).then(()=>{if(!used&&!n.qst){EX.cut=0;_i.apply(this,[])}});return}
    if(!n&&Object.keys(QD).some(id=>{const fp=qFP(id);return fp&&fp[1]===x&&fp[2]===y})){stRun(()=>qFind(x,y));return}}
  return _i.apply(this,arguments)}}
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&EX.M)for(const id in QD){const fp=qFP(id);if(fp&&fp[1]===EX.x&&fp[2]===EX.y){stRun(()=>qFind(EX.x,EX.y));break}}}catch(e){}return r}}
// etapas «visit»: al entrar en el mapa
{const _l=exLoad;exLoad=function(m){const r=_l.apply(this,arguments);try{setTimeout(()=>{if(EX.map!==m||EX.title)return;for(const id in QD){const st=qStage(id);if(st&&st.k==="visit"&&st.m===m){stRun(async()=>{await qSay(null,qTxt(st.say,qOf(id)));await qAdvance(id)});break}}},900)}catch(e){}return r}}
// ---------- objetivo de la misión fijada debajo del de la historia ----------
function qPinned(){const q=qSt(),ids=Object.keys(QD).filter(qActive);if(!ids.length)return null;const id=ids.includes(q._pin)?q._pin:ids.sort((a,b)=>(qOf(b).t||0)-(qOf(a).t||0))[0];return id}
function qHud(){try{const o=$("exObj");if(!o||o.hidden)return;let m=o.querySelector(".xquest");const id=qPinned();
  if(!id){if(m)m.remove();return}if(!m){m=document.createElement("small");m.className="xquest";o.appendChild(m)}const st=qStage(id),t="🧭 "+QD[id].n+": "+(st?st.o:"");if(m.textContent!==t)m.textContent=t}catch(e){}}
{const _h=stHud;stHud=function(){const r=_h.apply(this,arguments);qHud();return r}}
// ---------- diario de misiones (menú lateral → 📜 Misiones) ----------
const QREG={pra:"🌿 Pradera",esc:"❄️ Escarcha",bra:"🌋 Brasa",tor:"⚡ Tormenta",cel:"🌙 Celeste"};
function qJournal(){const sc=(EX.cv&&EX.cv.closest(".exscr"))||document.querySelector(".exwrap .exscr");if(!sc)return;let o=$("exQuest");
  if(!o){o=document.createElement("div");o.id="exQuest";o.className="extcard";sc.appendChild(o);o.addEventListener("click",e=>{if(e.target===o||e.target.closest("[data-qx]"))qJClose();const p=e.target.closest("[data-qpin]");if(p){qSt()._pin=p.dataset.qpin;save();qHud();qJournal()}})}
  const ids=Object.keys(QD),act=ids.filter(qActive),done=ids.filter(qDone),avail=ids.filter(id=>!qOf(id)&&qReqOk(QD[id])),pin=qPinned();
  const row=(id,kind)=>{const q=QD[id],st=qStage(id);return '<div class="qjrow '+kind+(id===pin?' pin':'')+'"><span class="qjreg">'+(QREG[q.reg]||"")+'</span><b>'+esc(q.n)+'</b>'+
    (kind==="act"?'<small>🧭 '+esc(st?st.o:"")+'</small><small class="mut">Etapa '+(qOf(id).s+1)+' de '+q.st.length+' · de '+esc(q.g.n)+'</small>'+(id===pin?'<em>📌 Fijada</em>':'<button type="button" data-qpin="'+id+'">📌 Fijar</button>'):
     kind==="av"?'<small>❗ Habla con '+esc(q.g.n)+' en '+esc((EXM[q.g.m]||{}).n||q.g.m)+'</small>':'<small class="mut">✅ Completada</small>')+'</div>'};
  o.innerHTML='<div class="qjbox" role="dialog" aria-label="Misiones"><div class="qjhd"><b>📜 MISIONES</b><small>'+done.length+' / '+ids.length+' completadas</small><button type="button" class="alt" data-qx="1" aria-label="Cerrar">✕</button></div>'+
    '<div class="qjsec"><h4>En curso ('+act.length+')</h4>'+(act.length?act.map(id=>row(id,"act")).join(""):'<small class="mut">No tienes misiones en curso. Busca a los personajes con ❗ encima.</small>')+'</div>'+
    (avail.length?'<div class="qjsec"><h4>Disponibles ('+avail.length+')</h4>'+avail.map(id=>row(id,"av")).join("")+'</div>':'')+
    (done.length?'<div class="qjsec"><h4>Completadas ('+done.length+')</h4>'+done.map(id=>row(id,"done")).join("")+'</div>':'')+'</div>';
  o.hidden=false;EX.keys={};EX.kst=[];snd("ui")}
function qJClose(){const o=$("exQuest");if(o&&!o.hidden){o.hidden=true;snd("ui");try{EX.cv.focus({preventScroll:true})}catch(e){}}}
try{XOV_IDS.push("exQuest")}catch(e){}
window.addEventListener("keydown",e=>{const o=$("exQuest");if(!o||o.hidden)return;if(e.key==="Escape"||(typeof exAct==="function"&&["b","menu"].includes(exAct(e.key)))){e.preventDefault();e.stopPropagation();qJClose()}else if(!/^Tab$/.test(e.key))e.stopPropagation()},true);
setInterval(()=>{const o=$("exQuest");if(o&&!o.hidden){EX.keys={};EX.kst=[]}},100);
try{if(!EXM_IT.some(x=>x[0]==="quest"))EXM_IT.splice(Math.max(0,EXM_IT.findIndex(x=>x[0]==="map")),0,["quest","📜","Misiones"])}catch(e){}
{const _md=exMenuDo;exMenuDo=function(k){if(k==="quest"){try{exMenuClose(true)}catch(e){}qJournal();return}return _md.apply(this,arguments)}}
// ---------- marcadores de misión también en el minimapa (pequeño y ampliado) (9.6.5) ----------
if(typeof exMiniDraw==="function"){const _m=exMiniDraw;exMiniDraw=function(){const r=_m.apply(this,arguments);
  try{const w=$("exMini"),cv=$("exMiniCv");if(!w||w.hidden||!cv||!EX.M)return r;const k=EXMM.big?3:2,Z=EXMM.S*k,g=cv.getContext("2d"),t=performance.now();
    const pin=(x,y,mk,col)=>{const R=Math.max(EXMM.big?9:7.5,Z*.7),X=(x+.5)*Z,Y=(y+.5)*Z-R*1.15+Math.sin(t/260)*Math.max(.6,Z*.08);
      g.save();g.beginPath();g.moveTo(X-R*.45,Y+R*.7);g.lineTo(X,Y+R*1.35);g.lineTo(X+R*.45,Y+R*.7);g.closePath();g.fillStyle="#1d1530";g.fill();
      g.beginPath();g.arc(X,Y,R,0,7);g.fillStyle=col;g.fill();g.lineWidth=Math.max(1.5,k*.8);g.strokeStyle="#1d1530";g.stroke();
      g.fillStyle="#1d1530";g.font="bold "+Math.round(R*1.35)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(mk,X,Y+R*.08);g.restore()};
    (EX.npcs||[]).forEach(n=>{if(n.hide||n.gone)return;const mk=qMark(n);if(mk)pin(n.px,n.py,mk,mk==="!"?"#ffd23f":"#5ab4ff")});
    for(const id in QD){const fp=qFP(id);if(fp)pin(fp[1],fp[2],"★","#fff0a0")}
  }catch(e){}return r}}
