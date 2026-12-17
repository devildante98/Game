// ================= COMBATES DEL SERVIDOR (9.51): pantalla de combate de la Guerra de Gremios y la Supervivencia =================
// El combate lo decide el servidor (_server/motor.js): aquí solo se enseña lo que ha pasado (la lista de sucesos de
// cada turno, uno detrás de otro) y se mandan tus elecciones. Todos a nivel 50, sin habilidades ni objetos.
const MB={v:null,o:null,d:null,q:[],play:false,wait:false,tm:null,fast:false};
const MB_ST={atk:"Ataque",def:"Defensa",spa:"At. Esp.",spd:"Def. Esp.",spe:"Velocidad",acc:"Precisión",eva:"Evasión"};
const MB_AIL={par:"está paralizado",brn:"se ha quemado",psn:"ha sido envenenado",tox:"ha sido gravemente envenenado",slp:"se ha dormido",frz:"se ha congelado",cnf:"está confuso"};
const MB_STS={par:"PAR",brn:"QUE",psn:"ENV",tox:"ENV",slp:"DOR",frz:"CON"};
// estado que se ve (activo y PS de cada lado), para ir moviendo las barras suceso a suceso
const mbDisp=v=>({a:[v.s[0].a,v.s[1].a],hp:v.s.map(sd=>sd.t.map(x=>x.hp)),sts:v.s.map(sd=>sd.t.map(x=>x.sts||""))});
function mbWho(i,n){const d=MB.d,v=MB.v;n=n||(v&&v.s[i].t[d?d.a[i]:v.s[i].a]||{}).n||"";return i===0?"tu "+n:n+(MB.o&&MB.o.foeTag?" "+MB.o.foeTag:" rival")}
function mbOpen(o){MB.o=o||{};MB.v=null;MB.d=null;MB.q=[];MB.play=false;MB.wait=false;
  let m=$("mbM");if(!m){m=document.createElement("div");m.id="mbM";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}
  m.hidden=false;document.body.classList.add("mbon");
  m.innerHTML='<div class="mbw"><div class="mbh"><div><b id="mbTi"></b><small id="mbSu"></small></div><span class="mbt" id="mbT" hidden></span><button type="button" class="alt mini" id="mbX" aria-label="Cerrar">✕</button></div>'+
    '<div class="mbf"><div class="mbs foe" id="mbS1"></div><div class="mbs me" id="mbS0"></div></div><div class="mblog" id="mbL" title="Toca para ir más rápido"></div><div class="mbc" id="mbC"></div></div>';
  $("mbTi").textContent=MB.o.title||"Combate";$("mbSu").textContent=MB.o.sub||"";
  $("mbX").onclick=()=>{if(MB.v&&MB.v.over<0&&MB.o.noClose){toast(MB.o.noClose);return}mbClose()};
  $("mbL").onclick=()=>{MB.fast=true};
  if(o&&o.v)mbUpdate(o.v);
  clearInterval(MB.tm);MB.tm=setInterval(mbTick,250)}
function mbClose(){const m=$("mbM");if(m)m.hidden=true;document.body.classList.remove("mbon");clearInterval(MB.tm);const f=MB.o&&MB.o.onClose;MB.o=null;MB.v=null;if(f)try{f()}catch(e){}}
const mbIsOpen=()=>{const m=$("mbM");return !!(m&&!m.hidden&&MB.o)};
// llega un estado nuevo del servidor: se reproducen sus sucesos y después se enseña tal cual
function mbUpdate(v){if(!v)return;const old=MB.v;MB.v=v;MB.wait=false;
  const nuevo=!old||old.turn!==v.turn||old.over!==v.over||JSON.stringify(old.ev)!==JSON.stringify(v.ev);
  if(!old||!v.ev||!v.ev.length||!nuevo){MB.d=mbDisp(v);mbDraw();return}
  if(!MB.d)MB.d=mbDisp(old);
  MB.q=v.ev.slice();MB.fast=false;if(!MB.play)mbStep()}
function mbStep(){const e=MB.q.shift();if(!e){MB.play=false;MB.d=mbDisp(MB.v);mbDraw();mbMsg(mbEnd());return}
  MB.play=true;const t=mbEv(e);mbDraw();if(t)mbMsg(t);const fx=e.k==="hit"?"hit":"";if(fx){const el=$("mbS"+e.tg);if(el){el.classList.remove("hitfx");void el.offsetWidth;el.classList.add("hitfx")}try{snd(e.e>1?"pop":"click")}catch(x){}}
  setTimeout(mbStep,t?(MB.fast?120:720):(MB.fast?20:60))}
function mbEnd(){const v=MB.v;if(!v)return "";if(v.over>=0)return v.over===0?"🏆 ¡Has ganado el combate!":v.over===2?"Empate":"💥 Has perdido el combate…";
  if(v.s[0].need)return "¿Qué Pokémon sacas?";return "¿Qué hará "+(v.s[0].t[v.s[0].a]||{}).n+"?"}
// cada suceso: cambia lo que se ve y devuelve el texto
function mbEv(e){const d=MB.d,s=e.s,W=i=>mbWho(i);
  const sh=(i,hp)=>{if(hp!=null)d.hp[i][d.a[i]]=hp};
  switch(e.k){
    case "use":return "¡"+cap(W(s))+" usa "+e.n+"!";
    case "hit":sh(e.tg,e.hp);return (e.cr?"¡Golpe crítico! ":"")+(e.e>1?"¡Es muy eficaz!":e.e<1?"No es muy eficaz…":"");
    case "hits":return "¡Ha golpeado "+e.n+" veces!";
    case "miss":return "¡Pero ha fallado!";case "fail":return "¡Pero ha fallado!";case "noeff":return "No ha tenido ningún efecto.";
    case "noaff":return "No afecta a "+W(s)+"…";case "blocked":return cap(W(s))+" se ha protegido.";case "prot":return cap(W(s))+" se protege.";
    case "none":return "¡No hay a quién atacar!";
    case "heal":case "drain":sh(s,e.hp);return cap(W(s))+" recupera PS.";
    case "rest":sh(s,e.hp);d.sts[s][d.a[s]]="slp";return cap(W(s))+" se echa a dormir y recupera todos sus PS.";
    case "recoil":sh(s,e.hp);return cap(W(s))+" también se hace daño.";
    case "cnfhit":sh(s,e.hp);return "¡Está tan confuso que se hiere a sí mismo!";
    case "kami":sh(s,0);return "";
    case "res":sh(s,e.hp);return cap(W(s))+(e.a==="brn"?" sufre por la quemadura.":" sufre por el veneno.");
    case "ail":if(e.a!=="cnf")d.sts[s][d.a[s]]=e.a;return cap(W(s))+" "+(MB_AIL[e.a]||"")+".";
    case "ailfail":return "¡Pero no le afecta!";
    case "stat":return (MB_ST[e.st]||e.st)+" de "+W(s)+(e.c>0?(e.c>1?" sube mucho":" sube"):(e.c<-1?" baja mucho":" baja"))+".";
    case "statmax":return (MB_ST[e.st]||e.st)+" de "+W(s)+" no puede "+(e.up?"subir":"bajar")+" más.";
    case "send":d.a[s]=e.i;if(e.hp!=null)d.hp[s][e.i]=e.hp;return s===0?"¡Adelante, "+e.n+"!":(MB.o&&MB.o.foeName?MB.o.foeName:"El rival")+" saca a "+e.n+".";
    case "faint":sh(s,0);try{snd("bad")}catch(x){}return "¡"+cap(W(s))+" se ha debilitado!";
    case "rech":return cap(W(s))+" necesita recuperarse.";case "slp":return cap(W(s))+" está dormido.";case "wake":d.sts[s][d.a[s]]="";return "¡"+cap(W(s))+" se ha despertado!";
    case "frz":return cap(W(s))+" está congelado.";case "thaw":d.sts[s][d.a[s]]="";return "¡"+cap(W(s))+" se ha descongelado!";
    case "flinch":return cap(W(s))+" se ha amedrentado y no se mueve.";case "par":return "¡"+cap(W(s))+" está paralizado y no se puede mover!";
    case "cnf":return cap(W(s))+" está confuso…";case "cnfend":return cap(W(s))+" ya no está confuso.";
    case "ff":return s===0?"Te has retirado del combate.":"El rival se ha retirado.";
    case "timeout":return "⏱️ Se acabó el tiempo: se elige solo.";
    case "over":return "";
  }return ""}
const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
function mbMsg(t){const l=$("mbL");if(l&&t!=null)l.textContent=t}
function mbSide(i){const v=MB.v,d=MB.d||mbDisp(v),sd=v.s[i],k=d.a[i],x=sd.t[k]||sd.t[0],hp=d.hp[i][k],pc=Math.max(0,Math.min(100,hp/x.mx*100)),p=PM[x.n],sts=d.sts[i][k];
  const balls=sd.t.map((y,j)=>'<i class="'+(d.hp[i][j]>0?'ok':'ko')+(j===k?' on':'')+'"></i>').join("");
  return '<div class="mbinfo"><b>'+esc(x.n)+'</b> <small>Nv '+x.l+'</small>'+(sts&&MB_STS[sts]?' <span class="mbsts '+sts+'">'+MB_STS[sts]+'</span>':'')+
    '<div class="mbhp"><i style="width:'+pc+'%" class="'+(pc>50?'g':pc>20?'y':'r')+'"></i></div>'+(i===0?'<small class="mbhpn">'+Math.max(0,hp)+' / '+x.mx+' PS</small>':'')+'<span class="mbballs">'+balls+'</span></div>'+
    '<div class="mbspr'+(hp<=0?' ko':'')+'">'+(p?ico(p,i===0?150:130,i===0):'<span class="mbq">❔</span>')+'</div>'}
function mbDraw(){const v=MB.v;if(!v||!$("mbM"))return;$("mbS0").innerHTML=mbSide(0);$("mbS1").innerHTML=mbSide(1);mbCtl()}
function mbCtl(){const v=MB.v,c=$("mbC");if(!c)return;
  if(MB.play){c.innerHTML='<small class="mut">…</small>';return}
  if(v.over>=0){c.innerHTML=(MB.o&&MB.o.result?MB.o.result(v):'')+'<button type="button" class="red" id="mbOk">Continuar</button>';$("mbOk").onclick=mbClose;return}
  const off=MB.wait||(MB.o.dl&&srvNowMB()>MB.o.dl);
  const me=v.s[0],x=me.t[me.a],sw=me.t.map((y,j)=>v.op.includes("s"+j)?'<button type="button" class="alt mbsw" data-mba="s'+j+'"'+(off?' disabled':'')+'>'+(PM[y.n]?ico(PM[y.n],34):'')+'<span>'+esc(y.n)+'<small>'+y.hp+'/'+y.mx+'</small></span></button>':'').join("");
  if(me.need||!v.op.some(a=>a[0]==="m"||a==="st"||a==="x")){c.innerHTML='<b class="mbq2">¿Qué Pokémon sacas?</b><div class="mbsws">'+sw+'</div>';return}
  const mv=x.m.map((m,k)=>{const ok=v.op.includes("m"+k);return '<button type="button" class="mbmv" style="--tc:'+((typeof N4T!=="undefined"&&N4T[m[2]])||"#888")+'" data-mba="m'+k+'"'+(ok&&!off?'':' disabled')+'><b>'+esc(m[1])+'</b><small>'+((typeof TYN!=="undefined"&&TYN[m[2]])||m[2])+' · '+(m[6]?(m[5]?m[5]+' pot.':'—'):'estado')+' · PP '+m[3]+'/'+m[4]+'</small></button>'}).join("");
  c.innerHTML='<div class="mbmvs">'+mv+(v.op.includes("st")?'<button type="button" class="mbmv" data-mba="st"'+(off?' disabled':'')+'><b>Forcejeo</b><small>sin PP</small></button>':'')+(v.op.includes("x")?'<button type="button" class="mbmv" data-mba="x"'+(off?' disabled':'')+'><b>Recuperarse</b><small>tras un ataque muy potente</small></button>':'')+'</div>'+
    (sw?'<div class="mbsws"><small class="mut">Cambiar:</small>'+sw+'</div>':'')+(MB.o.surrender?'<button type="button" class="alt mini mbff" data-mba="ff">🏳️ Rendirse</button>':'')}
const srvNowMB=()=>{const t=typeof cmuNow==="function"?+cmuNow():NaN;return isFinite(t)&&t>0?t:Date.now()};
function mbTick(){if(!mbIsOpen())return;const t=$("mbT");if(!t)return;const dl=MB.o.dl;
  if(!dl||!MB.v||MB.v.over>=0){t.hidden=true;return}const left=Math.ceil((dl-srvNowMB())/1000);t.hidden=false;t.textContent="⏱️ "+Math.max(0,left);t.classList.toggle("low",left<=5);
  if(left<=0&&!MB.play)mbCtl();if(MB.o.onTick)try{MB.o.onTick()}catch(e){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mbM [data-mba]");if(!b||b.disabled||!MB.o)return;const a=b.dataset.mba;
  if(a==="ff"){askOk("¿Seguro que quieres rendirte? Contará como derrota.").then(ok=>{if(ok&&MB.o&&MB.o.onAct){MB.wait=true;mbCtl();MB.o.onAct("ff")}});return}
  MB.wait=true;mbCtl();mbMsg("Esperando…");try{snd("ui")}catch(x){}if(MB.o.onAct)MB.o.onAct(a)});
