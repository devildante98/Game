// =====================================================================================
// 8.3 · TALLER DE REPETIDOS, META DE LA COMUNIDAD Y BINGO POKÉMON
// =====================================================================================

// ================= TALLER DE REPETIDOS =================
// Los repetidos normales se convierten en polvo de estrellas ✨ y con el polvo se fabrican los Pokémon que te faltan.
// Nunca se toca la copia principal ni los repetidos variocolores. La pegatina brillante del Álbum (5 copias) se queda
// para siempre aunque conviertas las copias (S.stkB).
const TLR_DUST={C:1,R:3,E:10,M:25,L:40},TLR_COST={C:20,R:60,E:200,L:800},TLR_DAY=10;
// megaevoluciones (8.4): 1.200 ✨ (2.500 las legendarias), una por semana y solo si tienes su Pokémon base (para poder usarla)
const TLR_MEGA={M:1200,E:1200,L:2500};
// formas supremas (9.7.2): 5.000 ✨, comparten el límite semanal de las megas y necesitan su forma base
const TLR_SUPC=5000,tlrIsSupF=p=>!!p&&typeof isSup==="function"&&isSup(p[0])&&!!PM[SUP[p[0]]];
const tlrBase=n=>typeof isSup==="function"&&isSup(n)?SUP[n]:megaBase(n);
const tlrIsMega=p=>!!p&&((/^Mega-/.test(p[0])&&!(typeof isSup==="function"&&isSup(p[0]))&&!!PM[megaBase(p[0])])||tlrIsSupF(p));
const tlrCost=p=>tlrIsSupF(p)?TLR_SUPC:tlrIsMega(p)?TLR_MEGA[p[2]]||1200:TLR_COST[p[2]];
const TLR_SHOP=[["cand",40,1,"Caramelo Raro"],["ub",15,5,"Ultra Ball ×5"],["ppmax",60,1,"PP máximos"],["tshard",80,1,"Teralito"]];
const TLR={q:"",f:"",nw:true,open:false};
function tlrSt(){const d=v8Day(),w=cmuWeek();S.tlr=S.tlr&&typeof S.tlr==="object"?S.tlr:{};const t=S.tlr;if(t.d!==d){t.d=d;t.n=0}if(t.w!==w){t.w=w;t.l=0;t.m=0}
  if(t.keep==null)t.keep=0;if(t.fav==null)t.fav=1;if(!t.r)t.r={C:1,R:1,E:1,M:0,L:0};return t}
const tlrDust=()=>Math.max(0,Math.floor(S.dust||0));
// copias que se pueden convertir de cada especie (solo repetidos normales, guardando los que elijas)
function tlrCan(n){const t=tlrSt();if(!PM[n]||!(S.owned[n]>1)||busyMon(n))return 0;if(t.fav&&isFav(n))return 0;const c=(trCopies(n).find(x=>x.k==="d")||{}).c|0;return Math.max(0,c-(t.keep|0))}
const tlrList=()=>Object.keys(S.owned||{}).filter(n=>tlrCan(n)>0).map(n=>({n,p:PM[n],c:tlrCan(n)}));
function tlrConvert(L){let k=0,d=0;S.stkB=S.stkB&&typeof S.stkB==="object"?S.stkB:{};
  L.forEach(x=>{const c=Math.min(x.c,tlrCan(x.n));if(c<=0)return;if((S.owned[x.n]|0)>=5)S.stkB[x.n]=1;S.owned[x.n]-=c;k+=c;d+=c*(TLR_DUST[x.p[2]]||1)});
  if(!k)return;S.dust=tlrDust()+d;S.tlrN=(S.tlrN|0)+k;save();snd("lvl");toast("✨ "+k+" repetido"+(k>1?"s":"")+" convertido"+(k>1?"s":"")+" en "+fmt(d)+" de polvo de estrellas.");render();tlrUI()}
// Pokémon que se pueden fabricar: los que no tienes ahora (sin megas, formas ni singulares)
const tlrCraftable=()=>P.filter(p=>!(S.owned[p[0]]>0)&&(tlrIsMega(p)||(v8Base(p)&&TLR_COST[p[2]]&&window._spr&&window._spr[p[0]])));
// por qué no se puede fabricar ahora (o "" si se puede)
function tlrWhy(p){const t=tlrSt(),c=tlrCost(p);if(tlrIsMega(p)){const b=tlrBase(p[0]);if(!(S.owned[b]>0))return "Necesitas a "+b;if((t.m|0)>=1)return "Ya fabricaste una mega o forma suprema esta semana"}
  else if(p[2]==="L"&&t.l>=1)return "Ya fabricaste un legendario esta semana";if(t.n>=TLR_DAY)return "Hoy ya has fabricado "+TLR_DAY;if(tlrDust()<c)return "Te falta polvo";return ""}
async function tlrCraft(n){const p=PM[n],t=tlrSt();if(!p||S.owned[n]>0||!tlrCost(p))return;const c=tlrCost(p),mg=tlrIsMega(p);
  if(mg){const why=tlrWhy(p);if(why){toast(why+".");return}}
  if(tlrDust()<c){toast("Te falta polvo de estrellas.");return}if(t.n>=TLR_DAY){toast("Hoy ya has fabricado "+TLR_DAY+" Pokémon. ¡Vuelve mañana!");return}
  if(!mg&&p[2]==="L"&&t.l>=1){toast("Solo se puede fabricar un legendario por semana.");return}
  if(!await askOk("¿Fabricar a "+n+" por "+fmt(c)+" ✨ de polvo de estrellas?"))return;if(tlrDust()<c||S.owned[n]>0)return;
  S.dust=tlrDust()-c;t.n++;if(mg)t.m=(t.m|0)+1;else if(p[2]==="L")t.l++;const sh=Math.random()<.01;
  const lv=typeof clampL==="function"?clampL(Math.max(5,Math.min(typeof lvCap==="function"?lvCap():50,typeof leadLevel==="function"?leadLevel():5))):5;
  const isNew=giveMon(n,lv,sh);save();snd("win");toast("🔨 ¡Has fabricado a "+(sh?"✨ ":"")+n+"!"+(isNew?" ¡Nuevo en tu Pokédex!":"")+(sh?" ¡Y ha salido variocolor!":""));
  if(p[2]==="L"||mg||sh)diaryAdd("🔨","Fabricado en el Taller de repetidos: "+(sh?"✨ ":"")+n,n,sh?1:0,"pk");
  if(mg&&tlrIsSupF(p))setTimeout(()=>toast("💠 Lleva a "+SUP[n]+" a un combate y transfórmalo con un Cristal Supremo."),2500);else if(mg)setTimeout(()=>toast("🧬 Lleva a "+megaBase(n)+" en tu equipo y pulsa «"+(/Gigamax/.test(n)?"🔴 Gigamax":"🧬 Megaevolucionar")+"» en combate."),2500);render();tlrUI()}
function tlrBuy(i){const it=TLR_SHOP[i];if(!it||tlrDust()<it[1])return;S.dust=tlrDust()-it[1];S.bag=S.bag||{};S.bag[it[0]]=(S.bag[it[0]]||0)+it[2];save();snd("lvl");toast("🛒 "+it[3]+" por "+it[1]+" ✨");tlrUI()}
function tlrUI(){const b=$("tlrPB");if(!b)return;const t=tlrSt(),L=tlrList(),R=["C","R","E","M","L"],by={};R.forEach(r=>by[r]={c:0,d:0});
  L.forEach(x=>{const r=by[x.p[2]];if(r){r.c+=x.c;r.d+=x.c*(TLR_DUST[x.p[2]]||1)}});
  const sel=R.filter(r=>t.r[r]),selC=sel.reduce((a,r)=>a+by[r].c,0),selD=sel.reduce((a,r)=>a+by[r].d,0);
  const q=nrm(TLR.q||""),C=tlrCraftable().filter(p=>(TLR.f==="MG"?tlrIsMega(p):!TLR.f?true:p[2]===TLR.f&&!tlrIsMega(p))&&(!TLR.nw||!hasP(p[0]))&&(!q||nrm(p[0]).includes(q))).map(p=>[p,tlrWhy(p)?1:0]).sort((a,c)=>(a[1]-c[1])||(tlrIsMega(c[0])-tlrIsMega(a[0]))||(tlrIsMega(a[0])&&tlrIsMega(c[0])?((S.owned[megaBase(c[0][0])]>0)-(S.owned[megaBase(a[0][0])]>0)):0)||(hasP(a[0][0])-hasP(c[0][0]))||(tlrCost(a[0])-tlrCost(c[0]))).map(x=>x[0]).slice(0,!TLR.f?200:120);
  const D=tlrDust();
  b.innerHTML='<div class="tlrtop"><div class="tlrdust"><span>✨</span><b>'+fmt(D)+'</b><small>polvo de estrellas</small></div><div class="tlrrate">'+R.map(r=>'<span>'+STAR[r]+' → <b>'+TLR_DUST[r]+'</b> ✨</span>').join("")+'</div></div>'+
    '<div class="tlrsec"><h3>♻️ Convertir repetidos</h3><small class="mut">Tu copia principal y tus repetidos variocolores no se tocan nunca. La pegatina brillante del Álbum (5 copias) se queda aunque conviertas.</small>'+
    '<div class="tlropts"><label>Guardar <select id="tlrKeep">'+[0,1,2,4].map(k=>'<option value="'+k+'"'+(t.keep==k?' selected':'')+'>'+(k?k+" repetido"+(k>1?"s":""):"ningún repetido")+'</option>').join("")+'</select> de cada uno</label><label><input type="checkbox" id="tlrFav"'+(t.fav?' checked':'')+'> No tocar mis favoritos ⭐</label></div>'+
    '<div class="tlrrar">'+R.map(r=>'<label class="tlrchip'+(t.r[r]?' on':'')+(by[r].c?'':' off')+'"><input type="checkbox" data-tlrr="'+r+'"'+(t.r[r]?' checked':'')+'><b>'+STAR[r]+'</b><small>'+by[r].c+' copia'+(by[r].c===1?'':'s')+'</small><small>+'+fmt(by[r].d)+' ✨</small></label>').join("")+'</div>'+
    '<button class="red" id="tlrGo"'+(selC?'':' disabled')+'>♻️ Convertir '+selC+' repetido'+(selC===1?'':'s')+' → +'+fmt(selD)+' ✨</button>'+
    (L.length?'<details class="tlrdet"'+(TLR.open?' open':'')+'><summary>Ver uno a uno ('+L.length+' especies)</summary><div class="tlrgrid">'+L.sort((a,c)=>c.c-a.c||(TLR_DUST[c.p[2]]-TLR_DUST[a.p[2]])).slice(0,120).map(x=>'<div class="tlrc '+x.p[2]+'">'+ico(x.p,40)+'<b>'+esc(nk(x.n))+'</b><small>×'+x.c+' · '+TLR_DUST[x.p[2]]+' ✨ c/u</small><div><button class="alt mini" data-tlr1="'+esc(x.n)+'">−1</button><button class="alt mini" data-tlra="'+esc(x.n)+'">Todos</button></div></div>').join("")+'</div></details>':'<p class="mut">No tienes repetidos que convertir con estas opciones.</p>')+'</div>'+
    '<div class="tlrsec"><h3>🔨 Fabricar Pokémon</h3><small class="mut">Fabrica los Pokémon que no tienes. Hoy: <b>'+t.n+'/'+TLR_DAY+'</b> · Legendarios esta semana: <b>'+t.l+'/1</b> · Megas esta semana: <b>'+(t.m|0)+'/1</b> · ¡Cada uno tiene un 1 % de salir variocolor!</small>'+
    '<div class="tlropts"><input id="tlrQ" placeholder="Buscar Pokémon…" value="'+esc(TLR.q||"")+'"><select id="tlrF"><option value="">Todas</option>'+["C","R","E","L"].map(r=>'<option value="'+r+'"'+(TLR.f===r?' selected':'')+'>'+STAR[r]+' · '+TLR_COST[r]+' ✨</option>').join("")+'<option value="MG"'+(TLR.f==="MG"?' selected':'')+'>🧬 Megas y formas supremas · '+fmt(TLR_MEGA.M)+' ✨ (legendarias '+fmt(TLR_MEGA.L)+', supremas '+fmt(TLR_SUPC)+')</option></select><label><input type="checkbox" id="tlrNw"'+(TLR.nw?' checked':'')+'> Solo los que nunca he tenido</label></div>'+
    '<div class="tlrgrid">'+(C.length?C.map(p=>{const c=tlrCost(p),why=tlrWhy(p),ok=!why,mg=tlrIsMega(p);return '<div class="tlrc '+p[2]+(ok?'':' no')+(mg?' mg':'')+'"'+(why?' title="'+esc(why)+'"':'')+'>'+ico(p,40)+'<b>'+esc(p[0])+'</b><small>'+STAR[p[2]]+(mg?' · 🧬':'')+(hasP(p[0])?'':' · 🆕')+'</small>'+(mg&&!(S.owned[megaBase(p[0])]>0)?'<small class="tlrneed">Necesitas a '+esc(megaBase(p[0]))+'</small>':'')+'<button class="'+(ok?'red':'alt')+' mini" data-tlrc="'+esc(p[0])+'"'+(ok?'':' disabled')+'>🔨 '+fmt(c)+' ✨</button></div>'}).join(""):'<small class="mut">No hay Pokémon con ese filtro. ¡Quizá ya los tienes todos!</small>')+'</div></div>'+
    '<div class="tlrsec"><h3>🛒 Tienda del taller</h3><div class="tlrshop">'+TLR_SHOP.map((it,i)=>'<button class="alt" data-tlrs="'+i+'"'+(D>=it[1]?'':' disabled')+'><b>'+it[3]+'</b><small>'+it[1]+' ✨</small></button>').join("")+'</div></div>';
  const det=b.querySelector(".tlrdet");if(det)det.addEventListener("toggle",()=>{TLR.open=det.open});
  const qi=$("tlrQ");if(qi&&TLR._f){qi.focus();try{qi.setSelectionRange(qi.value.length,qi.value.length)}catch(e){}TLR._f=0}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#tlrPB button");if(!b||b.disabled)return;const t=tlrSt();
  if(b.id==="tlrGo"){const L=tlrList().filter(x=>t.r[x.p[2]]);const k=L.reduce((a,x)=>a+x.c,0);if(!k)return;
    askOk("¿Convertir "+k+" repetido"+(k>1?"s":"")+" en polvo de estrellas? No se puede deshacer.").then(ok=>{if(ok)tlrConvert(L)});return}
  if(b.dataset.tlr1){const n=b.dataset.tlr1;tlrConvert([{n,p:PM[n],c:1}]);return}
  if(b.dataset.tlra){const n=b.dataset.tlra;tlrConvert([{n,p:PM[n],c:tlrCan(n)}]);return}
  if(b.dataset.tlrc){tlrCraft(b.dataset.tlrc);return}
  if(b.dataset.tlrs){tlrBuy(+b.dataset.tlrs)}});
document.addEventListener("change",e=>{const el=e.target;if(!el.closest||!el.closest("#tlrPB"))return;const t=tlrSt();
  if(el.id==="tlrKeep")t.keep=+el.value||0;else if(el.id==="tlrFav")t.fav=el.checked?1:0;else if(el.dataset.tlrr)t.r[el.dataset.tlrr]=el.checked?1:0;
  else if(el.id==="tlrF")TLR.f=el.value;else if(el.id==="tlrNw")TLR.nw=el.checked;else return;save();tlrUI()});
document.addEventListener("input",e=>{if(e.target.id!=="tlrQ")return;TLR.q=e.target.value;clearTimeout(TLR._t);TLR._t=setTimeout(()=>{TLR._f=1;tlrUI()},250)});
v8Tab("dex","tlrP","Taller de repetidos","♻️ Taller de repetidos","Convierte tus Pokémon repetidos en polvo de estrellas ✨ y úsalo para fabricar los Pokémon que te faltan en la Pokédex.",()=>tlrUI());

// ================= META DE LA COMUNIDAD =================
// Todas las tiradas del gacha de todos los jugadores suman en una meta semanal (las cuenta el servidor al tirar:
// comunidad/{semana}). La meta de cada semana es un 10 % más que lo que se tiró la anterior (como mínimo 20 000).
// Al llegar al 25, 50, 75, 100 y 150 %, todos los que hayan tirado al menos 10 veces esa semana cobran su premio.
// Los premios de la semana pasada se pueden cobrar durante la semana siguiente.
const CMU_MIN=20000,CMU_ME=10;
const CMU_MS=[[25,{h:.5,it:{ub:3}}],[50,{h:1,it:{cand:2}}],[75,{h:2,it:{cand:3,ppmax:1}}],[100,{h:3,it:{mb:1}}],[150,{h:4,it:{mb:1,crys:1}}]];
const cmuNow=()=>typeof window.srvNow==="function"?window.srvNow():Date.now();
// semana ISO de la fecha de Madrid (la misma que usa el servidor)
function cmuWeek(t){const m=v8Mad(t==null?cmuNow():t),d=new Date(Date.UTC(m.y,m.m-1,m.d)),n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);const y=new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return d.getUTCFullYear()+"-W"+String(Math.ceil(((d-y)/864e5+1)/7)).padStart(2,"0")}
const cmuPrevW=()=>cmuWeek(cmuNow()-7*864e5);
const cmuNice=x=>{if(x<=0)return 0;const e=Math.pow(10,Math.max(0,Math.floor(Math.log10(x))-1));return Math.ceil(x/e)*e};
const cmuGoal=prev=>Math.max(CMU_MIN,cmuNice((prev||0)*1.1));
const CMU={w:"",n:null,me:null,top:[],pw:"",pn:null,ppn:null,pme:null,unsub:null,at:0,busy:false};
function cmuGot(w){S.cmu=S.cmu&&typeof S.cmu==="object"?S.cmu:{};if(!Array.isArray(S.cmu[w]))S.cmu[w]=[];return S.cmu[w]}
function cmuPrune(){if(!S.cmu)return;const k=Object.keys(S.cmu).sort();while(k.length>3)delete S.cmu[k.shift()]}
// datos de la semana: total, meta (según la semana anterior), tu aportación
async function cmuLoad(force){const F=window.FB;if(!F||!F.cmGet||!v8Uid())return;if(!force&&Date.now()-CMU.at<60000)return;CMU.at=Date.now();
  const w=cmuWeek(),pw=cmuPrevW(),ppw=cmuWeek(cmuNow()-14*864e5);
  if(CMU.w!==w){CMU.w=w;CMU.n=null;CMU.me=null;CMU.top=[];if(CMU.unsub){try{CMU.unsub()}catch(e){}CMU.unsub=null}}
  try{const tasks=[F.cmMe(w).then(v=>CMU.me=v)];if(!CMU.unsub)tasks.push(F.cmGet(w).then(v=>CMU.n=v));
    if(CMU.pw!==pw){CMU.pw=pw;tasks.push(F.cmGet(pw).then(v=>CMU.pn=v),F.cmGet(ppw).then(v=>CMU.ppn=v),F.cmMe(pw).then(v=>CMU.pme=v))}
    if(nxOpen("cmuP"))tasks.push(F.cmTop(w).then(v=>CMU.top=v).catch(()=>{}));
    await Promise.all(tasks);
    // tu puesto en el ranking de la semana (aunque no salgas entre los 10 primeros)
    if(nxOpen("cmuP")&&F.cmPos&&(CMU.me|0)>0){try{CMU.pos=await F.cmPos(w,CMU.me|0)}catch(e){CMU.pos=null}}else if(!(CMU.me|0))CMU.pos=null}catch(e){}
  if(nxOpen("cmuP"))cmuUI()}
const cmuInfo=(n,goalPrev)=>{const g=cmuGoal(goalPrev);return{g,n:n||0,pct:g?(n||0)/g*100:0}};
const cmuCan=(w,info,me)=>me>=CMU_ME?CMU_MS.filter(m=>info.pct>=m[0]&&!cmuGot(w).includes(m[0])):[];
function cmuClaim(w,pct){if(CMU.busy)return;const prev=w===CMU.w,info=prev?cmuInfo(CMU.n,CMU.pn):cmuInfo(CMU.pn,CMU.ppn),me=prev?CMU.me:CMU.pme;
  const m=CMU_MS.find(x=>x[0]===pct);if(!m||me<CMU_ME||info.pct<pct||cmuGot(w).includes(pct))return;
  cmuGot(w).push(pct);cmuPrune();const rw={t:v8Tk(m[1].h,300000),it:Object.assign({},m[1].it)};grant(rw);if(pct>=100)S.cmuHero=(S.cmuHero|0)+1;save();render();snd("win");
  toast("🌍 ¡Premio de la meta de la comunidad ("+pct+" %)! "+rwTxt(rw));if(pct>=100)diaryAdd("🌍","¡Entre todos hemos superado la meta de la comunidad de la semana!",null,0,"o");cmuUI()}
TITLES.push(["cmu","🌍 Héroe de la comunidad",()=>(S.cmuHero|0)>=1]);
const cmuLeft=()=>{const m=v8Mad(cmuNow()),min=((6-m.wd)*24+(23-m.h))*60+(60-m.mi);const d=Math.floor(min/1440),h=Math.floor(min%1440/60);return d?d+" d "+h+" h":h+" h "+(min%60)+" min"};
function cmuBar(info){const W=150,mk=CMU_MS.map(m=>'<i style="left:'+(m[0]/W*100)+'%" class="'+(info.pct>=m[0]?'on':'')+'"><b>'+m[0]+'%</b></i>').join("");
  return '<div class="cmubar"><div class="cmufill" style="width:'+Math.min(100,info.pct/W*100)+'%"></div>'+mk+'</div>'}
function cmuUI(){const b=$("cmuPB");if(!b)return;if(!v8Uid()){b.innerHTML='<p class="mut">Inicia sesión con tu cuenta para participar en la meta de la comunidad.</p>';return}
  if(CMU.n==null){b.innerHTML='<p class="mut">⏳ Cargando la meta de la semana…</p>';cmuLoad(true);return}
  const w=CMU.w,info=cmuInfo(CMU.n,CMU.pn),me=CMU.me|0,got=cmuGot(w);
  const row=(W,inf,mine)=>CMU_MS.map(m=>{const rw={t:v8Tk(m[1].h,300000),it:m[1].it},ok=inf.pct>=m[0],has=cmuGot(W).includes(m[0]);
    return '<div class="cmums'+(has?' got':ok?' ok':'')+'"><b>'+m[0]+' %</b><span>'+rwTxt(rw)+'</span>'+(has?'<em>✅ Cobrado</em>':ok?(mine>=CMU_ME?'<button class="red mini" data-cmuc="'+W+'|'+m[0]+'">🎁 Cobrar</button>':'<em>Tira '+(CMU_ME-mine)+(CMU_ME-mine===1?' vez':' veces')+' más</em>'):'<em>🔒 Faltan '+fmt(Math.max(0,Math.ceil(inf.g*m[0]/100-inf.n)))+'</em>')+'</div>'}).join("");
  const pInfo=CMU.pn!=null?cmuInfo(CMU.pn,CMU.ppn):null,pCan=pInfo?cmuCan(CMU.pw,pInfo,CMU.pme|0):[];
  b.innerHTML='<div class="cmuhd"><div class="cmuglobe">🌍</div><div><b>¡'+fmt(info.g)+' tiradas entre todos esta semana!</b><small class="mut">Cada tirada del gacha de cualquier entrenador suma. Termina en <b>'+cmuLeft()+'</b>.</small></div></div>'+
    '<div class="cmunum"><b>'+fmt(info.n)+'</b> / '+fmt(info.g)+' <span>('+Math.floor(info.pct)+' %)</span>'+(CMU.unsub?'<small class="cmulive">● EN DIRECTO</small>':'')+'</div>'+cmuBar(info)+
    '<p class="cmume">🙋 Tu aportación esta semana: <b>'+fmt(me)+'</b> tirada'+(me===1?'':'s')+(me<CMU_ME?' · <span class="mut">Tira al menos '+CMU_ME+' veces para cobrar los premios.</span>':' · ✅ ¡Ya puedes cobrar los premios!')+'</p>'+
    '<div class="cmulist">'+row(w,info,me)+'</div>'+
    (pCan.length?'<div class="lgnow cmuprev"><b>🗓️ La semana pasada llegamos al '+Math.floor(pInfo.pct)+' %</b><small class="mut">Aún puedes cobrar lo que te falta:</small><div class="cmulist">'+row(CMU.pw,pInfo,CMU.pme|0)+'</div></div>':'')+
    (CMU.top&&CMU.top.length?'<h3>🏅 Quién más está ayudando</h3><ol class="cmutop">'+CMU.top.map((x,i)=>'<li'+(x.u===v8Uid()?' class="me"':'')+'><em class="cmurk">'+(["🥇","🥈","🥉"][i]||(i+1)+".")+'</em><b class="plink" data-prof="'+esc(x.u)+'">'+esc(String(x.nk||"Entrenador").slice(0,20))+'</b><span>'+fmt(+x.n||0)+'</span></li>').join("")+
      (!CMU.top.some(x=>x.u===v8Uid())?((CMU.me|0)>0?'<li class="cmusep">⋯</li><li class="me"><em class="cmurk">'+(CMU.pos?CMU.pos+".":"…")+'</em><b>Tú'+(S.nick?' ('+esc(String(S.nick).slice(0,20))+')':'')+'</b><span>'+fmt(CMU.me|0)+'</span></li>':'<li class="cmusep cmunone">Aún no has tirado esta semana: ¡cada tirada te sube en el ranking!</li>'):'')+'</ol>':'')+
    '<small class="mut">La meta de cada semana es un 10 % más de lo que se tiró la anterior. Los premios crecen con tu pueblo.</small>'}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cmuc]");if(!b)return;const[w,p]=b.dataset.cmuc.split("|");cmuClaim(w,+p)});
v8Tab("ret","cmuP","Meta de la comunidad","🌍 Meta de la comunidad","Una meta semanal para todos los entrenadores a la vez: cada tirada del gacha suma. ¡Al llegar a cada marca, todos los que hayan participado se llevan un premio!",()=>{cmuUI();cmuLoad(true)},0);
// en directo solo mientras el panel está abierto (cada tirada de cualquiera es una lectura)
setInterval(()=>{try{const F=window.FB;if(!F||!F.cmWatch||!v8Uid())return;const op=nxOpen("cmuP");
  if(op&&!CMU.unsub&&CMU.w){CMU.unsub=F.cmWatch(CMU.w,n=>{if(n==null)return;const old=CMU.n;CMU.n=n;if(old!=null&&old!==n&&nxOpen("cmuP"))cmuUI()})}
  else if(!op&&CMU.unsub){CMU.unsub();CMU.unsub=null}
  if(op&&Date.now()-CMU.at>60000)cmuLoad(true)}catch(e){}},2000);
setTimeout(()=>{try{cmuLoad(true)}catch(e){}},15000);setInterval(()=>{try{cmuLoad(false)}catch(e){}},600000);
{const _hb=hubBadges;hubBadges=function(){const o=_hb();try{if(CMU.n!=null){let n=cmuCan(CMU.w,cmuInfo(CMU.n,CMU.pn),CMU.me|0).length;if(CMU.pn!=null)n+=cmuCan(CMU.pw,cmuInfo(CMU.pn,CMU.ppn),CMU.pme|0).length;if(n)o.ret=(o.ret|0)+n}}catch(e){}return o}}

// ================= BINGO POKÉMON =================
// Las mismas cuentas que _server/bingo.js (si se cambia algo aquí, hay que cambiarlo allí también).
const BNG={PER:360000,LOB:90000,CALL:3500,POOL:60,MAXC:4,DIA:40,GR:3};
const BNG_S={
  b:{n:"Sala Bosque",ic:"🌳",p:10000,l:{pb:5},b:{sb:5},b3:{cand:1},pk:{C:.4,R:.4,E:.2},sh:.05,st:15},
  c:{n:"Sala Ciudad",ic:"🏙️",p:1000000,l:{sb:5},b:{ub:5},b3:{cand:3,ppmax:1},pk:{R:.45,E:.4,L:.15},sh:.08,st:30},
  l:{n:"Sala Liga",ic:"🏆",p:100000000,l:{ub:5},b:{cand:3,tshard:2},b3:{mb:1,crys:1},pk:{E:.5,L:.5},sh:.15,st:60},
  m:{n:"Sala Campeones",ic:"👑",p:500000000,l:{cand:3},b:{mb:1,tshard:3},b3:{crys:2,cand:3},pk:{E:.25,L:.75},sh:.25,st:100},
  x:{n:"Sala Leyenda",ic:"🌌",p:1000000000,l:{cand:5,tshard:1},b:{mb:2,crys:1},b3:{tshard:3,cand:5},pk:{L:1},sh:.4,st:150},
  // (9.40) salas para los más ambiciosos
  y:{n:"Sala Diamante",ic:"💎",p:5000000000,l:{cand:6,tshard:2},b:{mb:3,crys:2},b3:{tshard:5,cand:8},pk:{L:1},sh:.7,st:250},
  z:{n:"Sala Galaxia",ic:"🌠",p:10000000000,l:{cand:8,tshard:3},b:{mb:5,crys:3},b3:{tshard:8,crys:2,cand:10},pk:{L:1},sh:1,st:400}};
// (9.40) hacen falta 2 jugadores: con uno solo la partida no se juega y se devuelven los cartones
// Pokémon sorpresa del bingo (lo sortea el servidor al cobrar): probabilidades de cada rareza y de variocolor
const bngPkTxt=s=>{const S2=bngSS(s);return["C","R","E","L"].filter(r=>S2.pk[r]).map(r=>STAR[r]+" "+Math.round(S2.pk[r]*100)+" %").join(" · ")+" · ✨ "+Math.round(S2.sh*100)+" %"};
const BNG_HOST="Bea";
const BNG_TXT={"bingo-cerrado":"La venta de cartones de esa partida ya se ha cerrado.","bingo-max":"Como mucho "+BNG.MAXC+" cartones por partida.","bingo-dia":"Ya has comprado "+BNG.DIA+" cartones hoy. ¡Vuelve mañana!",
  "bingo-falso":"Aún no tienes eso completo.","bingo-tarde":"¡Demasiado tarde! Hay que cantar en cuanto se completa.","bingo-ya":"Otro jugador lo completó antes que tú.","bingo-nada":"No hay premio que cobrar.",
  "bingo-pronto":"La partida aún no ha empezado.","bingo-sin-carton":"No tienes cartones en esa partida.","bingo-sala":"Esa sala no existe.","bingo-n":"Elige cuántos cartones quieres.","bingo-solo":"Hacen falta al menos 2 jugadores para jugar. Se te devuelven los cartones.","saldo":"No tienes tickets suficientes."};
// (9.46.1) semilla del orden de las bolas: en las partidas nuevas (h) la publica el servidor al cerrarse la venta (xr);
// hasta entonces nadie la sabe (null). En las de antes, «x».
const bngX=d=>!d?null:d.h?(d.xr!=null?d.xr:null):(d.x!=null?d.x:null);
// pide al servidor que publique el orden (en cuanto se cierra la venta; como mucho una vez cada 3 s por partida)
function bngReveal(s,r){const id=bngId(s,r),t=Date.now();BG.rv=BG.rv||{};if(t-(BG.rv[id]||0)<3000)return;BG.rv[id]=t;bngAct({op:"ver",s,r}).catch(()=>{})}
function bngBolas(s,r,x){if(x==null)return [];const R=v8Rng("bingo|"+bngSK(s)+"|"+r+"|"+((x||0)>>>0)),L=[];for(let i=0;i<BNG.POOL;i++)L.push(i);for(let i=BNG.POOL-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}
const bngBT=(r,now)=>Math.floor((now-(r*BNG.PER+BNG.LOB))/BNG.CALL)+1;
const bngCant=(r,now)=>{const t=now-(r*BNG.PER+BNG.LOB);return t<0?0:Math.min(BNG.POOL,Math.floor(t/BNG.CALL)+1)};
const bngLeer=c=>{const o=[];for(let i=0;i<30;i+=2)o.push(parseInt(String(c).slice(i,i+2),36));return o};
function bngComp(c,pos){const v=bngLeer(c),f=k=>Math.max(...v.slice(k*5,k*5+5).map(x=>pos[x]));return{l:Math.min(f(0),f(1),f(2)),b:Math.max(...v.map(x=>pos[x]))}}
function bngBote(s,d){const S2=bngSS(s),pv=!!bngPCd(s),n=Math.max(0,(d&&d.n)|0),np=Math.max(0,(d&&d.np)|0),t=Math.max(Math.floor(.9*n*S2.p),np>=2&&!pv?3*S2.p:0);
  const ib=Object.assign({},S2.b);if(np>=3&&!pv)for(const k in S2.b3)ib[k]=(ib[k]|0)+S2.b3[k];return{l:Math.floor(t*.3),b:t-Math.floor(t*.3),il:S2.l,ib,np,n}}
const bngItTxt=it=>Object.keys(it||{}).map(k=>it[k]+" "+IN2(k)).join(" + ");
const bngNow=()=>cmuNow();
// (9.48) salas privadas: la «clave» de una sala es su letra («b») o letra~código («b~K7PQ2M»); la partida privada es
// bingo/{letra_ronda_CÓDIGO}. Al servidor se le manda la letra (s) y el código (c) por separado (bngAct).
const BNG_CODE=/^[A-HJ-NP-Z2-9]{6}$/;
const bngSK=k=>String(k||"").split("~")[0],bngPCd=k=>String(k||"").split("~")[1]||"",bngSS=k=>BNG_S[bngSK(k)];
const bngId=(k,r)=>bngSK(k)+"_"+r+(bngPCd(k)?"_"+bngPCd(k):"");
// sala que estás mirando (la letra elegida, con el código si estás en una sala privada)
const bngK=()=>{const o=bngSt();return o.s+(o.pc?"~"+o.pc:"")};
function bngNewCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",u=new Uint32Array(6);try{crypto.getRandomValues(u)}catch(e){for(let i=0;i<6;i++)u[i]=Math.floor(Math.random()*4294967296)}let c="";for(let i=0;i<6;i++)c+=A[u[i]%32];return c}
// Pokémon del bombo de cada partida: 60 especies distintas, las mismas para todos
const BNG_PC={};
function bngPool(s,r){const k=bngId(s,r);if(BNG_PC[k])return BNG_PC[k];const L=pddPool().map(p=>p[0]).sort();const R=v8Rng("bingopool|"+k);
  for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}const out=L.slice(0,BNG.POOL);if(out.length===BNG.POOL){const ks=Object.keys(BNG_PC);if(ks.length>12)delete BNG_PC[ks[0]];BNG_PC[k]=out}return out}
const BNG_PH=["Y el siguiente es… ¡{n}!","¡Sale {n}! ¿Quién lo tiene?","Del bombo sale… ¡{n}!","¡Atención, atención! ¡{n}!","¡{n}! ¡Márcalo si lo tienes!","¡Uy, qué bonito! ¡{n}!","¡Número {k}! ¡{n}!","¡Ojo, que viene {n}!","¡{n}! ¿Alguien cerca de la línea?","Ahora toca… ¡{n}!"];
// estado: partidas que se escuchan en directo, tus cartones, marcas y lo ya cantado/cobrado
const BG={sel:"",d:{},mine:{},un:{},mk:{},sang:{},pay:{},seen:{},busy:false,last:"",ann:{},sig:""};
function bngSt(){S.bgo=S.bgo&&typeof S.bgo==="object"?S.bgo:{};const o=S.bgo;if(!Array.isArray(o.my))o.my=[];if(o.auto==null)o.auto=1;if(o.voz==null)o.voz=1;if(!o.paid||typeof o.paid!=="object")o.paid={};
  const d=v8Day();if(!o.day||o.day.d!==d)o.day={d,n:0};if(!o.s||!BNG_S[o.s])o.s="b";if(o.pc&&!BNG_CODE.test(o.pc))o.pc="";if(!Array.isArray(o.pvs))o.pvs=[];return o}
const bngMyIds=()=>bngSt().my.map(x=>x.id);
function bngAddMy(s,r){const o=bngSt(),id=bngId(s,r);if(!o.my.some(x=>x.id===id))o.my.push({id,s,r});const R=Math.floor(bngNow()/BNG.PER);o.my=o.my.filter(x=>x.r>=R-30).slice(-20);
  Object.keys(o.paid).forEach(k=>{if(!o.my.some(x=>x.id===k))delete o.paid[k]})}
// (9.42) jugadores de una sala ahora mismo: en la venta de cartones (la partida que viene) y jugando la partida en curso
function bngNP(s,now){const R=Math.floor(now/BNG.PER),t=now-R*BNG.PER,np=r=>{const d=BG.d[bngId(s,r)];return d?(d.np|0):0};
  if(t<BNG.LOB)return{sala:np(R),jug:0};const j=np(R),d=BG.d[bngId(s,R)],fin=d&&d.bn&&bngBT(R,now)>d.bn.c+BNG.GR;return{sala:np(R+1),jug:j>=2&&!fin?j:0}}
function bngNPBadge(s,now){const x=bngNP(s,now),n=x.sala,cl=n>=2?"ok":n===1?"one":"none";
  const tt=(n?n+" jugador"+(n===1?"":"es")+" con cartones para la "+(x.jug||now-Math.floor(now/BNG.PER)*BNG.PER>=BNG.LOB?"próxima partida":"partida que va a empezar")+(n===1?" (falta 1 más para que se juegue)":""):"Nadie apuntado todavía")+(x.jug?" · "+x.jug+" jugando ahora":"");
  return '<span class="bngnp" title="'+tt+'">'+(x.jug?'<i class="jug">🎱 '+x.jug+'</i>':'')+'<i class="'+cl+'">👥 '+n+'</i></span>'}
// (9.41.2) partida que se enseña en la sala: si la de ahora no se juega (sin jugadores o con uno solo) o ya ha
// terminado hace un rato, se pasa enseguida a la sala de espera de la siguiente (sus jugadores, su cuenta atrás y sus cartones)
function bngViewR(s,now){const R=Math.floor(now/BNG.PER),ph=bngPhase(s,R,now);if(ph.k==="sola"||ph.k==="vacia")return R+1;
  if(ph.k==="fin"){const d=ph.d,b=d&&d.bn,closeT=b?R*BNG.PER+BNG.LOB+(b.c+BNG.GR)*BNG.CALL:(R+1)*BNG.PER;if(now-closeT>25000)return R+1}return R}
// la siguiente partida, antes de empezar su venta oficial, se enseña como su sala de espera
function bngPhaseV(s,r,now){const ph=bngPhase(s,r,now);return ph.k==="pre"?{k:"lob",d:ph.d,left:r*BNG.PER+BNG.LOB-now,pre:1}:ph}
// fase de una partida: venta, juego (con la bola actual) o terminada
function bngPhase(s,r,now){const t=now-r*BNG.PER,d=BG.d[bngId(s,r)]||null;if(t<0)return{k:"pre",d};if(t<BNG.LOB)return{k:"lob",d,left:BNG.LOB-t};
  // (9.18) en cuanto alguien canta bingo, el bombo se para en esa bola (los demás aún pueden cantar si lo tenían con la misma)
  const cur0=bngCant(r,now),cur=d&&d.bn&&d.bn.c>0?Math.min(cur0,d.bn.c):cur0,bt=bngBT(r,now),closed=x=>x&&(bt>x.c+BNG.GR||now>=(r+1)*BNG.PER);
  if(!d||!(d.n>0))return{k:"vacia",d,cur};if((d.np|0)<2)return{k:"sola",d,cur:0};const over=closed(d.bn)||now>=(r+1)*BNG.PER;return{k:over?"fin":"juego",d,cur,bt,lnC:closed(d.ln),bnC:closed(d.bn)}}
// escuchar en directo las partidas que hacen falta (la de la sala que miras, la siguiente y las tuyas en juego)
function bngWatch(){const F=window.FB;if(!F||!F.bingoWatch||!v8Uid())return;const now=bngNow(),R=Math.floor(now/BNG.PER),o=bngSt(),need=new Set();
  if(nxOpen("bngP"))Object.keys(BNG_S).forEach(k=>{const kk=k+(o.pc?"~"+o.pc:"");need.add(bngId(kk,R));need.add(bngId(kk,R+1))});// (9.42) todas las salas: jugadores en cada pestaña
  o.my.forEach(x=>{if(x.r===R||x.r===R+1)need.add(x.id)});
  need.forEach(id=>{if(BG.un[id])return;BG.un[id]=F.bingoWatch(id,d=>{if(d===undefined)return;BG.d[id]=d;bngTick(true)});
    if(bngMyIds().includes(id)&&!BG.mine[id])F.bingoMine(id).then(p=>{if(p&&Array.isArray(p.c)){BG.mine[id]=p.c.slice();if(p.rf)o.paid[id]=(o.paid[id]|0)|12;if(p.pl||p.pb){const v=(p.pl?1:0)|(p.pb?2:0);o.paid[id]=(o.paid[id]|0)|v}bngTick(true)}}).catch(()=>{})});
  Object.keys(BG.un).forEach(id=>{if(!need.has(id)){try{BG.un[id]()}catch(e){}delete BG.un[id]}})}
// acciones en el servidor
async function bngAct(ac,apply){if(typeof window.srvAccion!=="function"||!v8Uid()){toast("Inicia sesión con tu cuenta para jugar al Bingo.");return null}
  if(ac&&bngPCd(ac.s))ac=Object.assign({},ac,{s:bngSK(ac.s),c:bngPCd(ac.s)});
  try{const r=await window.srvAccion(Object.assign({k:"bingo",bv:2},ac),srvJ,x=>{if(x&&x.bingo){bngRachaSet(x.bingo.racha);bngDevApply(x.bingo.dev);if(apply)apply(x.bingo)}});if(!r||!r.ok){const m=(r&&BNG_TXT[r.why])||(r&&typeof srvErr==="function"&&srvErr(r))||"No se ha podido. Inténtalo en un momento.";if(m&&ac.op!=="cobrar"&&ac.op!=="ver")toast("⚠️ "+m)}return r}
  catch(e){if(ac.op!=="ver")toast("⚠️ No hay conexión con el servidor. Inténtalo en un momento.");return null}}
async function bngBuy(s,r,n){if(BG.busy)return;const o=bngSt(),S2=bngSS(s),id=bngId(s,r),ya=(BG.mine[id]||[]).length;
  if(ya+n>BNG.MAXC){toast(BNG_TXT["bingo-max"]);return}if((S.t||0)<S2.p*n){toast("No tienes tickets suficientes: cada cartón cuesta "+fmt(S2.p)+" 🎟️.");return}
  BG.busy=true;bngUI(true);
  await bngAct({op:"comprar",s,r,n},x=>{S.t=(S.t||0)-(x.coste||0);bngAddMy(s,r);o.day.n+=n;BG.mine[id]=(BG.mine[id]||[]).concat(x.c||[]);save();render();snd("pop");
    toast("🎱 ¡"+n+" cart"+(n>1?"ones":"ón")+" para la partida #"+(r%1000)+" de la "+S2.n+"! Suerte.")});
  BG.busy=false;bngWatch();bngUI(true)}
async function bngSing(id,t){const x=bngSt().my.find(y=>y.id===id);if(!x)return;const k=id+t;if(BG.sang[k])return;BG.sang[k]=1;
  const r=await bngAct({op:"cantar",s:x.s,r:x.r,t},y=>{snd("win");toast(t==="l"?"🙋 ¡Has cantado LÍNEA! Esperando a que se cierre la jugada…":"🎉 ¡Has cantado BINGO! Esperando a que se cierre la jugada…")});
  if(!r||!r.ok){if(r&&(r.why==="bingo-falso"||r.why==="bingo-pronto"))delete BG.sang[k]}bngUI(true)}
async function bngPay(id){const o=bngSt(),x=o.my.find(y=>y.id===id);if(!x||BG.pay[id])return;BG.pay[id]=1;
  const r=await bngAct({op:"cobrar",s:x.s,r:x.r},y=>{o.paid[id]=(o.paid[id]|0)|(y.l?1:0)|(y.b?2:0);S.t=(S.t||0)+(y.t||0);S.bag=S.bag||{};Object.keys(y.it||{}).forEach(k=>{S.bag[k]=(S.bag[k]||0)+y.it[k]});
    if(y.mon&&PM[y.mon]){const lv=typeof clampL==="function"?clampL(Math.max(5,Math.min(typeof lvCap==="function"?lvCap():50,typeof leadLevel==="function"?leadLevel():5))):5;giveMon(y.mon,lv,!!y.sh)}
    if(y.pts>0)try{const c=casSt();c.p=typeof y.cp==="number"?y.cp:(c.p|0)+y.pts;CAS.ok=0;casHeadAll()}catch(e){}
    save();render();snd("lvl");
    const tx=[y.t?fmt(y.t)+" 🎟️":"",bngItTxt(y.it),y.mon?(y.sh?"✨ ":"")+y.mon+(y.sh?" variocolor":""):"",y.pts?"⭐ "+y.pts+" Puntos del Casino":""].filter(Boolean).join(" + ");toast("🏆 ¡Premio del Bingo"+(y.b?" (¡BINGO!)":" (línea)")+": "+tx+"!");
    if(y.rb&&y.rb.n>=2)setTimeout(()=>toast("🔥 ¡Racha de "+y.rb.n+" victorias! Bonus: +"+Math.round((y.rb.mul-1)*100)+" % ("+fmt(y.rb.t||0)+" 🎟️)"+(bngItTxt(y.rb.it)?" + "+bngItTxt(y.rb.it):"")+" ya incluido."),1800);
    if(y.b)diaryAdd("🎱","¡Bingo en la "+bngSS(x.s).n+"! Premio: "+tx,y.mon||null,y.sh?1:0,"o");
    if(y.mon&&PM[y.mon])setTimeout(()=>bngMonShow(y.mon,!!y.sh),600);try{burst("🎉",{x:innerWidth/2,y:innerHeight/2},18,160,26)}catch(e){}});
  if(r&&!r.ok&&r.why==="bingo-nada"){const d=BG.d[id];if(d&&d.bn&&(d.bn.c+BNG.GR<bngBT(x.r,bngNow())))o.paid[id]=(o.paid[id]|0)|4}
  setTimeout(()=>{delete BG.pay[id]},8000);bngUI(true)}
// (9.40) cartones devueltos de partidas que se quedaron con un solo jugador
function bngDevApply(L){if(!Array.isArray(L)||!L.length)return;const o=bngSt();let t=0;L.forEach(v=>{const id=bngId(v.s,v.r);if((o.paid[id]|0)&8)return;o.paid[id]=(o.paid[id]|0)|12;t+=v.t||0});
  if(t>0){S.t=(S.t||0)+t;save();render();toast("↩️ No entró nadie más en tu partida de Bingo: se te han devuelto "+fmt(t)+" 🎟️.")}}
async function bngRefund(id){const o=bngSt(),x=o.my.find(y=>y.id===id);if(!x||BG.pay[id]||((o.paid[id]|0)&8))return;BG.pay[id]=1;
  const r=await bngAct({op:"devolver",s:x.s,r:x.r},y=>{o.paid[id]=(o.paid[id]|0)|12;if(y.t>0){S.t=(S.t||0)+y.t;snd("pop");toast("↩️ No ha entrado nadie más en la partida de la "+bngSS(x.s).n+": se te devuelven "+fmt(y.t)+" 🎟️ ("+y.n+" cart"+(y.n>1?"ones":"ón")+").")}save();render()});
  if(r&&!r.ok&&(r.why==="bingo-sin-carton"||r.why==="bingo-op"))o.paid[id]=(o.paid[id]|0)|8;
  setTimeout(()=>{delete BG.pay[id]},8000);bngUI(true)}
// marcas de cada cartón: con «marcar solo», todo lo que ha salido; si no, lo que hayas tocado tú
function bngMarks(id,ci,called){const o=bngSt();if(o.auto)return called;BG.mk[id]=BG.mk[id]||{};const m=BG.mk[id][ci]||(BG.mk[id][ci]=new Set());return m}
function bngCardState(c,marked){const v=bngLeer(c),rows=[0,1,2].map(k=>v.slice(k*5,k*5+5).every(x=>marked.has(x)));return{v,rows,line:rows.some(x=>x),full:rows.every(x=>x)}}
// bucle: bolas nuevas, voz de la presentadora, cantar y cobrar solos, y repintar
function bngTick(force){if(typeof S==="undefined"||!S)return;const now=bngNow(),o=bngSt(),uid=v8Uid();
  o.my.forEach(x=>{const id=x.id,ph=bngPhase(x.s,x.r,now),d=ph.d;if(!d||!BG.mine[id]||!BG.mine[id].length)return;
    if(ph.k==="sola"){if(!((o.paid[id]|0)&8))bngRefund(id);return}
    if((ph.k==="juego"||ph.k==="fin")&&bngX(d)==null){bngReveal(x.s,x.r);return}
    if(ph.k==="juego"||ph.k==="fin"){const ord=bngBolas(x.s,x.r,bngX(d)),cur=ph.cur,called=new Set(ord.slice(0,cur)),pos={};ord.forEach((v,i)=>pos[v]=i+1);
      // cantar solo (o avisar) en cuanto se completa
      if(ph.k==="juego"&&o.auto){let bl=99,bb=99;BG.mine[id].forEach(c=>{const m=bngComp(c,pos);if(m.l<=cur)bl=Math.min(bl,m.l);if(m.b<=cur)bb=Math.min(bb,m.b)});
        if(bl<99&&ph.bt<=bl+BNG.GR&&!(d.ln&&d.ln.c<bl)&&!(d.ln&&(d.ln.w||[]).includes(uid))&&!ph.lnC)bngSing(id,"l");
        if(bb<99&&ph.bt<=bb+BNG.GR&&!(d.bn&&d.bn.c<bb)&&!(d.bn&&(d.bn.w||[]).includes(uid))&&!ph.bnC)bngSing(id,"b")}
      // cobrar cuando la jugada ya está cerrada
      const pd=o.paid[id]|0,wl=d.ln&&(d.ln.w||[]).includes(uid),wb=d.bn&&(d.bn.w||[]).includes(uid);
      if(!(pd&4)&&((ph.lnC&&wl&&!(pd&1))||(ph.bnC&&wb&&!(pd&2))))bngPay(id);
      // partida cerrada y nada más que cobrar: ya no hace falta mirarla al volver a entrar
      else if(!(pd&4)&&ph.k==="fin"&&ph.bnC&&!(wl&&!(pd&1))&&!(wb&&!(pd&2)))o.paid[id]=pd|4}});
  // anuncios de la partida que estás mirando
  const op=nxOpen("bngP");if(op){const R=Math.floor(now/BNG.PER),vk=bngK(),ph=bngPhase(vk,R,now),id=bngId(vk,R);
    if((ph.k==="juego"||ph.k==="fin")&&ph.d&&(ph.d.np|0)>=2&&bngX(ph.d)==null)bngReveal(vk,R);
    if(ph.k==="juego"&&ph.cur&&bngX(ph.d)!=null){const k=id+"|"+ph.cur;if(BG.last!==k){const first=(!BG.last||!BG.last.startsWith(id+"|"))&&ph.cur>2;BG.last=k;if(!first)bngAnnounce(vk,R,ph)}}
    if(ph.d&&ph.d.ln&&ph.lnC&&!BG.ann[id+"l"]){BG.ann[id+"l"]=1;bngSay("¡Tenemos LÍNEA! ¡Enhorabuena, "+(ph.d.ln.wn||[]).slice(0,3).join(", ")+"!")}
    if(ph.d&&ph.d.bn&&ph.bnC&&!BG.ann[id+"b"]){BG.ann[id+"b"]=1;bngSay("¡¡BINGO!! ¡"+(ph.d.bn.wn||[]).slice(0,3).join(", ")+" se lleva el gran premio!");snd("win")}
    if(ph.d&&ph.d.bn&&ph.bnC)bngWinPop(vk,R,ph.d,now)}
  // ventana de ganadores también para quien tiene cartones en la partida aunque no esté mirando la sala
  o.my.forEach(x=>{const ph=bngPhase(x.s,x.r,now);if(ph.d&&ph.d.bn&&ph.bnC&&(BG.mine[x.id]||[]).length)bngWinPop(x.s,x.r,ph.d,now)});
  if(op)bngUI(force)}
function bngSay(t){const o=bngSt();BG.say=t;if(!o.voz||document.hidden||!O.sfx||!O.svol)return;try{const sy=window.speechSynthesis;if(!sy)return;sy.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[¡!¿?…]/g," "));u.lang="es-ES";u.rate=1.05;u.volume=Math.min(1,O.svol*1.5);sy.speak(u)}catch(e){}}
function bngAnnounce(s,r,ph){const ord=bngBolas(s,r,bngX(ph.d)),v=ord[ph.cur-1],pool=bngPool(s,r),n=pool[v]||"?",f=BNG_PH[Math.floor(v8Rng("bph|"+s+r+"|"+ph.cur)()*BNG_PH.length)];
  snd("pop");bngSay(f.replace("{n}",n).replace("{k}",v+1));BG.pop=Date.now()}
// (9.18) ventana para todos los que están en la partida: quién ha ganado el bingo (y se acaba la partida)
function bngWinPop(s,r,d,now){const id=bngId(s,r);BG.wp=BG.wp||{};if(BG.wp[id])return;BG.wp[id]=1;
  const b=d.bn,closeT=r*BNG.PER+BNG.LOB+(b.c+BNG.GR)*BNG.CALL;if(now-closeT>90000)return;
  const uid=v8Uid(),me=(b.w||[]).includes(uid),wn=(b.wn||[]).map(n=>String(n)),N=Math.max(wn.length,(b.w||[]).length),sh=wn.slice(0,12),pool=bngPool(s,r),ord=bngBolas(s,r,bngX(d)),v=ord[b.c-1],p=PM[pool[v]];
  const who=me?(N<=1?"¡Has cantado BINGO y ganas la partida!":"¡Tú y "+(N-1)+" entrenador"+(N>2?"es":"")+" más habéis cantado BINGO con la misma bola y os repartís el premio!"):N<=1?"¡"+esc(sh[0]||"Alguien")+" ha cantado BINGO y gana la partida!":"¡"+N+" entrenadores han cantado BINGO con la misma bola y se reparten el premio!";
  const old=$("bngWinM");if(old)old.remove();const m=document.createElement("div");m.id="bngWinM";m.className="bngmon";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
  m.innerHTML='<div class="bngmonw bngwinw'+(me?' me':'')+'"><small>🎱 '+esc(bngSS(s).n)+' · Bola '+b.c+(p?' · '+esc(p[0]):'')+'</small><h3>🎉 ¡BINGO!</h3>'+(p?'<div class="bngmonp">'+ico(p,84)+'</div>':'')+
    '<p>'+who+'</p><div class="bngwn">'+sh.map(n=>'<span>'+esc(n)+'</span>').join("")+(N>sh.length?'<span>y '+(N-sh.length)+' más</span>':'')+'</div>'+
    (me?'<b class="bngme">🏆 ¡Has ganado! Tu premio se cobra solo en unos segundos.</b>':'<small>🏁 La partida ha terminado. ¡Suerte en la próxima!</small>')+'<button class="red">¡Genial!</button></div>';
  document.body.appendChild(m);m.querySelector("button").onclick=()=>{m.remove();snd("ui")};m.onclick=e=>{if(e.target===m)m.remove()};snd(me?"win":"pop");if(me)try{burst("🎉",{x:innerWidth/2,y:innerHeight/2},18,160,26)}catch(e){}}
// ventana con el Pokémon sorpresa que te ha tocado
function bngMonShow(n,sh){const p=PM[n];if(!p)return;const old=$("bngMonM");if(old)old.remove();const m=document.createElement("div");m.id="bngMonM";m.className="bngmon";m.setAttribute("role","dialog");
  m.innerHTML='<div class="bngmonw'+(sh?' sh':'')+'"><small>🎱 Pokémon sorpresa del Bingo</small><div class="bngmonp">'+ico(p,110,false,sh)+'</div><b>'+(sh?'✨ ':'')+esc(n)+'</b><small>'+STAR[p[2]]+(sh?' · ¡VARIOCOLOR!':'')+'</small><button class="red">¡Genial!</button></div>';
  document.body.appendChild(m);m.querySelector("button").onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};if(sh)snd("capok")}
// (la animación del sello y de la última bola solo la primera vez que se pinta cada casilla; después, fija)
const BNG_ANI=new Set();function bngOnce(k){if(BNG_ANI.has(k))return false;BNG_ANI.add(k);if(BNG_ANI.size>3000)BNG_ANI.clear();return true}
const bngMS=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function bngPrizeBox(s,d,title){const B=bngBote(s,d),S2=bngSS(s),pv=!!bngPCd(s);
  return '<div class="bngprize"><b>'+title+'</b><div class="bngpz"><div><span>🙋 Línea</span><b>'+fmt(B.l)+' 🎟️</b><small>+ '+bngItTxt(B.il)+'</small></div><div class="bngbig"><span>🎉 Bingo</span><b>'+fmt(B.b)+' 🎟️</b><small>+ '+bngItTxt(B.ib)+'</small><small class="bngpk">+ 🎁 Pokémon sorpresa ('+(S2.pk.L>=1?'¡Legendario asegurado'+(S2.sh>=1?' y ✨ variocolor asegurado!':', ✨ variocolor el '+Math.round(S2.sh*100)+' %!'):S2.pk.L?'¡hasta ★★★★ Legendario'+(S2.pk.L>=.2?' ('+Math.round(S2.pk.L*100)+' %)':'')+'! ¡Puede ser variocolor!':'hasta ★★★ Épico. ¡Puede ser variocolor!')+')</small>'+(pv?'':'<small class="bngst2">+ ⭐ '+S2.st+' Puntos del Casino</small>')+'</div></div>'+
    '<small class="bngpkp">🎁 Pokémon sorpresa: '+bngPkTxt(s)+'</small>'+
    '<small class="mut">🎟️ '+B.n+' cart'+(B.n===1?'ón':'ones')+' vendido'+(B.n===1?'':'s')+' · 👥 '+B.np+' jugador'+(B.np===1?'':'es')+' · El bote es el 90 % de lo vendido'+(pv?' (🔒 sala privada: sin mínimo)':' (mínimo '+fmt(3*S2.p)+' 🎟️)')+(B.np>=2?'':' · 👥 Hacen falta 2 jugadores: si no entra nadie más, se te devuelven los cartones')+(pv?'':B.np>=3?' · ¡Premio extra por ser 3 o más!':' · Con 3 jugadores o más: + '+bngItTxt(S2.b3))+'</small></div>'}
function bngBuyBox(s,r,now,lab){const o=bngSt(),S2=bngSS(s),id=bngId(s,r),ya=(BG.mine[id]||[]).length,left=r*BNG.PER+BNG.LOB-now,maxN=BNG.MAXC-ya;
  const btn=n=>{const ok=!BG.busy&&n<=maxN&&(S.t||0)>=S2.p*n;return '<button class="'+(ok?'red':'alt')+'" data-bngb="'+s+'|'+r+'|'+n+'"'+(ok?'':' disabled')+'>'+n+' cart'+(n>1?'ones':'ón')+'<small>'+fmt(S2.p*n)+' 🎟️</small></button>'};
  return '<div class="bngbuy"><b>'+lab+'</b><small class="mut">Se cierra la venta en <b class="bngcd" data-cd="'+(r*BNG.PER+BNG.LOB)+'">'+bngMS(left)+'</b> · Tienes '+ya+'/'+BNG.MAXC+' cartones · Hoy llevas '+o.day.n+'</small>'+
    (maxN>0?'<div class="bngbtns">'+[1,2,4].filter(n=>n<=BNG.MAXC).map(btn).join("")+'</div>':'<small>'+(ya>=BNG.MAXC?'✅ Ya tienes todos los cartones de esta partida.':'Has llegado al máximo de cartones de hoy.')+'</small>')+'</div>'}
function bngCards(id,s,r,ph){const L=BG.mine[id]||[];if(!L.length)return "";const pool=bngPool(s,r),d=ph.d||{},uid=v8Uid();
  const ord=bngX(d)!=null&&(ph.k==="juego"||ph.k==="fin")?bngBolas(s,r,bngX(d)):[],called=new Set(ord.slice(0,ph.cur||0)),last=ph.cur?ord[ph.cur-1]:-1;
  let anyL=false,anyB=false;
  const html=L.map((c,ci)=>{const mk=bngMarks(id,ci,called),st=bngCardState(c,new Set([...mk].filter(x=>called.has(x))));if(st.line)anyL=true;if(st.full)anyB=true;
    return '<div class="bngcard'+(st.full?' full':'')+'"><small>Cartón '+(ci+1)+'</small><div class="bngcg">'+st.v.map((v,i)=>{const on=mk.has(v)&&called.has(v),hint=!on&&called.has(v),row=st.rows[Math.floor(i/5)];const p=PM[pool[v]];
      return '<button class="bngcl'+(on?' on':'')+(hint?' hint':'')+(row?' row':'')+(v===last&&bngOnce("l|"+id+"|"+ci+"|"+v)?' last':'')+'" data-bngm="'+id+'|'+ci+'|'+v+'" title="'+esc(pool[v]||"")+'">'+(p?ico(p,56):'')+'<i>'+(v+1)+'</i>'+(on?'<em'+(bngOnce("s|"+id+"|"+ci+"|"+v)?' class="nw"':'')+'></em>':'')+'</button>'}).join("")+'</div></div>'}).join("");
  const o=bngSt(),lnW=d.ln&&(d.ln.w||[]).includes(uid),bnW=d.bn&&(d.bn.w||[]).includes(uid);
  const sing=ph.k==="juego"?'<div class="bngsing"><button class="'+(anyL&&!ph.lnC&&!lnW?'red pulse':'alt')+'" data-bngs="'+id+'|l"'+(anyL&&!ph.lnC&&!lnW&&!BG.sang[id+"l"]?'':' disabled')+'>🙋 ¡LÍNEA!</button><button class="'+(anyB&&!ph.bnC&&!bnW?'red pulse':'alt')+'" data-bngs="'+id+'|b"'+(anyB&&!ph.bnC&&!bnW&&!BG.sang[id+"b"]?'':' disabled')+'>🎉 ¡BINGO!</button>'+(o.auto?'<small class="mut">🤖 Marcas y cantas solo</small>':'<small class="mut">Toca los Pokémon que salgan y canta en cuanto completes (¡tienes '+BNG.GR+' bolas de margen!)</small>')+'</div>':'';
  return '<h3>🎫 Tus cartones</h3>'+sing+'<div class="bngcards">'+html+'</div>'}
function bngBoard(s,r,ph){const pool=bngPool(s,r),d=ph.d||{},ord=bngX(d)!=null?bngBolas(s,r,bngX(d)):[],called=new Set(ord.slice(0,ph.cur||0));
  return '<details class="bngbd"'+(BG.bd?' open':'')+'><summary>📋 Tablero ('+(ph.cur||0)+'/'+BNG.POOL+' bolas)</summary><div class="bngboard">'+pool.map((n,i)=>'<span class="'+(called.has(i)?'on':'')+'" title="'+esc(n)+'">'+(i+1)+'</span>').join("")+'</div></details>'}
// (9.48) barra de salas privadas: crear una con código, entrar con un código o volver a las públicas
function bngPvBar(){const o=bngSt();
  if(o.pc)return '<div class="bngpv on"><div class="bngpvt">🔒 <b>Sala privada</b> <code class="bngpvc">'+o.pc+'</code></div>'+
    '<small class="mut">Solo pueden entrar quienes tengan este código. Pásaselo a tus colegas y elegid la misma sala (los precios y el horario son los de siempre). Sin mínimo de bote, sin premio extra por ser 3, sin ⭐ Puntos del Casino y no cuenta para la racha.</small>'+
    '<div class="bngpvb"><button class="alt mini" data-bngpv="copy">📋 Copiar código</button><button class="alt mini" data-bngpv="inv">✉️ Invitar por el chat</button><button class="alt mini" data-bngpv="out">🚪 Volver a las salas públicas</button></div></div>';
  const rec=(o.pvs||[]).filter(c=>BNG_CODE.test(c)).slice(0,4);
  return '<div class="bngpv"><div class="bngpvb"><button class="alt mini" data-bngpv="new">🔒 Crear sala privada</button><button class="alt mini" data-bngpv="in">🔑 Entrar con código</button>'+rec.map(c=>'<button class="alt mini" data-bngpv="go:'+c+'" title="Volver a esta sala privada">🔒 '+c+'</button>').join("")+'</div>'+
    (BG.pvIn?'<div class="bngpvin"><input id="bngPvQ" maxlength="9" placeholder="Código (6 letras/números)" autocomplete="off" spellcheck="false"><button class="red mini" data-bngpv="ok">Entrar</button></div>':'')+'</div>'}
function bngPvSet(c){const o=bngSt();c=c?String(c).toUpperCase().replace(/[\s-]/g,""):"";if(c&&!BNG_CODE.test(c)){toast("Ese código no es válido: son 6 letras o números (sin I, O, 0 ni 1).");return false}
  o.pc=c;if(c)o.pvs=[c].concat((o.pvs||[]).filter(x=>x!==c)).slice(0,4);BG.pvIn=0;BG.sig="";BG.say="";BG.last="";save();snd("ui");bngWatch();bngUI(true);try{if(typeof bchSync==="function")bchSync()}catch(e){}return true}
function bngPvDo(a,btn){const o=bngSt();
  if(a==="new"){bngPvSet(bngNewCode());toast("🔒 Sala privada creada: pásales el código "+o.pc+" a tus colegas.");return}
  if(a==="in"){BG.pvIn=BG.pvIn?0:1;BG.sig="";bngUI(true);if(BG.pvIn)setTimeout(()=>{const q=$("bngPvQ");if(q)q.focus()},30);return}
  if(a==="ok"){const q=$("bngPvQ");if(q&&bngPvSet(q.value))toast("🔒 Has entrado en la sala privada "+o.pc+".");return}
  if(a.startsWith("go:")){bngPvSet(a.slice(3));return}
  if(a==="out"){bngPvSet("");toast("Has vuelto a las salas públicas.");return}
  if(a==="copy"){const t=o.pc;const ok=()=>toast("📋 Código "+t+" copiado.");try{navigator.clipboard.writeText(t).then(ok,()=>toast("Tu código: "+t))}catch(e){toast("Tu código: "+t)}return}
  if(a==="inv"){const x=$("bngInv");if(x)x.click()}}
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="bngPvQ"){e.preventDefault();bngPvDo("ok")}});
function bngUI(force){const b=$("bngPB");if(!b)return;if(!v8Uid()){b.innerHTML='<p class="mut">Inicia sesión con tu cuenta para jugar al Bingo online con otros entrenadores.</p>';return}
  const o=bngSt(),s=bngK(),now=bngNow(),R0=Math.floor(now/BNG.PER),R=bngViewR(s,now),id=bngId(s,R),ph=bngPhaseV(s,R,now),ph0=R>R0?bngPhase(s,R0,now):null,d=ph.d||{},pool=bngPool(s,R),S2=bngSS(s);
  if(pool.length<BNG.POOL){b.innerHTML='<p class="mut">⏳ Cargando…</p>';return}
  // solo se repinta entero cuando cambia algo; la cuenta atrás se actualiza aparte
  const pk=k=>k+(o.pc?"~"+o.pc:"");
  const sig=[Object.keys(BNG_S).map(k=>{const x=bngNP(pk(k),now);return x.sala+"/"+x.jug}).join(),now-R*BNG.PER<BNG.LOB,s,R,ph.k,ph.cur|0,d.n|0,d.np|0,d.x|0,d.xr|0,JSON.stringify(d.ln||0),JSON.stringify(d.bn||0),(BG.mine[id]||[]).length,(BG.mine[bngId(s,R+1)]||[]).length,BG.busy,o.auto,o.voz,o.day.n,JSON.stringify(o.rc||0),!!BG.d[bngId(s,R+1)],JSON.stringify([...Object.keys(BG.sang)]),Object.keys(BG.mk[id]||{}).map(k=>BG.mk[id][k].size).join(),o.paid[id]|0,Math.floor((S.t||0)/S2.p),(o.pvs||[]).join(),BG.pvIn|0].join("~");
  if(!force&&sig===BG.sig){b.querySelectorAll(".bngcd").forEach(e=>{e.textContent=bngMS(+e.dataset.cd-now)});return}
  BG.sig=sig;
  const ord=bngX(d)!=null&&ph.cur?bngBolas(s,R,bngX(d)):[],cur=ph.cur|0,lastV=cur?ord[cur-1]:-1,lastN=lastV>=0?pool[lastV]:"",prevL=ord.slice(Math.max(0,cur-6),Math.max(0,cur-1)).reverse();
  const tabs='<div class="bngtabs">'+Object.keys(BNG_S).map(k=>'<button class="'+(k===o.s?'on':'')+'" data-bngsala="'+k+'">'+bngNPBadge(pk(k),now)+'<b>'+BNG_S[k].ic+' '+BNG_S[k].n+'</b><small>'+fmt(BNG_S[k].p)+' 🎟️/cartón</small></button>').join("")+'</div>'+
    '<small class="mut bngnph">👥 jugadores apuntados a la próxima partida de cada sala'+(now-R*BNG.PER>=BNG.LOB?' · 🎱 jugando ahora':'')+' · hacen falta 2 para jugar</small>';
  let stage,say;
  if(ph.k==="lob"){say="¡Bienvenidos a la "+S2.n+"! Comprad vuestros cartones: la partida empieza enseguida.";stage='<div class="bngball wait">🎱</div><div class="bngst"><b>La partida empieza en <span class="bngcd" data-cd="'+(R*BNG.PER+BNG.LOB)+'">'+bngMS(ph.left)+'</span></b><small>'+((d.np|0)?(d.np+' jugador'+(d.np===1?'':'es')+' en la sala'):'Aún no ha entrado nadie. ¡Sé el primero!')+((d.np|0)<2?' · 👥 Hacen falta 2 jugadores para empezar (si no, se devuelven los cartones)':'')+'</small>'+
    (ph0&&ph0.k==="sola"&&(BG.mine[bngId(s,R0)]||[]).length?'<small>↩️ La partida anterior no se jugó (solo estabas tú): se te han devuelto los cartones.</small>':'')+'</div>'}
  else if(ph.k==="sola"){const mine=(BG.mine[id]||[]).length;say="Esta partida no se juega: hacen falta al menos 2 jugadores."+(mine?" ¡Te devuelvo tus cartones!":"");
    stage='<div class="bngball wait">🚫</div><div class="bngst"><b>Partida cancelada: solo había 1 jugador</b><small>'+(mine?'↩️ Se te devuelven tus '+mine+' cart'+(mine>1?'ones':'ón')+' ('+fmt(mine*S2.p)+' 🎟️). ':'')+'La siguiente empieza en <span class="bngcd" data-cd="'+((R+1)*BNG.PER+BNG.LOB)+'">'+bngMS((R+1)*BNG.PER+BNG.LOB-now)+'</span></small></div>'}
  else if(ph.k==="vacia"){say="Esta partida no tiene jugadores… ¡Comprad cartones para la siguiente!";stage='<div class="bngball wait">💤</div><div class="bngst"><b>Partida sin jugadores</b><small>La siguiente empieza en <span class="bngcd" data-cd="'+((R+1)*BNG.PER+BNG.LOB)+'">'+bngMS((R+1)*BNG.PER+BNG.LOB-now)+'</span></small></div>'}
  else{const p=PM[lastN],wt=ph.k==="juego"&&!ord.length;const pend=ph.k==="juego"&&d.bn&&!ph.bnC;say=wt?"Removiendo el bombo… ¡ya sale la primera bola!":pend?"¡¡Han cantado BINGO!! Un momento, que compruebo si alguien más lo tiene con la misma bola…":ph.k==="fin"?(d.bn?"¡Se acabó! El bingo ha sido para "+(d.bn.wn||[]).slice(0,3).join(", ")+". ¡Hasta la próxima!":"¡Se acabó la partida!"):(BG.say||"¡Vamos allá!");
    stage='<div class="bngball'+(Date.now()-(BG.pop||0)<900?' bnew':'')+'">'+(p?ico(p,96):'🎱')+'<i>'+(wt?'?':lastV+1)+'</i></div><div class="bngst"><b>'+(wt?'🎱 Sacando bolas…':ph.k==="fin"?'🏁 Partida terminada':pend?'🎉 ¡BINGO cantado!':esc(lastN))+'</b><small>Bola '+cur+' de '+BNG.POOL+'</small><div class="bngprev">'+prevL.map(v=>{const q=PM[pool[v]];return '<span title="'+esc(pool[v])+'">'+(q?ico(q,36):'')+'<i>'+(v+1)+'</i></span>'}).join("")+'</div></div>'}
  const host='<div class="bnghost"><div class="bngav">👩‍🎤</div><div class="bngsay"><b>'+BNG_HOST+', la presentadora</b><p>'+esc(say)+'</p></div></div>';
  const res=(x,lab)=>x?'<div class="bngwin"><b>'+lab+'</b> '+(x.wn||[]).slice(0,6).map(n=>esc(n)).join(", ")+((x.w||[]).length>6?' y '+((x.w||[]).length-6)+' más':'')+' <small class="mut">(bola '+x.c+')</small>'+((x.w||[]).includes(v8Uid())?' <b class="me">¡Eres tú!</b>':'')+'</div>':'';
  const results=(ph.k==="juego"||ph.k==="fin")?res(d.ln,ph.lnC?"🙋 Línea:":"🙋 Cantan línea:")+res(d.bn,ph.bnC?"🎉 Bingo:":"🎉 Cantan bingo:"):"";
  const nextBox=ph.k==="lob"?bngBuyBox(s,R,now,"🎫 Compra tus cartones para esta partida"):bngBuyBox(s,R+1,now,"🎫 Compra cartones para la próxima partida (empieza en "+bngMS((R+1)*BNG.PER+BNG.LOB-now)+")");
  const nextPz=ph.k==="lob"?bngPrizeBox(s,d,"🏆 Premios de esta partida"):bngPrizeBox(s,BG.d[bngId(s,R+1)],"🏆 Premios de la próxima partida")+(ph.k!=="vacia"&&ph.k!=="sola"?bngPrizeBox(s,d,"🎱 En juego ahora"):"");
  const players=(d.nk||[]).length?'<div class="bngpl"><b>👥 En la sala:</b> '+(d.nk||[]).slice(-30).map(n=>'<span>'+esc(n)+'</span>').join("")+'</div>':'';
  const nextMine=ph.k!=="lob"&&(BG.mine[bngId(s,R+1)]||[]).length?'<small class="mut">✅ Tienes '+BG.mine[bngId(s,R+1)].length+' cart'+(BG.mine[bngId(s,R+1)].length>1?'ones':'ón')+' para la próxima partida.</small>':'';
  const fsb='<div class="bngfsrow"><button type="button" class="alt mini" id="bngFs">'+(document.body.classList.contains("bngfs")?'✕ Salir de pantalla completa':'⛶ Pantalla completa')+'</button></div>';
  b.innerHTML=fsb+bngPvBar()+tabs+bngRachaBox()+'<div class="bngstage">'+host+'<div class="bngnow">'+stage+'</div>'+results+'</div>'+
    ((ph.k==="lob"||ph.k==="juego"||ph.k==="fin")?bngCards(id,s,R,ph):'')+
    '<div class="bngside">'+nextPz+nextBox+nextMine+'</div>'+players+((ph.k==="juego"||ph.k==="fin")?bngBoard(s,R,ph):'')+
    '<div class="bngopts"><button class="alt mini" id="bngInv">✉️ Invitar por el chat</button><label><input type="checkbox" id="bngAuto"'+(o.auto?' checked':'')+'> 🤖 Marcar y cantar solo</label><label><input type="checkbox" id="bngVoz"'+(o.voz?' checked':'')+'> 🔊 Voz de la presentadora</label></div>'+
    '<details class="bnghow"'+(BG.how?' open':'')+'><summary>❓ Cómo se juega</summary><p>Cada 6 minutos empieza una partida en cada sala. Durante el minuto y medio antes de empezar puedes comprar hasta '+BNG.MAXC+' cartones por partida (sin límite al día). Después, '+BNG_HOST+' va sacando Pokémon del bombo, uno cada pocos segundos.</p><p>Cada cartón tiene 15 Pokémon en 3 filas. Si completas una fila, canta <b>¡LÍNEA!</b>; si completas el cartón entero, canta <b>¡BINGO!</b>. ¡Hay que cantar a tiempo! Si varios lo completáis con la misma bola, os repartís el premio.</p><p>El bote es el 90 % de lo que se vende: un 30 % para la línea y un 70 % para el bingo, y crece con cada cartón. ¡Además hay objetos de premio, y quien canta bingo se lleva un Pokémon sorpresa (mejor cuanto más cara es la sala: desde la Sala Leyenda, siempre legendario) que puede salir variocolor, y Puntos del Casino ⭐!</p><p>👥 Hacen falta al menos 2 jugadores. Si al cerrarse la venta no ha entrado nadie más, la partida no se juega y se te devuelve lo que pagaste por tus cartones.</p><p>🔒 <b>Salas privadas:</b> pulsa «Crear sala privada» y pásales el código a tus colegas (o invítalos por privado desde el chat). Solo quien tenga el código ve y entra en esa partida. Mismo horario y precio de cartón que la sala elegida; el bote es el 90 % de lo vendido sin mínimo, hay objetos y Pokémon sorpresa, pero no dan ⭐ Puntos del Casino ni cuentan para la racha.</p></details>'}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bngPB button");if(!b||b.disabled)return;const o=bngSt();
  if(b.dataset.bngsala){o.s=b.dataset.bngsala;BG.sig="";BG.say="";save();snd("ui");bngWatch();bngUI(true);return}
  if(b.dataset.bngpv){bngPvDo(b.dataset.bngpv,b);return}
  if(b.dataset.bngb){const[s,r,n]=b.dataset.bngb.split("|");bngBuy(s,+r,+n);return}
  if(b.dataset.bngs){const[id,t]=b.dataset.bngs.split("|");bngSing(id,t);return}
  if(b.dataset.bngm){if(o.auto){toast("🤖 Tienes activado «Marcar y cantar solo».");return}const[id,ci,v]=b.dataset.bngm.split("|"),x=o.my.find(y=>y.id===id);if(!x)return;const now=bngNow(),ph=bngPhase(x.s,x.r,now);
    const ord=ph.d&&ph.cur?bngBolas(x.s,x.r,bngX(ph.d)).slice(0,ph.cur):[];if(!ord.includes(+v)){toast("Ese Pokémon aún no ha salido.");return}
    const m=bngMarks(id,+ci,null);if(m.has(+v))m.delete(+v);else{m.add(+v);snd("click")}bngUI(true)}});
document.addEventListener("toggle",e=>{const el=e.target;if(!el.classList)return;if(el.classList.contains("bngbd"))BG.bd=el.open;else if(el.classList.contains("bnghow"))BG.how=el.open},true);
document.addEventListener("change",e=>{const el=e.target;if(el.id!=="bngAuto"&&el.id!=="bngVoz")return;const o=bngSt();if(el.id==="bngAuto")o.auto=el.checked?1:0;else{o.voz=el.checked?1:0;if(!o.voz)try{speechSynthesis.cancel()}catch(x){}}save();bngUI(true)});
v8Tab("cas","bngP","🎱 Bingo","🎱 Bingo Pokémon online","Compra cartones con tickets y juega con otros entrenadores en directo: la presentadora va sacando Pokémon y tú los marcas. ¡Canta línea o bingo para llevarte el bote!",()=>{BG.sig="";bngWatch();bngUI(true)},0);
// el reloj del bingo (también con el panel cerrado si tienes cartones en juego)
setInterval(()=>{try{if(!v8Uid())return;bngWatch();bngTick(false)}catch(e){}},500);
// al volver a entrar: cobrar premios de partidas que se quedaron a medias
setTimeout(async()=>{try{const F=window.FB;if(!F||!F.bingoGet||!v8Uid())return;const o=bngSt(),R=Math.floor(bngNow()/BNG.PER),uid=v8Uid();
  for(const x of o.my.filter(y=>y.r<R&&!((o.paid[y.id]|0)&4))){const d=await F.bingoGet(x.id).catch(()=>null);if(!d)continue;const pd=o.paid[x.id]|0;
    if((d.np|0)<2&&d.n>0){if(!(pd&8)){BG.d[x.id]=d;await bngRefund(x.id)}continue}
    if((d.ln&&(d.ln.w||[]).includes(uid)&&!(pd&1))||(d.bn&&(d.bn.w||[]).includes(uid)&&!(pd&2))){BG.d[x.id]=d;await bngPay(x.id)}else o.paid[x.id]=pd|4}}catch(e){}},20000);
// aviso al empezar una partida en la que tienes cartones, y globo en el menú
{let bngLastStart="";setInterval(()=>{try{const o=bngSt(),now=bngNow(),R=Math.floor(now/BNG.PER),t=now-R*BNG.PER;const x=o.my.find(y=>y.r===R);
  if(x&&t>=BNG.LOB&&t<BNG.LOB+8000&&bngLastStart!==x.id&&!nxOpen("bngP")){bngLastStart=x.id;toast("🎱 ¡Empieza tu partida de Bingo en la "+bngSS(x.s).n+"! Ve a Online › 🎱 Bingo.")}}catch(e){}},2000)}
{const _hb=hubBadges;hubBadges=function(){const o=_hb();try{const b=bngSt(),R=Math.floor(bngNow()/BNG.PER);if(b.my.some(y=>y.r===R&&(BG.mine[y.id]||[]).length))o.onl=(o.onl|0)+1}catch(e){}return o}}

// ================= ESTACIONES DEL AÑO (8.3) =================
// El pueblo cambia con la estación (p_land3d.js: hierba, árboles, flores, hojas que caen, luciérnagas…) y cada estación
// hace más fáciles de encontrar algunos tipos de Pokémon en la Exploración.
const SEA_I={pri:{n:"Primavera",ic:"🌸",ty:["grass","fairy","bug"],txt:"¡Ha llegado la primavera! Flores en el prado y pétalos de cerezo por el aire."},
  ver:{n:"Verano",ic:"☀️",ty:["water","fire","electric"],txt:"¡Ha llegado el verano! Sol fuerte de día y luciérnagas por la noche."},
  oto:{n:"Otoño",ic:"🍂",ty:["ghost","dark","ground"],txt:"¡Ha llegado el otoño! Árboles de colores y hojas secas volando."},
  inv:{n:"Invierno",ic:"❄️",ty:["ice","steel","psychic"],txt:"¡Ha llegado el invierno! Escarcha en el prado (y en diciembre, nieve)."}};
const seaNow=()=>{try{return(window.WXENV&&window.WXENV.sea)||rwSeason()}catch(e){return "pri"}};
const SEA_TYN={grass:"Planta",fairy:"Hada",bug:"Bicho",water:"Agua",fire:"Fuego",electric:"Eléctrico",ghost:"Fantasma",dark:"Siniestro",ground:"Tierra",ice:"Hielo",steel:"Acero",psychic:"Psíquico"};
const seaTyTxt=k=>SEA_I[k].ty.map(t=>SEA_TYN[t]||t).join(", ");
// Exploración: con un 30 % de probabilidad, el Pokémon salvaje es de un tipo de la estación (misma rareza)
{const _w=wildPick;wildPick=function(r){const p=_w.apply(this,arguments);try{if(!(typeof XGSW!=="undefined"&&XGSW)||!EX.M||EX.M.base==="c")return p;const si=SEA_I[seaNow()];
  if(si&&p&&!si.ty.includes(p[1])&&Math.random()<.3){const pool=P.filter(q=>q&&q[2]===r&&si.ty.includes(q[1])&&v8Base(q));if(pool.length)return pool[Math.floor(Math.random()*pool.length)]}}catch(e){}return p}}
// aviso al empezar cada estación (una vez), y la estación en el diario
setInterval(()=>{try{if(typeof S==="undefined"||!S||!S.owned)return;const k=seaNow(),y=v8Mad().y,id=k+(k==="inv"&&v8Mad().m<=2?y-1:y);if(S.seaSeen===id)return;const first=!S.seaSeen;S.seaSeen=id;save();
  const si=SEA_I[k];toast(si.ic+" "+si.txt+" En la Exploración salen más Pokémon de tipo "+seaTyTxt(k)+".");if(!first)diaryAdd(si.ic,"Empieza "+(k==="pri"?"la ":"el ")+si.n.toLowerCase()+" en el pueblo",null,0,"o")}catch(e){}},5000);
// la estación junto al clima en Ajustes
setInterval(()=>{try{const l=$("wxOpt");if(!l)return;let e=$("seaTxt");const k=seaNow(),si=SEA_I[k],h=si.ic+" Estación: <b>"+si.n+"</b> · en la Exploración salen más Pokémon de tipo "+seaTyTxt(k);
  if(!e){e=document.createElement("small");e.id="seaTxt";e.className="mut";e.style.display="block";l.after(e)}if(e._h!==h){e._h=h;e.innerHTML=h}}catch(e){}},3000);

// ================= POKÉDEX: CÓMO CONSEGUIR LOS QUE FALTAN (8.3) =================
// Las casillas de los que te faltan muestran su silueta y su nombre; al pasar el ratón, una pista de dónde conseguirlo.
let DEXPRE=null;
function dexHow(p){try{const n=p[0],r=p[2];
  if(typeof isSup==="function"&&isSup(n))return "forma suprema: no sale en el gacha. Lleva a "+SUP[n]+" a un combate y transfórmalo con un Cristal Supremo (la primera vez la desbloqueas), o fabrícala en el Taller de repetidos si tienes a "+SUP[n]+". Los cristales salen en la Torre Batalla, las incursiones, el torneo, el pase de temporada y la tienda";
  if(/^Mega-|Gigamax/.test(n))return "sale en el gacha, en las tiradas "+(r==="L"?"de legendario (★★★★★":"épicas (★★★")+"; las súper tiradas dan más). "+(/^Mega-/.test(n)&&tlrIsMega(p)?"También puedes fabricarla en el Taller de repetidos (si tienes a "+megaBase(n)+"). ":"")+"Después, pon a "+megaBase(n)+" en tu equipo y "+(/Gigamax/.test(n)?"pulsa «🔴 Gigamax»":"pulsa «🧬 Megaevolucionar»")+" en combate";
  if(r==="M")return "Pokémon singular: búscalo en eventos y en el gacha";
  if(!DEXPRE){DEXPRE={};try{P.forEach(q=>EVO(q[0]).forEach(e=>{if(e&&e[0]&&!DEXPRE[e[0]])DEXPRE[e[0]]=q[0]}))}catch(e){}}
  const pre=DEXPRE[n],ev=pre?" · o haz evolucionar a "+pre:"";const tl=typeof TLR_COST!=="undefined"&&TLR_COST[r]&&v8Base(p)?" · o fabrícalo en el Taller de repetidos":"";
  return (r==="L"?"legendario: sale en el gacha":"sale en el gacha y en la Exploración")+ev+tl}catch(e){return ""}}

// ================= INVITAR AL BINGO POR EL CHAT (8.4.7) =================
// En el chat (✉️): «🎱 Invitar al Bingo» invita a la próxima partida de la sala que tienes elegida. La invitación caduca
// cuando se cierra la venta de cartones de esa partida; al aceptarla se abre esa sala del Bingo.
const bngInvRound=()=>{const now=bngNow(),R=Math.floor(now/BNG.PER);return now-R*BNG.PER<BNG.LOB?R:R+1};
const bngHora=t=>new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
{const _p=chInvPanel;chInvPanel=function(){const r=_p.apply(this,arguments);try{const p=$("chInv");if(p&&!p.hidden&&!p.querySelector('[data-civ="bingo"]')){const o=bngSt(),S2=BNG_S[o.s],R=bngInvRound();
  p.insertAdjacentHTML("beforeend",'<button type="button" data-civ="bingo">🎱 Invitar al Bingo <small>'+(o.pc?'🔒 ':'')+S2.ic+' '+S2.n+(o.pc?' privada':'')+' · partida de las '+bngHora(R*BNG.PER+BNG.LOB)+'</small></button>')}}catch(e){}return r}}
{const _s=chSendInv;chSendInv=async function(k){if(k!=="bingo")return _s.apply(this,arguments);
  const me=chMe();if(!me||!window.FB||!window.FB.chSend)return;const key=chKey();if(!key)return;
  if(Date.now()-CH.last<CH_WAIT){chFlash("Espera un momento antes de enviar otra invitación.");return}
  const o=bngSt(),R=bngInvRound(),inv={k:"bingo",s:bngK(),r:R,exp:R*BNG.PER+BNG.LOB};
  // (9.48) el código de una sala privada no se publica en el chat general: solo por privado o en el del gremio
  if(o.pc&&key==="global"){chFlash("🔒 Es una sala privada: invita por mensaje privado o en el chat del gremio, que en el general lo vería todo el mundo.");return}
  CH.last=Date.now();
  const d={u:me,n:pvClean(pvNick()).slice(0,30),cr:typeof myCrown==="function"?myCrown():0,tr:trEnc(myLook()),g:GS.doc&&GS.doc.tag?String(GS.doc.tag).slice(0,4):"",t:"",inv:inv,at:Date.now()};
  const [tp,id]=key==="global"?["global","global"]:key.split(":");
  try{await window.FB.chSend(tp,id,d);snd("pop");toast("🎱 ¡Invitación al Bingo enviada! La partida empieza a las "+bngHora(inv.exp)+".")}catch(e){chFlash("No se ha podido enviar la invitación.")}}}
{const _h=chInvHTML;chInvHTML=function(m,mine){const v=m.inv||{};if(v.k!=="bingo")return _h.apply(this,arguments);
  const S2=bngSS(v.s)||BNG_S.b,left=(v.exp||0)-bngNow(),no=S.invNo&&S.invNo[m.id],ok=S.invOk&&S.invOk[m.id];let st="";
  if(mine)st='<small class="chinvst">Tu invitación'+(left>0?' · la venta se cierra en '+Math.max(1,Math.ceil(left/6e4))+' min':' · caducada')+'</small>';
  else if(left<=0)st='<small class="chinvst">⌛ Esa partida ya ha empezado</small>';
  else if(no)st='<small class="chinvst">❌ La has rechazado</small>';
  else if(ok)st='<small class="chinvst">✅ Aceptada</small>';
  else st='<div class="chinvb"><button class="red mini" data-cia="'+esc(m.id)+'">¡Voy!</button><button class="alt mini" data-cin="'+esc(m.id)+'">No, gracias</button></div>';
  const pc=BNG_CODE.test(bngPCd(v.s))?bngPCd(v.s):"";
  return '<div class="chinv chinv-bingo"><span class="chinvi">🎱</span><div><div>Invitación al <b>Bingo</b> · '+S2.ic+' '+esc(S2.n)+(pc?' · 🔒 sala privada <code>'+pc+'</code>':'')+'</div><small>Partida de las '+bngHora(v.exp||0)+' · cartón a '+fmt(S2.p)+' 🎟️</small>'+st+'</div></div>'}}
{const _a=chInvAccept;chInvAccept=async function(id){const m=chFindMsg(id);if(!m||!m.inv||m.inv.k!=="bingo")return _a.apply(this,arguments);
  const v=m.inv;if((v.exp||0)<bngNow()){toast("Esa partida ya ha empezado. ¡Puedes apuntarte a la siguiente!")}
  S.invOk=S.invOk||{};S.invOk[id]=1;if(bngSS(v.s)){const o=bngSt(),pc=bngPCd(v.s);o.s=bngSK(v.s);o.pc=BNG_CODE.test(pc)?pc:"";if(o.pc)o.pvs=[o.pc].concat((o.pvs||[]).filter(x=>x!==o.pc)).slice(0,4);BG.last="";bngWatch()}save();chRender(true);try{chToggle(false)}catch(e){}BG.sig="";hubOpen("cas","bngP");snd("ui")}}
// botón en el Bingo para abrir las invitaciones del chat
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bngInv");if(!b)return;try{chToggle(true);CH.inv=true;CH.emo=false;CH.pick=false;chPanels()}catch(x){toast("Abre el chat para invitar a tus amigos.")}});

// ================= EXPLORACIÓN: GESTOS ENTRE JUGADORES Y PAREJA (8.6) =================
// Pulsando A delante de otro jugador (menú de p_coop.js) se le puede dar un toque, chocar los cinco, abrazar o bailar
// (le sale en pantalla) y pedirle ser tu pareja. Cada uno solo puede tener una pareja. Juntos en el mismo mapa: ❤️ encima,
// +20 % de experiencia en los combates de la Exploración y un regalo al día la primera vez que os veis.
// Los avisos viajan por la sala del mapa (presencia de XO); la pareja se guarda en Firestore: pareja/{uid} = {p: su pareja}.
const XG_GS=[["tk","👉","Dar un toque","te ha dado un toque"],["hi","🙌","Chocar los cinco","quiere chocar los cinco contigo"],["hug","🫂","Abrazo","te ha dado un abrazo"],["dn","💃","Bailar","se ha puesto a bailar contigo"]];
const XOX={g:null,pq:null,pa:null},XOSEEN={};
function parSt(){S.par=S.par&&typeof S.par==="object"?S.par:{};return S.par}
const parOf=()=>{const s=parSt();return s.p||""};
const parWith=()=>{const p=parOf();return p&&XO.peers&&XO.peers[p]?XO.peers[p]:null};
// los campos extra van junto a la posición que ya publica p_coop.js
function xoxSend(k,v){XOX[k]=v;XO.lastJ="";setTimeout(()=>{if(XOX[k]===v){XOX[k]=null;XO.lastJ=""}},60000)}
setInterval(()=>{try{const r=XO.room;if(!r||r.__px)return;const f=r.presence.bind(r);r.presence=p=>f(p&&p.gone?p:Object.assign({},p,{xg:XOX.g,pq:XOX.pq,pa:XOX.pa}));r.__px=1;XO.lastJ=""}catch(e){}},300);
// gestos
function xoGesture(o,k){const g=XG_GS.find(x=>x[0]===k);if(!g)return;const now=Date.now();if(now-(XOX.gT||0)<2500){toast("Espera un momento.");return}XOX.gT=now;
  xoxSend("g",{to:o.id,k,at:now});xoEmote(g[1]);
  if(k==="hi"){XOX.hiTo=o.id;XOX.hiAt=now;if(XOX.hiFrom===o.id&&now-(XOX.hiFromAt||0)<6000)xoHigh5(o)}
  toast(g[1]+" "+(k==="tk"?"Le has dado un toque a ":k==="hi"?"Le ofreces chocar los cinco a ":k==="hug"?"Le has dado un abrazo a ":"Bailas con ")+o.n)}
function xoHigh5(o){XOX.hiTo=null;XOX.hiFrom=null;snd("win");toast("🙌 ¡Choque de cinco perfecto con "+o.n+"!");try{burst("✨",{x:innerWidth/2,y:innerHeight/2},14,120,22)}catch(e){}}
// lo que nos llega de los demás jugadores del mapa
{const _xp=xoPeers;xoPeers=function(peers){const r=_xp.apply(this,arguments);try{const me=xoUid();if(!me)return r;
  (peers||[]).forEach(p=>{if(p.isMe||!p.presence)return;const q=p.presence,nm=pvClean(q.n||"Jugador"),key=p.peer;
    const fresh=(v,t)=>v&&v.to===me&&+v.at>Date.now()-60000&&XOSEEN[key+t]!==+v.at;
    if(fresh(q.xg,"g")){XOSEEN[key+"g"]=+q.xg.at;const g=XG_GS.find(x=>x[0]===q.xg.k);if(g){snd("pop");toast(g[1]+" "+nm+" "+g[3]);
      if(g[0]==="hi"){XOX.hiFrom=key;XOX.hiFromAt=Date.now();if(XOX.hiTo===key&&Date.now()-(XOX.hiAt||0)<6000)xoHigh5({id:key,n:nm})}}}
    if(fresh(q.pq,"q")){XOSEEN[key+"q"]=+q.pq.at;parAsk(key,nm)}
    if(fresh(q.pa,"a")){XOSEEN[key+"a"]=+q.pa.at;parAnswer(key,nm,!!q.pa.ok,q.pa.why||"")}});
  parTogether()}catch(e){}return r}}
// ---- pareja: pedir, responder, confirmar ----
// ventana en pantalla para quien pide (si la otra persona ya tiene pareja no se le envía nada)
function parInfo(ic,tt,txt){let m=$("parM");if(m)m.remove();m=document.createElement("div");m.id="parM";m.className="bngmon";m.setAttribute("role","dialog");
  m.innerHTML='<div class="bngmonw parw"><div class="parhe">'+ic+'</div><b>'+tt+'</b><small>'+txt+'</small><div class="parbt"><button class="red" data-pok="1">Entendido</button></div></div>';
  document.body.appendChild(m);m.onclick=e=>{if(e.target===m||e.target.closest("[data-pok]"))m.remove()};snd("miss")}
const parBusyInfo=nm=>parInfo("💔",esc(nm)+" ya tiene pareja","No se ha enviado la solicitud: cada jugador solo puede tener una pareja. Si algún día se queda sin pareja, podrás pedírselo.");
async function parAskSend(o){const s=parSt();if(s.p){toast(s.p===o.id?"💞 "+o.n+" ya es tu pareja.":"Ya tienes pareja ("+(s.n||"")+"). Termínala antes en Social › 💞 Pareja.");return}
  if(!window.FB||!window.FB.parSet){toast("Inicia sesión con tu cuenta para tener pareja.");return}
  if(s.req&&s.req.u===o.id&&Date.now()-s.req.at<30000){toast("Ya le has enviado la solicitud. Espera su respuesta.");return}
  // ¿ya tiene pareja? (de verdad: las dos partes apuntadas la una a la otra). Si es así, no se le envía nada
  try{const d=await window.FB.parGet(o.id);if(d&&d.p&&d.p!==xoUid()){const e=await window.FB.parGet(d.p);if(e&&e.p===o.id){parBusyInfo(o.n);return}}}catch(e){}
  s.req={u:o.id,n:o.n,at:Date.now()};save();xoxSend("pq",{to:o.id,at:Date.now()});snd("ui");toast("💞 Solicitud de pareja enviada a "+o.n+". ¡Espera su respuesta!")}
function parAsk(from,nm){const s=parSt();if(s.p){xoxSend("pa",{to:from,at:Date.now(),ok:0,why:"ocupado"});return}
  let m=$("parM");if(m)m.remove();m=document.createElement("div");m.id="parM";m.className="bngmon";m.setAttribute("role","dialog");
  m.innerHTML='<div class="bngmonw parw"><div class="parhe">💞</div><b>¡'+esc(nm)+' quiere ser tu pareja!</b><small>Solo se puede tener una pareja a la vez.</small>'+
    '<ul class="parben"><li>❤️ Os veréis con un corazón en la Exploración</li><li>⭐ +20 % de experiencia en los combates cuando estéis en el mismo mapa</li><li>🎁 Un regalo para cada uno la primera vez que os veáis cada día</li><li>📅 Contaréis los días juntos (a los 7: título «💞 Inseparables»)</li></ul>'+
    '<div class="parbt"><button class="red" data-par="1">💞 Aceptar</button><button class="alt" data-par="0">No, gracias</button></div></div>';
  document.body.appendChild(m);snd("lvl");const tm=setTimeout(()=>{if(m.isConnected){m.remove();xoxSend("pa",{to:from,at:Date.now(),ok:0,why:"tiempo"})}},60000);
  m.addEventListener("click",async e=>{const b=e.target.closest("[data-par]");if(!b)return;clearTimeout(tm);m.remove();
    if(b.dataset.par!=="1"){xoxSend("pa",{to:from,at:Date.now(),ok:0});return}
    try{await window.FB.parSet(from,nm)}catch(x){toast("No se ha podido guardar la pareja. Inténtalo de nuevo.");return}
    Object.assign(parSt(),{p:from,n:nm,since:Date.now(),days:0,gd:"",dm:""});delete parSt().req;save();xoxSend("pa",{to:from,at:Date.now(),ok:1});
    snd("win");toast("💞 ¡Ahora "+nm+" y tú sois pareja!");diaryAdd("💞","¡"+nm+" y tú sois pareja de exploración!",null,0,"o")})}
async function parAnswer(from,nm,ok,why){const s=parSt();if(!s.req||s.req.u!==from)return;
  if(!ok){delete s.req;save();if(why==="ocupado")parBusyInfo(nm);else toast(why==="tiempo"?"⌛ "+nm+" no ha respondido a tiempo.":"💔 "+nm+" ha rechazado la solicitud.");return}
  await parFinish(from,nm)}
async function parFinish(from,nm){const s=parSt();try{await window.FB.parSet(from,nm)}catch(e){toast("No se ha podido guardar la pareja.");return}
  Object.assign(s,{p:from,n:nm,since:Date.now(),days:0,gd:"",dm:"",conf:1});delete s.req;save();snd("win");toast("💞 ¡"+nm+" ha aceptado! Ahora sois pareja.");
  diaryAdd("💞","¡"+nm+" y tú sois pareja de exploración!",null,0,"o");try{if(nxOpen("parP"))parUI()}catch(e){}}
async function parBreak(){const s=parSt();if(!s.p)return;if(!await askOk("¿Seguro que quieres terminar la pareja con "+(s.n||"tu pareja")+"?"))return;
  try{await window.FB.parDel()}catch(e){}S.par={};save();toast("💔 Habéis dejado de ser pareja.");parUI()}
// comprobar al entrar (y cada 10 min) que la pareja sigue en pie, y terminar una solicitud que se aceptó sin estar conectados
async function parCheck(){try{const F=window.FB;if(!F||!F.parGet||!xoUid())return;const s=parSt(),me=xoUid();
  if(s.p){const d=await F.parGet(s.p);if(d&&d.p===me&&!s.conf){s.conf=1;save()}
    // (quien acepta espera hasta 24 h a que quien lo pidió confirme; una vez confirmada, si una parte se borra, se acabó)
    if(!d||d.p!==me){const mine=await F.parGet(me);if(!s.conf&&mine&&mine.p===s.p&&d==null&&Date.now()-(s.since||0)<864e5)return;
      if(mine&&mine.p===s.p)await F.parDel().catch(()=>{});const nm=s.n||"Tu pareja";S.par={};save();toast("💔 "+nm+" ha terminado la pareja.")}}
  else if(s.req&&Date.now()-s.req.at<864e5){const d=await F.parGet(s.req.u);if(d&&d.p===me)await parFinish(s.req.u,s.req.n)}}catch(e){}}
setTimeout(parCheck,20000);setInterval(parCheck,600000);
// juntos en el mismo mapa: regalo diario y días juntos
function parTogether(){const o=parWith();if(!o)return;const s=parSt(),d=v8Day();if(s.dm===d)return;s.dm=d;s.days=(s.days|0)+1;
  const rw={t:v8Tk(1,300000),it:{cand:1,ub:3}};v8Main(()=>grant(rw));save();snd("lvl");toast("💞 ¡Te has encontrado con "+o.n+"! Regalo de pareja: "+rwTxt(rw)+" · "+s.days+(s.days===1?" día":" días")+" juntos");
  if(s.days===7)diaryAdd("💞","¡7 días juntos con "+(s.n||o.n)+"! Título «💞 Inseparables»",null,0,"o")}
TITLES.push(["par7","💞 Inseparables",()=>((S.par&&S.par.days)|0)>=7||((S.parBest|0)>=7)]);
// +20 % de experiencia en la Exploración con la pareja en el mismo mapa
{const _gx=gainXp;gainXp=function(p,amt){try{if(typeof XGSW!=="undefined"&&XGSW&&parWith())amt=Math.round(amt*1.2)}catch(e){}return _gx.call(this,p,amt)}}
// el menú al pulsar A delante de otro jugador: gestos y pareja
{const _xpan=xoPanel;xoPanel=function(o){const r=_xpan.apply(this,arguments);try{if(!o||!XO.panel)return r;const d=XO.panel,isP=parOf()===o.id;
  const box=document.createElement("div");box.className="xogs";box.innerHTML='<div class="xogr">'+XG_GS.map(g=>'<button type="button" data-xog2="'+g[0]+'" title="'+g[2]+'">'+g[1]+'<small>'+g[2]+'</small></button>').join("")+'</div>'+
    (isP?'<div class="xopar on">💞 Es tu pareja · '+((parSt().days|0))+' días juntos</div>':'<button type="button" class="xopar" data-xopq="1">💞 Pedir ser pareja</button>');
  const ref=d.querySelector(".xoemo");ref?ref.after(box):d.prepend(box);
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();if(b.dataset.xog2)xoGesture(o,b.dataset.xog2);else if(b.dataset.xopq)parAskSend(o);xoClose()})}catch(e){}return r}}
// ❤️ encima de tu pareja y aviso de la ventaja
{const _d=exDraw;exDraw=function(ts){const r=_d.apply(this,arguments);try{const o=parWith();if(!o||EX.title||!EX.cv||!EX.cam)return r;const g=EX.cv.getContext("2d");g.setTransform(EXS,0,0,EXS,0,0);
  const cx=Math.round(EX.cam[0]*2)/2,cy=Math.round(EX.cam[1]*2)/2,x=(o.dx!=null?o.dx:o.x)*EXTL-cx+16,y=(o.dy!=null?o.dy:o.y)*EXTL-cy-14+Math.sin(ts/300)*1.2;
  g.save();g.font="9px serif";g.textAlign="center";g.textBaseline="middle";g.fillText("❤️",x,y);g.restore()}catch(e){}return r}}
setInterval(()=>{try{const sc=document.querySelector("#explPB .exscr")||document.querySelector(".exwrap .exscr");if(!sc)return;let b=sc.querySelector(".parbad");const o=parWith();
  if(!o||EX.title){if(b)b.remove();return}if(!b){b=document.createElement("div");b.className="parbad";sc.appendChild(b)}const t="💞 Con "+o.n+": +20 % EXP";if(b.textContent!==t)b.textContent=t}catch(e){}},1000);
// panel en Social
function parUI(){const b=$("parPB");if(!b)return;const s=parSt();
  if(!xoUid()){b.innerHTML='<p class="mut">Inicia sesión con tu cuenta para tener pareja.</p>';return}
  b.innerHTML=(s.p?'<div class="parcard"><div class="parhe">💞</div><div><b>Tu pareja: '+esc(s.n||"")+'</b><small>Desde el '+new Date(s.since||Date.now()).toLocaleDateString("es-ES",{day:"numeric",month:"long"})+' · <b>'+(s.days|0)+'</b> '+((s.days|0)===1?"día":"días")+' juntos'+(parWith()?' · 🟢 ¡en tu mismo mapa ahora!':'')+'</small></div><button class="alt mini" id="parBrk">Terminar pareja</button></div>'
      :'<div class="parcard"><div class="parhe">🤍</div><div><b>Aún no tienes pareja</b><small>En la Exploración, ponte delante de otro jugador, pulsa A y elige «💞 Pedir ser pareja».'+(s.req&&Date.now()-s.req.at<864e5?' Esperando la respuesta de '+esc(s.req.n||"")+'…':'')+'</small></div></div>')+
    '<h3>Ventajas de tener pareja</h3><ul class="parben"><li>❤️ Os veis con un corazón encima en la Exploración</li><li>⭐ +20 % de experiencia en los combates de la Exploración cuando estáis en el mismo mapa</li><li>🎁 Un regalo para cada uno (tickets, 1 Caramelo Raro y 3 Ultra Balls) la primera vez que os veis cada día</li><li>📅 Días juntos: a los 7, el título «💞 Inseparables»</li></ul>'+
    '<h3>Gestos</h3><p class="mut">Con cualquier jugador de la Exploración: ponte delante, pulsa A y elige 👉 Dar un toque, 🙌 Chocar los cinco, 🫂 Abrazo o 💃 Bailar. ¡Si los dos chocáis los cinco a la vez, choque perfecto!</p>';
  const x=$("parBrk");if(x)x.onclick=parBreak}
v8Tab("soc","parP","💞 Pareja","💞 Pareja de exploración","Forma pareja con otro jugador de la Exploración: juntos ganáis más experiencia, os hacéis un regalo al día y contáis los días juntos.",()=>{parUI();parCheck()});

// ================= NO MOLESTAR DURANTE UN MINIJUEGO (8.6.4) =================
// Mientras juegas una partida de minijuego (desde «Jugar» hasta que acaba) no salen ventanas que no has pedido: versión
// nueva, invitaciones y solicitudes (retos, amistad, gremio…), avisos de eventos, novedades ni el Pokémon sorpresa del
// Bingo. Esperan y salen al terminar (con un pequeño margen para ver tu puntuación).
const MGPLAY={on:false,end:0,verH:null,mon:[]};
{const _ps=mgPlayStart;mgPlayStart=function(){MGPLAY.on=true;return _ps.apply(this,arguments)}}
{const _e=mgEnd;mgEnd=function(){MGPLAY.on=false;MGPLAY.end=Date.now();return _e.apply(this,arguments)}}
{const _c=mgClose;mgClose=function(){MGPLAY.on=false;MGPLAY.end=Date.now();return _c.apply(this,arguments)}}
function mgPlaying(){if(MGPLAY.on){const m=document.getElementById("mgM");if(!m||m.hidden)MGPLAY.on=false}return MGPLAY.on||Date.now()-MGPLAY.end<2500}
{const _pb=popBusy;popBusy=function(){return _pb.apply(this,arguments)||mgPlaying()}}
{const _rb=rqBusy;rqBusy=function(){return _rb.apply(this,arguments)||mgPlaying()}}
{const _va=verAsk;verAsk=function(h){if(mgPlaying()){MGPLAY.verH=h==null?"":h;return}return _va.apply(this,arguments)}}
{const _ms=bngMonShow;bngMonShow=function(n,sh){if(mgPlaying()){MGPLAY.mon.push([n,sh]);return}return _ms.apply(this,arguments)}}
setInterval(()=>{try{if(mgPlaying())return;if(MGPLAY.verH!=null){const h=MGPLAY.verH;MGPLAY.verH=null;verAsk(h)}
  if(MGPLAY.mon.length){const x=MGPLAY.mon.shift();bngMonShow(x[0],x[1])}}catch(e){}},1000);

// ================= MINIJUEGOS: PUNTUACIÓN MÁXIMA EN LA INFORMACIÓN DE CADA JUEGO =================
// (calculada con las reglas de cada juego; si cambia la puntuación de un juego, cambia también aquí)
const MGMAX={
 who:'Puntuación máxima: <b>2.900</b>, igual en todas las partidas: acertar las 10 al instante y con la racha completa.',
 mem:'Puntuación máxima: <b>1.280</b>, menos 8 por cada segundo que tardes. Es encontrar cada pareja al primer intento, así que hace falta algo de suerte. Lo mínimo que se gana es 100.',
 dig:'Puntuación máxima: <b>136</b>, igual en todas las partidas: todas traen 2 Dugtrio y 1 Voltorb por cada 7 topos. Para llegar, acierta todos sin tocar ningún Voltorb.',
 fish:'Puntuación máxima: <b>1.080</b>, pero depende de la suerte: sería que picaran 8 Lapras o Gyarados y reaccionar al instante (135 cada uno). Lo normal es que piquen sobre todo comunes, que dan como mucho 15.',
 thr:'Puntuación máxima: <b>1.360</b>, igual en todas las partidas: 10 Excelentes seguidos.',
 run:'<b>Sin límite</b>: la carrera sigue hasta que chocas, así que cuanto más aguantes, más puntos.',
 exc:'<b>Sin máximo fijo</b>: depende de los tesoros que te toquen (hasta 4 por pared). El mejor caso, 4 fósiles, da <b>1.200</b>, más el bonus de estabilidad si lo desentierras todo: 3 puntos por cada % de estabilidad que te quede.',
 wgt:'<b>Sin límite</b>: se juega hasta el primer fallo, así que cuantas más aciertes seguidas, más puntos.',
 fos:'<b>Sin máximo fijo</b>: cada pared trae 1 fósil y 2 tesoros pequeños, y depende de cuáles te toquen. El mejor caso (Ámbar Viejo y 2 Huesos Raros) da <b>740</b>, más el bonus de estabilidad si lo desentierras todo: 3 puntos por cada % de estabilidad que te quede.',
 puz:'Puntuación máxima: <b>40 por pieza</b> (con 100 piezas, <b>4.000</b>), terminando rápido y con el mínimo de cambios.',
 jig:'Puntuación máxima: <b>50 por pieza</b> terminando rápido (con 100 piezas, 5.000; con 1.024, 51.200), y un 50 % más sin fondo de ayuda: hasta <b>76.800</b>.',
 hl:'<b>Sin límite</b>: se juega hasta el primer fallo, así que cuantas más aciertes seguidas, más puntos.',
 ekn:'<b>Sin máximo fijo</b>: tienes 2 minutos; cada baya da 10 y cada dorada 40 (sale una cada 6 bayas y desaparece a los 7 segundos). Cuanto más rápido comas sin chocar, más puntos.',
 bay:'<b>Sin máximo fijo</b>: depende de las bayas que caigan en el minuto de partida (de 10 a 20 puntos, la dorada 50) y de tu multiplicador (hasta ×5). Si pierdes las 3 vidas, se acaba antes.',
 pdg:'<b>Sin máximo fijo</b>: tienes 90 segundos y depende de cuántos aros dorados salgan. Lo máximo por aro son 105 (dorado, por el centro y con ×3), y cada vida que te quede al final suma 50 (hasta 150).',
 cue:'Puntuación máxima: <b>2.400</b>: encontrar los 8 Pokémon al instante (300 cada uno). Cada segundo que tardes resta 10, y cada error, 2 segundos.'};
{const _mh=mgHow;mgHow=function(id){const h=_mh(id),m=MGMAX[id];if(!m)return h;const li='<li class="mgmax">🏆 '+m+'</li>';return h?h.replace(/<\/ul><\/details>$/,li+'</ul></details>'):'<details class="mghow" open><summary>🏆 Cómo conseguir más puntos</summary><ul>'+li+'</ul></details>'}}

// ================= MINIJUEGOS: LAS TECLAS DEL JUEGO BASE NO HACEN NADA CON UN MINIJUEGO ABIERTO =================
// Las teclas (o botones del ratón) de la Poké Ball y las teclas 1-6 de las mejoras del pueblo seguían funcionando
// detrás del minijuego: si coincidían con las del juego (flechas, WASD…), se tocaba la Poké Ball o se compraban
// mejoras sin querer. Con la ventana del minijuego abierta, esos clics no llegan; el minijuego recibe las teclas igual.
const mgWinOpen=()=>{const m=document.getElementById("mgM");return !!(m&&!m.hidden)};
window.addEventListener("click",e=>{if(!mgWinOpen())return;const t=e.target;
  if(t&&t.closest&&t.closest("#train,#bcl,#shop [id^='bg']")){e.preventDefault();e.stopImmediatePropagation()}},true);

// (9.19) Bingo a pantalla completa: la sala ocupa toda la pantalla (y el navegador pasa a pantalla completa si puede)
function bngFs(on){const B=document.body,was=B.classList.contains("bngfs");if(on==null)on=!was;if(on===was)return;B.classList.toggle("bngfs",on);
  try{const d=document,el=d.documentElement;if(on){if(!d.fullscreenElement&&!d.webkitFullscreenElement){const r=(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);if(r&&r.catch)r.catch(()=>{})}BG.fsNat=1}
    else if(BG.fsNat&&(d.fullscreenElement||d.webkitFullscreenElement)){BG.fsNat=0;(d.exitFullscreen||d.webkitExitFullscreen).call(d)}}catch(e){}
  BG.sig="";try{bngUI(true)}catch(e){}const p=$("bngP");if(p)p.scrollTop=0}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bngFs");if(!b)return;snd("ui");bngFs()});
["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,()=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement&&BG.fsNat){BG.fsNat=0;bngFs(false)}}));
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const pm=document.querySelector("#bngWinM,#bngMonM");if(pm){e.stopImmediatePropagation();e.preventDefault();pm.remove();return}if(document.body.classList.contains("bngfs")){e.stopImmediatePropagation();e.preventDefault();bngFs(false)}},true);
setInterval(()=>{if(document.body.classList.contains("bngfs")&&!nxOpen("bngP"))bngFs(false)},700);

// ================= CHAT TEMPORAL DE LA PARTIDA DEL BINGO (9.31) =================
// Debajo de la sala, fijo abajo mientras bajas: los mensajes son de la partida que se está jugando en la sala que miras
// y desaparecen cuando empieza la siguiente. Leen y escriben todos los que miran la sala (también los espectadores).
// Firestore: bingo/{sala_ronda}/ch/{m} = {u, n, t (80 letras), at}. Las reglas no dejan escribir pasada la partida.
const BCH={id:"",un:null,l:[],pend:[],last:0,lastT:"",seen:{},err:0};
// (9.33) las 8 primeras se ven siempre; el resto, con «➕ Más»
const BCH_Q=["¡Hola a todos! 👋","¡Suerte a todos! 🍀","¡Una para Línea! 🙋","¡Una para Bingo! 😱","¡Casi! 😭","¡Enhorabuena! 🎉","¡Vamos! 🔥","GG 👏",
  "¡Qué nervios! 😬","¡No me sale ninguno! 😩","¡Esta es la mía! 😎","¡Bea, saca el mío! 🙏","¡Qué suerte tienes! 😮","¡Jajaja! 😂","¡Gracias! 💜","¡Otra partida! 🔁","¡Hasta la próxima! 👋",
  // (9.46.2) muchos más
  "¡Me falta solo una! 🤞","¡Me faltan dos! ✌️","¿Alguien más va a una? 👀","¡Que salga ya! ⏳","¡Ya casi la tengo! 😤","¡Ese era el mío! 😫","¡Uf, por los pelos! 😅",
  "¡Por fin! 🙌","¡No me lo creo! 🤯","¡Esta vez sí! 🤩","¡Hoy es mi día! 🌟","¡Hoy no es mi día! 🌧️","¡Qué cartón más malo me ha tocado! 🙈","¡Esto está que arde! 🔥",
  "¡Venga, Bea, tú puedes! 📣","¡Bea, no me falles! 🥺","¡Que alguien me preste suerte! 🍀","¡Menuda potra tienes! 🍀","¡Bien jugado! 🤝","¡Qué partidaza! 🏆",
  "¿Cuántos cartones lleváis? 🎱","¡Yo llevo 4 cartones! 🃏","¡La racha es mía! 🔥","¡A por la siguiente! 💪","¡Voy a por más tickets! 🎟️","¡Me cambio de sala! 🚪",
  "¡Esta sala da suerte! ✨","¡Esta sala está gafada! 🐈‍⬛","¡Buenos días! ☀️","¡Buenas noches a todos! 🌙","¡Nos vemos en la próxima! 😉"],BCH_QN=8;
// (9.46.2) los más picantes, aparte (palabrotas suaves, sin insultar a nadie)
const BCH_QV=["¡Me cago en el bombo! 💩","¡Me cago en la leche! 🥛","¡Hostia, qué suerte! 😳","¡Hostias, que me falta una! 😱","¡Manda huevos! 🥚","¡La madre que me parió! 😤",
  "¡Qué cagada! 💩","¡Qué cojones! 😠","¡Esto está amañado, leches! 🤬","¡Me cago en todo lo que se menea! 🤬","¡A tomar por saco este cartón! 🗑️","¡Menuda potra, cabrito! 🐐","¡Mecachis en la mar! 🌊","¡Joroba, otra vez no! 😩"];
function bchOpen(){const o=bngSt();return o.chOpen==null?innerWidth>700:!!o.chOpen}
function bchBox(){const p=$("bngP");if(!p)return null;let c=$("bngCh");if(c)return c;
  c=document.createElement("div");c.id="bngCh";c.className="bngch";
  c.innerHTML='<button type="button" class="bngchh" id="bngChT"><b>💬 Chat de la partida</b><small>se borra al acabar</small><span class="bngchn" id="bngChN" hidden></span><i id="bngChA">▾</i></button>'+
    '<div class="bngchb"><div class="bngchl" id="bngChL" aria-live="polite"></div>'+
    '<div class="bngchq" id="bngChQ">'+BCH_Q.map((t,i)=>'<button type="button"'+(i>=BCH_QN?' class="bx"':'')+' data-bchq="'+esc(t)+'">'+esc(t)+'</button>').join("")+'<small class="bx bchqh">🌶️ Más picantes</small>'+BCH_QV.map(t=>'<button type="button" class="bx" data-bchq="'+esc(t)+'">'+esc(t)+'</button>').join("")+'<button type="button" class="bmore" data-bchmore="1">➕ Más</button></div>'+
    '<form class="bngchf" id="bngChF" autocomplete="off"><input id="bngChI" maxlength="80" placeholder="Escribe algo a la sala…" enterkeyhint="send"><button class="red mini" type="submit">Enviar</button></form>'+
    '<small class="mut bngchno" id="bngChNo" hidden>Inicia sesión con tu cuenta para escribir en el chat.</small></div>';
  p.appendChild(c);return c}
function bchMoreTxt(){const w=$("bngChQ"),b=w&&w.querySelector(".bmore");if(b)b.textContent=w.classList.contains("more")?"➖ Menos":"➕ Más"}
function bchCanWrite(){return !!(BCH.id&&v8Uid())}
function bchDraw(){const c=bchBox();if(!c)return;const on=bchOpen(),me=v8Uid(),now=Date.now();
  BCH.pend=BCH.pend.filter(q=>q.id===BCH.id&&now-q.at<20000&&!BCH.l.some(m=>m.u===q.u&&m.t===q.t&&m.at>=q.at-60000));
  const L=BCH.l.concat(BCH.pend).filter(m=>!(typeof chMuted==="function"&&chMuted(m.u)));
  c.classList.toggle("min",!on);c.hidden=!me;$("bngChA").textContent=on?"▾":"▴";
  const nu=on?0:L.filter(m=>m.u!==me&&m.at>(BCH.seen[BCH.id]||0)).length,nb=$("bngChN");nb.hidden=!nu;nb.textContent=nu>9?"9+":String(nu);
  if(on&&L.length)BCH.seen[BCH.id]=L[L.length-1].at;
  const box=$("bngChL"),atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<30;
  box.innerHTML=L.length?L.map(m=>'<div class="bngchm'+(m.u===me?' me':'')+(m.tmp?' tmp':'')+'"><b>'+esc(m.n||"Entrenador")+'</b> '+esc(m.t)+'</div>').join(""):'<p class="mut">Aún no hay mensajes en esta partida. ¡Saluda a la sala! 👋</p>';
  if(atEnd||BCH.mine)box.scrollTop=box.scrollHeight;BCH.mine=0;
  const w=bchCanWrite();$("bngChF").hidden=!w;$("bngChQ").hidden=!w;$("bngChNo").hidden=w}
// cambia de partida (o de sala): deja de escuchar la anterior y vacía el chat
function bchSync(){const F=window.FB;if(!F||!F.bchWatch||!v8Uid()||!nxOpen("bngP")){if(BCH.un){try{BCH.un()}catch(e){}BCH.un=null;BCH.id=""}return}
  const vk=bngK(),R=bngViewR(vk,bngNow()),id=bngId(vk,R);
  if(id!==BCH.id){if(BCH.un){try{BCH.un()}catch(e){}}BCH.id=id;BCH.l=[];BCH.un=F.bchWatch(id,L=>{if(!L||BCH.id!==id)return;BCH.l=L.sort((a,b)=>a.at-b.at);bchDraw()});
    Object.keys(BCH.seen).forEach(k=>{if(k!==id)delete BCH.seen[k]})}
  bchDraw()}
async function bchSend(t){const F=window.FB;t=typeof chClean==="function"?chClean(t):String(t||"").trim();t=t.slice(0,80);if(!t||!F||!F.bchSend)return false;if(typeof pddFake==="function"&&pddFake(t)){toast("Para compartir tu resultado del Pokémon del día, usa el botón «💬 Compartir en el chat» del propio juego.");return false}
  if(typeof MOD!=="undefined"&&typeof banActive==="function"&&banActive(MOD.ban)){toast("🔇 Estás silenciado en el chat.");return false}
  if(!bchCanWrite()){toast("Inicia sesión con tu cuenta para escribir en el chat.");return false}
  const now=Date.now();if(now-BCH.last<2500){toast("⏳ Espera un momento antes de escribir otra vez.");return false}
  if(t===BCH.lastT&&now-BCH.last<20000){toast("Ya has enviado ese mensaje.");return false}
  BCH.last=now;BCH.lastT=t;BCH.mine=1;const nk=v8Nick().slice(0,20),q={id:BCH.id,u:v8Uid(),n:nk,t,at:now,tmp:1};BCH.pend.push(q);bchDraw();
  try{await F.bchSend(BCH.id,nk,t);snd("click");return true}catch(e){BCH.pend=BCH.pend.filter(x=>x!==q);BCH.mine=1;bchDraw();toast("No se ha podido enviar el mensaje.");return false}}
document.addEventListener("submit",async e=>{if(e.target.id!=="bngChF")return;e.preventDefault();const i=$("bngChI"),v=i.value;i.value="";if(!await bchSend(v)&&!i.value)i.value=v});
document.addEventListener("click",e=>{const q=e.target.closest&&e.target.closest("[data-bchq]");if(q){bchSend(q.dataset.bchq);const w=$("bngChQ");if(w&&q.classList.contains("bx")){w.classList.remove("more");bchMoreTxt()}return}
  const mo=e.target.closest&&e.target.closest("[data-bchmore]");if(mo){const w=$("bngChQ");w.classList.toggle("more");bchMoreTxt();snd("ui");return}
  if(e.target.closest&&e.target.closest("#bngChT")){const o=bngSt();o.chOpen=bchOpen()?0:1;save();snd("ui");bchDraw();if(o.chOpen){const b=$("bngChL");if(b)b.scrollTop=b.scrollHeight}}});
// las teclas del chat no deben llegar a los atajos del juego
document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="bngChI"&&e.key!=="Escape")e.stopPropagation()},true);
setInterval(()=>{try{bchSync()}catch(e){}},1000);

// ================= RACHA DE VICTORIAS DEL BINGO (9.34) =================
// La lleva el servidor (_server/bingo.js): partidas seguidas en las que cantas el bingo ganador (o empatas en él), solo las de
// 2 jugadores o más. Con racha N, el premio da un 20 % más de tickets por cada victoria seguida anterior (hasta +200 %)
// y regalos extra al llegar a 3, 5 y 10. Si juegas una partida así y no ganas nada, vuelve a 0.
const BNG_RMAX=10,bngRMul=n=>n>0?1+.2*Math.min(BNG_RMAX,n-1):1;
const BNG_RHITO=[[3,{cand:2}],[5,{cand:2,mb:1}],[10,{cand:2,mb:1,crys:1}]];
const bngRExtra=n=>{let it={};BNG_RHITO.forEach(h=>{if(n>=h[0])it=h[1]});return it};
function bngRachaSet(rc){if(!rc||typeof rc.n!=="number")return;const o=bngSt(),old=o.rc||{n:0,m:0};o.rc={n:rc.n|0,m:rc.m|0};
  if(old.n>0&&o.rc.n===0)toast("💔 Se ha cortado tu racha de "+old.n+" victoria"+(old.n>1?"s":"")+" seguida"+(old.n>1?"s":"")+" en el Bingo.");
  if(o.rc.n!==old.n||o.rc.m!==old.m){save();try{bngUI(true)}catch(e){}}}
function bngRachaBox(){const o=bngSt(),rc=o.rc||{n:0,m:0},n=rc.n|0,nx=n+1,pct=Math.round((bngRMul(nx)-1)*100),ex=bngRExtra(nx);
  const hitos=BNG_RHITO.map(h=>'<span class="'+(n>=h[0]?'ok':'')+'"><b>'+h[0]+'</b>'+esc(bngItTxt(h[0]===3?{cand:2}:h[0]===5?{mb:1}:{crys:1}))+'</span>').join("");
  return '<div class="bngracha'+(n>=3?' hot':'')+'"><div class="bngrf">'+(n?'🔥':'🕯️')+'<b>'+n+'</b></div><div class="bngrt"><b>'+(n?'¡Racha de '+n+' victoria'+(n>1?'s':'')+' seguida'+(n>1?'s':'')+'!':'Racha de victorias')+'</b>'+
    '<small>Si cantas el bingo ganador en la próxima partida (o empatas en él): '+(pct?'<b>+'+pct+' % de tickets</b>':'empiezas la racha')+(bngItTxt(ex)?' y <b>'+esc(bngItTxt(ex))+'</b> extra':'')+'. Si juegas y no cantas el bingo, vuelve a 0 (aunque cantes la línea).'+(rc.m?' · Tu mejor racha: '+rc.m:'')+'</small>'+
    '<div class="bngrh">'+hitos+'<span class="mut">Solo cuentan las partidas con 2 jugadores o más en salas públicas (las privadas 🔒 no la suben ni la rompen)</span></div></div></div>'}
// la racha al abrir la sala y al terminar cada partida en la que has jugado (el servidor la resuelve)
BG.rv={};
function bngRachaVer(s,r){bngAct({op:"ver",s,r}).catch(()=>{})}
setInterval(()=>{try{if(!v8Uid()||typeof S==="undefined"||!S)return;const o=bngSt(),now=bngNow();
  if(nxOpen("bngP")&&!BG.rv0){BG.rv0=1;bngRachaVer(o.s,Math.floor(now/BNG.PER));return}
  for(const x of o.my){if(BG.rv[x.id])continue;const ph=bngPhase(x.s,x.r,now);if(ph.k==="fin"&&(BG.mine[x.id]||[]).length&&ph.d&&(ph.d.np|0)>=2){BG.rv[x.id]=1;setTimeout(()=>bngRachaVer(x.s,x.r),4000+Math.random()*3000);break}}}catch(e){}},2000);
