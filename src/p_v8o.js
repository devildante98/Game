// =====================================================================================
// ÁRBOLES DE ESPECIALIZACIÓN (9.8): cada edificio y los guantes tienen 3 ramas de 3 niveles.
// Cada estrella del edificio da 1 punto (guantes: niveles 1, 5, 10, 20 y 30), así que con 5 puntos y 9 nodos hay que elegir.
// · Rama 1 de un edificio: + producción de ESE edificio (+15/+30/+50 %). Nada de producción global (ya está la Investigación).
// · Rama 2: rebaja del precio de sus mejoras (−4/−8/−12 %).
// · Rama 3: un premio distinto en cada edificio (tickets, objetos, huevos o ×2 temporal), cada pocas horas.
// · Guantes: crítico (×3), combo al tocar seguido y doble toque.
// Las cuentas de producción, precios y toques son las mismas que en _server/economia.js (el servidor las comprueba).
// =====================================================================================
const UT_P=[0,.15,.3,.5],UT_C=[0,.04,.08,.12],UT_CRIT=[0,.05,.08,.12],UT_COMBO=[0,.1,.2,.3],UT_DBL=[0,.08,.12,.16];
const UT_GLP=[1,5,10,20,30];
const UTD={
 cl:{b:[{ic:"💥",n:"Potencia",k:"crit",nd:["Potencia","Clic crítico","Golpe maestro"]},{ic:"⚡",n:"Velocidad",k:"combo",nd:["Velocidad","Combo","Racha infinita"]},{ic:"🎯",n:"Precisión",k:"dbl",nd:["Precisión","Doble toque","Toque perfecto"]}]},
 0:{b:[{ic:"👥",n:"Reclutamiento",k:"p",nd:["Reclutamiento","Equipo profesional","Ejército de entrenadores"]},{ic:"📘",n:"Formación",k:"c",nd:["Formación","Academia Pokémon","Entrenadores de élite"]},
   {ic:"🧭",n:"Exploración",k:"it",nd:["Exploración","Expediciones","Exploradores legendarios"],v:[[8,{pb:5}],[8,{pb:5,ub:2}],[8,{ub:5,cand:1}]]}]},
 1:{b:[{ic:"🌿",n:"Alimentación",k:"p",nd:["Alimentación","Leche premium","Producción perfecta"]},{ic:"⚙️",n:"Automatización",k:"c",nd:["Automatización","Maquinaria industrial","Granja inteligente"]},
   {ic:"💰",n:"Comercialización",k:"tk",nd:["Comercialización","Distribución regional","Exportación mundial"],v:[[8,15],[8,25],[6,30]]}]},
 2:{b:[{ic:"👩‍⚕️",n:"Personal",k:"p",nd:["Personal","Enfermería experta","Equipo de élite"]},{ic:"🩺",n:"Equipamiento",k:"c",nd:["Equipamiento","Tecnología avanzada","Hospital Pokémon"]},
   {ic:"💊",n:"Medicina",k:"it",nd:["Medicina","Medicina experimental","Red sanitaria"],v:[[8,{pot:3,rev:1}],[8,{hpot:3,rev:2}],[8,{mpot:3,mrev:1}]]}]},
 3:{b:[{ic:"💗",n:"Cuidados",k:"p",nd:["Cuidados","Cuidador experto","Crianza excepcional"]},{ic:"🏡",n:"Instalaciones",k:"c",nd:["Instalaciones","Ampliación","Guardería de lujo"]},
   {ic:"🥚",n:"Incubación",k:"egg",nd:["Incubación","Incubadoras múltiples","Incubación industrial"],v:[[12,{C:80,R:20}],[8,{C:55,R:40,E:5}],[6,{C:30,R:55,E:15}]]}]},
 4:{b:[{ic:"⚔️",n:"Competiciones",k:"p",nd:["Competiciones","Torneo regional","Campeonato mundial"]},{ic:"⭐",n:"Prestigio",k:"c",nd:["Prestigio","Alto Mando","Campeón legendario"]},
   {ic:"🤝",n:"Patrocinadores",k:"tk",nd:["Patrocinadores","Grandes marcas","Patrocinio internacional"],v:[[8,20],[6,25],[6,40]]}]},
 5:{b:[{ic:"🏟️",n:"Ampliación",k:"p",nd:["Ampliación","Estadio nacional","Megaestadio"]},{ic:"📡",n:"Retransmisiones",k:"c",nd:["Retransmisiones","Televisión regional","Retransmisión mundial"]},
   {ic:"🎆",n:"Grandes eventos",k:"boost",nd:["Grandes eventos","Combates Dinamax","Festival legendario"],v:[[8,5],[8,10],[8,15]]}]},
 6:{b:[{ic:"⚛️",n:"Tecnología",k:"p",nd:["Tecnología","Energía infinita","Singularidad tecnológica"]},{ic:"🛠️",n:"Ingeniería",k:"c",nd:["Ingeniería","Automatización total","Supercomputación"]},
   {ic:"🧬",n:"Síntesis",k:"it",nd:["Síntesis","Síntesis avanzada","Revolución química"],v:[[12,{cand:1}],[12,{cand:2,tshard:1}],[12,{cand:3,tshard:2}]]}]}};
const utKey=i=>i===-1||i==="cl"?"cl":String(i);
// puntos que da el edificio (1 por estrella) o los guantes
function utPts(k){k=utKey(k);if(k==="cl"){const c=S.cl|0;return UT_GLP.filter(x=>c>=x).length}return gbTier(Math.max(0,(S.g||[])[+k]|0))}
// niveles de las 3 ramas; si el reparto no cuadra con los puntos, no cuenta nada (igual que el servidor)
function utLv(k){k=utKey(k);const u=S.ut&&typeof S.ut==="object"&&!Array.isArray(S.ut)?S.ut[k]:null;
  if(!Array.isArray(u)||u.length!==3||!u.every(v=>Number.isInteger(v)&&v>=0&&v<=3))return [0,0,0];return u[0]+u[1]+u[2]<=utPts(k)?u:[0,0,0]}
const utUsed=k=>{const u=utLv(k);return u[0]+u[1]+u[2]},utFree=k=>Math.max(0,utPts(k)-utUsed(k));
const utPm=i=>1+UT_P[utLv(i)[0]],utCm=i=>1-UT_C[utLv(i)[1]];
// ×2 temporal del Estadio (solo en el juego; el servidor deja margen para eventos)
const utBoost=()=>S.utb&&Date.now()<S.utb&&utLv("5")[2]>0?2:1;
// si bajan los puntos (p. ej. tras una corrección de un administrador), se quitan nodos empezando por la última rama
function utFix(){if(!S.ut||typeof S.ut!=="object"||Array.isArray(S.ut)){if(S.ut!=null)S.ut={};return}let ch=false;
  for(const k in S.ut){let u=S.ut[k];if(!UTD[k]||!Array.isArray(u)||u.length!==3){delete S.ut[k];ch=true;continue}
    u=u.map(v=>Math.max(0,Math.min(3,v|0)));let p=utPts(k);for(let j=2;j>=0&&u[0]+u[1]+u[2]>p;j--)while(u[j]>0&&u[0]+u[1]+u[2]>p)u[j]--;
    if(u.join()!==S.ut[k].join()){S.ut[k]=u;ch=true}}
  if(ch){window._gk=null;window._fk=null;save()}}
setInterval(()=>{try{utFix()}catch(e){}},5000);

// ---------- textos ----------
const utIt=o=>Object.keys(o).map(k=>o[k]+" "+IN2(k)).join(", ");
function utEff(br,l){if(!l)return "";const v=br.v&&br.v[l-1];switch(br.k){
  case "p":return "+"+Math.round(UT_P[l]*100)+" % de producción de este edificio";
  case "c":return "−"+Math.round(UT_C[l]*100)+" % al precio de sus mejoras";
  case "crit":return Math.round(UT_CRIT[l]*100)+" % de toques críticos (×3 tickets)";
  case "combo":return "Tocar seguido da hasta +"+Math.round(UT_COMBO[l]*100)+" % por toque";
  case "dbl":return Math.round(UT_DBL[l]*100)+" % de toques dobles";
  case "tk":return "Cada "+v[0]+" h: "+v[1]+" min de producción";
  case "it":return "Cada "+v[0]+" h: "+utIt(v[1]);
  case "egg":return "Cada "+v[0]+" h: un huevo ("+Object.keys(v[1]).map(r=>({C:"común",R:"raro",E:"épico"})[r]+" "+v[1][r]+" %").join(" · ")+")";
  case "boost":return "×2 a toda la producción durante "+v[1]+" min (cada "+v[0]+" h)"}return ""}
const UT_KD={p:"Producción",c:"Ahorro",crit:"Críticos",combo:"Combo",dbl:"Doble toque",tk:"Tickets",it:"Objetos",egg:"Huevos",boost:"Evento ×2"};

// ---------- premios de la rama 3 ----------
const utWait=k=>{const br=UTD[k]&&UTD[k].b[2],l=utLv(k)[2];if(!br||!br.v||!l)return -1;const h=br.v[l-1][0],last=(S.utc&&S.utc[k])||0;return Math.max(0,last+h*36e5-Date.now())};
const utReady=k=>utWait(k)===0&&!(UTD[k].b[2].k==="boost"&&utBoost()>1);
const utAnyReady=()=>Object.keys(UTD).some(k=>k!=="cl"&&utReady(k));
const utAlert=()=>{try{return utAnyReady()||Object.keys(UTD).some(k=>utFree(k)>0&&utUsed(k)<9)}catch(e){return false}};
const utTime=ms=>{const m=Math.ceil(ms/6e4);return m>=60?Math.floor(m/60)+" h "+(m%60?m%60+" min":""):m+" min"};
function utEgg(w){const rs=Object.keys(w),tot=rs.reduce((a,r)=>a+w[r],0);let x=Math.random()*tot,r=rs[0];for(const q of rs){x-=w[q];if(x<=0){r=q;break}}
  let p=null;for(let i=0;i<40;i++){const c=pickR(r);if(c&&(typeof v8Base!=="function"||v8Base(c))&&!(typeof isSup==="function"&&isSup(c[0]))){p=c;break}}return p}
function utClaim(k,quiet){if(!utReady(k))return "";const br=UTD[k].b[2],l=utLv(k)[2],v=br.v[l-1];S.utc=S.utc&&typeof S.utc==="object"?S.utc:{};S.utc[k]=Date.now();let msg="";
  if(br.k==="tk"){const t=Math.round(tps()/utBoost()*60*v[1]);S.t+=t;msg="💰 "+br.n+": +"+fmt(t)+" 🎟️"}
  else if(br.k==="it"){S.bag=S.bag||{};for(const i in v[1])S.bag[i]=(S.bag[i]|0)+v[1][i];msg=br.ic+" "+br.n+": "+utIt(v[1])}
  else if(br.k==="egg"){const p=utEgg(v[1]);if(!p){delete S.utc[k];return ""}const sh=Math.random()<.01,lv=typeof clampL==="function"?clampL(Math.max(5,Math.min(typeof lvCap==="function"?lvCap():50,typeof leadLevel==="function"?leadLevel():5))):5;
    const nw=giveMon(p[0],lv,sh);msg="🥚 ¡Ha eclosionado un huevo de la Guardería: "+(sh?"✨ ":"")+p[0]+"!"+(nw?" ¡Nuevo en tu Pokédex!":"");if(nw||sh||p[2]==="E")try{diaryAdd("🥚","Huevo de la Guardería: "+(sh?"✨ ":"")+p[0],p[0],sh?1:0,"pk")}catch(e){}}
  else if(br.k==="boost"){S.utb=Date.now()+v[1]*6e4;msg="🎆 ¡"+br.n+"! Toda tu producción va ×2 durante "+v[1]+" min"}
  window._gk=null;if(quiet)return msg;save();try{snd("lvl")}catch(e){}toast(msg);try{render()}catch(e){}utDraw();return msg}
// (9.11.1) recoger de una vez todos los premios de especialización que estén listos
// (9.12.2) premios (tickets, objetos, huevos) y activaciones (el ×2 del Estadio) van por separado:
// «Recoger todo» nunca activa un ×2; para eso está «Activar todo»
const utIsAct=k=>!!(UTD[k]&&UTD[k].b[2]&&UTD[k].b[2].k==="boost");
const utReadyKeys=act=>Object.keys(UTD).filter(k=>k!=="cl"&&utReady(k)&&(act==null||utIsAct(k)===!!act));
function utClaimAll(act){const K=utReadyKeys(!!act);if(!K.length){toast(act?"No hay nada para activar.":"No hay premios de especialización listos.");return}
  const L=K.map(k=>utClaim(k,true)).filter(Boolean);if(!L.length)return;save();try{snd("lvl")}catch(e){}try{render()}catch(e){}try{utDraw()}catch(e){}try{upgDraw()}catch(e){}
  if(typeof nxModal==="function"){nxModal('<div class="hofb">'+(act?'🎆':'🎁')+'</div><h3>'+(act?'¡Activado!':'¡Premios recogidos!')+'</h3><ul class="utall">'+L.map(m=>'<li>'+esc(m)+'</li>').join("")+'</ul><button type="button" id="utAllOk">¡Genial!</button>');const m=$("nxM");if(m)m.style.zIndex="9700";const b=$("utAllOk");if(b){b.onclick=()=>{if(m)m.style.zIndex="";nxModalClose()};try{b.focus()}catch(e){}}}
  else toast(L.join(" · "))}
// botones «Recoger todo» y «Activar todo» en la ventana de Mejoras (cada uno solo si hay algo listo)
{const _d=upgDraw;upgDraw=function(){const r=_d.apply(this,arguments);try{const M=document.getElementById("upgM");if(!M)return r;const q=M.querySelector(".upgq");if(!q)return r;
  const mk=(cls,act)=>{let b=q.querySelector("."+cls);if(!b){b=document.createElement("button");b.type="button";b.className="utall-b "+cls;b.dataset.utall=act?"act":"1";const t=q.querySelector(".upgtot");q.insertBefore(b,t||null)}return b};
  const b1=mk("utall-r",0),b2=mk("utall-a",1),n1=utReadyKeys(false).length,n2=utReadyKeys(true).length;
  const h1=n1?"🎁 Recoger todo <b>"+n1+"</b>":"",h2=n2?"🎆 Activar todo <b>"+n2+"</b>":"";
  if(b1._h!==h1){b1._h=h1;b1.innerHTML=h1}b1.hidden=!n1;if(b2._h!==h2){b2._h=h2;b2.innerHTML=h2}b2.hidden=!n2}catch(e){}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-utall]");if(!b)return;e.stopPropagation();utClaimAll(b.dataset.utall==="act")},true);
// (9.53) modo automático: recoge los premios y/o activa el ×2 del Estadio en cuanto estén listos (con el juego abierto)
const utAuto=()=>{const o=S.uta&&typeof S.uta==="object"&&!Array.isArray(S.uta)?S.uta:{};return {r:!!o.r,a:!!o.a}};
const utHasR=()=>Object.keys(UTD).some(k=>k!=="cl"&&!utIsAct(k)&&utLv(k)[2]>0),utHasA=()=>utLv("5")[2]>0;
function utAutoSet(w){const o=utAuto();o[w]=!o[w];S.uta=o;save();try{snd("ui")}catch(e){}
  toast(w==="a"?(o.a?"🤖 El ×2 del Estadio se activará solo en cuanto esté listo.":"El ×2 del Estadio ya no se activa solo."):(o.r?"🤖 Los premios de especialización se recogerán solos en cuanto estén listos.":"Los premios de especialización ya no se recogen solos."));
  utAutoRun();try{upgDraw()}catch(e){}try{utDraw()}catch(e){}}
function utAutoRun(){try{if(!S||!S.owned)return;const o=utAuto();if(!o.r&&!o.a)return;const K=[];if(o.r)K.push(...utReadyKeys(false));if(o.a)K.push(...utReadyKeys(true));if(!K.length)return;
  const L=K.map(k=>utClaim(k,true)).filter(Boolean);if(!L.length)return;save();try{snd("lvl")}catch(e){}try{render()}catch(e){}try{utDraw()}catch(e){}try{upgDraw()}catch(e){}
  toast("🤖 "+L.join(" · "))}catch(e){}}
setInterval(utAutoRun,5000);
// interruptores en la ventana de Mejoras (solo si ya tienes algún premio de la rama 3)
{const _d=upgDraw;upgDraw=function(){const r=_d.apply(this,arguments);try{const M=document.getElementById("upgM");if(!M)return r;const q=M.querySelector(".upgq");if(!q)return r;
  let w=M.querySelector(".utauto");if(!w){w=document.createElement("div");w.className="utauto";q.insertAdjacentElement("afterend",w)}
  const o=utAuto(),hr=utHasR(),ha=utHasA(),sw=(k,on,t)=>'<button type="button" class="utsw'+(on?' on':'')+'" data-utauto="'+k+'" role="switch" aria-checked="'+on+'"><i></i>'+t+'</button>';
  const h=hr||ha?'<small>🤖 Automático:</small>'+(hr?sw("r",o.r,"Recoger premios"):"")+(ha?sw("a",o.a,"Activar ×2 del Estadio"):""):"";
  if(w._h!==h){w._h=h;w.innerHTML=h}w.hidden=!h}catch(e){}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-utauto]");if(!b)return;e.stopPropagation();utAutoSet(b.dataset.utauto)},true);

// ---------- toques: crítico, combo y doble ----------
const UTC={n:0,last:0};
{const tr=$("train");if(tr)tr.addEventListener("click",e=>{const L=utLv("cl");if(!L[0]&&!L[1]&&!L[2])return;const base=cpc(),nw=performance.now();let x=0,tag="";
  if(L[1]){UTC.n=nw-UTC.last<450?Math.min(25,UTC.n+1):0;UTC.last=nw;x+=base*UT_COMBO[L[1]]*UTC.n/25}
  if(L[0]&&Math.random()<UT_CRIT[L[0]]){x+=base*2;tag="¡Crítico! ×3"}
  if(L[2]&&Math.random()<UT_DBL[L[2]]){x+=base;tag=tag?tag+" +¡Doble!":"¡Doble!"}
  if(x>0)S.t+=x;if(tag&&!hubCalm())utPop(e,tag,base*(tag.includes("×3")?3:2))})}
function utPop(e,t,amt){try{const f=$("fx")||document.body,r=f.getBoundingClientRect(),b=$("train").getBoundingClientRect(),s=document.createElement("span");s.className="utpop";
  s.innerHTML="<b>"+t+"</b> +"+gmK(amt);s.style.left=((e.clientX||b.left+b.width/2)-r.left)+"px";s.style.top=((e.clientY||b.top+b.height/3)-r.top-30)+"px";f.appendChild(s);setTimeout(()=>s.remove(),900)}catch(x){}}

// ---------- ventana del árbol ----------
let UTK=null;
function utOpen(k){UTK=utKey(k);let M=$("utM");if(!M){M=document.createElement("div");M.id="utM";M.setAttribute("role","dialog");M.setAttribute("aria-modal","true");document.body.appendChild(M);
    M.addEventListener("click",e=>{if(e.target===M||e.target.closest(".utx")){utClose();return}const b=e.target.closest("[data-utn]");if(b&&!b.disabled){utBuy(+b.dataset.utn);return}
      if(e.target.closest("[data-utc]")){utClaim(UTK);return}if(e.target.closest("[data-utr]"))utReset()});
    document.addEventListener("keydown",e=>{const m=$("utM");if(e.key==="Escape"&&m&&!m.hidden){e.stopPropagation();utClose()}},true)}
  M.hidden=false;M._h="";utFix();utDraw();try{snd("ui")}catch(e){}clearInterval(M._iv);M._iv=setInterval(()=>{if(M.hidden){clearInterval(M._iv);return}utDraw()},1000)}
function utClose(){const M=$("utM");if(M){M.hidden=true;clearInterval(M._iv)}try{upgDraw()}catch(e){}}
function utBuy(j){const k=UTK;if(utFree(k)<1)return;S.ut=S.ut&&typeof S.ut==="object"&&!Array.isArray(S.ut)?S.ut:{};const u=utLv(k).slice();if(u[j]>=3)return;u[j]++;S.ut[k]=u;
  const br=UTD[k].b[j];if(u[j]===1&&br.v&&!(S.utc&&S.utc[k]))(S.utc=S.utc||{})[k]=0;
  window._gk=null;window._fk=null;save();try{snd("capok")}catch(e){}toast(br.ic+" "+br.nd[u[j]-1]+": "+utEff(br,u[j]));try{render()}catch(e){}utDraw()}
function utReset(){const k=UTK;if(!utUsed(k))return;const d=typeof v8Day==="function"?v8Day():today();S.utr=S.utr&&typeof S.utr==="object"?S.utr:{};
  if(S.utr[k]===d){toast("Solo puedes reiniciar cada especialización una vez al día.");return}
  askOk("¿Reiniciar la especialización? Recuperas todos sus puntos para repartirlos de nuevo (una vez al día). Los premios mantienen su tiempo de espera.").then(ok=>{if(!ok)return;S.ut[k]=[0,0,0];S.utr[k]=d;window._gk=null;window._fk=null;save();try{render()}catch(e){}utDraw()})}
function utDraw(){const M=$("utM");if(!M||M.hidden||!UTK)return;const k=UTK,D=UTD[k],L=utLv(k),pts=utPts(k),fr=utFree(k),gl=k==="cl";
  const nm=gl?"Guantes de entrenador":(GBS[+k]||G[+k][0]),ic=gl?"🥊":(GI[+k]||"🏠");
  const nx=gl?UT_GLP.find(x=>(S.cl|0)<x):[1,10,25,50,100].find(x=>((S.g||[])[+k]|0)<x);
  const col=(br,j)=>{const l=L[j];let h='<div class="utcol k'+br.k+'"><div class="utbh"><span>'+br.ic+'</span><b>'+esc(br.n)+'</b><small>'+UT_KD[br.k]+'</small></div>';
    for(let q=0;q<3;q++){const own=l>q,next=l===q,can=next&&fr>0;
      h+=(q?'<i class="utln'+(own?' on':'')+'"></i>':'')+'<button type="button" class="utn'+(own?' own':next?' nx':' lk')+'" data-utn="'+j+'"'+(can?'':' disabled')+'><b>'+esc(br.nd[q])+'</b><small>'+utEff(br,q+1)+'</small>'+(own?'<em>✓</em>':can?'<em class="utp">+1 punto</em>':next?'<em>🔒 sin puntos</em>':'<em>🔒</em>')+'</button>'}
    if(j===2&&br.v&&l){const w=utWait(k),bo=br.k==="boost"&&utBoost()>1;h+='<div class="utrw">'+(bo?'🎆 ¡×2 activo! Quedan '+utTime(S.utb-Date.now()):w===0?'<button type="button" class="utcl" data-utc="1">'+(br.k==="boost"?"🎆 Activar ×2":"🎁 Recoger")+'</button>':'⏳ Próximo en '+utTime(w))+(function(){const o=utAuto(),on=br.k==="boost"?o.a:o.r;return '<button type="button" class="utsw sm'+(on?' on':'')+'" data-utauto="'+(br.k==="boost"?"a":"r")+'" role="switch" aria-checked="'+on+'"><i></i>🤖 '+(br.k==="boost"?"Activar solo":"Recoger solo")+'</button>'})()+'</div>'}
    return h+'</div>'};
  const h='<div class="utw"><div class="uth"><span class="uti">'+ic+'</span><div><b>Especialización · '+esc(nm)+'</b><small>'+(gl?"1 punto en los niveles 1, 5, 10, 20 y 30 de los guantes":"1 punto por cada estrella del edificio (niveles 1, 10, 25, 50 y 100)")+'</small></div><button class="utx" aria-label="Cerrar">✕</button></div>'+
    '<div class="utpts"><span>Puntos: <b>'+fr+'</b> libres · '+utUsed(k)+' / '+pts+' usados</span>'+(nx?'<small>Siguiente punto en el nivel '+nx+'</small>':'<small>¡Todos los puntos conseguidos!</small>')+(utUsed(k)?'<button type="button" class="utrs" data-utr="1">↺ Reiniciar</button>':'')+'</div>'+
    '<div class="utgrid">'+D.b.map(col).join("")+'</div><p class="utnote">'+(gl?"Con 5 puntos y 9 mejoras, elige tu estilo: críticos, combos o toques dobles.":"Con 5 puntos y 9 mejoras, elige: más producción de este edificio, mejoras más baratas o su premio especial.")+'</p></div>';
  if(M._h!==h){const g=M.querySelector(".utgrid"),y=g?g.scrollTop:0;M.innerHTML=h;M._h=h;const g2=M.querySelector(".utgrid");if(g2)g2.scrollTop=y}}
// botón de cada tarjeta de «Mejoras»
function utBtn(i){const k=utKey(i);if(!UTD[k])return "";const pts=utPts(k);if(!pts)return '<button type="button" class="utb off" data-ut="'+k+'" title="Especialización: consigue la primera estrella">🌳 Especialización 🔒</button>';
  const fr=utFree(k),rd=k!=="cl"&&utReady(k),bo=k==="5"&&utBoost()>1;
  return '<button type="button" class="utb'+(fr||rd?' hot':'')+'" data-ut="'+k+'">🌳 Especialización'+(fr?' <b>+'+fr+'</b>':'')+(rd?' <b>🎁</b>':'')+(bo?' <b>×2</b>':'')+'</button>'}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ut]");if(!b)return;e.stopPropagation();const k=b.dataset.ut;if(!utPts(k)){toast(k==="cl"?"Sube los guantes al nivel 1 para conseguir tu primer punto.":"Mejora el edificio para conseguir su primera estrella y tu primer punto.");return}utOpen(k)},true);
// el ×2 del Estadio se ve en la producción del pueblo
setInterval(()=>{try{const on=utBoost()>1;document.body.classList.toggle("utboost",on);if(on!==window._utbo){window._utbo=on;window._gk=null;render()}}catch(e){}},1000);
// para el resto del juego (que se carga antes que este archivo)
window.UTX={pm:utPm,cm:utCm,boost:utBoost,alert:utAlert,btn:utBtn};
