// ================= COMBATES DEL SERVIDOR (9.51): Guerra de Gremios y Supervivencia =================
// El combate lo decide el servidor (_server/motor.js). Aquí se juega en la MISMA arena que los combates normales y el
// PVP (sprites, entrenador rival, Poké Ball, animaciones de los ataques, menú de movimientos y de equipo): lo que
// manda el servidor (la lista de sucesos de cada turno) se pasa al formato del combate normal y se reproduce con bePlay.
// Tú siempre eres el lado 0. Todos a nivel 50, sin habilidades ni objetos.
const MB={v:null,o:null,q:[],play:false,wait:false,tm:null,fast:false,home:null,sw:false,ended:false,seq:0};
const MB_STS={par:"PAR",brn:"QUE",psn:"ENV",tox:"ENV",slp:"DOR",frz:"CON"};
const srvNowMB=()=>{const t=typeof cmuNow==="function"?+cmuNow():NaN;return isFinite(t)&&t>0?t:Date.now()};
const mbIsOpen=()=>{const m=$("mbM");return !!(m&&!m.hidden&&MB.o)};

// un lado del servidor -> equipo del combate normal (mismos objetos que usa la arena)
function mbTeam(sd){return sd.t.map(x=>{const p=PM[x.n]||PM.Pikachu,ids=x.m.map(m=>m[0]),t=beMon(p,x.l,x.hp,ids,x.m.map(m=>m[3]));
  t.mx=x.mx;t.mh=Math.max(0,Math.min(x.hp,x.mx));t.sts=x.sts||"";t.ppx=x.m.map(m=>m[4]);return t})}
function mbBuild(v){const E=beNew([beSide(mbTeam(v.s[0])),beSide(mbTeam(v.s[1]))],[[0],[1]],1);E.sd.forEach((s,i)=>{s.ai=v.s[i].a;s.need=v.s[i].need?1:0});E.over=v.over>=0?(v.over===0?0:1):null;return E}
// deja el combate del juego igual que el del servidor (PS, PP, estados, quién está fuera)
function mbSync(v){const E=B&&B.E;if(!E)return;v.s.forEach((sd,i)=>{const s=E.sd[i];s.ai=sd.a;s.need=sd.need?1:0;
  sd.t.forEach((x,j)=>{const t=s.t[j];if(!t)return;t.mh=Math.max(0,x.hp);t.mx=x.mx;t.sts=x.sts||"";t.pp=x.m.map(m=>m[3]);t.ppx=x.m.map(m=>m[4])});
  s.out=s.t.every(t=>t.mh<=0)?1:0});E.over=v.over>=0?(v.over===0?0:1):null}

// sucesos del servidor -> sucesos del combate normal, cada uno con su «foto» (PS, estados y quién está fuera)
function mbConv(v){const E=B.E,cur={ai:E.sd.map(s=>s.ai),hp:E.sd.map(s=>s.t.map(t=>Math.max(0,t.mh))),st:E.sd.map(s=>s.t.map(t=>t.sts||""))};
  const snap=()=>({il:[null,null],ai:cur.ai.slice(),hp:cur.hp.map(a=>a.slice()),st:cur.st.map(a=>a.slice())});
  const nm=i=>E.sd[i].t[cur.ai[i]].p[0],out=[],L=v.ev||[];let hitAcc=null;
  const flush=()=>{if(hitAcc){out.push({k:"after",s:hitAcc.s,tg:hitAcc.tg,e:hitAcc.e,crit:hitAcc.cr,nh:hitAcc.nh,snap:snap()});hitAcc=null}};
  for(const e of L){const s=e.s,o=Object.assign({},e);
    if(e.k!=="hit"&&e.k!=="hits")flush();
    switch(e.k){
      case "use":o.n=nm(s);o.mv=e.mv;break;
      case "hit":cur.hp[e.tg][cur.ai[e.tg]]=Math.max(0,e.hp);if(!hitAcc)hitAcc={s,tg:e.tg,e:e.e,cr:0,nh:0};hitAcc.cr+=e.cr?1:0;hitAcc.nh++;hitAcc.e=e.e;o.n=nm(s);break;
      case "hits":if(hitAcc)hitAcc.nh=e.n;continue;
      case "heal":case "rest":case "recoil":case "cnfhit":case "res":if(e.hp!=null)cur.hp[s][cur.ai[s]]=Math.max(0,e.hp);if(e.k==="rest")cur.st[s][cur.ai[s]]="slp";o.h=1;o.n=nm(s);break;
      case "drain":if(e.hp!=null)cur.hp[s][cur.ai[s]]=Math.max(0,e.hp);out.push({k:"msg",s,t:"¡"+mbWho(s,nm(s))+" absorbe energía del rival!",snap:snap()});continue;
      case "kami":cur.hp[s][cur.ai[s]]=0;continue;
      case "ail":if(e.a!=="cnf")cur.st[s][cur.ai[s]]=e.a;o.n=nm(s);break;
      case "wake":case "thaw":cur.st[s][cur.ai[s]]="";o.n=nm(s);break;
      case "faint":cur.hp[s][cur.ai[s]]=0;o.n=nm(s);break;
      case "send":{const old=nm(s);cur.ai[s]=e.i;if(e.hp!=null)cur.hp[s][e.i]=e.hp;o.forced=!e.old;o.old=e.old||old;o.n=nm(s);break}
      case "timeout":out.push({k:"msg",s,t:s===0?"⏱️ Se te ha acabado el tiempo: se ha elegido solo.":"⏱️ El rival no ha elegido a tiempo: se ha elegido solo.",snap:snap()});continue;
      case "ff":o.n=nm(s);break;
      case "over":continue;
      default:o.n=nm(s);
    }
    o.snap=snap();out.push(o)}
  flush();return out}
function mbWho(i,n){return i===0?n:n+" "+(MB.o&&MB.o.foeOf?MB.o.foeOf:"rival")}

// ---------- abrir y cerrar ----------
function mbOpen(o){
  if(typeof fcd!=="undefined"&&fcd&&!(B&&B.mode==="sv")){toast("Termina antes el combate que tienes abierto.");return}
  MB.o=o||{};MB.v=null;MB.q=[];MB.play=false;MB.wait=false;MB.sw=false;MB.ended=false;const seq=++MB.seq;
  let m=$("mbM");if(!m){m=document.createElement("div");m.id="mbM";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}
  m.hidden=false;document.body.classList.add("mbon");
  m.innerHTML='<div class="mbw"><div class="mbh"><div><b id="mbTi"></b><small id="mbSu"></small></div><span class="mbt" id="mbT" hidden></span><button type="button" class="alt mini" id="mbX" aria-label="Cerrar">✕</button></div><div id="mbA"></div></div>';
  $("mbTi").textContent=MB.o.title||"Combate";$("mbSu").textContent=MB.o.sub||"";
  $("mbX").onclick=()=>{if(MB.v&&MB.v.over<0&&MB.o.noClose){toast(MB.o.noClose);return}mbClose()};
  const a=$("arena");if(!MB.home)MB.home=a.parentNode;$("mbA").appendChild(a);a.hidden=false;arenaReset();
  fcd=true;try{if(typeof updTeam==="function")updTeam()}catch(e){}
  $("hlpp").hidden=true;$("menu").innerHTML="";$("fmsg").textContent="";
  clearInterval(MB.tm);MB.tm=setInterval(mbTick,250);
  if(o&&o.v)mbStart(o.v,seq)}
async function mbStart(v,seq){
  MB.v=v;const E=mbBuild(v),fo=MB.o.foeName||"Rival";
  B={mode:"sv",E,me:0,SL:[SL_ME,SL_OP],trainer:fo,trainerName:fo,tsrc:MB.o.tsrc||{k:"acetrainer",n:fo},showOpp:true,busy:true,
    who:(i,n)=>mbWho(i,n),mine:i=>i===0,onSend:mbSend,onFf:async e=>{await say(e.s===0?"Te has retirado del combate.":"¡El rival se ha retirado!")}};
  const sn=beSnap(E);setSpr(0,sn);setSpr(1,sn);bePaint(sn);xpBar();try{$("otn").textContent=(MB.o.foeIc||"🛡️")+" "+fo}catch(e){}
  setScene($("bscene"),envOf(beAct(E.sd[1]).p[1]));
  ["osp","msp","oi","mi"].forEach(id=>{$(id).style.opacity=0});
  MB.play=true;
  try{if(!MB.o.quick)await introFlash();playerIn();await trainerEnter("i");snd("wild");await say(MB.o.intro||("¡"+fo+" te desafía!"));
    await trainerSendOut(true,"osp","oi",beAct(E.sd[1]).p[0]);await playerThrow(beAct(E.sd[0]),"msp","mi")}catch(e){}
  if(seq!==MB.seq)return;
  ["osp","msp","oi","mi"].forEach(id=>{$(id).style.opacity=1});bePaint(beSnap(E));
  MB.play=false;if(MB.q.length){const n=MB.q.pop();MB.q=[];mbUpdate(n)}else mbCtl()}
function mbClose(){const m=$("mbM");if(m)m.hidden=true;document.body.classList.remove("mbon");clearInterval(MB.tm);MB.seq++;
  try{arenaReset()}catch(e){}const a=$("arena");if(a){a.hidden=true;(MB.home||$("batP")).appendChild(a)}
  if(B&&B.mode==="sv"){B=null;fcd=false}
  try{updTeam();render()}catch(e){}
  const f=MB.o&&MB.o.onClose;MB.o=null;MB.v=null;MB.play=false;if(f)try{f()}catch(e){}}

// ---------- un estado nuevo del servidor ----------
async function mbUpdate(v){if(!v||!MB.o)return;
  if(MB.play){MB.q.push(v);return}
  const old=MB.v;MB.v=v;MB.wait=false;
  if(!B||B.mode!=="sv")return;
  const nuevo=!old||old.turn!==v.turn||old.over!==v.over||JSON.stringify(old.ev)!==JSON.stringify(v.ev);
  if(!nuevo||!v.ev||!v.ev.length){mbSync(v);bePaint(beSnap(B.E));mbCtl();return}
  MB.play=true;$("menu").innerHTML="";const seq=MB.seq;
  try{await bePlay(mbConv(v))}catch(e){console.error(e)}
  if(seq!==MB.seq)return;
  mbSync(v);try{bePaint(beSnap(B.E))}catch(e){}
  if(v.over>=0&&!MB.ended){MB.ended=true;
    try{if(v.over===0){$("osp").style.opacity=0;await trainerEnter("l");snd("win");await say(MB.o.winTxt||"¡Has ganado el combate!")}
      else{await trainerEnter("w");snd("lose");await say(MB.o.loseTxt||"¡Todo tu equipo se ha debilitado! Has perdido…")}}catch(e){}}
  if(seq!==MB.seq)return;
  MB.play=false;
  if(MB.q.length){const n=MB.q.pop();MB.q=[];mbUpdate(n);return}
  mbCtl()}
async function mbSend(e){
  if(e.s===0){
    if(!e.forced){await say("¡Vuelve, "+e.old+"!");await pbRecall("msp")}
    $("msp").style.opacity=0;setSpr(0,e.snap);bePaint(e.snap);$("msp").style.opacity=0;
    const sp=say("¡Adelante, "+e.n+"!");await sendOut(PM[e.n]);await sp;
  }else{
    if(!e.forced){await say("¡"+(B.trainer||"El rival")+" retira a "+e.old+"!");await pbRecall("osp")}
    $("osp").style.opacity=0;setSpr(1,e.snap);bePaint(e.snap);$("osp").style.opacity=0;
    await trainerSendOut(false,"osp","oi",e.n);
  }}

// ---------- menú (el mismo aspecto que el de los combates normales) ----------
function mbCtl(){const v=MB.v,m=$("menu"),box=$("fmsg");if(!v||!m||!B||B.mode!=="sv")return;
  if(MB.play){m.innerHTML="";return}
  if(v.over>=0){box.textContent=v.over===0?"🏆 ¡Has ganado el combate!":"💥 Has perdido el combate…";
    m.innerHTML=(MB.o&&MB.o.result?'<div class="mbres0">'+MB.o.result(v)+'</div>':'')+'<button type="button" id="mbOk" data-sb="ok">Continuar</button>';return}
  const ff=MB.o.surrender?'<button type="button" data-sb="ff">🏳️ Rendirse</button>':'';
  if(v.esp){box.textContent="⏳ Esperando la elección del rival…";m.innerHTML=ff;return}
  if(MB.wait){box.textContent="⏳ Esperando…";m.innerHTML="";return}
  const off=MB.o.dl&&srvNowMB()>MB.o.dl,E=B.E,sd=E.sd[0],pm=beAct(sd),foe=beAct(E.sd[1]),op=v.op||[];
  const sw=(lbl)=>swGrid(sd.t.map((t,i)=>{const ok=op.includes("s"+i)&&!off;return swCard(t,'data-sb="s'+i+'"',!ok,i===sd.ai&&t.mh>0?"En combate":t.mh<=0?"Debilitado":"")}).join(""))+(lbl||"");
  if(sd.need||!op.some(a=>a[0]==="m"||a==="st"||a==="x")){box.textContent="Elige tu siguiente Pokémon:";m.innerHTML=sw("");return}
  if(MB.sw){box.textContent="¿A quién sacas?";m.innerHTML=sw('<button type="button" data-sb="back">Atrás</button>');return}
  box.textContent="¿Qué hará "+pm.p[0]+"?";
  let mv;
  if(op.includes("x"))mv='<button class="mvb" data-sb="x" style="--tc:#999"'+(off?' disabled':'')+'>Recuperarse<small>Necesita descansar tras un ataque muy potente</small></button>';
  else if(op.includes("st"))mv='<button class="mvb" data-sb="st" style="--tc:#999"'+(off?' disabled':'')+'>Forcejeo<small>¡Sin PP! Ataque desesperado</small></button>';
  else mv=pm.m.map((x,k)=>{const ok=op.includes("m"+k)&&!off;return mvBtn(x,ok?pm.pp[k]:0,(pm.ppx&&pm.ppx[k])||x.pp,'data-sb="m'+k+'"',foe,pm)}).join("");
  const alive=sd.t.some((t,i)=>i!==sd.ai&&t.mh>0);
  m.innerHTML=mv+'<button type="button" disabled title="Aquí no se pueden usar objetos">🎒 Bolsa</button><button type="button" data-sb="sw"'+(alive&&!off?'':' disabled')+'>🔁 Equipo</button>'+ff}
$("menu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!b.dataset.sb||b.disabled||!MB.o||!B||B.mode!=="sv")return;const a=b.dataset.sb;
  if(a==="ok"){snd("ui");mbClose();return}
  if(a==="sw"){MB.sw=true;snd("ui");mbCtl();return}
  if(a==="back"){MB.sw=false;snd("ui");mbCtl();return}
  if(a==="ff"){askOk("¿Seguro que quieres rendirte? Contará como derrota.").then(ok=>{if(ok&&MB.o&&MB.o.onAct){MB.wait=true;mbCtl();MB.o.onAct("ff")}});return}
  MB.sw=false;MB.wait=true;mbCtl();try{snd("ui")}catch(x){}if(MB.o.onAct)MB.o.onAct(a)});

// ---------- reloj (Supervivencia: tiempo para elegir) ----------
function mbTick(){if(!mbIsOpen())return;const t=$("mbT");if(!t)return;const dl=MB.o.dl;
  if(!dl||!MB.v||MB.v.over>=0){t.hidden=true;return}const left=Math.ceil((dl-srvNowMB())/1000);t.hidden=false;t.textContent="⏱️ "+Math.max(0,left);t.classList.toggle("low",left<=5);
  if(left<=0&&!MB.play&&!MB.wait&&!MB.offD){MB.offD=1;mbCtl()}if(left>0)MB.offD=0;
  if(MB.o.onTick)try{MB.o.onTick()}catch(e){}}
