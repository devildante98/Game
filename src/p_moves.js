const BT={};"fire:grass,ice,bug,steel;water:fire,ground,rock;grass:water,ground,rock;electric:water,flying;ground:electric,fire,rock,poison,steel;psychic:fighting,poison;ghost:psychic,ghost;dark:psychic,ghost;fighting:normal,rock,dark,ice,steel;ice:grass,dragon,flying,ground;dragon:dragon;fairy:dragon,fighting,dark;bug:grass,psychic,dark;rock:fire,ice,flying,bug;steel:ice,rock,fairy;poison:grass,fairy;flying:grass,fighting,bug".split(";").forEach(s=>{const q=s.split(":");BT[q[0]]=q[1].split(",")});
// tabla de tipos oficial (con inmunidades): multiplicador del atacante contra cada tipo defensor
const TCH={};"normal:rock.5,ghost0,steel.5;fire:fire.5,water.5,grass2,ice2,bug2,rock.5,dragon.5,steel2;water:fire2,water.5,grass.5,ground2,rock2,dragon.5;electric:water2,electric.5,grass.5,ground0,flying2,dragon.5;grass:fire.5,water2,grass.5,poison.5,ground2,flying.5,bug.5,rock2,dragon.5,steel.5;ice:fire.5,water.5,grass2,ice.5,ground2,flying2,dragon2,steel.5;fighting:normal2,ice2,poison.5,flying.5,psychic.5,bug.5,rock2,ghost0,dark2,steel2,fairy.5;poison:grass2,poison.5,ground.5,rock.5,ghost.5,steel0,fairy2;ground:fire2,electric2,grass.5,poison2,flying0,bug.5,rock2,steel2;flying:electric.5,grass2,fighting2,bug2,rock.5,steel.5;psychic:fighting2,poison2,psychic.5,dark0,steel.5;bug:fire.5,grass2,fighting.5,poison.5,flying.5,psychic2,ghost.5,dark2,steel.5,fairy.5;rock:fire2,ice2,fighting.5,ground.5,flying2,bug2,steel.5;ghost:normal0,psychic2,ghost2,dark.5;dragon:dragon2,steel.5,fairy0;dark:fighting.5,psychic2,ghost2,dark.5,fairy.5;steel:fire.5,water.5,electric.5,ice2,rock2,steel.5,fairy2;fairy:fire.5,fighting2,poison.5,dragon2,dark2,steel.5".split(";").forEach(x=>{const q=x.split(":");TCH[q[0]]={};q[1].split(",").forEach(y=>{const m=y.match(/^([a-z]+)([\d.]+)$/);TCH[q[0]][m[1]]=+m[2]})});
const typeEff=(a,d)=>{const r=TCH[a];return r&&r[d]!=null?r[d]:1};
const adv=(a,d)=>typeEff(a,d)>1;
// segundo tipo de cada Pokémon (datos oficiales de PokeAPI); T1 corrige el tipo principal de algunas formas
const TT=__T2__;Object.keys(TT.T1).forEach(n=>{const p=P.find(x=>x[0]===n);if(p)p[1]=TT.T1[n]});const T2=TT.T2;
const ty2=p=>(p&&!p.tera&&T2[p[0]])||null,/* (teracristalizado: un solo tipo, su teratipo) */tys=p=>ty2(p)?[p[1],ty2(p)]:[p[1]];
const effP=(a,p)=>tys(p).reduce((m,t)=>m*typeEff(a,t),1),stabP=(t,p)=>tys(p).includes(t);
const tyNm=p=>tys(p).map(t=>TIPO[t]).join(" / "),tyTxt=p=>tys(p).map(t=>EM[t]+" "+TIPO[t]).join(" · ");
const WW={C:1,R:2,E:3,L:4},HPM={C:90,R:120,E:150,L:180},ATK={C:15,R:20,E:25,L:30};
const lvd=n=>S.lv[n]||(S.lv[n]={l:1,x:0});
// ===== estadísticas base oficiales de cada especie: [PS, Ataque, Defensa, At. Esp., Def. Esp., Velocidad] =====
const BSD=__BSTATS__;
// media de cada rareza (por si alguna forma no tuviera datos)
const BSR={C:[50,56,53,49,50,51],R:[72,80,76,71,73,70],E:[86,97,88,88,86,76],M:[79,109,96,96,90,82],L:[95,110,98,107,98,97]};
const bsOf=p=>(p&&BSD[p[0]])||BSR[p&&p[2]]||BSR.R;
// para el combate, cada estadística se acerca a la media de su rareza conservando el 80% de la diferencia oficial:
// así un Pokémon medio de cada rareza rinde como antes, pero Snorlax tiene muchísimos PS, Jolteon es rapidísimo, Shuckle aguanta como nadie…
const _bsE={};
const bsE=p=>{const k=p&&p[0]||"?";let e=_bsE[k];if(e)return e;const b=bsOf(p),m=BSR[p&&p[2]]||BSR.R,s=m.reduce((a,x)=>a+x,0),T=450+.3*(s-450);e=_bsE[k]=b.map((x,i)=>Math.max(10,m[i]*T/s+.8*(x-m[i])));return e};
const bsK=l=>.174+.0138*(l-1);
const bsHP=(p,l)=>{const b=Math.max(20,bsE(p)[0]);return Math.round(1.75*b+4+(l-1)*8*(b+80)/155)};
const bsSt=(p,l,i)=>(bsE(p)[i]+30)*bsK(l);
// ataque especial respecto al físico, y multiplicador de daño según la defensa del que recibe el golpe
const bsSR=p=>{const b=bsE(p);return (b[3]+30)/(b[1]+30)};
const bsDF=(p,phy)=>100/(bsE(p)[phy?2:4]+30);
const bsSpe=p=>bsOf(p)[5]/6;
const stH=(p,l)=>bsHP(p,l),stA=(p,l)=>bsSt(p,l,1),need=l=>25*l;
// ================= movimientos originales de la saga (datos de PokeAPI) =================
// cada movimiento: tipo, potencia, precision, PP, prioridad, clase (0 estado, 1 fisico, 2 especial) y efectos
const TL={n:"normal",f:"fire",w:"water",g:"grass",e:"electric",p:"psychic",h:"ghost",d:"dragon",b:"bug",x:"poison",r:"rock",o:"ground",t:"fighting",y:"fairy",i:"ice",a:"flying",s:"steel",k:"dark"};
const MVD={},MVX=[];
function mvParse(r){
  const m={id:String(r[0]),n:r[1],t:TL[r[2]],pw:r[3],ac:r[4],pp:r[5],pr:r[6],cl:r[7],fx:r[8],ch:[]};
  (r[9]||"").split(" ").filter(x=>x).forEach(tk=>{
    const c=tk[0],v=tk.slice(1);
    if(c==="p")m.prot=1;else if(c==="R")m.rest=1;else if(c==="h")m.heal=+v;else if(c==="d")m.drain=+v;else if(c==="r")m.rec=+v;
    else if(c==="m"){const q=v.split("-");m.hits=[+q[0],+q[1]]}
    else if(c==="a"){const q=v.match(/^([a-z]+)(\d+)$/);m.ail=q[1];m.ailc=+q[2]}
    else if(c==="S"||c==="T"){const q=v.split(":");m.sc=+q[1];m.self=c==="S";m.ch=q[0].split(",").map(x=>{const z=x.match(/^([a-z]+)([+-]\d)$/);return [z[1],+z[2]]})}
    else if(c==="f")m.fl=+v;else if(c==="c")m.crit=1;else if(c==="x")m.kami=1;else if(c==="z")m.rech=1;
    else if(c==="F")m.fixed=+v;else if(c==="L")m.flv=1;else if(c==="H")m.half=1;
  });
  m.tself=m.cl===0&&!m.ail&&(m.prot||m.rest||m.heal||m.self);
  return m;
}
GD.MV.forEach(r=>{const m=mvParse(r);MVD[m.id]=m;MVX.push(m)});
// (9.56) movimientos que faltaban (se añaden al final de la lista para no mover los demás)
[[73,"Drenadoras","g",0,90,10,0,0,"s",""],[446,"Trampa Rocas","r",0,0,20,0,0,"s",""],[851,"Teraexplosión","n",80,100,10,0,2,"b",""]].forEach(r=>{if(!MVD[r[0]]){const m=mvParse(r);MVD[m.id]=m;MVX.push(m)}});
MVD["73"].seed=1;MVD["446"].hz="sr";
{const D={"73":"Cada turno quita 1/8 de los PS al rival y te los da (no afecta al tipo Planta)","446":"Daña a cada Pokémon rival que salga al combate (más a los débiles a Roca)",
  "851":"Si tu Pokémon se ha teracristalizado, es de su teratipo y usa su mejor ataque","263":"Doble de potencia si estás quemado, envenenado o paralizado (y la quemadura no le resta)",
  "360":"Más potencia cuanto más lento seas que el rival (hasta 150)","248":"Golpea dos turnos después","353":"Golpea dos turnos después",
  "661":"Protege y envenena a quien te ataque por contacto","596":"Protege y hiere a quien te ataque por contacto","588":"Protege y baja el Ataque de quien te ataque por contacto",
  "792":"Protege y baja mucho la Defensa de quien te ataque por contacto","852":"Protege y baja la Velocidad de quien te ataque por contacto","908":"Protege y quema a quien te ataque por contacto",
  "467":"Desaparece un turno y ataca al siguiente; atraviesa Protección","566":"Desaparece un turno y ataca al siguiente; atraviesa Protección"};
  ["37","80","200","833"].forEach(k=>D[k]="Ataca 2 o 3 turnos seguidos y después te confunde");
  ["13","76","130","143","553","554","669","800","905"].forEach(k=>{if(!D[k])D[k]="Se prepara un turno y ataca en el siguiente"});
  ["19","340","507"].forEach(k=>D[k]="Vuela un turno (casi nada le alcanza) y ataca en el siguiente");D["91"]="Se oculta bajo tierra un turno y ataca en el siguiente";D["291"]="Bucea un turno y ataca en el siguiente";
  D["76"]=D["669"]="Se prepara un turno y ataca en el siguiente (sin esperar con sol)";D["905"]="Sube el At. Esp. y ataca al turno siguiente (sin esperar con lluvia)";D["800"]="Sube el At. Esp. y ataca al turno siguiente";D["130"]="Sube la Defensa y ataca al turno siguiente";
  Object.keys(D).forEach(k=>{if(MVD[k])MVD[k].dsc=D[k]})}
// Ataque Especial y Defensa Especial separados del Ataque y la Defensa (datos oficiales de PokeAPI)
{const STCH=__STCH__;Object.keys(STCH).forEach(id=>{const m=MVD[id];if(m&&m.ch.length)m.ch=STCH[id].map(x=>[x[0],x[1]])})}
const STRUG={id:"forc",n:"Forcejeo",t:"normal",pw:50,ac:0,pp:1,pr:0,cl:1,fx:"c",ch:[],rec:25,typeless:1};
const MVI=id=>id==="forc"?STRUG:String(id).slice(0,3)==="dx:"&&typeof dxById==="function"?dxById(String(id).slice(3)):String(id).slice(0,3)==="zx:"&&typeof zxById==="function"?zxById(String(id).slice(3)):String(id).slice(0,2)==="z:"&&typeof zMove==="function"?zMove(MVD[String(id).slice(2)]):MVD[id];
// aprendizaje por nivel (como en los juegos): [[nivel, id], ...]
const _ls={};
function learnRaw(n){
  const s=GD.LS[n]||"",o=[];
  for(let i=0;i+3<s.length;i+=4){const m=MVX[parseInt(s.slice(i+2,i+4),36)];if(m)o.push([parseInt(s.slice(i,i+2),36),m.id])}
  return o;
}
// Muchos Pokémon (sobre todo los evolucionados y legendarios) tienen un montón de movimientos "de nivel 1".
// Para que vayan aprendiendo a medida que suben de nivel, como en los juegos: empiezan con 2 de ellos
// (el ataque más flojo y uno de estado o el siguiente más flojo) y el resto se aprende cada 4 niveles, de menos a más fuerte.
function learn(n){
  if(_ls[n])return _ls[n];
  const raw=learnRaw(n),later=new Set(raw.filter(x=>x[0]>1).map(x=>x[1])),pile=[];
  raw.forEach(x=>{if(x[0]<=1&&!later.has(x[1])&&!pile.includes(x[1]))pile.push(x[1])});
  const pw=id=>{const m=MVD[id];return m&&m.cl?(m.pw||40):0};
  const dmg=pile.filter(id=>MVD[id]&&MVD[id].cl).sort((a,b)=>pw(a)-pw(b)),st=pile.filter(id=>!(MVD[id]&&MVD[id].cl));
  const start=[];if(dmg.length)start.push(dmg[0]);const sec=st[0]||dmg[1];if(sec)start.push(sec);if(!start.length&&pile.length)start.push(pile[0]);
  // el resto alterna ataques (de menos a más fuerte) y movimientos de estado, para no quedarse sin ataques
  const rd=dmg.filter(id=>!start.includes(id)),rs=st.filter(id=>!start.includes(id)),rest=[];
  while(rd.length||rs.length){if(rd.length)rest.push(rd.shift());if(rs.length)rest.push(rs.shift())}
  const o=start.map(id=>[1,id]).concat(rest.map((id,i)=>[4*(i+1),id]),raw.filter(x=>x[0]>1));
  o.sort((a,b)=>a[0]-b[0]);
  return _ls[n]=o;
}
function defMoves(n,l){
  const ls=learn(n);let a=ls.filter(x=>x[0]<=l).map(x=>x[1]);
  if(!a.length)a=ls.slice(0,2).map(x=>x[1]);
  const u=[];for(let i=a.length-1;i>=0&&u.length<4;i--)if(!u.includes(a[i]))u.unshift(a[i]);
  // que tenga al menos un ataque que haga daño
  const hit=id=>MVD[id]&&MVD[id].cl;if(u.length&&!u.some(hit)){const h=a.slice().reverse().find(hit)||ls.map(x=>x[1]).find(hit);if(h){if(u.length<4)u.push(h);else u[0]=h}}
  return u.length?u:["33"];
}
function moveIds(n){
  let m=S.mv[n];S.ml=S.ml||{};
  if(!Array.isArray(m)||!m.length||m.some(id=>!MVD[id])){m=defMoves(n,lvd(n).l);S.mv[n]=m;S.ml[n]=lvd(n).l}
  if(S.ml[n]==null)S.ml[n]=lvd(n).l;
  return m;
}
const moves=p=>moveIds(p[0]).map(MVI);
const PPB=id=>(MVD[id]&&MVD[id].pp)||10;
const ppUps=(n,id)=>(S.ppu&&S.ppu[n]&&S.ppu[n][id])||0;
const ppMax=(n,id)=>Math.round(PPB(id)*(1+.2*ppUps(n,id)));
const ppCur=(n,id)=>{const v=S.pp&&S.pp[n]&&S.pp[n][id];return v==null?ppMax(n,id):Math.max(0,Math.min(v,ppMax(n,id)))};
function ppSet(n,id,v){S.pp=S.pp||{};const o=S.pp[n]||(S.pp[n]={});if(v>=ppMax(n,id))delete o[id];else o[id]=Math.max(0,v);if(!Object.keys(o).length)delete S.pp[n]}
const ppLow=n=>moves(PM[n]).some(m=>ppCur(n,m.id)<ppMax(n,m.id));
// objetos de PP: one = un solo movimiento, amt = PP que recupera
const PPI={eter:{one:1,amt:10},meter:{one:1,amt:999},elix:{amt:10},melix:{amt:999}};
const mname=mv=>mv.n;
const STN={atk:"Ataque",def:"Defensa",spa:"Ataque Especial",spd:"Defensa Especial",spe:"Velocidad",acc:"Precisión",eva:"Evasión"};
const AILN={par:"paralizar",slp:"dormir",frz:"congelar",brn:"quemar",psn:"envenenar",tox:"envenenar gravemente",cnf:"confundir"};
const CLN=["Estado","Físico","Especial"];
function mvEff(m){
  const o=[];
  if(m.prot)o.push("Te protege de los ataques este turno");
  if(m.rest)o.push("Recupera todos los PS pero se duerme 2 turnos");
  if(m.dsc)o.push(m.dsc);
  if(m.heal)o.push("Recupera el "+m.heal+"% de los PS");
  if(m.drain)o.push("Absorbe el "+m.drain+"% del daño causado");
  if(m.rec)o.push("Retroceso del "+m.rec+"%");
  if(m.hits)o.push("Golpea "+(m.hits[0]===m.hits[1]?m.hits[0]:m.hits[0]+"-"+m.hits[1])+" veces");
  if(m.ail)o.push((m.ailc<100?m.ailc+"% de ":"")+(m.ailc<100?"":"Puede ")+AILN[m.ail]);
  if(m.ch.length)o.push((m.sc<100?m.sc+"%: ":"")+m.ch.map(x=>(x[1]>0?"sube ":"baja ")+STN[x[0]]+(Math.abs(x[1])>1?" mucho":"")).join(", ")+(m.self?" (propio)":" (rival)"));
  if(m.fl)o.push(m.fl+"% de hacer retroceder");
  if(m.crit)o.push("Crítico fácil");
  if(m.kami)o.push("El usuario se debilita");
  if(m.rech)o.push("Debe descansar después");
  if(m.pr>0)o.push("Ataca primero");
  if(m.fixed)o.push("Quita "+m.fixed+" PS fijos");
  if(m.flv)o.push("Quita tantos PS como su nivel");
  if(m.half)o.push("Quita la mitad de los PS del rival");
  return o.join(" · ");
}
const mvDesc=m=>EM[m.t]+" "+TIPO[m.t]+" · "+CLN[m.cl]+(m.cl?" · Poder "+(m.fixed||m.flv||m.half?"—":m.pw):"")+" · Prec. "+(m.ac||"—")+" · PP "+m.pp+(mvEff(m)?" · "+mvEff(m):"");
// ================= evoluciones =================
const EVO=n=>GD.EV[n]||[];
const hasP=n=>(S.owned[n]||0)>0||!!(S.reg&&S.reg[n]);
const evoLvReady=n=>EVO(n).filter(e=>e[1][0]==="L"&&lvd(n).l>=+e[1].slice(1)&&PM[e[0]]);
const evoByItem=(n,it)=>EVO(n).filter(e=>e[1]==="I"+it&&PM[e[0]]);
const evoMeth=e=>e[1][0]==="L"?"nivel "+e[1].slice(1):(ITEMS.find(i=>i[0]===e[1].slice(1))||[0,e[1].slice(1)])[1];
// limpieza de datos de versiones anteriores (movimientos antiguos)
(function(){
  [S.pp,S.ppu].forEach(o=>{if(!o)return;for(const n in o){for(const k in o[n])if(!MVD[k])delete o[n][k];if(!Object.keys(o[n]).length)delete o[n]}});
  if(S.mv)for(const n in S.mv)if(!Array.isArray(S.mv[n])||S.mv[n].some(id=>!MVD[id]))delete S.mv[n];
  delete S.ab;delete S.ofd;
})();
