// =====================================================================================
// 9.20 · CASINO POKÉMON
// Sala recreativa SIN APUESTAS: cada día hay fichas gratis (no se compran con nada) y cada partida gasta una. Ninguna
// jugada quita nada: siempre hay premio (tickets según tu pueblo, objetos y Puntos del Casino ⭐), y cuanto mejor sale,
// mejor es. Los puntos se canjean en el Mostrador de premios. Todo lo decide el servidor (_server/casino.js): aquí solo
// se enseña con su animación. Las tablas de premios son las mismas que allí (si se cambian, en los dos sitios).
// El Bingo (p_v8f.js) también vive en este menú.
// =====================================================================================
const CAS_FMAX=15;
const CAS={st:null,ok:0,busy:0,res:{},sl:{},ru:{t:null,rot:0},cr:{sel:null,mons:null,run:0},bj:{h:null,shown:0}};
const CAS_T=["normal","fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"];
const CAS_TN=["Normal","Fuego","Agua","Planta","Eléctrico","Hielo","Lucha","Veneno","Tierra","Volador","Psíquico","Bicho","Roca","Fantasma","Dragón","Siniestro","Acero","Hada"];
const CAS_TRIO=[[3,1,2,"🌱 Iniciales"],[9,4,5,"☁️ Cielo"],[8,12,16,"⛰️ Montaña"],[11,7,0,"🌳 Bosque"],[10,13,15,"🌙 Misterio"],[14,17,6,"🐉 Leyenda"]];
// orden de las casillas en la rueda (18 = Poké Ball)
const CAS_WHEEL=[18,1,9,8,11,10,14,2,4,12,7,13,17,3,5,16,0,15,6];
const CAS_TXT={"casino-fichas":"Te has quedado sin fichas: mañana tendrás "+CAS_FMAX+" gratis, o compra más con tickets.",saldo:"No tienes tickets suficientes para esas fichas.","casino-rapido":"¡Un segundito! Espera a que termine la jugada.",
  "casino-puntos":"Aún no tienes Puntos del Casino suficientes.","casino-sin-mano":"No hay ninguna mano en juego.","casino-doblar":"Solo puedes doblar con tus dos primeras cartas.",
  "casino-premio":"Ese premio no existe.","casino-op":"Jugada no válida.",accion:"El Casino está abriendo sus puertas: inténtalo dentro de unos minutos (o recarga la página)."};
// premio de una jugada: minutos de producción de tu pueblo (como mínimo 3.000 🎟️ por minuto), como en el servidor
// (9.32.1) sin el «Evento ×2» de producción: el servidor no lo aplica a los premios (antes la tabla prometía el doble)
const casMin=()=>{let b=1;try{b=window.UTX?Math.max(1,+UTX.boost()||1):1}catch(e){}return Math.round(Math.max(3000,prodH(1/60)/b)*RMUL())};
const casTk=m=>fmt(Math.round(casMin()*m));
// (9.21) x: fichas compradas sin usar (no caducan) · pr: precio de una ficha que dijo el servidor
function casSt(){const d=v8Day();let o=S.casM&&typeof S.casM==="object"?S.casM:null;if(!o){o=S.casM={d,f:CAS_FMAX,x:0,p:0,n:0}}if(o.d!==d){o.d=d;o.f=CAS_FMAX+(o.x|0)}return o}
// fichas compradas: 2 minutos de producción cada una (como el servidor), sin límite
const CAS_BUY=[1,5,10,25,50];
const casPrice=()=>{const o=casSt();return o.pr>0?o.pr:Math.round(casMin()*2)};
const casF=()=>casSt().f|0;
const casOn=()=>!!(v8Uid()&&typeof window.srvAccion==="function");

// ---- dibujos (SVG propios): baya, Poké Ball, Super Ball, Ultra Ball, Caramelo Raro y Master Ball ----
const casBall=(top,extra)=>'<circle cx="20" cy="20" r="17.5" fill="#fafafa" stroke="#1d1d28" stroke-width="2"/><path d="M2.5 20a17.5 17.5 0 0 1 35 0z" fill="'+top+'" stroke="#1d1d28" stroke-width="2"/>'+(extra||"")+
  '<path d="M7 9.5a15 15 0 0 1 9-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/><rect x="2.5" y="18.6" width="35" height="2.8" fill="#1d1d28"/><circle cx="20" cy="20" r="5.6" fill="#fafafa" stroke="#1d1d28" stroke-width="2.6"/><circle cx="20" cy="20" r="2.2" fill="#fff" stroke="#bbb" stroke-width=".8"/>';
const CAS_SYM=[
  {n:"Baya",s:'<path d="M20 11c-1.5-5-7.5-6.5-11-4.5 3.5 1 6.5 3 11 4.5z" fill="#46b552" stroke="#1f6e2a" stroke-width="1.3"/><path d="M20 11c1.5-5 7.5-6.5 11-4.5-3.5 1-6.5 3-11 4.5z" fill="#46b552" stroke="#1f6e2a" stroke-width="1.3"/><circle cx="20" cy="23.5" r="13" fill="#3d7be0" stroke="#1d3f86" stroke-width="2"/><circle cx="14.5" cy="18.5" r="3.6" fill="#fff" opacity=".55"/><circle cx="25" cy="29" r="1.6" fill="#1d3f86" opacity=".5"/><circle cx="18" cy="31" r="1.3" fill="#1d3f86" opacity=".5"/>'},
  {n:"Poké Ball",s:casBall("#e3352b")},
  {n:"Super Ball",s:casBall("#2f6fd8",'<path d="M6.5 13.5l5.5-7 3.2 2.4-5.2 6.6z" fill="#e3352b"/><path d="M33.5 13.5l-5.5-7-3.2 2.4 5.2 6.6z" fill="#e3352b"/>')},
  {n:"Ultra Ball",s:casBall("#26262e",'<path d="M8 8.5h5.5v10H8zM26.5 8.5H32v10h-5.5z" fill="#ffcf2e"/>')},
  {n:"Caramelo Raro",s:'<path d="M3 12.5l8.5 7.5-8.5 7.5z" fill="#a9d6ff" stroke="#2a5ea8" stroke-width="1.6" stroke-linejoin="round"/><path d="M37 12.5l-8.5 7.5 8.5 7.5z" fill="#a9d6ff" stroke="#2a5ea8" stroke-width="1.6" stroke-linejoin="round"/><rect x="9.5" y="10.5" width="21" height="19" rx="9.5" fill="#4d8ff0" stroke="#2a5ea8" stroke-width="2"/><path d="M15.5 15.5l9 9M24.5 15.5l-9 9" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M13 14a7 7 0 0 1 5-2.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>'},
  {n:"Master Ball",s:casBall("#7a3fc4",'<circle cx="10.5" cy="12" r="3.6" fill="#f06ab4"/><circle cx="29.5" cy="12" r="3.6" fill="#f06ab4"/><path d="M14.5 15.5l2.2-7 3.3 4.4 3.3-4.4 2.2 7" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')}];
const casSym=(i,px)=>'<svg class="cassym" viewBox="0 0 40 40" width="'+(px||64)+'" height="'+(px||64)+'" aria-label="'+CAS_SYM[i].n+'" role="img">'+CAS_SYM[i].s+'</svg>';
// tragaperras: premios (como el servidor)
const CAS_SL3=[{m:3,p:8,it:{}},{m:5,p:12,it:{pb:5}},{m:8,p:20,it:{sb:5}},{m:14,p:32,it:{ub:5}},{m:25,p:55,it:{cand:3}},{m:60,p:150,it:{mb:1}}];
const CAS_SL2={m:1.5,p:5,it:{}},CAS_SL0={m:.7,p:3,it:{}};
const CAS_RU={ex:{m:10,p:35,it:{}},tr:{m:2.5,p:10,it:{}},pb:{m:4,p:15,it:{sb:3}},no:{m:.6,p:2,it:{}}};
const CAS_CRP=[.32,.24,.18,.13,.08,.05],CAS_CRW=[{m:2.2,p:6},{m:3,p:8},{m:4,p:11},{m:5.5,p:15},{m:8.5,p:24},{m:13,p:38}],CAS_CR2={m:1.2,p:4},CAS_CR0={m:.6,p:2};
const CAS_BJ={bj:{m:5,p:18},gana:{m:2.5,p:9},empate:{m:1.2,p:4},pierde:{m:.6,p:2}};
// Mostrador de premios (precios en ⭐, como el servidor)
const CAS_MOST=[
  {id:"ub10",c:40,n:"Ultra Ball ×10",d:"Para capturar en la Exploración",ic:()=>casSym(3,46)},
  {id:"cand3",c:60,n:"Caramelo Raro ×3",d:"Sube un nivel a un Pokémon",ic:()=>casSym(4,46)},
  {id:"ppmax",c:70,n:"PP máximos",d:"Más usos para un movimiento",ic:()=>'<span class="casemo">🧪</span>'},
  {id:"tshard",c:90,n:"Teralito",d:"Para la teracristalización",ic:()=>'<span class="casemo">💎</span>'},
  {id:"crys",c:250,n:"Cristal Supremo",d:"Despierta las formas supremas",ic:()=>'<span class="casemo">🔷</span>'},
  {id:"mb",c:400,n:"Master Ball",d:"Captura asegurada",ic:()=>casSym(5,46)},
  {id:"pk",c:300,n:"Pokémon sorpresa",d:"★ 20 % · ★★ 45 % · ★★★ 30 % · ★★★★ 5 % · ✨ 5 %",ic:()=>'<span class="casemo">🎁</span>'},
  {id:"pkl",c:1500,n:"Legendario sorpresa",d:"¡Un ★★★★ legendario seguro! · ✨ 10 %",ic:()=>'<span class="casemo">🌟</span>'}];

const casItTxt=it=>Object.keys(it||{}).filter(k=>it[k]).map(k=>it[k]+" "+IN2(k)).join(" + ");
const casPrTxt=pr=>[pr.t?"+"+fmt(pr.t)+" 🎟️":"",casItTxt(pr.it)?"+"+casItTxt(pr.it):"",pr.p?"+"+pr.p+" ⭐":""].filter(Boolean).join(" · ");
// lo que da cada resultado (para las tablas): «≈ 12.345 🎟️ + 5 Ultra Ball + 32 ⭐»
const casPrEst=(pr,mul)=>{mul=mul||1;const it={};Object.keys(pr.it||{}).forEach(k=>{it[k]=pr.it[k]*mul});return "≈ "+casTk(pr.m*mul)+" 🎟️"+(casItTxt(it)?" + "+casItTxt(it):"")+" + "+Math.round(pr.p*mul)+" ⭐"};

// ---- servidor ----
async function casAct(ac){
  if(!casOn()){toast("Inicia sesión con tu cuenta para jugar en el Casino.");return null}
  let out=null;
  try{const r=await window.srvAccion(Object.assign({k:"casino"},ac),srvJ,x=>{if(x&&x.casino){out=x.casino;casApply(out)}});
    if(!r||!r.ok){const m=(r&&CAS_TXT[r.why])||(r&&typeof srvErr==="function"&&srvErr(r))||"No se ha podido. Inténtalo en un momento.";if(m)toast("⚠️ "+m);
      if(r&&r.why==="casino-fichas"){const o=casSt();o.f=0;o.x=0;save();casHeadAll();casBuyShow()}return null}}
  catch(e){toast("⚠️ No hay conexión con el servidor. Inténtalo en un momento.");return null}
  return out}
function casApply(x){const o=casSt();
  if(typeof x.f==="number"){o.f=x.f;o.d=x.d||v8Day()}if(typeof x.fx==="number")o.x=x.fx;if(x.precio>0)o.pr=x.precio;if(typeof x.p==="number")o.p=x.p;
  if(x.op==="comprar")S.t=Math.max(0,(S.t||0)-(x.coste||0));if(typeof x.n==="number")o.n=x.n;CAS.st=x;CAS.ok=1;
  const pr=x.premio;if(pr){S.t=(S.t||0)+(pr.t||0);S.bag=S.bag||{};Object.keys(pr.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+pr.it[k]})}
  if(x.op==="canjear"){S.bag=S.bag||{};Object.keys(x.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+x.it[k]});
    if(x.mon&&PM[x.mon]){const lv=typeof clampL==="function"?clampL(Math.max(5,Math.min(typeof lvCap==="function"?lvCap():50,typeof leadLevel==="function"?leadLevel():5))):5;giveMon(x.mon,lv,!!x.sh);
      try{diaryAdd("🎰","Premio del Casino: "+(x.sh?"✨ ":"")+x.mon,x.mon,x.sh?1:0,"o")}catch(e){}}}
  try{qEv("casino")}catch(e){}
  save();render();casHeadAll()}
async function casLoad(){if(CAS.ok||!casOn()||CAS.loading)return;CAS.loading=1;await casAct({op:"ver"});CAS.loading=0;
  if(CAS.st&&CAS.st.bj&&!CAS.bj.h){CAS.bj.h=CAS.st.bj;CAS.bj.shown=0}casUIAll()}

// ---- cabecera común: fichas de hoy y puntos ----
function casHead(){const o=casSt(),f=o.f|0,x=Math.min(f,o.x|0),fr=f-x;
  return '<div class="cashead"><div class="caschips" title="Fichas gratis de hoy">'+Array.from({length:CAS_FMAX},(_,i)=>'<i class="'+(i<fr?'on':'')+'"></i>').join("")+'</div>'+
    '<div class="casstat"><b>🪙 '+fmt(f)+'</b><small>'+(x?fr+' gratis + '+fmt(x)+' compradas':'fichas de hoy')+'</small></div><div class="casstat"><b>⭐ '+fmt(o.p|0)+'</b><small>Puntos del Casino</small></div>'+
    '<button type="button" class="casbuyb" data-casbuy="1">➕ Comprar fichas</button>'+
    '<small class="casfree">🎁 '+CAS_FMAX+' fichas gratis cada día · aquí no se apuesta nada: ¡cada jugada tiene premio!</small></div>'}
function casHeadAll(){document.querySelectorAll(".cashead").forEach(h=>{const t=document.createElement("div");t.innerHTML=casHead();h.replaceWith(t.firstChild)})}
function casResult(id,html,cls){const e=$(id);if(!e)return;e.className="casres "+(cls||"");e.innerHTML=html;e.classList.remove("in");void e.offsetWidth;e.classList.add("in")}
const casNoAcc='<p class="mut casnoacc">🔒 Inicia sesión con tu cuenta para jugar en el Casino: las fichas y los premios los guarda el servidor.</p>';
const casBtnPlay=(id,txt,dis)=>'<button type="button" class="casgo" id="'+id+'"'+(dis?' disabled':'')+'>'+txt+' <small>🪙 1 ficha</small></button>';

// =================== TRAGAPERRAS ===================
const CAS_H=()=>innerWidth<560?64:92;
function casSlUI(){const b=$("casSlPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}if(CAS.sl.spin&&b.querySelector(".casslot"))return;
  const last=CAS.sl.last||[1,5,3];
  b.innerHTML=casHead()+'<div class="casslot"><div class="caslights"></div><div class="casreels">'+[0,1,2].map(i=>'<div class="casreel'+((CAS.sl.win||[])[i]?' win':'')+'" id="casR'+i+'"><div class="casstrip" style="transform:'+casY(3)+'">'+casStrip([last[i]],0)+'</div></div>').join("")+'</div><div class="casline"></div></div>'+
    '<div class="casrow">'+casBtnPlay("casSlGo","🎰 ¡Tirar de la palanca!",false)+'</div><div class="casres" id="casSlRes">'+(CAS.res.sl||'<span class="mut">Consigue tres iguales para el gran premio… ¡tres Master Ball es el bote!</span>')+'</div>'+
    '<div class="castab"><b>🏆 Tabla de premios</b>'+[5,4,3,2,1,0].map(i=>'<div class="castr"><span>'+casSym(i,30)+casSym(i,30)+casSym(i,30)+'</span><small>'+casPrEst(CAS_SL3[i])+'</small></div>').join("")+
    '<div class="castr"><span class="castx">Dos iguales</span><small>'+casPrEst(CAS_SL2)+'</small></div><div class="castr"><span class="castx">Cualquier otra</span><small>'+casPrEst(CAS_SL0)+' (¡siempre hay premio!)</small></div></div>';
  casSlPos()}
// tira de símbolos de un rodillo: «pre» símbolos al azar y luego los de L (el último, el que se queda en la línea)
function casStrip(L,pre){const a=[];for(let i=0;i<pre;i++)a.push(Math.floor(Math.random()*6));const all=[Math.floor(Math.random()*6)].concat(a,L,[Math.floor(Math.random()*6)]);
  return all.map(v=>'<div class="cascell">'+casSym(v,Math.round(CAS_H()*.72))+'</div>').join("")}
// posición de la tira para que la casilla n-2 quede en la línea (la ventana mide 1,55 casillas): solo CSS, sin medir
const casY=n=>"translateY(calc(var(--h) * "+(-(n-2)+.275).toFixed(3)+"))";
function casSlPos(){[0,1,2].forEach(i=>{const r=$("casR"+i);if(!r)return;const st=r.querySelector(".casstrip");st.style.transition="none";st.style.transform=casY(st.children.length)})}
async function casSlPlay(){if(CAS.busy||CAS.sl.spin)return;if(casF()<1){casBuyShow();return}
  CAS.busy=1;CAS.sl.win=[];casSlUI();CAS.sl.spin=1;snd("click");const go=$("casSlGo");if(go)go.disabled=true;
  [0,1,2].forEach(i=>{const r=$("casR"+i);if(!r)return;const st=r.querySelector(".casstrip");st.style.transition="none";st.style.transform="";st.innerHTML=[0,1,2,3,4,5,0,1,2,3,4,5].map(v=>'<div class="cascell">'+casSym(v,Math.round(CAS_H()*.72))+'</div>').join("");r.classList.add("spin");r.classList.remove("win")});
  const t0=performance.now(),x=await casAct({op:"slots"});
  if(!x){[0,1,2].forEach(i=>{const r=$("casR"+i);if(r)r.classList.remove("spin")});CAS.sl.spin=0;CAS.busy=0;casSlUI();return}
  await new Promise(r=>setTimeout(r,Math.max(0,700-(performance.now()-t0))));
  for(let i=0;i<3;i++){const r=$("casR"+i);if(!r)continue;const st=r.querySelector(".casstrip");r.classList.remove("spin");st.style.transition="none";st.innerHTML=casStrip([x.r[i]],10+i*5);
    const n=st.children.length;st.style.transform=casY(2);void st.offsetWidth;
    st.style.transition="transform "+(0.9+i*0.35)+"s cubic-bezier(.12,.8,.25,1.06)";st.style.transform=casY(n);
    setTimeout(()=>snd("click"),(900+i*350)*0.92)}
  await new Promise(r=>setTimeout(r,1750));
  CAS.sl.last=x.r;const k=x.k,big=k==="3",jack=big&&x.r[0]===5,L=x.r;
  CAS.sl.win=[0,1,2].map(i=>big||(k==="2"&&L.filter(v=>v===L[i]).length>1));
  const msg=jack?"💜 ¡¡BOTE!! ¡Tres Master Ball!":big?"🎉 ¡Tres "+CAS_SYM[x.r[0]].n+"!":k==="2"?"✨ ¡Dos iguales!":"🍀 Premio de consolación";
  CAS.res.sl='<b>'+msg+'</b><span>'+casPrTxt(x.premio)+'</span>';CAS.sl.spin=0;CAS.busy=0;casSlUI();casResult("casSlRes",CAS.res.sl,big?"rbig":k==="2"?"rmid":"");
  snd(big?"win":k==="2"?"lvl":"pop");if(big)try{burst(jack?"💜":"🎉",{x:innerWidth/2,y:innerHeight/2},jack?30:18,160,26)}catch(e){}
  const sl=document.querySelector(".casslot");if(sl&&big){sl.classList.remove("casflash");void sl.offsetWidth;sl.classList.add("casflash")}
}

// =================== RULETA DE TIPOS ===================
function casWheelSVG(){const N=19,a=360/N,R=150,c=160;let h='<svg viewBox="0 0 320 320" class="caswheel" aria-hidden="true"><circle cx="160" cy="160" r="158" fill="#2a1d4a"/>';
  CAS_WHEEL.forEach((w,k)=>{const a0=(k*a-a/2-90)*Math.PI/180,a1=(k*a+a/2-90)*Math.PI/180,x0=c+R*Math.cos(a0),y0=c+R*Math.sin(a0),x1=c+R*Math.cos(a1),y1=c+R*Math.sin(a1);
    const col=w===18?"#f4f1ff":(TC[CAS_T[w]]||"#888");h+='<path d="M160 160L'+x0.toFixed(1)+' '+y0.toFixed(1)+'A'+R+' '+R+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+'z" fill="'+col+'" stroke="#2a1d4a" stroke-width="2"/>';
    const am=(k*a-90)*Math.PI/180,tx=c+(R-24)*Math.cos(am),ty=c+(R-24)*Math.sin(am);
    h+=w===18?'<g transform="translate('+(tx-11).toFixed(1)+' '+(ty-11).toFixed(1)+') rotate('+(k*a).toFixed(1)+' 11 11)"><svg width="22" height="22" viewBox="0 0 40 40">'+CAS_SYM[1].s+'</svg></g>'
      :'<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" font-size="17" text-anchor="middle" dominant-baseline="central" transform="rotate('+(k*a).toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1)+')">'+(EM[CAS_T[w]]||"❔")+'</text>'});
  return h+'<circle cx="160" cy="160" r="44" fill="#2a1d4a" stroke="#ffd23f" stroke-width="4"/><circle cx="160" cy="160" r="30" fill="#ffd23f"/><text x="160" y="161" font-size="22" text-anchor="middle" dominant-baseline="central">🎡</text></svg>'}
function casRuUI(){const b=$("casRuPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}if(CAS.ru.spin&&b.querySelector(".caswheelw"))return;const t=CAS.ru.t;
  b.innerHTML=casHead()+'<div class="casrul"><div class="caswheelw"><div class="caspin"></div><div class="caswrot" id="casWrot" style="transform:rotate('+CAS.ru.rot+'deg)">'+casWheelSVG()+'</div></div>'+
    '<div class="castypes"><b>1️⃣ Elige tu tipo</b><small class="mut">Si sale tu tipo, ¡gran premio! Si sale otro de su trío, también ganas. La casilla Poké Ball es un comodín para todos.</small>'+
    CAS_TRIO.map(tr=>'<div class="castrio"><small>'+tr[3]+'</small><div>'+tr.slice(0,3).map(i=>'<button type="button" class="castype'+(t===i?' on':'')+'" data-casty="'+i+'" style="--tc:'+(TC[CAS_T[i]]||"#888")+'">'+(EM[CAS_T[i]]||"")+' '+CAS_TN[i]+'</button>').join("")+'</div></div>').join("")+
    '</div></div><div class="casrow">'+casBtnPlay("casRuGo",t==null?"🎡 Elige un tipo primero":"🎡 ¡Girar la ruleta! ("+(EM[CAS_T[t]]||"")+" "+CAS_TN[t]+")",t==null)+'</div>'+
    '<div class="casres" id="casRuRes">'+(CAS.res.ru||'<span class="mut">19 casillas: los 18 tipos y la Poké Ball.</span>')+'</div>'+
    '<div class="castab"><b>🏆 Premios</b><div class="castr"><span class="castx">🎯 Sale tu tipo</span><small>'+casPrEst(CAS_RU.ex)+'</small></div><div class="castr"><span class="castx">🤝 Sale otro de tu trío</span><small>'+casPrEst(CAS_RU.tr)+'</small></div>'+
    '<div class="castr"><span class="castx">'+casSym(1,22)+' Sale la Poké Ball</span><small>'+casPrEst(CAS_RU.pb)+'</small></div><div class="castr"><span class="castx">🍀 Cualquier otro</span><small>'+casPrEst(CAS_RU.no)+'</small></div></div>'}
async function casRuPlay(){const t=CAS.ru.t;if(CAS.busy||CAS.ru.spin||t==null)return;if(casF()<1){casBuyShow();return}
  CAS.busy=1;CAS.ru.spin=1;snd("click");const go=$("casRuGo");if(go)go.disabled=true;document.querySelectorAll(".castype").forEach(x=>x.disabled=true);
  const W=$("casWrot");if(W){W.style.transition="transform 1.2s cubic-bezier(.5,0,1,.6)";W.style.transform="rotate("+(CAS.ru.rot+200)+"deg)"}
  const x=await casAct({op:"ruleta",t});
  if(!x){CAS.ru.spin=0;CAS.busy=0;casRuUI();return}
  const a=360/19,k=CAS_WHEEL.indexOf(x.w),jit=(Math.random()-.5)*a*.6,cur=CAS.ru.rot+200,target=-k*a+jit;
  let rot=cur+360*5+(((target-cur)%360)+360)%360;CAS.ru.rot=rot;
  const W2=$("casWrot");if(W2){W2.style.transition="transform 4.4s cubic-bezier(.08,.55,.12,1)";W2.style.transform="rotate("+rot+"deg)"}
  // tic-tic de la ruleta al pasar casillas
  let tk=0;const ti=setInterval(()=>{tk++;if(tk<26&&tk%Math.ceil(tk/6)===0)snd("click")},160);
  await new Promise(r=>setTimeout(r,4500));clearInterval(ti);
  const nm=x.w===18?"la Poké Ball":(EM[CAS_T[x.w]]||"")+" "+CAS_TN[x.w];
  const msg=x.k==="ex"?"🎯 ¡Ha salido "+nm+", tu tipo!":x.k==="tr"?"🤝 Ha salido "+nm+": ¡es de tu trío!":x.k==="pb"?"⚪ ¡Ha salido la Poké Ball! Premio comodín":"🍀 Ha salido "+nm+". Premio de consolación";
  CAS.res.ru='<b>'+msg+'</b><span>'+casPrTxt(x.premio)+'</span>';CAS.ru.spin=0;CAS.busy=0;casRuUI();casResult("casRuRes",CAS.res.ru,x.k==="ex"?"rbig":x.k==="no"?"":"rmid");
  snd(x.k==="ex"?"win":x.k==="no"?"pop":"lvl");if(x.k==="ex")try{burst(EM[CAS_T[x.w]]||"🎉",{x:innerWidth/2,y:innerHeight/2},20,160,26)}catch(e){}}

// =================== CARRERA POKÉMON ===================
const CAS_RUN=["Rapidash","Arcanine","Dodrio","Ninjask","Jolteon","Electrode","Aerodactyl","Crobat","Dugtrio","Weavile","Sceptile","Greninja","Talonflame","Accelgor","Lopunny","Raichu","Persian","Tauros","Starmie","Scyther","Zebstrika","Liepard","Cinccino","Boltund","Cinderace","Galvantula","Floatzel","Linoone","Swellow","Staraptor","Furret","Ponyta","Mudsdale","Sawsbuck","Manectric","Luxray","Absol","Lycanroc","Rapidash de Galar","Inteleon"];
const CAS_CRN=["Favorito","Muy rápido","Rápido","Con opciones","Sorpresa","¡Batacazo!"];
function casCrMons(){if(CAS.cr.mons)return CAS.cr.mons;const L=CAS_RUN.filter(n=>PM[n]),o=[];while(o.length<6&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);while(o.length<6)o.push(o[0]||"Rapidash");return CAS.cr.mons=o}
function casCrUI(){const b=$("casCrPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}if(CAS.cr.run&&b.querySelector(".castrack"))return;const M=casCrMons(),sel=CAS.cr.sel;
  b.innerHTML=casHead()+'<div class="castrack" id="casTrack">'+M.map((n,i)=>{const p=PM[n];return '<button type="button" class="caslane'+(sel===i?' on':'')+'" data-caslane="'+i+'"><span class="caslno">'+(i+1)+'</span><span class="caslt"><span class="casrun" id="casRun'+i+'">'+(p?ico(p,52):"🏃")+'</span></span>'+
    '<span class="caslinfo"><b>'+esc(n)+'</b><small>'+CAS_CRN[i]+' · gana el '+Math.round(CAS_CRP[i]*100)+' %</small><small class="casodd">Si gana: '+casPrEst(Object.assign({it:{}},CAS_CRW[i]))+'</small></span></button>'}).join("")+'</div>'+
    '<div class="casrow">'+casBtnPlay("casCrGo",sel==null?"🏁 Elige tu Pokémon favorito":"🏁 ¡Que empiece la carrera! (animas a "+esc(M[sel])+")",sel==null)+(sel==null?'':'<button type="button" class="alt mini" id="casCrNew">🔀 Otros corredores</button>')+'</div>'+
    '<div class="casres" id="casCrRes">'+(CAS.res.cr||'<span class="mut">Elige a quién animar: cuanto menos favorito, mejor premio si gana. Si queda 2.º también hay premio, y si no, ¡premio de consolación!</span>')+'</div>'}
async function casCrPlay(){const sel=CAS.cr.sel;if(CAS.busy||CAS.cr.run||sel==null)return;if(casF()<1){casBuyShow();return}
  CAS.busy=1;CAS.cr.run=1;const go=$("casCrGo");if(go)go.disabled=true;document.querySelectorAll(".caslane").forEach(x=>x.disabled=true);
  const x=await casAct({op:"carrera",i:sel});
  if(!x){CAS.cr.run=0;CAS.busy=0;casCrUI();return}
  const tr=$("casTrack");if(tr)tr.classList.add("go");
  for(const n of ["3","2","1"]){casResult("casCrRes",'<b class="cascount">'+n+'</b>');snd("click");await new Promise(r=>setTimeout(r,550))}
  casResult("casCrRes",'<b class="cascount">¡YA! 🏁</b>');snd("throw");
  // cada corredor llega a la meta en su tiempo según el puesto que le ha dado el servidor
  const T=[0,1,2,3,4,5].map(i=>4.6+x.o.indexOf(i)*.32+Math.random()*.12),ph=T.map(()=>Math.random()*6.28),w=T.map(()=>3+Math.random()*3);
  await new Promise(res=>{const t0=performance.now();const fr=()=>{const t=(performance.now()-t0)/1000;let done=true;
    for(let i=0;i<6;i++){const e=$("casRun"+i);if(!e)continue;const u=Math.min(1,t/T[i]);let p=u+.05*Math.sin(t*w[i]+ph[i])*u*(1-u)*4;p=u>=1?1:Math.min(.995,Math.max(0,p));
      e.style.setProperty("--p",p.toFixed(4));e.classList.toggle("fin",u>=1);if(u<1)done=false}
    if(!done&&$("casTrack"))requestAnimationFrame(fr);else res()};requestAnimationFrame(fr)});
  const M=casCrMons(),pos=x.pos,n=esc(M[sel]);
  const msg=pos===0?"🥇 ¡"+n+" ha ganado la carrera!":pos===1?"🥈 ¡"+n+" ha quedado 2.º!":"🏃 "+n+" ha llegado "+(pos+1)+".º. ¡Ha ganado "+esc(M[x.o[0]])+"!";
  CAS.res.cr='<b>'+msg+'</b><span>'+casPrTxt(x.premio)+'</span><small class="mut">Llegada: '+x.o.map((i,k)=>(k+1)+".º "+esc(M[i])).join(" · ")+'</small>';
  snd(pos===0?"win":pos===1?"lvl":"pop");if(pos===0)try{burst("🏆",{x:innerWidth/2,y:innerHeight/2},18,160,26)}catch(e){}
  await new Promise(r=>setTimeout(r,900));CAS.cr.run=0;CAS.busy=0;CAS.cr.mons=null;casCrUI();casResult("casCrRes",CAS.res.cr,pos===0?"rbig":pos===1?"rmid":"")}

// =================== VEINTIUNO ===================
const CAS_SUIT=[{t:"fire",n:"Fuego",L:["Charmander","Vulpix","Growlithe","Ponyta","Cyndaquil","Torchic","Chimchar","Tepig","Fennekin","Litten"]},
  {t:"water",n:"Agua",L:["Squirtle","Psyduck","Poliwag","Totodile","Mudkip","Piplup","Oshawott","Froakie","Popplio","Sobble"]},
  {t:"grass",n:"Planta",L:["Bulbasaur","Oddish","Bellsprout","Chikorita","Treecko","Turtwig","Snivy","Chespin","Rowlet","Grookey"]},
  {t:"electric",n:"Eléctrico",L:["Pikachu","Voltorb","Magnemite","Mareep","Electrike","Shinx","Pachirisu","Blitzle","Joltik","Yamper"]}];
const CAS_FIG={1:["A","⭐","As"],11:["E","🧢","Entrenador"],12:["L","🏅","Líder"],13:["C","🏆","Campeón"]};
function casBjVal(L){let s=0,a=0;L.forEach(c=>{const v=c%13+1;s+=Math.min(10,v);if(v===1)a=1});return a&&s+10<=21?s+10:s}
function casCard(c,i,anim){if(c==null)return '<div class="cascard back'+(anim?' deal':'')+'" style="--i:'+i+'"><div class="casbk">'+casSym(1,44)+'</div></div>';
  const v=c%13+1,su=CAS_SUIT[Math.floor(c/13)],f=CAS_FIG[v],lab=f?f[0]:String(v),em=EM[su.t]||"",mon=!f&&PM[su.L[v-1]];
  return '<div class="cascard'+(anim?' deal':'')+'" style="--i:'+i+';--tc:'+(TC[su.t]||"#888")+'" title="'+(f?f[2]:v)+' de '+su.n+'"><span class="cascn">'+lab+'<i>'+em+'</i></span><div class="cascc">'+(f?'<span class="casfig">'+f[1]+'</span>':mon?ico(mon,48):'<span class="casfig">'+em+'</span>')+'</div><span class="cascn r">'+lab+'<i>'+em+'</i></span></div>'}
function casBjUI(){const b=$("casBjPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}const h=CAS.bj.h,fin=h&&h.fin,sh=CAS.bj.shown|0;
  const pc=h?h.p:[],dc=h?(fin?h.d:[h.d[0],null]):[];
  const vp=h?casBjVal(pc):0,vd=h?(fin?casBjVal(h.d):casBjVal([h.d[0]])):0;
  b.innerHTML=casHead()+'<div class="casfelt"><div class="casside"><b>🎩 Crupier Lis'+(h?' <i class="casval">'+vd+(fin?'':'+?')+'</i>':'')+'</b><div class="cashand">'+(h?dc.map((c,i)=>casCard(c,i,i>=(CAS.bj.dshown|0))).join(""):'<span class="mut">Lis espera a que repartas…</span>')+'</div></div>'+
    '<div class="casmid">'+(h&&fin?'<b class="casbjr">'+CAS.bj.msg+'</b>':'<small>La crupier pide carta hasta llegar a 17 · Veintiuno de mano (As + 10) es el mejor premio</small>')+'</div>'+
    '<div class="casside"><b>🧑 Tú'+(h?' <i class="casval'+(vp>21?' bust':vp===21?' v21':'')+'">'+vp+'</i>':'')+(h&&h.x?' <i class="casdbl">×2</i>':'')+'</b><div class="cashand">'+(h?pc.map((c,i)=>casCard(c,i,i>=sh)).join(""):'<span class="mut">¡Pulsa «Repartir» para empezar!</span>')+'</div></div></div>'+
    '<div class="casrow">'+(h&&!fin?'<button type="button" class="casgo" id="casBjHit">🃏 Pedir carta</button><button type="button" class="casgo alt2" id="casBjStand">✋ Plantarse</button>'+(pc.length===2&&!h.x?'<button type="button" class="casgo alt3" id="casBjDbl">⏫ Doblar <small>+🪙 1 ficha · una carta más y premio ×2 si ganas</small></button>':'')
      :casBtnPlay("casBjDeal","🃏 Repartir",false))+'</div>'+
    '<div class="castab"><b>🏆 Premios</b><div class="castr"><span class="castx">🌟 Veintiuno de mano</span><small>'+casPrEst(Object.assign({it:{}},CAS_BJ.bj))+'</small></div><div class="castr"><span class="castx">🥇 Ganas a Lis</span><small>'+casPrEst(Object.assign({it:{}},CAS_BJ.gana))+' (doblando, el doble)</small></div>'+
    '<div class="castr"><span class="castx">🤝 Empate</span><small>'+casPrEst(Object.assign({it:{}},CAS_BJ.empate))+'</small></div><div class="castr"><span class="castx">🍀 Gana Lis</span><small>'+casPrEst(Object.assign({it:{}},CAS_BJ.pierde))+'</small></div>'+
    '<small class="mut">Cartas: del 2 al 10 valen su número · E (Entrenador), L (Líder) y C (Campeón) valen 10 · el As ⭐ vale 1 u 11. Cada palo es un tipo: 🔥 💧 🍃 ⚡</small></div>';
  CAS.bj.shown=pc.length;CAS.bj.dshown=dc.length}
const casBjMsg={bj:"🌟 ¡Veintiuno de mano!",gana:"🥇 ¡Has ganado a Lis!",empate:"🤝 Empate",pierde:"🍀 Gana Lis… ¡premio de consolación!"};
async function casBjAct(m){if(CAS.busy)return;if((m==="dar"||m==="doblar")&&casF()<1){casBuyShow();return}CAS.busy=1;document.querySelectorAll("#casBjPB .casgo").forEach(x=>x.disabled=true);snd(m==="plantarse"?"click":"throw");
  const x=await casAct({op:"bj",m});CAS.busy=0;if(!x){if(m!=="dar"){CAS.ok=0;CAS.bj.h=null;await casLoad()}casBjUI();return}
  if(m==="dar"){CAS.bj.shown=0;CAS.bj.dshown=0}
  if(x.ya&&x.bj){CAS.bj.h=x.bj;CAS.bj.shown=0;casBjUI();toast("🃏 Tienes una mano a medias: ¡termínala!");return}
  const mn=x.mano;if(!mn){casBjUI();return}
  if(!x.k){CAS.bj.h=mn;casBjUI();if(casBjVal(mn.p)===21)toast("¡21! Plántate 😉");return}
  // fin: primero se ven tus cartas y después la crupier destapa y pide de una en una
  const full=mn.d.slice();CAS.bj.h=Object.assign({},mn,{fin:false,d:full.slice(0,1)});CAS.busy=1;casBjUI();
  await new Promise(r=>setTimeout(r,450));
  for(let n=2;n<=full.length;n++){CAS.bj.h=Object.assign({},mn,{fin:true,d:full.slice(0,n)});CAS.bj.msg="…";casBjUI();snd("click");await new Promise(r=>setTimeout(r,520))}
  CAS.bj.msg=casBjMsg[x.k]+'<span>'+casPrTxt(x.premio)+'</span>';CAS.bj.h=Object.assign({},mn,{fin:true});CAS.busy=0;casBjUI();
  snd(x.k==="bj"||x.k==="gana"?"win":x.k==="empate"?"lvl":"pop");if(x.k==="bj")try{burst("🌟",{x:innerWidth/2,y:innerHeight/2},20,160,26)}catch(e){}}

// =================== MOSTRADOR DE PREMIOS ===================
function casPzUI(){const b=$("casPzPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}const p=casSt().p|0;
  b.innerHTML=casHead()+'<p class="mut">Canjea aquí tus Puntos del Casino ⭐. Los consigues en cada jugada: cuanto mejor sale, más puntos.</p><div class="casshop">'+
    CAS_MOST.map(m=>{const ok=p>=m.c;return '<div class="casitem'+(ok?'':' no')+'"><div class="casiic">'+m.ic()+'</div><b>'+m.n+'</b><small>'+m.d+'</small><div class="casbar"><i style="width:'+Math.min(100,Math.round(p/m.c*100))+'%"></i></div>'+
      '<button type="button" class="casgo" data-caspz="'+m.id+'"'+(ok?'':' disabled')+'>⭐ '+fmt(m.c)+'</button></div>'}).join("")+'</div>'}
async function casPzBuy(id){const m=CAS_MOST.find(x=>x.id===id);if(!m||CAS.busy)return;if((casSt().p|0)<m.c){toast(CAS_TXT["casino-puntos"]);return}
  if(!await askOk("¿Canjear "+fmt(m.c)+" ⭐ por «"+m.n+"»?"))return;CAS.busy=1;const x=await casAct({op:"canjear",id});CAS.busy=0;casPzUI();if(!x)return;
  if(x.mon&&PM[x.mon])casMonShow(x.mon,!!x.sh,x.rar);else{snd("lvl");toast("🎁 ¡Canjeado! +"+casItTxt(x.it))}}
function casMonShow(n,sh,rar){const p=PM[n];if(!p)return;const old=$("bngMonM");if(old)old.remove();const m=document.createElement("div");m.id="bngMonM";m.className="bngmon";m.setAttribute("role","dialog");
  m.innerHTML='<div class="bngmonw'+(sh?' sh':'')+'"><small>🎰 Premio del Casino</small><div class="bngmonp">'+ico(p,110,false,sh)+'</div><b>'+(sh?'✨ ':'')+esc(n)+'</b><small>'+(STAR[p[2]]||"")+(rar==="L"?' · ¡LEGENDARIO!':'')+(sh?' · ¡VARIOCOLOR!':'')+'</small><button class="red">¡Genial!</button></div>';
  document.body.appendChild(m);m.querySelector("button").onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};snd(sh||rar==="L"?"capok":"win");if(rar==="L"||sh)try{burst(sh?"✨":"🌟",{x:innerWidth/2,y:innerHeight/2},24,160,26)}catch(e){}}

// =================== COMPRAR FICHAS ===================
function casBuyShow(){if(!casOn()){toast("Inicia sesión con tu cuenta para jugar en el Casino.");return}const old=$("casBuyM");if(old)old.remove();
  const pr=casPrice(),m=document.createElement("div");m.id="casBuyM";m.className="bngmon";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
  m.innerHTML='<div class="bngmonw casbuyw"><small>🎲 Casino Pokémon</small><h3>🪙 Comprar fichas</h3>'+
    '<p>Cada ficha cuesta <b>'+fmt(pr)+' 🎟️</b> (2 minutos de la producción de tu pueblo). Las fichas compradas no caducan y se gastan después de las gratis.</p>'+
    '<div class="casbuyg">'+CAS_BUY.map(n=>{const c=pr*n,ok=(S.t||0)>=c;return '<button type="button" class="casgo" data-casbn="'+n+'"'+(ok?'':' disabled')+'>🪙 ×'+n+'<small>'+fmt(c)+' 🎟️</small></button>'}).join("")+'</div>'+
    '<small class="mut">Tienes '+fmt(Math.floor(S.t||0))+' 🎟️ · ¡cada jugada sigue teniendo premio!</small><button type="button" class="alt" data-casbx="1">Cerrar</button></div>';
  document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()};snd("ui")}
async function casBuy(n){if(CAS.busy)return;const pr=casPrice();if((S.t||0)<pr*n){toast("⚠️ "+CAS_TXT.saldo);return}
  CAS.busy=1;document.querySelectorAll("#casBuyM .casgo").forEach(b=>b.disabled=true);const x=await casAct({op:"comprar",n});CAS.busy=0;
  const m=$("casBuyM");if(m)m.remove();if(!x)return;snd("lvl");toast("🪙 ¡+"+n+" ficha"+(n>1?"s":"")+" para el Casino! (−"+fmt(x.coste||0)+" 🎟️)");casUIAll()}

// =================== CLASIFICACIÓN SEMANAL (9.22) ===================
// Puntos del Casino ⭐ ganados en la semana (lo apunta el servidor en casrank/{semana}); canjearlos no quita puntuación.
// Cada lunes los 25 primeros cobran el mismo premio que en la clasificación de cada minijuego (_server/semana.js).
const CASRK={w:"",l:null,me:null,pos:0,at:0,busy:0,err:0};
async function casRkLoad(force){if(!casOn()||!window.FB||typeof window.FB.casTop!=="function"||CASRK.busy)return;const w=cmuWeek();if(!force&&CASRK.w===w&&Date.now()-CASRK.at<30000)return;
  CASRK.busy=1;try{const[L,me]=await Promise.all([window.FB.casTop(w,25),window.FB.casMe(w)]);L.sort((a,b)=>b.sc-a.sc||a.at-b.at);const i=L.findIndex(x=>x.u===v8Uid());
    let pos=i>=0?i+1:0;if(!pos&&me&&me.sc>0)try{pos=await window.FB.casPos(w,me.sc)}catch(e){}Object.assign(CASRK,{w,l:L,me,pos,at:Date.now(),err:0})}catch(e){CASRK.err=1}
  CASRK.busy=0;casRkUI()}
function casRkUI(){const b=$("casRkPB");if(!b)return;if(!casOn()){b.innerHTML=casNoAcc;return}
  const w=cmuWeek(),ok=CASRK.w===w,L=ok?CASRK.l:null,sc=ok&&CASRK.me?CASRK.me.sc|0:0,pos=ok?CASRK.pos:0,u=v8Uid(),ms=tourEndsIn(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
  const md=i=>i<3?["🥇","🥈","🥉"][i]:(i+1)+"º",lab=T=>T.p===1?"1º":T.p===2?"2º":T.p===3?"3º":T.p===10?"4º–10º":"11º–25º";
  b.innerHTML=casHead()+'<div class="casrkme"><div><small>Tu puntuación esta semana</small><b>⭐ '+fmt(sc)+'</b></div><div><small>Tu puesto</small><b>'+(sc>0&&pos?(pos<=3?md(pos-1):pos+"º"):"—")+'</b></div><div><small>Termina en</small><b>'+d+' d '+h+' h</b></div></div>'+
    '<p class="mut casrkh">🏆 Gana Puntos del Casino ⭐ jugando esta semana para subir en la clasificación (canjearlos en el Mostrador no te quita puntuación). Cada lunes, los 25 primeros reciben premio.</p>'+
    '<div class="casrkg"><div class="casrkl">'+(L==null?'<p class="mut">'+(CASRK.err?'No se ha podido cargar la clasificación. Inténtalo en un momento.':'Cargando la clasificación…')+'</p>':!L.length?'<p class="mut">Aún no ha jugado nadie esta semana. ¡Sé el primero!</p>':
      L.map((x,i)=>'<div class="casrkr'+(x.u===u?' me':'')+(i<3?' top':'')+'"><span>'+md(i)+'</span><b>'+esc(x.nk)+(x.u===u?' (tú)':'')+'</b><i>⭐ '+fmt(x.sc)+'</i></div>').join("")+
      (sc>0&&pos>25?'<div class="casrkr me"><span>'+pos+'º</span><b>Tú</b><i>⭐ '+fmt(sc)+'</i></div>':''))+'</div>'+
    '<div class="casrkp"><b>🎁 Premios del lunes</b>'+MGR_TIER.map(T=>{const rw=mgrRw("cas",T.p-1);return '<div><span>'+T.ic+' '+lab(T)+'</span><small>'+(rw?rwTxt(rw):"")+'</small></div>'}).join("")+'<small class="mut">Los tickets crecen con tu pueblo (hasta 6 horas de tu producción).</small></div></div>'}

// =================== pestañas, clics y refrescos ===================
function casUIAll(){casSlUI();casRuUI();casCrUI();casBjUI();casPzUI()}
const casTab=(id,lab,tit,intro,fn)=>{v8Tab("cas",id,lab,tit,intro,()=>{fn();casLoad()});const p=$(id);if(p)p.classList.add("casp")};
casTab("casSlP","🎰 Tragaperras","🎰 Tragaperras Pokémon","Tira de la palanca y consigue tres iguales. Cada tirada gasta 1 ficha y siempre tiene premio.",casSlUI);
casTab("casRuP","🎡 Ruleta","🎡 Ruleta de tipos","Elige un tipo y gira la ruleta: si sale tu tipo, o uno de su trío, ¡te llevas un buen premio!",casRuUI);
casTab("casCrP","🏁 Carreras","🏁 Carreras Pokémon","Seis Pokémon a toda velocidad: elige a quién animar y mira la carrera.",casCrUI);
casTab("casBjP","🃏 Veintiuno","🃏 Veintiuno Pokémon","Acércate a 21 sin pasarte y gana a la crupier Lis.",casBjUI);
casTab("casRkP","🏆 Clasificación","🏆 Clasificación semanal del Casino","Los entrenadores que más Puntos del Casino han ganado esta semana.",()=>{casRkUI();casRkLoad(true)});
casTab("casPzP","🎁 Premios","🎁 Mostrador de premios","Canjea tus Puntos del Casino por objetos y Pokémon.",casPzUI);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("button");if(!t||t.disabled)return;
  if(t.id==="casSlGo")casSlPlay();else if(t.id==="casRuGo")casRuPlay();else if(t.id==="casCrGo")casCrPlay();else if(t.id==="casCrNew"){CAS.cr.mons=null;CAS.cr.sel=null;CAS.res.cr="";casCrUI();snd("ui")}
  else if(t.id==="casBjDeal")casBjAct("dar");else if(t.id==="casBjHit")casBjAct("pedir");else if(t.id==="casBjStand")casBjAct("plantarse");else if(t.id==="casBjDbl")casBjAct("doblar");
  else if(t.dataset.casty!=null&&!CAS.ru.spin){CAS.ru.t=+t.dataset.casty;snd("ui");casRuUI()}
  else if(t.dataset.caslane!=null&&!CAS.cr.run){CAS.cr.sel=+t.dataset.caslane;snd("ui");casCrUI()}
  else if(t.dataset.caspz)casPzBuy(t.dataset.caspz)
  else if(t.dataset.casbuy)casBuyShow();else if(t.dataset.casbn)casBuy(+t.dataset.casbn);else if(t.dataset.casbx){const m=$("casBuyM");if(m)m.remove()}});
// las fichas se renuevan a medianoche (hora de Madrid) aunque tengas el Casino abierto
setInterval(()=>{try{const o=S.casM;if(o&&o.d!==v8Day()){casSt();save();casHeadAll();CAS.ok=0}}catch(e){}},30000);
// la clasificación se refresca sola mientras está abierta
setInterval(()=>{try{if(nxOpen("casRkP"))casRkLoad()}catch(e){}},30000);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const m=$("casBuyM");if(m){m.remove();e.stopImmediatePropagation()}}},true);
addEventListener("resize",()=>{if(!CAS.sl.spin)casSlPos()});
// aviso en el menú: fichas que te quedan hoy
{const _hb=hubBadges;hubBadges=function(){const o=_hb.apply(this,arguments);try{if(casOn()&&casF()>0)o.cas=casF()}catch(e){}return o}}
