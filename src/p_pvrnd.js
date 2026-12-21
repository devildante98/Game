// =====================================================================================
// (9.59) PVP · COMBATE ALEATORIO (como los «Random Battle»): nadie usa su equipo. Antes de empezar, a cada jugador se
// le monta un equipo de 6 Pokémon al azar, ya preparado: niveles equilibrados según lo fuerte que es cada especie
// (los más flojos suben de nivel), ataques de su tipo y de cobertura sacados de lo que puede aprender, a veces un
// movimiento de apoyo, naturaleza, objeto y habilidad. Reglas Clásicas (sin megas, Dinamax, Z ni Teracristal).
// Los dos navegadores calculan los dos equipos con la misma semilla, así que nadie puede cambiar el suyo ni el del
// rival. La semilla sale de un secreto del que reta (comprometido con su huella antes de saber nada del otro) y un
// número del que acepta: ninguno de los dos puede buscar una semilla que le dé mejor equipo.
// =====================================================================================
const RB_BAD=new Set(["Shedinja","Ditto","Unown","Wobbuffet","Wynaut","Smeargle","Pyukumuku","Cosmog","Cosmoem","Kubfu"]);
const RB_STAT=new Set(["14","417","347","349","489","92","261","86","105","355","182","73","446","156","234","208","303","235","236","483","540"]);
let _rbPool=null;
function rbPool(){if(_rbPool)return _rbPool;const forms=new Set();try{Object.values(FORMS).forEach(L=>L.forEach(f=>forms.add(f[0])))}catch(e){}
  _rbPool=P.filter(p=>!forms.has(p[0])&&!/Mega-|Gigamax|Dinamax|Primigeni|Eternamax|Infinito|\(/.test(p[0])&&!(typeof isSup==="function"&&isSup(p[0]))&&!RB_BAD.has(p[0])&&!EVO(p[0]).length&&BSD[p[0]]&&learn(p[0]).length>=4).map(p=>p[0]);return _rbPool}
// fuerza de la especie en combate (estadísticas efectivas del juego) → nivel: más débil, más nivel
const rbPow=n=>bsE(PM[n]).reduce((a,x)=>a+x,0)+180;
// la especie más fuerte (percentil 97) va a Nv74; el resto, al nivel que iguala su fuerza (entre 70 y 100)
let _rbK=0;const rbKcal=()=>{if(_rbK)return _rbK;const w=rbPool().map(rbPow).sort((a,c)=>a-c);return _rbK=w[Math.floor(w.length*.97)]*bsK(74)};
const rbLv=n=>Math.max(70,Math.min(100,Math.round(1+(rbKcal()/rbPow(n)-.174)/.0138)));
function rbMovePool(n){const ids=new Set();[n].concat(typeof prevos==="function"?prevos(n):[]).forEach(sp=>{learn(sp).forEach(x=>ids.add(x[1]));(typeof EGG!=="undefined"&&EGG[sp]||[]).forEach(id=>ids.add(id));
    (typeof MVLV!=="undefined"&&MVLV[sp]||[]).forEach(x=>ids.add(x[1]))});
  return [...ids].filter(id=>MVD[id])}
const rbHitOk=m=>m.cl>0&&m.pw>0&&!m.rech&&!m.kami&&!(m.ac&&m.ac<70)&&!(typeof MV_CHG!=="undefined"&&MV_CHG[m.id])&&!(typeof MV_FUT!=="undefined"&&MV_FUT[m.id])&&m.id!=="248"&&m.id!=="353"&&m.n!=="Furia Dragón"&&m.n!=="Bomba Sónica";
const RB_TY=Object.keys(TIPO);
function rbSet(n,rnd){
  const p=PM[n],b=bsE(p);let phys=b[1]>=b[3];const mt=tys(p),pool=rbMovePool(n).map(id=>MVD[id]);
  const att=m=>{const s=m.cl===1?b[1]:b[3],best=Math.max(b[1],b[3]);return Math.pow(s/best,2)};
  // un poco de azar por ataque (fijado antes de ordenar: mismo resultado en los dos navegadores)
  const jit={};pool.slice().sort((a,c)=>a.id<c.id?-1:a.id>c.id?1:0).forEach(m=>{jit[m.id]=.9+rnd()*.2});
  const ePw=m=>m.flv?80:m.pw*(m.hits?(m.hits[0]+m.hits[1])/2:1);
  const sc=m=>ePw(m)/(m.hits?(m.hits[0]+m.hits[1])/2:1)*((m.ac||100)/100)*(m.hits?(m.hits[0]+m.hits[1])/2:1)*(mt.includes(m.t)?1.5:1)*att(m)*(m.rec?.85:1)*jit[m.id];
  const hits=pool.filter(rbHitOk).sort((a,c)=>sc(c)-sc(a)),strong=hits.filter(m=>ePw(m)>=55);
  const pick=[],used=new Set();
  const cov=()=>{const o={};RB_TY.forEach(t=>{o[t]=Math.max(0,...pick.filter(m=>m.cl>0).map(m=>typeEff(m.t,t)))});return o};
  // 1) el mejor ataque de cada uno de sus tipos
  mt.forEach(t=>{const m=(strong.find(x=>x.t===t)?strong:hits).find(x=>x.t===t&&!used.has(x.t));if(m&&pick.length<2){pick.push(m);used.add(m.t)}});
  // 2) cobertura: el que más tipos nuevos golpea con eficacia, sin repetir tipo de ataque
  while(pick.length<4){const c=cov();let best=null,bs=0;
    for(const m of strong.slice(0,40)){if(used.has(m.t))continue;const gain=RB_TY.filter(t=>c[t]<=1&&typeEff(m.t,t)>1).length;const v=sc(m)*(1+.12*gain);if(v>bs){bs=v;best=m}}
    if(!best)break;pick.push(best);used.add(best.t)}
  // 3) a veces un movimiento de apoyo (mejorar sus estadísticas, curarse, estados, Trampa Rocas…) en lugar del último
  const sup=pool.filter(m=>m.cl===0&&RB_STAT.has(m.id)&&!(m.self&&m.ch.some(c=>(c[0]==="atk"&&!phys)||(c[0]==="spa"&&phys))));
  if(sup.length&&pick.length>=3&&rnd()<.6){const s=sup[Math.floor(rnd()*sup.length)];if(pick.length>=4)pick[3]=s;else pick.push(s)}
  if(!pick.some(m=>m.cl>0)&&hits[0])pick.unshift(hits[0]);
  // si le faltan ataques (pocos tipos distintos), completar con los mejores que queden y luego con apoyo
  for(const L of [strong,sup,hits])for(const m of L){if(pick.length>=4)break;if(!pick.includes(m))pick.push(m)}
  const ids=[...new Set(pick.map(m=>m.id))].slice(0,4);
  if(!ids.length)ids.push(...defMoves(n,100).slice(0,4));
  {const ph=ids.filter(id=>MVD[id].cl===1).length,sp=ids.filter(id=>MVD[id].cl===2).length;if(ph!==sp)phys=ph>sp}
  const setup=pick.some(m=>m.cl===0&&m.self),status=pick.some(m=>m.cl===0),bulky=b[0]+b[2]+b[4]>b[1]+b[3]+b[5]*1.4;
  const ntn=phys?(rnd()<.5?"Alegre":"Firme"):(rnd()<.5?"Miedosa":"Modesta"),nat=NAT.findIndex(x=>x[0]===ntn);
  const it=setup?(rnd()<.5?"lorb":"left"):bulky?(status?"left":"avest"):!status&&rnd()<.55?(phys?(rnd()<.5?"cband":"cscarf"):(rnd()<.5?"cspecs":"cscarf")):(rnd()<.5?"lorb":"sash");
  let ab=0;try{const L=abList(p);ab=L.length?L[Math.floor(rnd()*L.length)]:abDefault(p)}catch(e){}
  return {n:n,l:rbLv(n),m:ids,sh:0,nt:nat<0?0:nat,it:HOLDK[it]?it:"",ab:ab,f:[]};
}
function rbTeam(key,side){
  const rnd=v8Rng("rb|"+key+"|"+side),pool=rbPool().slice(),out=[],tyc={};let leg=0;
  for(let g=0;g<400&&out.length<6;g++){const n=pool[Math.floor(rnd()*pool.length)];if(!n||out.some(x=>x.n===n))continue;const p=PM[n];
    if((p[2]==="L"||p[2]==="M")&&leg>=1)continue;const ts=tys(p);if(ts.some(t=>(tyc[t]|0)>=2))continue;
    const s=rbSet(n,v8Rng("rbs|"+key+"|"+side+"|"+n));if(!s.m.length)continue;out.push(s);ts.forEach(t=>tyc[t]=(tyc[t]|0)+1);if(p[2]==="L"||p[2]==="M")leg++}
  return out}
// ---- semilla compartida sin trampa (compromiso del que reta + número del que acepta) ----
const rbSecret=()=>{const a=new Uint32Array(4);crypto.getRandomValues(a);return [...a].map(x=>x.toString(36)).join("")};
const rbCommit=s=>pvHash("c1|"+s).toString(36)+"."+pvHash("c2|"+s+"|x").toString(36);
function rbKey(){if(!D)return null;
  if(D.role==="A")return RKQ.rs&&RKQ.rnOp?RKQ.rs+":"+RKQ.rnOp:null;
  const op=pvOpp(),rs=op&&typeof op.rs==="string"?op.rs:"";if(!rs||!RKQ.rc||rbCommit(rs)!==RKQ.rc||!RKQ.rn)return null;return rs+":"+RKQ.rn}
// los equipos se ponen justo antes de crear el combate (los dos navegadores igual); el que traiga cada uno no cuenta
{const _o=pvOkTeam;pvOkTeam=function(t){
  if(!(RKQ.rnd&&D))return _o.apply(this,arguments);
  const op=pvOpp(),mine=t===D.base.team,theirs=!mine&&!!op&&t===op.team;if(!mine&&!theirs)return _o.apply(this,arguments);
  const k=rbKey();if(!k||!Array.isArray(t))return false;
  const R=rbTeam(k,(D.role==="A")===mine?0:1);t.splice(0,t.length,...R);return _o.call(this,t)}}
// en la sala: el que reta enseña su secreto; mientras no hay combate, tu equipo de siempre no se publica
{const _p=pvDPub;pvDPub=function(){try{if(D&&RKQ.rnd){if(D.role==="A"&&RKQ.rs)D.base.rs=RKQ.rs;if(!D.E)D.base.team=[]}}catch(e){}return _p.apply(this,arguments)}}
// el que acepta guarda el compromiso del reto y manda su número con la respuesta
{const _a=pvAccept;pvAccept=function(peer){window.__rbRn=null;RKQ.rc=null;RKQ.rn=null;
  try{const o=pvOthers().find(p=>p.peer===peer),c=o&&o.presence.pvp.ch;if(c&&c.auto&&c.q==="a"&&typeof c.rc==="string"){RKQ.rc=c.rc.slice(0,40);RKQ.rn=window.__rbRn=rbSecret()}}catch(e){}
  return _a.apply(this,arguments)}}
// (9.62) al empezar un duelo, si estabas explorando (aunque sea a pantalla completa), el mapa se pausa y se te lleva al duelo:
// antes el combate quedaba tapado por la Exploración, no lo veías y perdías por tiempo
function pvFront(){try{if(typeof EX!=="undefined"&&EX){if(EX.fs)exFsExit(true);if(EX.on){exStop();EX.title=true;try{exTitleUI()}catch(e){}}}}catch(e){}}
{const _s=pvStart;pvStart=function(){pvFront();const out=_s.apply(this,arguments);RKQ.rnd=!!(RKQ.cur&&RKQ.cur.k==="a");return out}}
{const _x=pvExit;pvExit=function(){const r=_x.apply(this,arguments);RKQ.rnd=false;return r}}
// en el duelo: lista de tu equipo aleatorio (para saber qué te ha tocado)
{const _b=pvBegin;pvBegin=function(){const r=_b.apply(this,arguments);try{if(RKQ.rnd&&D&&D.E){const tm=D.base.team;toast("🎲 Tu equipo aleatorio: "+tm.map(x=>x.n+" Nv"+x.l).join(", "))}}catch(e){}return r}}

// =====================================================================================
// (9.61) PVP: si tu Pokémon está atado a un ataque (Enfado, Vuelo…) o recargando, no se te deja elegir: se usa solo
// (el motor ya lo impone en los dos navegadores; esto es para que no parezca que puedes cambiar)
// =====================================================================================
{const _m=pvMenu;pvMenu=function(){const r=_m.apply(this,arguments);try{
  if(!D||!D.E||D.over||D.playing||!D.ready||D.E.over!=null)return r;const sd=D.E.sd[pvMy()],m=beAct(sd),v=sd&&sd.v;if(!m||m.mh<=0||sd.need||!v)return r;
  const lk=v.chg||v.ramp,a=lk&&m.m[lk.k]?"m"+lk.k:v.rech&&m.m[0]?"m0":null;if(!a)return r;const key=pvKey();if(D.hist[key]!=null||D._lkK===key)return r;D._lkK=key;
  const mn=$("menu");if(mn)mn.querySelectorAll("button").forEach(b=>b.disabled=true);
  setTimeout(()=>{try{if(D&&D.E&&!D.over&&pvKey()===key&&D.hist[key]==null)pvAct(a)}catch(e){}},450)}catch(e){}return r}}
