// ================= GUERRA DE GREMIOS (9.51): Social › ⚔️ Guerra de Gremios =================
// Un mapa con 12 territorios que los gremios se disputan cada semana a base de combates (_server/guerra.js).
// Atacas con un equipo de 3 Pokémon tuyos contra los Guardianes o contra los equipos que han dejado los miembros del
// gremio dueño; cada victoria le quita control y, al llegar a 0, el territorio es de tu gremio. Los combates los
// decide el servidor (todos a nivel 50, sin habilidades ni objetos) y se ven en la pantalla de combate (p_motor.js).
const GG_T=[["Bosque Verdel","🌲",14,24],["Lago Espejo","💧",37,13],["Volcán Ceniza","🌋",63,11],["Cumbre Helada","❄️",87,22],["Desierto Ámbar","🏜️",86,55],["Ciénaga Bruma","🍄",12,58],
  ["Central Voltio","⚡",37,42],["Templo Lunar","🌙",63,40],["Picos del Dragón","🐉",80,85],["Ruinas Sombra","🏛️",33,83],["Pradera Brisa","🌾",10,88],["Isla Eclipse","🌑",57,70]];
const GG_TY=[["grass","bug"],["water"],["fire"],["ice"],["ground","rock"],["poison","ghost"],["electric","steel"],["psychic","fairy"],["dragon","flying"],["dark","fighting"],["normal","flying"],["dragon","psychic","dark"]];
const GG_E=[[0,1],[1,2],[2,3],[3,4],[0,5],[0,6],[1,6],[2,7],[6,7],[7,4],[5,10],[5,9],[6,9],[9,11],[7,11],[4,8],[11,8],[10,9]];
const GG_ATQ=5,GG_PCN=6,GG_PCI=10;
const GG={w:"",W:null,u:null,un:null,uu:null,sel:-1,dfs:{},mine:null,busy:false,last:"",pw:null};
const GG_TXT={"sin-gremio":"Tienes que estar en un gremio para participar.","gg-nuevo":"Acabas de entrar en el gremio: podrás atacar 12 horas después de unirte.","gg-terr":"Ese territorio no existe.",
  "gg-no-tuyo":"Solo puedes defender territorios de tu gremio.","gg-ya-tuyo":"Ese territorio ya es de tu gremio: ¡defiéndelo!","gg-sin-ataques":"Ya has hecho tus "+GG_ATQ+" ataques de hoy. ¡Mañana más!",
  "gg-en-combate":"Ya tienes un combate en marcha.","gg-sin-combate":"No tienes ningún combate en marcha.","gg-accion":"Esa acción no vale ahora.","gg-nada":"No tienes premio de la Guerra de la semana pasada.",
  "equipo-3":"Elige 3 Pokémon.","equipo-repe":"Los 3 Pokémon tienen que ser distintos.","equipo-no":"Uno de esos Pokémon no se puede usar.","equipo-tuyo":"Solo puedes usar Pokémon que tengas.",
  "equipo-ataque":"Cada Pokémon necesita algún ataque que haga daño a nivel 50.","equipo-leg":"Como mucho 1 legendario o singular por equipo.","red":"No hay conexión con el servidor. Inténtalo en un momento.","error":"Algo ha fallado en el servidor. Inténtalo en un momento."};
const ggErr=r=>(r&&GG_TXT[r.why])||(r&&typeof srvErr==="function"&&srvErr(r))||"No se ha podido. Inténtalo en un momento.";
// semana y día de Madrid (como el servidor)
const _ggMF=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"});
const ggNow=()=>{const t=typeof cmuNow==="function"?+cmuNow():NaN;return isFinite(t)&&t>0?t:Date.now()};
function ggWeekOf(t){const[y,m,d0]=_ggMF.format(new Date(t)).split("-").map(Number);const d=new Date(Date.UTC(y,m-1,d0)),n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);const y1=new Date(Date.UTC(d.getUTCFullYear(),0,1));return d.getUTCFullYear()+"-W"+String(Math.ceil(((d-y1)/864e5+1)/7)).padStart(2,"0")}
const ggDay=()=>_ggMF.format(new Date(ggNow()));
// cuánto falta para el domingo a las 23:59 (hora de Madrid)
function ggLeft(){const now=ggNow();let t=now,w=ggWeekOf(now),step=36e5;while(ggWeekOf(t+step)===w&&t-now<8*864e5)t+=step;let lo=t,hi=t+step;while(hi-lo>6e4){const mid=(lo+hi)/2;if(ggWeekOf(mid)===w)lo=mid;else hi=mid}return hi-now}
const ggFmtLeft=ms=>{const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d?d+" d "+h+" h":h?h+" h "+m+" min":m+" min"};
const ggTerr=t=>(GG.W&&GG.W.t&&GG.W.t[t])||{g:"",pc:t===11?GG_PCI:GG_PCN,mx:t===11?GG_PCI:GG_PCN};
const ggHue=g=>{let h=0;for(const c of String(g))h=(h*31+c.charCodeAt(0))%360;return h};
const ggMyG=()=>typeof GS!=="undefined"&&GS.gid?GS.gid:"";
const ggLeft5=()=>{const u=GG.u;return GG_ATQ-(u&&u.w===GG.w&&u.d===ggDay()?(u.n|0):0)};
const ggCan=n=>{const p=PM[n];if(!p)return false;try{return defMoves(n,50).some(id=>MVD[id]&&MVD[id].cl)}catch(e){return true}};
const ggLeg=n=>{const p=PM[n];return !!(p&&(p[2]==="L"||p[2]==="M"))};

// escuchar el mapa y lo tuyo mientras el panel está abierto
function ggSync(){const F=window.FB,open=nxOpen("ggP")||mbIsOpen();
  if(!F||!F.ggWatch||!(F.uid&&F.uid())||!open){if(GG.un){try{GG.un()}catch(e){}GG.un=null}if(GG.uu){try{GG.uu()}catch(e){}GG.uu=null}return}
  const w=ggWeekOf(ggNow());if(w!==GG.w){if(GG.un){try{GG.un()}catch(e){}GG.un=null}GG.w=w;GG.W=null;GG.dfs={};GG.mine=null;GG.pw=null}
  if(!GG.un)GG.un=F.ggWatch(w,d=>{if(d){GG.W=d;ggUI()}});
  if(!GG.uu)GG.uu=F.gguWatch(d=>{GG.u=d;ggUI()});
  if(!GG.mine&&F.ggdMine){GG.mine={};F.ggdMine(w).then(d=>{GG.mine=d||{};ggUI()}).catch(()=>{})}
  if(!GG.pw&&F.ggGet){GG.pw={};const pw=ggWeekOf(ggNow()-7*864e5);F.ggGet(pw).then(d=>{GG.pw=Object.assign({w:pw},d||{});ggUI()}).catch(()=>{})}}
setInterval(()=>{try{ggSync();if(nxOpen("ggP")){const e=$("ggLeft");if(e)e.textContent=ggFmtLeft(ggLeft())}}catch(e){}},2000);

function ggCounts(W){const c={};for(let t=0;t<12;t++){const T=(W&&W.t&&W.t[t])||{};if(T.g){c[T.g]=c[T.g]||{n:0,gn:T.gn,tag:T.tag,ic:T.ic};c[T.g].n++}}return Object.entries(c).sort((a,b)=>b[1].n-a[1].n)}
function ggPrize(){const u=GG.u,pw=ggWeekOf(ggNow()-7*864e5);if(!u)return null;if(u.w===pw&&u.x&&!u.cl)return pw;if(u.p&&u.p.w===pw&&!u.p.cl)return pw;return null}
function ggUI(){const b=$("ggPB");if(!b)return;const F=window.FB;
  if(!(F&&F.uid&&F.uid())){b.innerHTML='<p class="mut">Inicia sesión con tu cuenta para participar en la Guerra de Gremios.</p>';return}
  const g=ggMyG(),W=GG.W,sig=JSON.stringify([W,GG.u,GG.sel,g,GG.mine,GG.dfs[GG.sel],GG.busy,!!GG.pw]);if(sig===GG.last&&$("ggMap"))return;GG.last=sig;
  if(!W){b.innerHTML='<p class="mut">⏳ Cargando el mapa…</p>';return}
  const u=GG.u&&GG.u.w===GG.w?GG.u:null,left=ggLeft5();
  const head='<div class="ggtop"><div><b>⚔️ Semana '+esc(GG.w.split("-W")[1]||"")+'</b><small>Termina en <b id="ggLeft">'+ggFmtLeft(ggLeft())+'</b> · cada lunes el mapa vuelve a ser neutral</small></div>'+
    (g?'<div class="ggme"><span>⚔️ Ataques hoy: <b>'+left+'/'+GG_ATQ+'</b></span><span>🏆 Victorias: <b>'+(u?u.a|0:0)+'</b></span><span>🛡️ Defensas ganadas: <b>'+(u?u.df|0:0)+'</b></span></div>':'<div class="ggme"><span>👥 Únete a un gremio en Social › Gremio para participar.</span></div>')+'</div>';
  const pz=ggPrize(),prize=pz?'<div class="ggprize">🎁 Tienes premio de la Guerra de la semana pasada.<button type="button" class="red" id="ggCob">Cobrar</button></div>':'';
  const svg='<svg class="ggln" viewBox="0 0 100 100" preserveAspectRatio="none">'+GG_E.map(e=>'<line x1="'+GG_T[e[0]][2]+'" y1="'+GG_T[e[0]][3]+'" x2="'+GG_T[e[1]][2]+'" y2="'+GG_T[e[1]][3]+'"/>').join("")+'</svg>';
  const nodes=GG_T.map((x,t)=>{const T=ggTerr(t),mine=g&&T.g===g,pc=Math.max(0,Math.min(100,(T.pc||0)/(T.mx||1)*100));
    return '<button type="button" class="ggn'+(T.g?(mine?' mine':' foe'):' neu')+(GG.sel===t?' sel':'')+(t===11?' isla':'')+'" data-ggt="'+t+'" style="left:'+x[2]+'%;top:'+x[3]+'%;'+(T.g?'--gh:'+ggHue(T.g):'')+'"><span class="ggi">'+x[1]+'</span><b>'+esc(x[0])+'</b><small>'+(T.g?(esc(T.ic||"🛡️")+' '+esc(T.tag||T.gn||"")):'Neutral')+'</small><span class="ggbar"><i style="width:'+pc+'%"></i></span></button>'}).join("");
  const map='<div class="ggmap" id="ggMap">'+svg+nodes+'</div>';
  b.innerHTML=head+prize+map+ggDetail()+ggRank()+'<details class="bnghow"><summary>❓ Cómo funciona la Guerra de Gremios</summary>'+
    '<p>Cada semana, de lunes a domingo, los gremios se disputan los 12 territorios del mapa. Al empezar la semana todos son neutrales y los vigilan unos <b>Guardianes</b> del tipo de la zona.</p>'+
    '<p>⚔️ <b>Atacar:</b> eliges 3 Pokémon tuyos (como mucho 1 legendario o singular) y combates contra uno de los equipos que defienden el territorio. Cada victoria le quita 1 punto de control y, cuando llega a 0, el territorio pasa a ser de tu gremio. Tienes '+GG_ATQ+' ataques al día.</p>'+
    '<p>🛡️ <b>Defender:</b> en los territorios de tu gremio puedes dejar un equipo de 3 Pokémon. Quien ataque luchará contra uno de esos equipos aunque no estés conectado, y cada defensor nuevo le suma 1 punto de control (hasta 20).</p>'+
    '<p>⚖️ Todos los Pokémon luchan a nivel 50, con sus movimientos de nivel 50 y sin habilidades ni objetos. El combate lo decide el servidor, así que nadie puede hacer trampas.</p>'+
    '<p>🎁 <b>Premio:</b> al acabar la semana, cada jugador que haya participado cobra tickets y objetos por cada territorio que tenga su gremio. El gremio con más territorios gana además un premio extra. Para atacar tienes que llevar al menos 12 horas en el gremio.</p></details>';
  const cb=$("ggCob");if(cb)cb.onclick=ggCobrar}
function ggDetail(){const t=GG.sel;if(t<0)return '<p class="mut ggtip">👆 Toca un territorio para ver quién lo controla, atacarlo o defenderlo.</p>';
  const x=GG_T[t],T=ggTerr(t),g=ggMyG(),mine=g&&T.g===g,ty=GG_TY[t].map(y=>(typeof TYN!=="undefined"&&TYN[y])||y).join(", ");
  const dfs=GG.dfs[t],md=GG.mine&&GG.mine.t===t&&GG.mine.g===g;
  let act='';
  if(!g)act='<small class="mut">Únete a un gremio para atacar o defender.</small>';
  else if(mine)act='<button type="button" class="red" data-gg="def">'+(md?'🔁 Cambiar mi equipo defensor':'🛡️ Poner mi equipo defensor aquí')+'</button>'+(GG.mine&&GG.mine.t!=null&&GG.mine.g===g&&GG.mine.t!==t?'<small class="mut">Ahora defiendes '+esc(GG_T[GG.mine.t][0])+': si lo pones aquí, dejarás de defender aquel.</small>':'');
  else act='<button type="button" class="red" data-gg="atk"'+(ggLeft5()>0&&!GG.busy?'':' disabled')+'>⚔️ Atacar ('+ggLeft5()+' ataques hoy)</button>';
  const own=T.g?'<span class="ggown" style="--gh:'+ggHue(T.g)+'">'+esc(T.ic||"🛡️")+' '+esc(T.gn||"")+(T.tag?' ['+esc(T.tag)+']':'')+'</span>':'<span class="ggown neu">Neutral · lo vigilan los Guardianes</span>';
  const dl=T.g?(dfs?(dfs.length?'<div class="ggdfs"><small class="mut">🛡️ Defensores ('+dfs.length+'):</small> '+dfs.map(d=>'<span title="'+esc((d.tm||[]).join(", "))+'">'+esc(d.n||"?")+(d.v?' · '+d.v+'🛡️':'')+'</span>').join("")+'</div>':'<small class="mut">Nadie lo defiende todavía: atacarás a los Guardianes de su gremio.</small>'):'<small class="mut">Cargando defensores…</small>'):'';
  return '<div class="ggdet"><div class="ggdh"><span class="ggi">'+x[1]+'</span><div><b>'+esc(x[0])+'</b><small>Tipos de la zona: '+esc(ty)+(t===11?' · ¡la zona más dura!':'')+'</small></div></div>'+own+
    '<div class="ggpc"><span>Control</span><span class="ggbar"><i style="width:'+Math.max(0,Math.min(100,(T.pc||0)/(T.mx||1)*100))+'%"></i></span><b>'+(T.pc|0)+'/'+(T.mx|0)+'</b></div>'+dl+'<div class="ggact">'+act+'</div></div>'}
function ggRank(){const L=ggCounts(GG.W),pw=GG.pw&&GG.pw.t?ggCounts(GG.pw):[],log=(GG.W&&GG.W.log)||[];
  return '<div class="ggrk"><div><h3 class="shh">🏆 Gremios esta semana</h3>'+(L.length?'<ol>'+L.map(([gid,x])=>'<li'+(gid===ggMyG()?' class="me"':'')+'><span class="ggown" style="--gh:'+ggHue(gid)+'">'+esc(x.ic||"🛡️")+' '+esc(x.gn||"")+'</span><b>'+x.n+' territorio'+(x.n>1?'s':'')+'</b></li>').join("")+'</ol>':'<small class="mut">Todavía no hay ningún territorio conquistado. ¡Sé el primero!</small>')+
    (pw.length?'<small class="mut">👑 Campeón de la semana pasada: '+esc(pw[0][1].ic||"")+' '+esc(pw[0][1].gn||"")+' ('+pw[0][1].n+')</small>':'')+'</div>'+
    '<div><h3 class="shh">📜 Últimas conquistas</h3>'+(log.length?'<ul>'+log.slice(0,8).map(e=>'<li>'+esc(e.ic||"🛡️")+' <b>'+esc(e.gn||"")+'</b> conquista '+esc((GG_T[e.t]||[""])[0])+' <small class="mut">'+new Date(e.at).toLocaleString("es-ES",{weekday:"short",hour:"2-digit",minute:"2-digit"})+'</small></li>').join("")+'</ul>':'<small class="mut">Ninguna todavía.</small>')+'</div></div>'}

document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!t.closest("#ggPB"))return;
  const n=t.closest("[data-ggt]");if(n){GG.sel=+n.dataset.ggt;snd("ui");const T=ggTerr(GG.sel);if(T.g&&window.FB&&FB.ggdList&&!GG.dfs[GG.sel]){const s=GG.sel;FB.ggdList(GG.w,s,T.g).then(L=>{GG.dfs[s]=L;ggUI()}).catch(()=>{GG.dfs[s]=[];ggUI()})}ggUI();return}
  const a=t.closest("[data-gg]");if(!a)return;
  if(a.dataset.gg==="atk")ggPick("atk");else if(a.dataset.gg==="def")ggPick("def")});

// elegir equipo: 3 Pokémon tuyos
const GGP={k:"",sel:[],q:""};
function ggPick(k){GGP.k=k;GGP.sel=(S.ggTm||[]).filter(n=>S.owned&&S.owned[n]>0&&ggCan(n)).slice(0,3);GGP.q="";let m=$("ggPk");if(m)m.remove();m=document.createElement("div");m.id="ggPk";m.className="ggpk";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
  m.innerHTML='<div class="nxmw"><div class="pkph"><h3>'+(k==="atk"?'⚔️ Equipo para atacar '+esc(GG_T[GG.sel][0]):'🛡️ Equipo defensor de '+esc(GG_T[GG.sel][0]))+'</h3><button type="button" class="alt pkpxb" data-ggx="1" aria-label="Cerrar">✕</button></div>'+
    '<small class="mut">Elige 3 Pokémon tuyos (como mucho 1 legendario o singular). Todos lucharán a nivel 50.</small><div class="ggsel" id="ggSel"></div><small class="mut ggselh">Arrastra para cambiar el orden (el 1.º sale primero). Toca uno para quitarlo.</small><div class="tfil"><input id="ggQ" placeholder="🔍 Buscar Pokémon…" autocomplete="off"></div><div class="pkpg" id="ggG"></div>'+
    '<button type="button" class="red" id="ggGo" disabled>'+(k==="atk"?'⚔️ ¡Al ataque!':'🛡️ Guardar defensa')+'</button></div>';
  document.body.appendChild(m);ggPickDraw()}
function ggPickDraw(){const g=$("ggG");if(!g)return;const q=nrm(GGP.q||""),own=Object.keys(S.owned||{}).filter(n=>S.owned[n]>0&&PM[n]);
  const pw=n=>{const p=PM[n];return ({C:0,R:1,E:2,M:3,L:4})[p[2]]||0};
  const L=own.filter(n=>!q||nrm(n).includes(q)).sort((a,b)=>pw(b)-pw(a)||a.localeCompare(b)).slice(0,240);
  const legN=GGP.sel.filter(ggLeg).length;
  g.innerHTML=L.map(n=>{const on=GGP.sel.includes(n),bad=!ggCan(n),lk=!on&&(GGP.sel.length>=3||(ggLeg(n)&&legN>=1)||bad);return '<button type="button" class="pkpc r'+PM[n][2]+(on?' on':'')+(lk?' lk':'')+'" data-ggpn="'+esc(n)+'"'+(bad?' title="Sin ataques a nivel 50"':'')+'><span class="pkpci">'+ico(PM[n],56)+'</span><small>'+esc(n)+'</small></button>'}).join("")||'<small class="mut">No tienes Pokémon que coincidan.</small>';
  $("ggSel").innerHTML=[0,1,2].map(i=>{const n=GGP.sel[i];return '<span class="ggslot'+(n?' full':'')+'" data-ggs="'+i+'"'+(n?' title="Arrastra para mover · toca para quitar"':'')+'><b class="ggsn">'+(i+1)+'</b>'+(n?ico(PM[n],48)+'<small>'+esc(n)+'</small>':'<i>?</i>')+'</span>'}).join("");
  $("ggGo").disabled=GGP.sel.length!==3}
document.addEventListener("click",e=>{const M2=$("ggPk");if(!M2||!M2.contains(e.target))return;const t=e.target;
  if(t===M2||t.closest("[data-ggx]")){M2.remove();return}
  const c=t.closest("[data-ggpn]");if(c){const n=c.dataset.ggpn,i=GGP.sel.indexOf(n);if(i>=0)GGP.sel.splice(i,1);else{if(!ggCan(n)){toast("Ese Pokémon no tiene ataques que hagan daño a nivel 50.");return}if(GGP.sel.length>=3){toast("Ya tienes 3. Quita uno antes.");return}if(ggLeg(n)&&GGP.sel.some(ggLeg)){toast("Como mucho 1 legendario o singular por equipo.");return}GGP.sel.push(n)}snd("ui");ggPickDraw();return}
  if(t.closest("#ggGo")){const tm=GGP.sel.slice();S.ggTm=tm;save();M2.remove();if(GGP.k==="atk")ggAttack(GG.sel,tm);else ggDefend(GG.sel,tm)}});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="ggQ"){GGP.q=e.target.value;ggPickDraw()}});
let GGD=null;
function ggSlotAt(x,y){let r=null;document.querySelectorAll("#ggSel .ggslot").forEach(s=>{if(GGD&&s===GGD.s)return;const b=s.getBoundingClientRect();if(x>=b.left-8&&x<=b.right+8&&y>=b.top-8&&y<=b.bottom+8)r=s});return r}
function ggDragEnd(e,ok){const D=GGD;GGD=null;if(!D)return;document.querySelectorAll("#ggSel .ggslot").forEach(x=>{x.classList.remove("ov","drag");x.style.transform=""});
  if(!ok)return;const i=D.i;
  if(!D.mv){GGP.sel.splice(i,1);snd("ui");ggPickDraw();return}
  const o=ggSlotAt(e.clientX,e.clientY);if(!o)return;let j=Math.min(+o.dataset.ggs,GGP.sel.length-1);if(j===i)return;
  const n=GGP.sel.splice(i,1)[0];GGP.sel.splice(j,0,n);snd("ui");ggPickDraw()}
document.addEventListener("pointerdown",e=>{const s=e.target.closest&&e.target.closest("#ggSel .ggslot.full");if(!s||(e.button!=null&&e.button>0))return;
  e.preventDefault();GGD={i:+s.dataset.ggs,x:e.clientX,y:e.clientY,s,mv:0,id:e.pointerId};try{s.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener("pointermove",e=>{if(!GGD||e.pointerId!==GGD.id)return;const dx=e.clientX-GGD.x,dy=e.clientY-GGD.y;if(!GGD.mv&&Math.hypot(dx,dy)<6)return;
  GGD.mv=1;GGD.s.classList.add("drag");GGD.s.style.transform="translate("+dx+"px,"+dy+"px)";const o=ggSlotAt(e.clientX,e.clientY);
  document.querySelectorAll("#ggSel .ggslot").forEach(x=>x.classList.toggle("ov",x===o))});
document.addEventListener("pointerup",e=>{if(GGD&&e.pointerId===GGD.id)ggDragEnd(e,1)});
document.addEventListener("pointercancel",e=>{if(GGD&&e.pointerId===GGD.id)ggDragEnd(e,0)});
document.addEventListener("dragstart",e=>{if(e.target.closest&&e.target.closest("#ggSel"))e.preventDefault()});

async function ggDefend(t,tm){if(GG.busy)return;GG.busy=true;ggUI();const r=await FB.juego({m:"gg",op:"defender",t,g:ggMyG(),tm});GG.busy=false;
  if(!r||!r.ok){toast(ggErr(r));ggUI();return}GG.mine={t,g:ggMyG(),tm,n:pvNick()};GG.dfs[t]=null;snd("win");toast("🛡️ ¡Tu equipo defiende "+GG_T[t][0]+"! Control: "+r.pc);
  const T=ggTerr(t);if(FB.ggdList)FB.ggdList(GG.w,t,T.g).then(L=>{GG.dfs[t]=L;ggUI()}).catch(()=>{});ggUI()}
async function ggAttack(t,tm){if(GG.busy)return;GG.busy=true;ggUI();const r=await FB.juego({m:"gg",op:"atacar",t,g:ggMyG(),tm});GG.busy=false;ggUI();
  if(!r||!r.ok){if(r&&r.why==="gg-en-combate"&&r.b){ggBattle(r.b);return}toast(ggErr(r));return}
  ggBattle(r.b)}
function ggBattle(v){const gu=/^Guardianes de /.test(v.dfn||"");
  mbOpen({v,title:"⚔️ "+v.tn,sub:"contra "+v.dfn,foeName:gu?"Guardianes":v.dfn,foeOf:gu?"de los Guardianes":"de "+v.dfn,foeIc:gu?"🗿":"🛡️",
  tsrc:gu?{k:"veteran",n:"Guardián"}:{k:typeof exTrKey==="function"?exTrKey(v.dfn):"acetrainer",n:v.dfn},
  intro:gu?"¡Los Guardianes de "+v.tn+" te cortan el paso!":"¡"+v.dfn+" defiende "+v.tn+" para su gremio!",surrender:true,noClose:"Termina el combate o ríndete antes de salir.",
  onAct:async a=>{const r=await FB.juego({m:"gg",op:a==="ff"?"rendirse":"turno",a});if(!r||!r.ok){toast(ggErr(r));if(r&&r.b)mbUpdate(r.b);else{MB.wait=false;mbCtl()}return}mbUpdate(r.b);if(r.b.over===0)try{qEv("win")}catch(e){}},
  result:v=>{const x=v.res||{};if(v.over!==0)return '<p class="mbres">💥 Esta vez no ha podido ser. '+(ggLeft5()>0?(ggLeft5()===1?'Te queda 1 ataque hoy.':'Te quedan '+ggLeft5()+' ataques hoy.'):'Mañana tendrás '+GG_ATQ+' ataques más.')+'</p>';
    if(x.conq)return '<p class="mbres win">🚩 <b>¡'+esc(v.tn)+' es de tu gremio!</b> Pon tu equipo defensor para protegerlo.</p>';
    if(x.g===ggMyG())return '<p class="mbres win">🏆 ¡Victoria! Este territorio ya era de tu gremio.</p>';
    return '<p class="mbres win">🏆 ¡Victoria! Control de '+esc(v.tn)+': <b>'+(x.pc|0)+'</b>. ¡Sigue así para conquistarlo!</p>'},
  onClose:()=>{GG.last="";ggUI()}})}
async function ggCobrar(){const b=$("ggCob");if(b)b.disabled=true;
  try{const r=await window.srvAccion({k:"gg"},srvJ,x=>{const p=x&&x.gg;if(!p)return;S.t=(S.t||0)+(p.t||0);S.bag=S.bag||{};Object.keys(p.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+p.it[k]});save();try{render()}catch(e){}
    const its=Object.keys(p.it||{}).map(k=>p.it[k]+" "+IN2(k)).join(" + ");
    nxModal('<div class="tourwin big"><div class="tourrays"></div><div class="hofb">⚔️</div></div><h3>'+(p.campeon?'👑 ¡Tu gremio ganó la Guerra!':'Premio de la Guerra de Gremios')+'</h3><p>'+(p.n?'Tu gremio terminó la semana con <b>'+p.n+' territorio'+(p.n>1?'s':'')+'</b>.':'Tu gremio no terminó la semana con territorios, pero gracias por luchar.')+'</p>'+(p.t||its?'<p><b>'+fmt(p.t)+' 🎟️</b>'+(its?' + '+esc(its):'')+'</p>':'')+'<button type="button" class="red" id="ggCobOk">¡Genial!</button>');try{$("ggCobOk").onclick=nxModalClose;$("ggCobOk").focus()}catch(e){}snd("win")});
    if(!r||!r.ok)toast(ggErr(r))}catch(e){toast("No hay conexión con el servidor.")}finally{if(b)b.disabled=false}}

nxPanel("ggP","⚔️ Guerra de Gremios","Los gremios se disputan cada semana los territorios del mapa a base de combates. Ataca con tus Pokémon, defiende lo conquistado y gana premios para todo tu gremio.");
{const g=HUB.find(x=>x.k==="soc");if(g&&!g.tabs.some(t=>t[0]==="ggP")){const i=g.tabs.findIndex(t=>t[0]==="gdP");g.tabs.splice(i>=0?i+1:g.tabs.length,0,["ggP","⚔️ Guerra"])}HUBP.ggP="soc";HUBR.ggP=()=>{GG.last="";ggSync();ggUI();
  // si dejaste un combate a medias, se puede seguir
  if(window.FB&&FB.ggbGet&&!mbIsOpen())FB.ggbGet().then(B=>{if(B&&B.E&&B.E.over<0&&B.exp>ggNow()&&!mbIsOpen())FB.juego({m:"gg",op:"ver"}).then(r=>{if(r&&r.ok&&r.b&&r.b.over<0)ggBattle(r.b)})}).catch(()=>{})}}
