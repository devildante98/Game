// =====================================================================================
// MISIONES DIARIAS 2.0 (9.26)
// · Cada día: una misión Fácil ★, una Normal ★★ y una Difícil ★★★ (con prestigio 5, otra Normal más).
// · Los premios crecen con la producción del pueblo (como los de las clasificaciones): minutos u horas de lo que
//   produces, con un mínimo para quien empieza. Se calculan al reclamar, así que si mejoras el pueblo, suben.
// · Cofre diario: al reclamar todas las misiones del día.
// · Estrellas de la semana: cada misión da sus ★ (y el cofre, 2 más). Con 12, 28 y 45 ★ hay cofres semanales.
// · Cambiar una misión la sustituye por otra de la MISMA dificultad.
// Usa los nombres de orig.html (MIS, MISM, dmEnsure, qUI, qEv, grant, rwTxt): MISM[id][4] es un «getter» que
// devuelve el premio del momento, así el botón Reclamar, «Reclamar todas» y los textos usan siempre el actual.
// =====================================================================================
const DMX_TIER=[
  {n:"Fácil",st:1,c:"#2e9e5b",h:.25,min:60000,it:{pb:3,pot:2}},
  {n:"Normal",st:2,c:"#2f6fd8",h:.5,min:150000,it:{sb:3,spot:2}},
  {n:"Difícil",st:3,c:"#c2410c",h:1,min:300000,it:{ub:3,hpot:2}}];
const DMX_CHEST={h:1.5,min:400000,it:{ub:3,cand:1}};
const DMX_WEEK=[{s:12,h:2,min:1000000,it:{ub:5,cand:1}},{s:28,h:4,min:3000000,it:{cand:3,mrev:2}},{s:45,h:6,min:6000000,it:{mb:1,cand:5}}];
// [evento, [objetivo fácil, normal, difícil] (0 = no hay en esa dificultad), texto, ¿disponible?]
const DMX_POOL=[
  ["pull",[10,30,80],"Haz {g} tiradas (normales o súper)"],
  ["spull",[2,5,15],"Haz {g} súper tiradas"],
  ["click",[200,800,2500],"Toca la Pokéball {g} veces"],
  ["win",[3,8,20],"Gana {g} combates"],
  ["cap",[1,3,6],"Captura {g} Pokémon en combate"],
  ["tr",[1,3,6],"Derrota a {g} entrenadores"],
  ["lvl",[5,15,40],"Sube {g} niveles a tus Pokémon"],
  ["new",[1,3,6],"Consigue {g} Pokémon nuevos",()=>P.filter(p=>S.owned[p[0]]).length<P.length*.92],
  ["buy",[3,10,25],"Compra {g} objetos en la Tienda"],
  ["heal",[1,2,0],"Cura a tu equipo en el Centro Pokémon{x}"],
  ["mg",[1,3,6],"Juega {g} partidas de minijuegos"],
  ["casino",[3,8,15],"Juega {g} veces en el Casino",()=>typeof casOn==="function"&&casOn()],
  ["evo",[1,2,0],"Haz evolucionar {g} Pokémon"],
  ["pvp",[1,2,4],"Juega {g} duelos PVP",()=>!!(window.FB&&window.FB.uid&&window.FB.uid())],
  ["daily",[1,0,0],"Reclama el regalo diario"]];
const dmxTk=(h,min)=>Math.max(min,prodH(h));
const dmxRw=T=>({t:dmxTk(T.h,T.min),it:Object.assign({},T.it)});
// las misiones nuevas: «x_<evento>_<dificultad>» (las antiguas de MIS se quedan en MISM para no romper el día en curso)
DMX_POOL.forEach(([ev,g,tx,ok])=>g.forEach((n,k)=>{if(!n)return;const id="x_"+ev+"_"+k,T=DMX_TIER[k];
  const m=[id,ev,n,tx.replace("{g}",fmt(n)).replace("{x}",n>1?" "+n+" veces":""),null];
  Object.defineProperty(m,4,{get:()=>dmxRw(T),enumerable:true});m.k=k;m.ok=ok||null;MISM[id]=m}));
const dmxTierOf=id=>{const m=MISM[id];return m&&m.k!=null?m.k:1};
const dmxPick=(k,not)=>{const L=Object.values(MISM).filter(m=>m.k===k&&!not.includes(m[1])&&(!m.ok||(()=>{try{return m.ok()}catch(e){return false}})()));return L.length?L[Math.floor(Math.random()*L.length)]:null};
// lista del día: Fácil, Normal, Difícil (+ Normal con prestigio 5), sin repetir el tipo de misión
dmEnsure=function(){const d=today();
  if(!S.dm||S.dm.d!==d||!Array.isArray(S.dm.l)||S.dm.l.some(m=>!MISM[m.id])){
    const ks=MIS_N()>=4?[0,1,2,1]:[0,1,2],l=[];
    ks.forEach(k=>{const m=dmxPick(k,l.map(x=>MISM[x.id][1]));if(m)l.push({id:m[0],p:0,c:false})});
    S.dm={d:d,rr:0,l:l};
  }
  return S.dm};
// estrellas de la semana (hora de Madrid, como el torneo): las de cada día se recalculan de su lista
function dmxW(){const w=tourWeek();if(!S.dmw||S.dmw.w!==w)S.dmw={w:w,d:{},got:[]};S.dmw.d=S.dmw.d||{};S.dmw.got=S.dmw.got||[];return S.dmw}
const dmxDayStars=dm=>dm.l.reduce((a,m)=>a+(m.c?DMX_TIER[dmxTierOf(m.id)].st:0),0)+(dm.ch?2:0);
const dmxStars=()=>{const W=dmxW();return Object.values(W.d).reduce((a,b)=>a+(b|0),0)};
function dmxSync(){try{const dm=dmEnsure(),W=dmxW();W.d[dm.d]=dmxDayStars(dm)}catch(e){}}
const dmxAllDone=dm=>dm.l.length>0&&dm.l.every(m=>m.c);
const dmxChestReady=()=>{const dm=dmEnsure();return dmxAllDone(dm)&&!dm.ch};
const dmxWeekReady=()=>{const s=dmxStars(),W=dmxW();return DMX_WEEK.filter((T,i)=>s>=T.s&&!W.got.includes(i)).length};
// cada misión reclamada (botón, «Reclamar todas»…) suma sus estrellas
{const _q=qEv;qEv=function(ev){const r=_q.apply(this,arguments);if(ev==="dm"){dmxSync();try{if(dmxChestReady())setTimeout(()=>toast("🎁 ¡Has completado todas las misiones de hoy! Abre el cofre diario."),400)}catch(e){}}return r}}
function dmxChest(){const dm=dmEnsure();if(!dmxAllDone(dm)||dm.ch)return;dm.ch=1;const rw=dmxRw(DMX_CHEST);grant(rw);dmxSync();snd("lvl");save();render();
  nxModal('<div class="dmxbig">🎁</div><h3>¡Cofre diario!</h3><p>Has completado todas las misiones de hoy. Dentro había <b>'+rwTxt(rw)+'</b>.</p><small class="mut">+2 ★ para la semana. Mañana, misiones nuevas.</small><button id="dmxOk">¡Genial!</button>');$("dmxOk").onclick=nxModalClose}
function dmxWeek(i){const W=dmxW(),T=DMX_WEEK[i];if(!T||W.got.includes(i)||dmxStars()<T.s)return;W.got.push(i);const rw=dmxRw(T);grant(rw);snd("win");save();render();
  nxModal('<div class="dmxbig">🏆</div><h3>¡Cofre semanal de '+T.s+' ★!</h3><p>Dentro había <b>'+rwTxt(rw)+'</b>.</p><button id="dmxOk">¡Genial!</button>');$("dmxOk").onclick=nxModalClose}
// cambiar: otra misión de la misma dificultad (se adelanta al botón de orig.html)
$("qList").addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-qr]");if(!b)return;e.stopImmediatePropagation();
  const dm=dmEnsure(),i=+b.dataset.qr,m=dm.l[i];if(!m||m.c||dm.rr>=MIS_RR()||m.p>=MISM[m.id][2])return;
  const k=dmxTierOf(m.id),n=dmxPick(k,dm.l.map(x=>MISM[x.id][1]));if(!n){toast("No hay otra misión de esa dificultad.");return}
  dm.l[i]={id:n[0],p:0,c:false};dm.rr++;snd("ui");save();render()},true);
// ---- vista ----
const dmxLeft=()=>{try{const q=madP();const s=86400-(q.h*3600+q.mi*60+q.s),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+" h "+m+" min":m+" min"}catch(e){return ""}};
let _dmxK="";
function dmxUI(force){const L=$("qList");if(!L)return;const dm=dmEnsure();dmxSync();const W=dmxW(),s=dmxStars(),pk=Math.round(prodH(1));
  const key=JSON.stringify(dm)+JSON.stringify(W)+"|"+pk+"|"+MIS_RR()+"|"+Math.floor(Date.now()/60000);
  if(!force&&key===_dmxK&&L.querySelector(".dmxc"))return;_dmxK=key;
  L.innerHTML=dm.l.map((m,i)=>{const d=MISM[m.id];if(!d)return"";const k=dmxTierOf(m.id),T=DMX_TIER[k],done=m.p>=d[2];
    return '<div class="qc dmxc'+(m.c?' claimed':done?' ready':'')+'" style="--dmx:'+T.c+'"><div class="dmxh"><span class="dmxt">'+T.n+' <span class="qstar">'+"★".repeat(T.st)+'</span></span>'+(m.c?'<span class="dmxok">✅</span>':'')+'</div>'+
      '<b>'+esc(d[3])+'</b><div class="bar"><i style="width:'+Math.min(100,m.p/d[2]*100)+'%"></i></div><small>'+fmt(m.p)+' / '+fmt(d[2])+'</small>'+
      '<small class="dmxrw">🎁 '+rwTxt(d[4])+'</small><div class="qbtn">'+(m.c?'<small>Premio reclamado</small>':'<button data-qc="'+i+'"'+(done?'':' disabled')+'>Reclamar</button><button class="alt" data-qr="'+i+'"'+(done||dm.rr>=MIS_RR()?' disabled':'')+'>🔄 Cambiar</button>')+'</div></div>'}).join("");
  // cofre diario y estrellas de la semana
  let B=$("dmxBox");if(!B){B=document.createElement("div");B.id="dmxBox";L.after(B)}
  const nd=dm.l.filter(m=>m.c).length,chR=dmxAllDone(dm)&&!dm.ch,mx=DMX_WEEK[DMX_WEEK.length-1].s;
  B.innerHTML='<div class="dmxchest'+(chR?' ready':dm.ch?' done':'')+'"><span class="dmxci">'+(dm.ch?'📭':'🎁')+'</span><div><b>Cofre diario</b><small>'+(dm.ch?'Abierto. Mañana, misiones nuevas (dentro de '+dmxLeft()+').':'Reclama las '+dm.l.length+' misiones de hoy ('+nd+'/'+dm.l.length+') · '+rwTxt(dmxRw(DMX_CHEST))+' · +2 ★')+'</small></div>'+(chR?'<button data-dmxch="1">Abrir</button>':'')+'</div>'+
    '<div class="dmxweek"><div class="dmxwh"><b>⭐ Estrellas de la semana: '+s+'</b><small>Cada misión da sus ★ (Fácil 1, Normal 2, Difícil 3) y el cofre diario, 2. Se reinician el lunes a las 00:00.</small></div>'+
    '<div class="dmxtrack"><i style="width:'+Math.min(100,s/mx*100)+'%"></i>'+DMX_WEEK.map((T,i)=>'<span style="left:'+(T.s/mx*100)+'%" class="'+(W.got.includes(i)?'got':s>=T.s?'ok':'')+'">'+T.s+'★</span>').join("")+'</div>'+
    '<div class="dmxwl">'+DMX_WEEK.map((T,i)=>{const got=W.got.includes(i),ok=s>=T.s;return '<div class="dmxwc'+(got?' got':ok?' ready':'')+'"><b>🏆 '+T.s+' ★</b><small>'+rwTxt(dmxRw(T))+'</small>'+(got?'<small>✅ Reclamado</small>':'<button data-dmxw="'+i+'"'+(ok?'':' disabled')+'>'+(ok?'Reclamar':'Faltan '+(T.s-s)+' ★')+'</button>')+'</div>'}).join("")+'</div></div>'}
// la vista de orig.html se queda con su caché; esta se pinta encima cada vez
{const _u=qUI;qUI=function(){const r=_u.apply(this,arguments);try{dmxUI()}catch(e){}return r}}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const c=t.closest("[data-dmxch]");if(c){dmxChest();return}const w=t.closest("[data-dmxw]");if(w)dmxWeek(+w.dataset.dmxw)});
// el texto de arriba del panel
{const p=document.querySelector("#qP .rates");if(p)p.innerHTML="Cada día: una misión <b>Fácil</b> ★, una <b>Normal</b> ★★ y una <b>Difícil</b> ★★★. Los premios crecen con la producción de tu pueblo. Reclámalas todas para abrir el <b>cofre diario</b>, y junta ★ durante la semana para los <b>cofres semanales</b>. Puedes cambiar una misión por otra de la misma dificultad.";}
// avisos (la insignia del Progreso cuenta también los cofres listos)
{const _hb=hubBadges;hubBadges=function(){const o=_hb.apply(this,arguments);try{const n=(dmxChestReady()?1:0)+dmxWeekReady();if(n)o.prg=(o.prg|0)+n}catch(e){}return o}}
