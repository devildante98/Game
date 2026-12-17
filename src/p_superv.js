// ================= SUPERVIVENCIA DE 50 ENTRENADORES (9.52) =================
// Partidas en directo a horas fijas. Todo lo decide el servidor (_server/superv.js): aquí se enseña el mapa, se elige
// la acción de cada ronda (se escribe en br/{g}/a/{uid}) y se juegan los combates con la pantalla de combate (p_motor.js).
// Cuando se acaba el tiempo de una ronda, cualquiera que tenga la partida abierta le pide al servidor que la resuelva.
const SV={info:null,infoAt:0,g:"",G:null,me:null,bv:null,bid:"",un:null,um:null,ub:null,act:"",actR:-1,tickR:-1,tickAt:0,busy:false,pk:0,bAt:0,seen:{}};
const SV_W=11;
const SV_BIO=[["🌿","#cfeeb8"],["💧","#bfe0f6"],["🔥","#f8cbb6"],["❄️","#e6f5fc"],["🏜️","#efdfb4"],["👻","#d9cdee"],["⚡","#f8eeac"],["🔮","#f6cfe3"],["🐉","#c9d2f6"]];
const SV_D8=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
const SV_DIRN=["al norte","al noreste","al este","al sureste","al sur","al suroeste","al oeste","al noroeste"];
const SV_TXT={"br-pronto":"La inscripción todavía no está abierta.","br-tarde":"La inscripción ya está cerrada.","br-ya":"Ya estás apuntado a esta partida.","br-lleno":"Ya hay 50 entrenadores apuntados.",
  saldo:"No tienes tickets suficientes.","br-cobra":"Primero cobra el premio de tu última partida.","br-nada":"No tienes ningún premio pendiente.","br-sin-acabar":"La partida todavía no ha terminado.",
  "br-sin-combate":"Ese combate ya ha terminado.","br-accion":"Esa acción ya no vale.","br-partida":"Esa partida no existe.",red:"No hay conexión con el servidor.",error:"Algo ha fallado en el servidor. Prueba otra vez."};
const svErr=r=>SV_TXT[r&&r.why]||"No se ha podido hacer.";
const svNow=()=>{const t=typeof cmuNow==="function"?+cmuNow():NaN;return isFinite(t)&&t>0?t:Date.now()};
const svUid=()=>{try{return(window.FB&&FB.uid&&FB.uid())||""}catch(e){return ""}};
const svHora=t=>new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Madrid"});
const svDia=t=>{const f=x=>new Date(x).toLocaleDateString("es-ES",{timeZone:"Europe/Madrid"});const n=svNow();return f(t)===f(n)?"hoy":f(t)===f(n+864e5)?"mañana":new Date(t).toLocaleDateString("es-ES",{weekday:"long",timeZone:"Europe/Madrid"})};
const svMMSS=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+" h "+String(m).padStart(2,"0")+" min":m+":"+String(x).padStart(2,"0")};
const svKMAX=(SV_W-1)/2;
const svRing=r=>r>=30?svKMAX+1:r<5?0:Math.min(svKMAX,Math.floor((r-5)/4)+1);
const svOut=(x,y,k)=>k>svKMAX||x<k||y<k||x>SV_W-1-k||y>SV_W-1-k;
const svNom=(n,b)=>(b?"🤖 ":"")+esc(n||"");

// ---------- datos ----------
async function svInfo(force){if(!window.FB||!FB.juego||!svUid())return;if(!force&&SV.info&&Date.now()-SV.infoAt<60000)return;SV.infoAt=Date.now();
  const r=await FB.juego({m:"br",op:"ver"});if(r&&r.ok){SV.info=r;svPick();svUI()}}
// la partida que se enseña: la tuya si está en juego o sin cobrar; si no, la próxima
function svPick(){const I=SV.info;if(!I)return;const now=svNow(),u=I.u;let g="";
  if(u&&u.g){const t0=svT0(u.g);if(!u.cl||now<t0+45*60000)g=u.g}
  if(!g){const p=(I.L||[]).find(p=>p.t0+40*60000>now);g=p?p.g:""}
  if(g!==SV.g){svStop();SV.g=g;SV.G=null;SV.me=null}}
function svT0(g){const I=SV.info;const p=I&&(I.L||[]).find(x=>x.g===g);if(p)return p.t0;const G=SV.G;return G&&G.t0||0}
function svStop(){["un","um","ub"].forEach(k=>{if(SV[k]){try{SV[k]()}catch(e){}SV[k]=null}});SV.bid="";SV.bv=null}
function svSync(){const F=window.FB,open=nxOpen("svP")||(mbIsOpen()&&MB.o&&MB.o.sv);
  if(!F||!F.brWatch||!svUid()||!open){svStop();return}
  svInfo(false);if(!SV.g)return;
  if(!SV.un)SV.un=F.brWatch(SV.g,d=>{if(d===undefined)return;SV.G=d;svUI()});
  if(!SV.um)SV.um=F.brMeWatch(SV.g,d=>{if(d===undefined)return;SV.me=d;svBattle();svUI()});
  svTick()}
// pedir al servidor que empiece la partida o que resuelva la ronda cuando se acaba el tiempo (con un poco de margen
// distinto para cada uno, así casi siempre lo hace uno solo y los demás ya lo ven hecho)
function svTick(){const G=SV.G,now=svNow(),g=SV.g;if(!g||!window.FB)return;if(!SV.pk)SV.pk=500+Math.random()*2500;
  const t0=svT0(g);let due=0,key="";
  if((!G||G.st==="lobby")&&t0&&now>=t0+SV.pk){due=1;key="L"}
  else if(G&&G.st==="run"&&now>=G.dl+SV.pk){due=1;key="R"+G.r}
  if(!due||(SV.tickR===key&&Date.now()-SV.tickAt<8000))return;
  SV.tickR=key;SV.tickAt=Date.now();FB.juego({m:"br",op:"tick",g}).then(r=>{if(r&&r.st==="vacia"){SV.G=Object.assign({},SV.G||{},{st:"vacia"});svUI()}}).catch(()=>{})}
setInterval(()=>{try{svSync();svClock()}catch(e){}},1000);

// ---------- acciones ----------
async function svJoin(){if(SV.busy)return;const g=SV.g;SV.busy=true;svUI();
  try{let r=await window.srvAccion({k:"br",op:"entrar",g},srvJ,svApply);
    if(r&&r.why==="br-cobra"){await svClaim(true);r=await window.srvAccion({k:"br",op:"entrar",g},srvJ,svApply)}
    if(!r||!r.ok)toast(svErr(r)+(r&&r.why==="saldo"&&r.coste?" Necesitas "+fmt(r.coste)+" 🎟️.":""));
    else{snd("win");toast("¡Apuntado! Vuelve aquí antes de la hora de empezar.");try{S.svReg=g;save()}catch(e){}}
  }catch(e){toast(e&&e.code==="local"?"Necesitas iniciar sesión con tu cuenta.":"No hay conexión con el servidor.")}finally{SV.busy=false;svInfo(true)}}
function svApply(x){const p=x&&x.br;if(!p)return;
  if(p.op==="entrar"){S.t=(S.t||0)-(p.coste||0)}
  if(p.op==="cobrar"){S.t=(S.t||0)+(p.t||0);S.bag=S.bag||{};Object.keys(p.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+p.it[k]});if(p.pl===1)S.svW=Date.now()+7*864e5}
  try{save();render()}catch(e){}}
async function svClaim(quiet){if(SV.busy&&!quiet)return;SV.busy=true;svUI();
  try{const u=SV.info&&SV.info.u;if(u&&u.g)await FB.juego({m:"br",op:"tick",g:u.g}).catch(()=>{});
    const r=await window.srvAccion({k:"br",op:"cobrar"},srvJ,x=>{svApply(x);const p=x&&x.br;if(!p||quiet)return;
      const its=Object.keys(p.it||{}).map(k=>p.it[k]+" "+IN2(k)).join(" + ");
      if(p.dev!=null){nxModal('<h3>Partida no disputada</h3><p>Te devolvemos la entrada: <b>'+fmt(p.dev)+' 🎟️</b>.</p>');return}
      nxModal('<div class="tourwin big"><div class="tourrays"></div><div class="hofb">'+(p.pl===1?'👑':p.pl<=3?'🏆':'🎖️')+'</div></div><h3>'+(p.pl===1?'¡Has ganado la Supervivencia!':'Has quedado '+p.pl+'.º de 50')+'</h3>'+
        '<p>'+(p.k?'Eliminaciones: <b>'+p.k+'</b>. ':'')+(p.t?'<b>'+fmt(p.t)+' 🎟️</b>'+(its?' + '+esc(its):'')+(p.pl>=11&&p.pl<=25?' (te devolvemos la entrada)':''):'Esta vez no hay premio. ¡A la próxima!')+'</p>'+(p.pl===1?'<p>Llevarás una 👑 junto a tu nombre en el chat durante una semana.</p>':''));snd(p.t?"win":"click")});
    if(!r||!r.ok){if(!quiet)toast(svErr(r))}else{try{if(S.svReg)delete S.svReg;save()}catch(e){}}
    return r}catch(e){if(!quiet)toast("No hay conexión con el servidor.")}finally{SV.busy=false;svInfo(true)}}
function svDo(a){const G=SV.G;if(!G||G.st!=="run"||!SV.me||!SV.me.al||SV.me.bt)return;
  SV.act=a;SV.actR=G.r;svUI();try{snd("ui")}catch(e){}
  FB.brAct(SV.g,G.r,a).catch(()=>{toast("No se ha podido mandar tu acción.");SV.actR=-1;svUI()})}
function svActTxt(a){if(!a)return "⏸️ Quedarte quieto (recuperas un poco)";if(a[0]==="m")return "🧭 Moverte "+SV_DIRN[+a[1]];return {ex:"🔎 Explorar",cu:"❤️ Curarte",es:"🙈 Esconderte",qu:"⏸️ Quedarte quieto"}[a]||a}

// ---------- combates ----------
function svBattle(){const me=SV.me,F=window.FB;if(!me||!F||!F.brBWatch)return;
  if(me.bt&&me.bt!==SV.bid){if(SV.ub){try{SV.ub()}catch(e){}}SV.bid=me.bt;SV.bv=null;
    SV.ub=F.brBWatch(SV.g,me.bt,d=>{if(!d)return;SV.bv=d;const i=(d.id||[]).indexOf(svUid());if(i<0)return;const v=d.V[i];
      if(!mbIsOpen()){if(v.over>=0&&SV.seen[SV.bid])return;svOpenB(v)}else if(MB.o&&MB.o.sv){MB.o.dl=v.dl;mbUpdate(v)}})}}
function svOpenB(v){SV.seen[SV.bid]=1;const bid=SV.bid,g=SV.g;
  mbOpen({v,sv:1,quick:1,title:"👑 Supervivencia",sub:"contra "+(v.bot?"🤖 ":"")+v.dfn,foeName:v.dfn,foeOf:"de "+v.dfn,foeIc:v.bot?"🤖":"👤",tsrc:{k:typeof exTrKey==="function"?exTrKey(v.dfn):"acetrainer",n:v.dfn},intro:"¡"+v.dfn+(v.bot?" (bot)":"")+" te reta a un combate!",surrender:true,dl:v.dl,noClose:"Termina el combate primero (o ríndete).",
    onAct:async a=>{const r=await FB.juego({m:"br",op:"turno",g,b:bid,a});if(!r||!r.ok){toast(svErr(r));if(r&&r.b)mbUpdate(r.b);else{MB.wait=false;mbCtl()}return}MB.o.dl=r.b.dl;mbUpdate(r.b)},
    onTick:()=>{const v2=MB.v;if(!v2||v2.over>=0||MB.play)return;if(svNow()>MB.o.dl+1500&&Date.now()-SV.bAt>6000){SV.bAt=Date.now();FB.juego({m:"br",op:"turno",g,b:bid,a:""}).then(r=>{if(r&&r.ok&&r.b){MB.o.dl=r.b.dl;mbUpdate(r.b)}}).catch(()=>{})}},
    result:v2=>v2.over===0?'<p class="mbres win">🏆 ¡Sigues en pie! Vuelves al mapa con tus Pokémon como han quedado.</p>':'<p class="mbres">💥 Te han eliminado. Puedes seguir viendo la partida hasta el final.</p>',
    onClose:()=>svUI()})}

// ---------- pantalla ----------
function svClock(){if(!nxOpen("svP"))return;const e=$("svClk");if(!e)return;const G=SV.G,now=svNow();
  if(G&&G.st==="run")e.textContent="⏱️ "+svMMSS(G.dl-now);else{const t0=svT0(SV.g);if(t0)e.textContent=now<t0?"Empieza en "+svMMSS(t0-now):"Empezando…"}
  const j=$("svJoinT");if(j){const t0=svT0(SV.g),lb=(SV.info&&SV.info.lobby)||1800000;if(now>=t0-lb&&j.dataset.lk==="1")svUI()}}
function svSched(){const I=SV.info;if(!I)return "";const L=I.L||[];
  return '<div class="svsch"><b>🗓️ Próximas partidas</b><div>'+L.map(p=>'<span class="svhr'+(p.g===SV.g?' on':'')+'">'+svDia(p.t0)+' '+svHora(p.t0)+(p.nj?' · '+p.nj+' 👤':'')+'</span>').join("")+'</div></div>'}
function svUI(){const b=$("svPB");if(!b)return;
  if(!svUid()){b.innerHTML='<p class="mut">Inicia sesión con tu cuenta para jugar a la Supervivencia.</p>';return}
  const I=SV.info;if(!I){b.innerHTML='<p class="mut">Cargando…</p>';svInfo(true);return}
  const G=SV.G,me=SV.me,now=svNow(),t0=svT0(SV.g),u=I.u,mine=u&&u.g===SV.g;
  const help='<details class="svhelp"><summary>❓ Cómo se juega</summary><ul>'+
    '<li>Hay partidas a horas fijas. Media hora antes se abre la inscripción, que cuesta <b>'+fmt(I.coste)+' 🎟️</b> (depende de tu pueblo). Si no se llega a 50, el resto son bots 🤖.</li>'+
    '<li>Todos empezáis con <b>1 Pokémon al azar a nivel 50</b> en un mapa de 11×11 zonas.</li>'+
    '<li>Cada ronda dura 25 segundos y eliges qué hacer: <b>moverte</b> a una zona vecina (tócala en el mapa), <b>explorar</b> (Pokémon salvajes para tu equipo, hasta 3, Pociones, Revivir, Éter…), <b>curarte</b> o <b>esconderte</b> (2 veces por partida). Si no eliges, te quedas quieto.</li>'+
    '<li>Si acabas en la misma zona que otro entrenador, combatís por turnos (25 s para elegir; si no, se elige solo). El que pierde queda eliminado.</li>'+
    '<li>La 🌪️ tormenta cierra el mapa hacia el centro y hace daño cada ronda a quien está fuera. El número de cada zona es cuántos entrenadores hay (los escondidos no salen).</li>'+
    '<li>Premios: del 1.º al 10.º (el ganador, 4 h de producción, Master Ball y una 👑 en el chat durante una semana), extra por cada eliminación, y del 11.º al 25.º recuperas la entrada.</li></ul></details>';
  let h=svSched();
  // premio pendiente de otra partida
  if(u&&u.g&&!u.cl&&u.g!==SV.g)h+='<div class="svbox"><b>🎁 Tienes un premio por cobrar</b> de la partida de '+svDia(svT0(u.g)||now)+'. <button type="button" class="red mini" id="svCob">Cobrar</button></div>';
  if(!SV.g){b.innerHTML=h+'<p class="mut">No hay partidas programadas.</p>'+help;svBind();return}
  const st=G&&G.st||"lobby";
  if(st==="lobby"||(!G&&now<t0+60000)){
    const lb=I.lobby||1800000,open=now>=t0-lb&&now<t0;
    h+='<div class="svlob"><div class="svlobh"><span class="svcrown">👑</span><div><b>Partida de las '+svHora(t0)+' ('+svDia(t0)+')</b><small id="svClk">'+(now<t0?'Empieza en '+svMMSS(t0-now):'Empezando…')+'</small></div></div>'+
      '<p><b>'+((G&&G.nj)||0)+' / 50</b> entrenadores apuntados. El resto se completa con bots 🤖.</p>'+
      (G&&G.js&&G.js.length?'<div class="svjs">'+G.js.slice(-50).map(n=>'<span>'+esc(n)+'</span>').join("")+'</div>':'')+
      (mine?'<p class="svok">✅ Estás dentro. Ten el juego abierto a la hora de empezar.</p>':
        now<t0-lb?'<p class="mut" id="svJoinT" data-lk="1">La inscripción se abre a las '+svHora(t0-lb)+'.</p>':
        open?'<button type="button" class="red" id="svJoin"'+(SV.busy?' disabled':'')+'>Entrar por '+fmt(I.coste)+' 🎟️</button>':'<p class="mut">Inscripción cerrada.</p>')+'</div>';
    b.innerHTML=h+help;svBind();return}
  if(st==="vacia"){b.innerHTML=h+'<p class="mut">Nadie se apuntó a la partida de las '+svHora(t0)+'. ¡Apúntate a la siguiente!</p>'+help;svBind();return}
  if(!G){b.innerHTML=h+'<p class="mut">Cargando la partida…</p>';return}
  // en juego o terminada
  const inGame=!!(me&&mine),alive=inGame&&me.al&&st==="run";
  const k=G.k||0,nk=svRing(G.r+1),bio=String(G.bio||""),heat=G.heat||[];
  let head='<div class="svtop"><span>🧍 <b>'+(G.N||0)+'</b> en pie</span><span>Ronda <b>'+G.r+'</b></span>'+(st==="run"?'<span id="svClk" class="svclk">⏱️ '+svMMSS(G.dl-now)+'</span>':'<span>🏁 Terminada</span>')+
    (st==="run"&&G.nx?'<span class="svstorm">🌪️ Se cierra en la ronda '+G.nx+'</span>':'')+'</div>';
  // mapa
  const near={};if(alive&&!me.bt)SV_D8.forEach(([dx,dy],i)=>{const x=me.x+dx,y=me.y+dy;if(x>=0&&y>=0&&x<SV_W&&y<SV_W)near[y*SV_W+x]=i});
  const chosen=SV.actR===G.r?SV.act:"";
  let map='<div class="svmap">';
  for(let y=0;y<SV_W;y++)for(let x=0;x<SV_W;x++){const c=y*SV_W+x,bb=SV_BIO[+bio[c]||0],o=svOut(x,y,k),o2=!o&&svOut(x,y,nk),n=heat[c]||0,isMe=inGame&&me.al&&me.x===x&&me.y===y,nb=near[c];
    map+='<button type="button" class="svc'+(o?' st':'')+(o2?' st2':'')+(isMe?' me':'')+(nb!=null?' nb':'')+(chosen==="m"+nb?' sel':'')+'" style="--bg:'+bb[1]+'"'+(nb!=null?' data-svm="'+nb+'" title="Moverte '+SV_DIRN[nb]+'"':' tabindex="-1"')+'>'+
      '<i>'+bb[0]+'</i>'+(isMe?'<b class="svyo">📍</b>':'')+(n&&!(isMe&&n===1)?'<em>'+(isMe?n-1:n)+'</em>':'')+'</button>'}
  map+='</div><div class="svleg"><span><i class="lg st"></i>Tormenta</span><span><i class="lg st2"></i>Se cierra pronto</span><span>📍 Tú · el número: entrenadores</span></div>';
  let side="";
  if(inGame){
    const team='<div class="svteam">'+(me.tm||[]).map(x=>{const p=PM[x.n],pc=Math.max(0,Math.min(100,x.hp/x.mx*100));return '<div class="svmon'+(x.hp<=0?' ko':'')+'">'+(p?ico(p,48):'')+'<div><b>'+esc(x.n)+'</b><div class="mbhp"><i style="width:'+pc+'%" class="'+(pc>50?'g':pc>20?'y':'r')+'"></i></div><small>'+Math.max(0,x.hp)+'/'+x.mx+' PS'+(x.sts?' · '+(MB_STS[x.sts]||x.sts):'')+'</small></div></div>'}).join("")+
      '<div class="svinv"><span title="Pociones">🧪 '+(me.po||0)+'</span><span title="Revivir">💊 '+(me.rv||0)+'</span><span title="Esconderse">🙈 '+(me.hd||0)+'</span><span title="Eliminaciones">⚔️ '+(me.k||0)+'</span></div></div>';
    if(alive&&me.bt)side='<div class="svbox svbat">⚔️ ¡Estás en un combate! <button type="button" class="red mini" id="svBat">Ir al combate</button></div>';
    else if(alive){const fo=svOut(me.x,me.y,k);
      side='<div class="svacts">'+(fo?'<p class="svwarn">🌪️ Estás en la tormenta: ¡muévete hacia el centro!</p>':'')+
        '<p class="svnow">Tu acción: <b>'+svActTxt(chosen)+'</b></p><small class="mut">Toca una zona vecina del mapa para moverte, o:</small>'+
        '<div class="svab"><button type="button" data-sva="ex" class="'+(chosen==="ex"?'on':'')+'">🔎 Explorar</button><button type="button" data-sva="cu" class="'+(chosen==="cu"?'on':'')+'">❤️ Curar</button>'+
        '<button type="button" data-sva="es" class="'+(chosen==="es"?'on':'')+'"'+(me.hd>0?'':' disabled')+'>🙈 Esconderse ('+(me.hd||0)+')</button><button type="button" data-sva="qu" class="'+(chosen==="qu"?'on':'')+'">⏸️ Quieto</button></div></div>'}
    else side='<div class="svbox">'+(me.pl===1?'👑 <b>¡Has ganado la Supervivencia!</b>':'Has quedado <b>'+me.pl+'.º</b> de 50.')+(st==="run"?' Puedes seguir viendo la partida.':'')+'</div>';
    if(me.msg&&me.msg.length)side+='<ul class="svmsg">'+me.msg.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>';
    side=side+team}
  else if(st==="run")side='<div class="svbox">👀 Estás viendo la partida. ¡Apúntate a la próxima!</div>';
  if(st==="fin"){
    side+='<div class="svpod"><b>🏁 Clasificación</b>'+(G.pod||[]).map(p=>'<div class="svpr'+(p.pl===1?' w':'')+'"><span>'+(p.pl===1?'👑':p.pl+'.º')+'</span><b>'+svNom(p.n,p.b)+'</b><small>⚔️ '+p.k+'</small></div>').join("")+'</div>';
    if(mine&&!u.cl)side+='<button type="button" class="red" id="svCob"'+(SV.busy?' disabled':'')+'>🎁 Cobrar premio</button>'}
  const log='<div class="svlog"><b>📜 Lo último</b>'+(G.log||[]).slice().reverse().slice(0,8).map(e=>'<div>'+esc(e.t)+'</div>').join("")+'</div>'+
    ((G.top||[]).length?'<div class="svlog"><b>⚔️ Más eliminaciones</b>'+G.top.map(p=>'<div>'+svNom(p.n,p.b)+' · '+p.k+(p.al?'':' ☠️')+'</div>').join("")+'</div>':'');
  b.innerHTML=h+head+'<div class="svgrid"><div>'+map+'</div><div class="svside">'+side+log+'</div></div>'+help;svBind()}
function svBind(){const b=$("svPB");if(!b)return;
  const j=$("svJoin");if(j)j.onclick=()=>{askOk("¿Entrar en la Supervivencia por "+fmt(SV.info.coste)+" 🎟️? Si la partida no llega a jugarse, te devolvemos la entrada.").then(ok=>{if(ok)svJoin()})};
  const c=$("svCob");if(c)c.onclick=()=>svClaim(false);
  const bt=$("svBat");if(bt)bt.onclick=()=>{const d=SV.bv;if(!d)return;const i=(d.id||[]).indexOf(svUid());if(i>=0)svOpenB(d.V[i])};
  b.querySelectorAll("[data-svm]").forEach(e=>e.onclick=()=>svDo("m"+e.dataset.svm));
  b.querySelectorAll("[data-sva]").forEach(e=>e.onclick=()=>svDo(e.dataset.sva))}

nxPanel("svP","👑 Supervivencia","50 entrenadores, un mapa que se cierra y un solo ganador. Partidas en directo a horas fijas: apúntate, explora, captura, combate y aguanta hasta el final.");
{const g=HUB.find(x=>x.k==="onl");if(g&&!g.tabs.some(t=>t[0]==="svP")){const i=g.tabs.findIndex(t=>t[0]==="pvpP");g.tabs.splice(i>=0?i+1:g.tabs.length,0,["svP","👑 Supervivencia"])}HUBP.svP="onl";HUBR.svP=()=>{svInfo(true);svSync();svUI()}}
// aviso cuando está a punto de empezar una partida a la que te has apuntado
setInterval(()=>{try{const g=S.svReg;if(!g||nxOpen("svP"))return;if(!SV.info){svInfo(false);return}const p=SV.info&&(SV.info.L||[]).find(x=>x.g===g);if(!p)return;const d=p.t0-svNow();
  if(d<90000&&d>-300000&&!SV.seen["av"+g]){SV.seen["av"+g]=1;toast("👑 ¡Tu partida de Supervivencia empieza ya! Online → Supervivencia")}}catch(e){}},15000);
