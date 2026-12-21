// =====================================================================================
// BUSCADOR DE RIVAL Y MODO COMPETITIVO (9.5)
// Dos colas: «Duelo normal» (sin puntos, rivales con un equipo de nivel parecido) y «Clasificatoria» (da puntos de
// temporada y premios). El emparejamiento va por el mismo vestíbulo del PVP: cada jugador que busca publica su
// búsqueda y todos calculan las mismas parejas; el de identificador menor reta automáticamente al otro y este acepta
// solo. En Clasificatoria solo se empareja a jugadores del mismo rango (o del rango de al lado si los dos llevan un
// rato esperando): un Bronce nunca se cruza con un Oro. Los combates clasificatorios son con reglas Clásicas y todos
// los Pokémon a Nv50, como en el competitivo oficial, para que gane quien mejor juega y no quien más nivel tiene.
// Los retos directos y las salas 2 vs 2 pasan a ser amistosos: no dan puntos (así nadie sube haciéndose ganar).
// =====================================================================================
const RKQ={q:null,pend:null,cur:null,lv50:false,bad:{},iv:0,last:null};
const RKQ_DIV=["III","II","I"];
const cmqTierEm=t=>TIERS[t][1].split(" ")[0],cmqTierNm=t=>TIERS[t][1].split(" ").slice(1).join(" ");
const cmqDiv=p=>{const t=tierIdx(p);if(t>=TIERS.length-1)return "";const a=TIERS[t][0],b=TIERS[t+1][0];return RKQ_DIV[Math.min(2,Math.floor((p-a)/((b-a)/3)))]};
const cmqName=p=>TIERS[tierIdx(p)][1]+(cmqDiv(p)?" "+cmqDiv(p):"");
const cmqMyP=()=>{seasonCheck();return S.ssn.p|0};
const cmqTk=m=>Math.max(5e5,Math.round((typeof tps==="function"?tps():0)*60*m));
// premios: m = minutos de tu producción en tickets · it = objetos · mon = un legendario variocolor
const RK_PROMO=[null,{m:10,it:{cand:5,ub:10}},{m:30,it:{cand:10,mb:1}},{m:60,it:{cand:15,mb:2,ppmax:3}},{m:120,it:{cand:25,mb:3,crys:1}},{m:240,it:{cand:40,mb:5,crys:2},mon:1}];
const RK_END=[{m:30,it:{cand:3}},{m:60,it:{cand:8,mb:1}},{m:120,it:{cand:15,mb:2}},{m:240,it:{cand:25,mb:3,crys:1}},{m:480,it:{cand:40,mb:4,crys:2}},{m:720,it:{cand:60,mb:6,crys:3},mon:1}];
const RK_WIN=[3,4,6,8,10,15],RK_WCAP=20;
const cmqRwTxt=r=>[fmt(cmqTk(r.m))+" 🎟️"].concat(Object.keys(r.it||{}).map(k=>r.it[k]+" "+IN(k))).concat(r.mon?["✨ un legendario variocolor"]:[]).join(" + ");
async function cmqGrant(r){S.t+=cmqTk(r.m);Object.keys(r.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+r.it[k]});let mon=null;
  if(r.mon){const pool=P.filter(p=>p[2]==="L");if(pool.length){mon=pool[Math.floor(Math.random()*pool.length)][0];await pkGive({n:mon,l:50,s:1},false);qEv("shiny")}}return mon}
// ---- temporada: el premio final ahora depende de tu producción y es mucho mayor ----
seasonCheck=function(){
  const k=seasonKey();if(!S.ssn){S.ssn={k:k,p:0,w:0,l:0};return}
  if(S.ssn.k!==k){const o=S.ssn,ti=tierIdx(o.p);S.ssn={k:k,p:0,w:0,l:0};S.ssnH=(S.ssnH||[]).concat({k:o.k,p:o.p}).slice(-12);
    if(o.w+o.l>0){const r=RK_END[ti];cmqGrant(r).then(mon=>{save();setTimeout(()=>cmqFx("🏁 Fin de la temporada","Has terminado en <b>"+esc(cmqName(o.p))+"</b>",cmqRwTxt(r)+(mon?" ("+esc(mon)+")":""),ti),1500)})}
    save()}
};
// títulos permanentes por el mejor rango alcanzado
if(typeof TITLES!=="undefined")[[2,"cmqg","🥇 Oro Clasificatorio"],[3,"cmqp","💠 Platino Clasificatorio"],[4,"cmqd","💎 Diamante Clasificatorio"],[5,"cmqm","👑 Maestro Clasificatorio"]].forEach(([t,id,n])=>TITLES.push([id,n,()=>(S.cmqBest|0)>=t]));
// ---- resultado de un duelo clasificatorio ----
const cmqClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function cmqResult(win){
  seasonCheck();const s=S.ssn,m=RKQ.cur||{},op=m.op||{},myP=s.p|0,diff=(op.p|0)-myP,d=today(),ti0=tierIdx(myP);
  s.vs=s.vs&&s.vs.d===d?s.vs:{d:d};const uk=String(op.u||"?").slice(0,40),nvs=s.vs[uk]=(s.vs[uk]||0)+1,cuenta=nvs<=3;
  let dp=0,tk=0,cand=0;
  if(win){s.w++;s.st=(s.st|0)+1;s.bst=Math.max(s.bst|0,s.st);if(cuenta)dp=20+cmqClamp(Math.round(diff/25),-8,10)+(s.st>=3?5:0)}
  else{s.l++;s.st=0;if(cuenta){dp=-(15+cmqClamp(Math.round(-diff/25),-7,8));if(ti0===0)dp=Math.round(dp/2)}}
  s.p=Math.max(0,myP+dp);s.best=Math.max(s.best||0,s.p);stt().ssnb=Math.max(stt().ssnb||0,s.p);
  if(win){const dw=s.dw&&s.dw.d===d?s.dw:(s.dw={d:d,n:0});dw.n++;
    if(dw.n<=RK_WCAP){tk=cmqTk(RK_WIN[ti0]);if(s.st>=3)tk=Math.round(tk*1.5);S.t+=tk}
    if(dw.n===1){cand=ti0+1;S.bag.cand=(S.bag.cand||0)+cand}}
  const ti1=tierIdx(s.p);S.cmqBest=Math.max(S.cmqBest|0,ti1);
  RKQ.last={dp,tk,cand,cuenta,st:s.st,p:s.p,promo:[]};
  if(ti1>(s.pr|0)){for(let t=(s.pr|0)+1;t<=ti1;t++)RKQ.last.promo.push(t);s.pr=ti1}
  save();
}
seasonRes=function(win){if(RKQ.cur&&RKQ.cur.k==="r")cmqResult(win)};
// ---- vestíbulo: se publica la búsqueda y el rango ----
pvPub=function(){if(!PR)return;if(!nickOk()){PR.presence({pvp:null}).catch(()=>{});return}
  PR.presence({pvp:{v:5,prs:PRS(),n:pvClean(pvNick()),tr:trEnc(myLook()),gd:myGuildBadge(),tm:pvTeamData().map(x=>({n:x.n,l:x.l})),st:PV.st,ch:PV.ch,ok:PV.ok,no:PV.no,inv:PV.inv,md:pvMd(),lt:PV.lt||null,
    q:RKQ.q,rk:{p:cmqMyP(),b:S.cmqBest|0}}}).catch(()=>{})};
// en la Clasificatoria todos los Pokémon (los tuyos y los del rival) van a Nv50
// (los dos equipos pasan por pvOkTeam justo antes de crear el combate: ahí se igualan, igual en los dos navegadores)
{const _o=pvOkTeam;pvOkTeam=function(t){const ok=_o.apply(this,arguments);if(ok&&RKQ.lv50)t.forEach(x=>{x.l=50});return ok}}
// los retos automáticos del buscador no salen como «X te reta»: se aceptan solos
{const _i=pvIncoming;pvIncoming=function(){const r=_i.apply(this,arguments);r.ch=r.ch.filter(p=>!(p.presence.pvp.ch&&p.presence.pvp.ch.auto));return r}}
const cmqOkQ=q=>q&&(q.k==="r"||q.k==="n"||q.k==="a")&&typeof q.t0==="number"&&typeof q.hb==="number"&&Number.isFinite(+q.p)&&Number.isFinite(+q.lv)&&q.ti>=0&&q.ti<TIERS.length;
function cmqCompat(a,b,now){if(a.k!==b.k)return false;if(a.k==="a")return true;const w=Math.min(now-a.t0,now-b.t0);
  if(a.k==="r"){const d=Math.abs(a.ti-b.ti);return d===0||(d===1&&w>=30000)}
  if(a.md!==b.md)return false;return w>=60000||Math.abs(a.lv-b.lv)<=10+w/3000}
const cmqScore=(a,b)=>a.k==="r"?Math.abs(a.p-b.p):Math.abs(a.lv-b.lv);
function cmqPairs(list,now){const used=new Set(),pr={};
  for(const x of list){if(used.has(x.peer))continue;let best=null,bs=1e9;
    for(const y of list){if(y===x||used.has(y.peer)||!cmqCompat(x.q,y.q,now))continue;const s=cmqScore(x.q,y.q);if(s<bs){bs=s;best=y}}
    if(best){used.add(x.peer);used.add(best.peer);pr[x.peer]=best.peer;pr[best.peer]=x.peer}}
  return pr}
const cmqQueued=now=>pvOthers().filter(p=>{const v=p.presence.pvp;return v.st==="queue"&&cmqOkQ(v.q)&&now-v.q.hb<45000});
function cmqSearch(k){
  if(!PR){toast("El buscador de rival necesita una cuenta iniciada.");return}
  if(!nickOk()){toast("Registra tu apodo para jugar al PVP.");return}
  if(PV.st!=="idle"||D||(typeof R2!=="undefined"&&R2)){toast("Termina o cancela lo que estás haciendo en el PVP.");return}
  if(fcd){toast("Termina tu combate actual para buscar rival.");return}
  if(typeof capBlock==="function"&&capBlock())return;
  const tm=pvTeamData();if(k==="r"&&tm.length<3){toast("Para la Clasificatoria necesitas al menos 3 Pokémon en tu equipo de combate.");return}
  if(!tm.length&&k!=="a"){toast("Elige un equipo de combate para buscar rival.");return}
  const now=pvT(),p=cmqMyP();
  RKQ.q={k:k,md:k==="r"||k==="a"?"c":pvMd(),p:p,ti:tierIdx(p),lv:tm.length?Math.round(tm.reduce((a,x)=>a+x.l,0)/tm.length):50,t0:now,hb:now};RKQ.bad={};
  PV.st="queue";PV.ch=null;PV.ok=null;pvPub();snd("ui");
  clearInterval(RKQ.iv);RKQ.iv=setInterval(cmqTick,1000);cmqUI(true);
}
function cmqCancel(silent){RKQ.q=null;RKQ.pend=null;clearInterval(RKQ.iv);RKQ.iv=0;if(PV.st==="queue"||(PV.st==="wait"&&PV.ch&&PV.ch.auto)){PV.st="idle";PV.ch=null}pvPub();if(!silent)snd("ui");cmqUI(true)}
// (9.62) mientras juegas a un minijuego o ves una escena de la Exploración no se empareja (si no, el duelo empezaría sin que lo vieras)
function cmqBusy(){try{const m=$("mgM");if(m&&!m.hidden)return true;if(typeof EX!=="undefined"&&EX&&EX.on&&(EX.cut||EX.trans))return true}catch(e){}return false}
function cmqTick(){
  if(!RKQ.q||!PR){if(RKQ.iv){clearInterval(RKQ.iv);RKQ.iv=0}cmqUI();return}
  const me=pvMe(),now=pvT();if(!me)return;
  if(D||PV.st==="duel"){RKQ.q=null;clearInterval(RKQ.iv);RKQ.iv=0;cmqUI(true);return}
  if(now-RKQ.q.hb>15000){RKQ.q.hb=now;pvPub()}
  cmqFloat();const tEl=$("cmqTime");if(tEl)tEl.textContent=cmqClock(now-RKQ.q.t0);
  if(fcd||cmqBusy())return;
  if(PV.st==="queue"){// ¿me ha retado el buscador de otro jugador? → aceptar
    const inc=pvOthers().find(p=>{const v=p.presence.pvp,c=v.ch;return v.st==="wait"&&c&&c.auto&&c.to===me.peer&&c.q===RKQ.q.k&&now-(c.t||0)<12000&&cmqOkQ(v.q)&&cmqCompat(RKQ.q,v.q,now)});
    if(inc){const v=inc.presence.pvp;RKQ.pend={k:RKQ.q.k,op:{u:inc.peer,n:pvClean(v.n),p:+(v.rk&&v.rk.p)||+v.q.p||0,tr:v.tr}};cmqFoundFx();PV.st="idle";pvAccept(inc.peer);if(PV.st==="idle"){PV.st="queue";RKQ.pend=null}return}}
  if(PV.st==="wait"&&PV.ch&&PV.ch.auto){const ch=PV.ch,acc=pvOthers().find(p=>{const o=p.presence.pvp.ok;return o&&o.from===me.peer&&o.room===ch.room});if(acc){RKQ.rnOp=ch.q==="a"&&typeof acc.presence.pvp.ok.rn==="string"?acc.presence.pvp.ok.rn.slice(0,40):null;pvStart("A",ch.room,ch.seed);return}if(now-PV.ch.t>9000){RKQ.bad[PV.ch.to]=now;RKQ.pend=null;PV.st="queue";PV.ch=null;pvPub()}return}
  if(PV.st!=="queue")return;
  const list=[{peer:me.peer,q:RKQ.q}].concat(cmqQueued(now).map(p=>({peer:p.peer,q:p.presence.pvp.q,v:p.presence.pvp}))).sort((a,b)=>a.q.t0-b.q.t0||(a.peer<b.peer?-1:1));
  const mate=cmqPairs(list,now)[me.peer];
  if(mate&&me.peer<mate&&!(RKQ.bad[mate]&&now-RKQ.bad[mate]<30000)){const o=list.find(x=>x.peer===mate),v=o.v;
    RKQ.pend={k:RKQ.q.k,op:{u:mate,n:pvClean(v.n),p:+(v.rk&&v.rk.p)||+v.q.p||0,tr:v.tr}};
    PV.st="wait";PV.t0=Date.now();PV.dmd=RKQ.q.md;PV.ch={md:PV.dmd,to:mate,room:"d"+Math.floor(Math.random()*1e9).toString(36)+Date.now().toString(36),seed:Math.floor(Math.random()*2147483647),t:pvT(),auto:1,q:RKQ.q.k};if(RKQ.q.k==="a"){RKQ.rs=rbSecret();RKQ.rnOp=null;PV.ch.rc=rbCommit(RKQ.rs)}PV.ok=null;pvPub()}
  cmqUI();
}
// al empezar el duelo se fija si es clasificatorio (Nv50) y se abre el PVP si estabas en otro sitio
{const _s=pvStart;pvStart=async function(role,room,seed){
  const auto=role==="A"?!!(PV.ch&&PV.ch.auto&&PV.ch.room===room):!!RKQ.pend;
  RKQ.cur=auto?RKQ.pend:null;RKQ.pend=null;RKQ.lv50=!!(RKQ.cur&&RKQ.cur.k==="r");
  if(RKQ.q){RKQ.q=null;clearInterval(RKQ.iv);RKQ.iv=0}cmqFloat();
  if(auto){try{const p=$("pvpP");if(p&&p.offsetParent===null&&typeof hubOpen==="function")hubOpen("onl","pvpP")}catch(e){}if(role==="A")cmqFoundFx()}
  const out=_s.apply(this,arguments);cmqUI(true);return out}}
{const _b=pvBegin;pvBegin=function(){const r=_b.apply(this,arguments);try{if(RKQ.cur){const v=$("pvVs");v.textContent=(RKQ.cur.k==="r"?"🏆 Clasificatoria · ":RKQ.cur.k==="a"?"🎲 Combate aleatorio · ":"⚔️ Duelo normal · ")+v.textContent}}catch(e){}return r}}
{const _e=pvEnd;pvEnd=function(r){const cur=RKQ.cur;RKQ.last=null;const out=_e.apply(this,arguments);
  try{if(cur&&cur.k==="r"&&RKQ.last){const L=RKQ.last,m=$("fmsg");
      let t=" · 🏆 "+(L.cuenta?(L.dp>=0?"+":"")+L.dp+" puntos":"sin puntos (ya habéis jugado 3 veces hoy)")+" → "+cmqName(L.p);
      if(L.tk)t+=" · +"+fmt(L.tk)+" 🎟️"+(L.st>=3?" (racha 🔥"+L.st+")":"");if(L.cand)t+=" · 1.ª victoria del día: +"+L.cand+" Caramelo Raro";
      if(m)m.textContent+=t;
      L.promo.forEach((ti,i)=>setTimeout(async()=>{const rw=RK_PROMO[ti],mon=await cmqGrant(rw);save();render();cmqFx("⬆️ ¡Has ascendido!","Ahora eres <b>"+esc(TIERS[ti][1])+"</b>",cmqRwTxt(rw)+(mon?" ("+esc(mon)+")":""),ti)},1200+i*3500))}
  }catch(e){}
  RKQ.cur=null;cmqUI(true);return out}}
{const _x=pvExit;pvExit=function(){RKQ.lv50=false;RKQ.cur=null;const r=_x.apply(this,arguments);cmqUI(true);return r}}
// ---- interfaz ----
const cmqClock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
let _rkk="";
function cmqUI(force){
  const b=$("ssnBox");if(!b)return;b.hidden=!!D;if(D)return;seasonCheck();const s=S.ssn,p=s.p|0,ti=tierIdx(p),nx=TIERS[ti+1],d=new Date(),end=new Date(d.getFullYear(),d.getMonth()+1,1),left=Math.ceil((end-d)/864e5);
  const now=pvT(),qd=PR?cmqQueued(now):[],nr=qd.filter(x=>x.presence.pvp.q.k==="r").length,na=qd.filter(x=>x.presence.pvp.q.k==="a").length,nn=qd.length-nr-na;
  const key=JSON.stringify([s,left,!!RKQ.q,RKQ.q&&RKQ.q.k,PV.st,nr,nn,na,pvMd(),!!PR,S.cmqBest|0]);if(!force&&key===_rkk)return;_rkk=key;
  const a=TIERS[ti][0],span=nx?nx[0]-a:1,pct=nx?Math.min(100,(p-a)/span*100):100,dw=s.dw&&s.dw.d===today()?s.dw.n:0;
  let q;
  if(RKQ.q){const r=RKQ.q.k==="r",w=now-RKQ.q.t0;
    q='<div class="cmqsearch'+(r?' cmqr':'')+'"><div class="cmqradar"><i></i><i></i><span>'+(r?cmqTierEm(ti):RKQ.q.k==="a"?"🎲":"⚔️")+'</span></div><div class="cmqsi"><b>'+(PV.st==="wait"?"¡Rival encontrado! Conectando…":"Buscando rival "+(r?"clasificatorio":RKQ.q.k==="a"?"para un combate aleatorio":"normal")+"…")+'</b><span class="cmqtime" id="cmqTime">'+cmqClock(w)+'</span>'+
      '<small>'+(r?(w>=30000?"Rivales de "+cmqTierNm(ti)+(ti>0?", "+cmqTierNm(ti-1):"")+(nx?" o "+cmqTierNm(ti+1):""):"Solo rivales de tu rango: "+cmqTierNm(ti))+" · Nv50 · reglas Clásicas":RKQ.q.k==="a"?"Cualquier rival · equipos al azar montados para cada uno · reglas Clásicas":"Rivales con un equipo de nivel parecido (Nv"+RKQ.q.lv+") · modo "+(RKQ.q.md==="l"?"Libre":"Clásico"))+'</small>'+
      '<small class="mut">👥 '+(r?nr:RKQ.q.k==="a"?na:nn)+' buscando ahora contigo · puedes seguir jugando: te avisamos al encontrarlo</small></div><button class="alt" data-cmqx="1">Cancelar</button></div>'}
  else q='<div class="cmqbtns"><button class="cmqbtn cmqbr" data-cmqq="r"'+(PR?'':' disabled')+'><b>🏆 Buscar Clasificatoria</b><small>Da puntos y premios · todos a Nv50 · reglas Clásicas</small><em>'+nr+' buscando</em></button>'+
    '<button class="cmqbtn cmqbn" data-cmqq="n"'+(PR?'':' disabled')+'><b>⚔️ Buscar duelo normal</b><small>Sin puntos · rivales de nivel parecido · modo '+(pvMd()==="l"?"Libre":"Clásico")+'</small><em>'+nn+' buscando</em></button><button class="cmqbtn cmqba" data-cmqq="a"'+(PR?'':' disabled')+'><b>🎲 Combate aleatorio</b><small>Como en Showdown: a cada uno se le monta un equipo de 6 al azar · no necesitas equipo · sin puntos</small><em>'+na+' buscando</em></button></div>'+
    (PR?'':'<small class="mut">El buscador necesita una cuenta iniciada.</small>');
  const rows=TIERS.map((t,i)=>{const got=i<=(s.pr|0)&&i>0,cur=i===ti;return '<div class="cmqrow'+(cur?' cur':'')+(i<ti?' past':'')+'"><span class="cmqre t'+i+'">'+cmqTierEm(i)+'</span><div><b>'+cmqTierNm(i)+'</b> <small class="mut">desde '+t[0]+' pts</small>'+
    (i?'<small>⬆️ Al ascender: '+esc(cmqRwTxt(RK_PROMO[i]))+(got?' <b class="ok">✅</b>':'')+'</small>':'')+'<small>🏁 Fin de temporada: '+esc(cmqRwTxt(RK_END[i]))+'</small><small class="mut">⚔️ Cada victoria: '+fmt(cmqTk(RK_WIN[i]))+' 🎟️</small></div></div>'}).join("");
  b.innerHTML='<div class="cmqhub"><div class="cmqhero t'+ti+'"><div class="cmqemb">'+cmqTierEm(ti)+'<small>'+cmqDiv(p)+'</small></div><div class="cmqinfo"><small>🏆 Competitivo · Temporada '+MESES[d.getMonth()]+' '+d.getFullYear()+' · quedan '+left+' día'+(left===1?'':'s')+'</small>'+
    '<b class="cmqname">'+esc(cmqName(p))+'</b><div class="cmqbar"><i style="width:'+pct+'%"></i></div><small>'+p+' puntos · '+(s.w|0)+' V / '+(s.l|0)+' D'+((s.st|0)>=2?' · racha 🔥'+s.st:'')+(nx?' · te faltan '+(nx[0]-p)+' para '+nx[1]:' · ¡rango máximo!')+'</small>'+
    '<small class="cmqdaily">'+(dw?'Hoy: '+dw+' victoria'+(dw===1?'':'s')+(dw>=RK_WCAP?' (tickets del día completos)':''):'🎁 Tu primera victoria clasificatoria de hoy da +'+(ti+1)+' Caramelo Raro')+'</small></div></div>'+q+
    '<details class="cmqrw"><summary>🎁 Premios y reglas de la Clasificatoria</summary><div class="cmqrules"><small>· Victoria: +20 puntos (más si el rival tiene más puntos que tú, hasta +30) · racha de 3 o más: +5 puntos y +50 % de tickets.</small><small>· Derrota: −15 (menos si el rival era más fuerte) · en Bronce solo pierdes la mitad.</small><small>· Contra un mismo rival solo cuentan 3 duelos al día. Los retos directos y las salas 2 vs 2 son amistosos: no dan puntos.</small><small>· Premios de ascenso: se consiguen una vez por temporada en cada rango. Cada mes empieza una temporada nueva.</small><small>· Títulos permanentes al llegar a Oro, Platino, Diamante y Maestro.</small></div>'+rows+'</div></details></div>';
  cmqFloat();
}
seasonUI=function(){cmqUI()};
// aviso flotante mientras buscas y estás en otro apartado
function cmqFloat(){let f=$("cmqFloat");const pv=$("pvpP"),show=!!RKQ.q&&!(pv&&pv.offsetParent!==null);
  if(!show){if(f)f.hidden=true;return}
  if(!f){f=document.createElement("div");f.id="cmqFloat";f.innerHTML='<span class="cmqfdot"></span><b></b><button type="button" data-cmqgo="1">Ver</button><button type="button" class="alt" data-cmqx="1" aria-label="Cancelar búsqueda">✕</button>';document.body.appendChild(f)}
  f.hidden=false;f.querySelector("b").textContent=(PV.st==="wait"?"¡Rival encontrado!":"🔍 Buscando rival"+(RKQ.q.k==="r"?" clasificatorio":RKQ.q.k==="a"?" (aleatorio)":""))+" · "+cmqClock(pvT()-RKQ.q.t0)}
function cmqFoundFx(){try{snd("lvl");const o=RKQ.pend||RKQ.cur;if(!o)return;const r=o.k==="r",op=o.op||{};const el=document.createElement("div");el.className="cmqfound";
  el.innerHTML='<div class="cmqfbox'+(r?' cmqr':'')+'"><small>'+(r?"🏆 Clasificatoria":o.k==="a"?"🎲 Combate aleatorio":"⚔️ Duelo normal")+'</small><b>¡Rival encontrado!</b><div class="cmqvs"><div>'+trImg(myLook(),"f","i")+'<span>'+esc(pvClean(pvNick()))+'</span>'+(r?'<em>'+esc(cmqName(cmqMyP()))+'</em>':'')+'</div><i>VS</i><div>'+(op.tr?trImg(trDec(op.tr),"f","i"):"")+'<span>'+esc(op.n||"Rival")+'</span>'+(r?'<em>'+esc(cmqName(op.p|0))+'</em>':'')+'</div></div></div>';
  document.body.appendChild(el);setTimeout(()=>el.classList.add("out"),2300);setTimeout(()=>el.remove(),2800)}catch(e){}}
function cmqFx(title,sub,rw,ti){const el=document.createElement("div");el.className="cmqfound cmqpromo";
  el.innerHTML='<div class="cmqfbox t'+ti+'"><small>'+title+'</small><div class="cmqbig">'+cmqTierEm(ti)+'</div><b>'+sub+'</b><small>🎁 '+esc(rw)+'</small><button type="button">¡Genial!</button></div>';
  document.body.appendChild(el);el.querySelector("button").onclick=()=>el.remove();snd("lvl");setTimeout(()=>snd("win"),700);try{mgConfetti()}catch(e){}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-cmqq],[data-cmqx],[data-cmqgo]");if(!t)return;
  if(t.dataset.cmqq)cmqSearch(t.dataset.cmqq);else if(t.dataset.cmqx)cmqCancel();else if(t.dataset.cmqgo){try{hubOpen("onl","pvpP")}catch(x){}}});
// la lista de jugadores muestra su rango y quién está buscando rival; el reto automático no sale como «Reto enviado»
{const _r=pvRender;pvRender=function(){const r=_r.apply(this,arguments);
  try{if(PV.ch&&PV.ch.auto){const c=document.querySelector("#pvIn [data-pvcancel]");if(c)c.closest(".lgnow").remove()}
    const os=pvOthers();document.querySelectorAll("#pvList .pvrow").forEach(row=>{const l=row.querySelector("[data-prof]");if(!l||row._rk)return;const o=os.find(p=>p.peer===l.dataset.prof);if(!o)return;row._rk=1;const v=o.presence.pvp;
      if(v.rk&&Number.isFinite(+v.rk.p)){const t=tierIdx(+v.rk.p);l.insertAdjacentHTML("afterend",'<span class="cmqbadge t'+t+'" title="'+esc(cmqName(+v.rk.p))+'">'+cmqTierEm(t)+'</span>')}
      if(v.st==="queue"){const m=row.querySelector("small.mut");if(m)m.textContent="🔍 Buscando rival"}})}catch(e){}
  cmqUI();return r}}
addEventListener("pagehide",()=>{if(RKQ.q){RKQ.q=null;PV.st="idle";PV.ch=null;try{pvPub()}catch(e){}}});
