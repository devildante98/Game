// =====================================================================================
// HISTORIA · ACTO IX «LOS ULTRAUMBRALES» (9.12) — empieza una saga nueva tras derrotar a Necrozma
// 44 → 45 Lía detecta grietas entre dimensiones · 45 cierra los tres Ultraumbrales (Escarcha, Brasa y Tormenta)
// 46 el Capitán Sable espera en Puerto Umbrío · 47 vuelve al laboratorio · 48 continuará (Acto X)
// =====================================================================================
const a9F=()=>{const f=stSt().f;f.a9=f.a9&&typeof f.a9==="object"?f.a9:{};return f.a9};
const A9C=STO_CH.length;
STO_CH.push({c:"Acto IX",t:"Los Ultraumbrales"},{c:"Capítulo 34",t:"Los Cazaumbrales"},{c:"Capítulo 35",t:"El capitán de la jaula"},{c:"Epílogo",t:"Más allá del umbral"});
// los tres Ultraumbrales: mapa, casilla, Ultraente y los dos Cazaumbrales que lo vigilan
const A9U=[{k:"esc",m:"ruta2",x:37,y:6,ue:"Kartana",lv:87,g:[[35,6,"l"],[39,6,"r"]],t:[["Weavile",85],["Mamoswine",85],["Froslass",86]],reg:"Ruta 2 Helada"},
  {k:"bra",m:"ruta3",x:37,y:6,ue:"Blacephalon",lv:87,g:[[35,6,"l"],[39,6,"r"]],t:[["Houndoom",85],["Magmortar",85],["Torkoal",86]],reg:"Ruta 3 Ceniza"},
  {k:"tor",m:"ruta4",x:37,y:2,ue:"Xurkitree",lv:88,g:[[35,2,"l"],[39,2,"r"]],t:[["Electivire",86],["Rotom",86],["Magnezone",87]],reg:"Ruta 4 Tempestad"}];
const a9Closed=()=>A9U.filter(u=>a9F()["c_"+u.k]).length;
Object.assign(STO_OBJ,{44:[STO_OBJ[44][0],"¡Has devuelto la luz a Alba! Lía quiere enseñarte algo en el laboratorio"],
  46:[A9C+2,"Detén al Capitán Sable en el muelle de Puerto Umbrío (Isla Eclipse)"],47:[A9C+3,"Vuelve al laboratorio de la Profesora Vega"],
  48:[A9C+3,"Lía prepara la forma de cruzar al Ultraespacio… Continuará en el Acto X"]});
Object.defineProperty(STO_OBJ,45,{configurable:true,enumerable:true,get:()=>[A9C+1,"Cierra los Ultraumbrales de la Ruta 2 Helada, la Ruta 3 Ceniza y la Ruta 4 Tempestad ("+a9Closed()+"/3)"]});
// ---------- personajes nuevos ----------
Object.assign(STO_L,{caz:chClassLook("rocketgrunt","a9-caz"),sable:chClassLook("guzma","a9-sable")});
const A9TRK=[[/^Cazaumbrales/,"rocketgrunt"],[/Sable/,"guzma"]];
A9TRK.forEach(r=>{if(typeof CH_SPRK!=="undefined"&&!CH_SPRK.includes(r[1]))CH_SPRK.push(r[1])});
{const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");for(const r of A9TRK)if(r[0].test(nm))return r[1];return _k.apply(this,arguments)}}
try{Object.assign(GX_NAME,{"Cazaumbrales":0,"Capitán Sable":0});Object.assign(GX_TXN,{"Cazaumbrales":"rogue_copper","Capitán Sable":"cooldude_black"})}catch(e){}
{const _n=stNPCs;stNPCs=function(m){let L=_n(m);const s=stSt().s,a=a9F();
  const P=(id,x,y,fc,n,look,o)=>L.push(Object.assign({sid:id,x:x,y:y,f:fc,n:n,look:look,t:[],sight:0,txt:"",id:"sto:"+m+":"+id,story:1,still:1,beat:true,px:x,py:y,f0:fc},o||{}));
  if(m==="lab"&&s===44&&!L.some(n=>n.sid==="lia8"))P("lia8",12,4,"l","Lía",STO_L.lia);
  if(s===45)A9U.forEach(u=>{if(u.m!==m||a["c_"+u.k])return;u.g.forEach((g,i)=>{if(!a["g_"+u.k+i])P("a9g"+u.k+i,g[0],g[1],g[2],"Cazaumbrales",STO_L.caz,{sight:3})})});
  if(m==="pu"&&s===46){L=L.filter(n=>!["lia9","bru9","dan9"].includes(n.sid));P("a9sab",18,13,"d","Capitán Sable",STO_L.sable);
    if(!a.p0)P("a9p0",15,13,"r","Cazaumbrales",STO_L.caz,{sight:2});if(!a.p1)P("a9p1",21,13,"l","Cazaumbrales",STO_L.caz,{sight:2})}
  if(m==="lab"&&s>=47)P("lia8",12,4,"l","Lía",STO_L.lia);
  return L}}
// los personajes que reparten regalos no se quedan encima de un Ultraumbral
{const _n=stNPCs;stNPCs=function(m){const L=_n(m);try{if(stSt().s!==45)return L;const u=A9U.find(q=>q.m===m&&!a9F()["c_"+q.k]);if(!u)return L;
  const bad=g=>/^gift\d/.test(g.sid||"")&&Math.abs(g.x-u.x)<=2&&Math.abs(g.y-u.y)<=2;if(!L.some(bad))return L;
  const taken=new Set();(EXM[m].npc||[]).forEach(n=>taken.add(n.x+","+n.y));L.forEach(n=>taken.add(n.x+","+n.y));for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)taken.add((u.x+a)+","+(u.y+b));
  const sp=xGiftSpots(m,EXM[m],taken);let i=0;L.forEach(g=>{if(bad(g)){const s=sp[i++];if(s){g.x=g.px=s[0];g.y=g.py=s[1]}else g._del=1}});return L.filter(n=>!n._del)}catch(e){return L}}}
// ---------- 44 → 45 · Lía detecta los Ultraumbrales ----------
STX.a9lab=()=>stRun(async()=>{if(stSt().s!==44)return;await sCard(A9C);const l=stN("lia8");if(l)sFaceTo(l);
  await sSay(S_("Lía","¡Qué bien que vengas! Llevo toda la mañana mirando estas lecturas y no me gustan nada.","Cuando derrotaste a Necrozma, el Prisma Oscuro se rompió… y la luz que liberó abrió grietas entre dimensiones.","Las llamo Ultraumbrales. Hay tres: en la Ruta 2 Helada, en la Ruta 3 Ceniza y en la Ruta 4 Tempestad."));
  const v=stN("vega");if(v)sFaceTo(v);
  await sSay(S_("Profesora Vega","Por esas grietas están saliendo Pokémon que nadie había visto nunca. Lía los ha llamado Ultraentes.","No son malos: están asustados y perdidos. Pero un Pokémon asustado y tan poderoso puede hacer mucho daño."));
  await sSay(S_("Lía","Y hay algo peor. Unos tipos con chaquetas negras ya están allí: se hacen llamar los Cazaumbrales.","Quieren atrapar a los Ultraentes para venderlos al mejor postor. Su jefe es un tal Capitán Sable."));
  await sSay(S_("Lía","He fabricado esto: un Estabilizador Umbral. Si calmas al Ultraente que sale de cada grieta, el Estabilizador la cerrará.","Las tres regiones están lejos: el marinero de la Playa Coral te llevará."));
  await sSay(["¡Recibes el ESTABILIZADOR UMBRAL!","¡Recibes también "+sGive({t:1000000,it:{ub:20,mrev:3}})+"!"]);sStep(45);await sCard(A9C+1)});
// ---------- 45 · los Cazaumbrales y los Ultraumbrales ----------
const A9GTX=["¡Eh, tú! Este Ultraumbral es nuestro. Lo que salga de aquí vale una fortuna.","¿El Campeón de la Liga? Al capitán le encantará saber que te hemos echado."];
const a9Grunt=(u,i)=>stRun(async()=>{const id="a9g"+u.k+i,g=stN(id);if(!g)return;await sApproach(g);await sSay(S_("Cazaumbrales",A9GTX[i]));
  const r=await sBattle(xTr("Cazaumbrales",u.t),"trainer");
  if(!r){if(r===false)await sSay(S_("Cazaumbrales","¡Ja! Vuelve a tu Liga, Campeón."));return}
  a9F()["g_"+u.k+i]=1;save();await sSay(S_("Cazaumbrales","¡Cuidado con esa grieta! Lo que sale de ahí no se deja atrapar fácilmente…"));await sSay(["¡Recibes "+sGive({t:300000})+"!"]);await sFlash(1);sDel(id);snd("ui")});
A9U.forEach(u=>[0,1].forEach(i=>{STX["a9g"+u.k+i]=()=>a9Grunt(u,i)}));
const a9Umbral=u=>stRun(async()=>{const a=a9F();if(a["c_"+u.k]||stSt().s!==45)return;
  if(u.g.some((g,i)=>!a["g_"+u.k+i])){await sSay(["Una grieta brillante flota en el aire. Los Cazaumbrales no te dejan acercarte."]);return}
  await sSay(["La grieta se retuerce como un remolino de luz… ¡y de ella sale un "+u.ue+"!","Parece asustado. ¡Tendrás que calmarlo en combate!"]);
  const m=mkEnemy(PM[u.ue],clampL(u.lv));m.mx=Math.round(m.mx*1.4);m.mh=m.mx;
  const r=await sBattle({eteam:[m],cap:u.ue},"wild");
  if(r===null)return;if(r===false){await sSay(["El "+u.ue+" vuelve a esconderse en la grieta. (Cura a tu equipo y vuelve a intentarlo.)"]);return}
  a["c_"+u.k]=1;save();await sFlash(2);snd("lvl");
  await sSay([r==="cap"?"¡"+u.ue+" se ha calmado dentro de la Poké Ball!":"El "+u.ue+" se calma y se queda a tu lado, curioso. ¡Ha decidido acompañarte!"]);
  if(r!=="cap"&&typeof xgGive==="function")xgGive(u.ue,u.lv);
  await sSay(["El Estabilizador Umbral zumba… ¡y la grieta se cierra con un destello! ("+a9Closed()+"/3)","¡Recibes "+sGive({t:600000,it:{cand:3}})+"!"]);stHud();
  if(a9Closed()>=3){await sSay(["📞 ¡Te está llamando Lía!"].concat(S_("Lía","¡Las tres grietas están cerradas! Pero tengo malas noticias.","El Capitán Sable ha atracado en Puerto Umbrío, en la Isla Eclipse. Lleva un barco con una jaula enorme… y dentro hay algo que no deja de rugir.","¡Ve con el marinero de la Playa Coral, rápido!")));
    sStep(46);await sCard(A9C+2)}});
// ---------- 46 · el Capitán Sable en Puerto Umbrío ----------
STX.a9p0=()=>a9Port(0);STX.a9p1=()=>a9Port(1);
const a9Port=i=>stRun(async()=>{const id="a9p"+i,g=stN(id);if(!g)return;await sApproach(g);await sSay(S_("Cazaumbrales","¡Nadie se acerca al barco del capitán!"));
  const r=await sBattle(xTr("Cazaumbrales",i?[["Drapion",86],["Honchkrow",86],["Krookodile",87]]:[["Scizor",86],["Bisharp",86],["Toxicroak",87]]),"trainer");
  if(!r){if(r===false)await sSay(S_("Cazaumbrales","¡Fuera del muelle!"));return}
  a9F()["p"+i]=1;save();await sSay(S_("Cazaumbrales","El capitán… se va a enfadar mucho."));await sFlash(1);sDel(id)});
STX.a9sab=()=>stRun(async()=>{const a=a9F();if(stSt().s!==46)return;const sb=stN("a9sab");if(sb)sFaceTo(sb);
  if(!(a.p0&&a.p1)){await sSay(S_("Capitán Sable","¿Otro curioso? Mis chicos se encargarán de ti.")) ;return}
  await sSay(S_("Capitán Sable","Así que tú eres quien ha cerrado mis grietas. ¿Sabes cuánto dinero me has hecho perder?","Soy el Capitán Sable. Y en esa jaula tengo el Ultraente más grande que ha visto nadie.","Si me ganas, a lo mejor te dejo mirarlo. ¡Si pierdes, el siguiente en la jaula serás tú!"));
  const r=await sBattle(xTr("Capitán Sable",[["Golisopod",88],["Hydreigon",88],["Kingdra",89],["Scizor",89],["Krookodile",89],["Tyranitar",90]]),"trainer");
  if(!r){if(r===false)await sSay(S_("Capitán Sable","¡Ja! El Campeón de la Liga… ¡qué decepción!"));return}
  await sSay(S_("Capitán Sable","…Imposible. ¡Mi equipo era el mejor que se podía comprar!"));
  await sFlash(3);snd("lvl");await sSay(["¡CRAAAC! La jaula del barco se parte en dos…","¡Un Pokémon enorme, todo boca y mandíbulas, salta al muelle y lo devora todo a su paso!"].concat(S_("Capitán Sable","¡Guzzlord! ¡No! ¡Vuelve a la jaula!")));
  const m=mkEnemy(PM.Guzzlord,clampL(90));m.mx=Math.round(m.mx*1.6);m.mh=m.mx;
  const r2=await sBattle({eteam:[m],cap:"Guzzlord"},"wild");
  if(r2===null||r2===false){if(r2===false)await sSay(["Guzzlord se refugia en el barco y sigue rugiendo. (Cura a tu equipo y vuelve a hablar con el Capitán Sable.)"]);return}
  if(r2!=="cap"&&typeof xgGive==="function")xgGive("Guzzlord",90);
  await sSay([r2==="cap"?"¡Guzzlord, por fin tranquilo, descansa dentro de tu Poké Ball!":"Guzzlord, agotado, se tumba en el muelle… y decide quedarse contigo. ¡Guzzlord se ha unido a ti!"]);
  await sSay(S_("Capitán Sable","…Me rindo. Estos bichos no son mercancía. Casi me como a mí mismo con mi propio negocio.","Mis chicos y yo nos entregamos a la Guardiana de la isla. Pero escucha: las grietas no las abrimos nosotros.","Algo, al otro lado, está empujando para entrar. Lo llaman el Ultraespacio. Y cada día empuja más fuerte."));
  await sSay(["¡Recibes "+sGive({t:2500000,it:{mb:1,crys:2,cand:5}})+"!"]);
  await sFade("fade",300);sDel("a9sab");await sFade("fadein",300);sStep(47)});
// ---------- 47 → 48 · epílogo ----------
STX.a9epi=()=>stRun(async()=>{if(stSt().s!==47)return;await sCard(A9C+3);const l=stN("lia8");if(l)sFaceTo(l);
  await sSay(S_("Lía","¡Lo has conseguido otra vez! Las tres grietas cerradas y el Capitán Sable detenido.","…Pero lo que te dijo Sable me preocupa. Mira esto: el Estabilizador sigue marcando una señal muy débil."));
  await sSay(S_("Profesora Vega","Una señal que viene de ninguna parte… o de otra dimensión. El Ultraespacio.","Si de verdad algo quiere entrar, alguien tendrá que ir a ver qué es."));
  await sSay(S_("Lía","Dame unos días. Con el Prisma roto y el Estabilizador, quizá pueda abrir un Ultraumbral seguro… y controlado.","Esta vez lo haremos bien. Juntas, Profesora."));
  await sSay(["¡Recibes "+sGive({t:1500000,it:{mb:1,crys:1}})+"!"]);sStep(48);
  await sSay(["✨ Fin del Acto IX. Continuará en el Acto X: el Ultraespacio."])});
// ---------- disparadores ----------
{const _t=stTalk;stTalk=function(n){const id=n.sid,s=stSt().s;
  if(id==="lia8"&&EX.map==="lab"&&s===44)return STX.a9lab();
  if(id==="lia8"&&EX.map==="lab"&&s===47)return STX.a9epi();
  if(id==="lia8"&&EX.map==="lab"&&(s===45||s===46))return stRun(()=>sSay(S_("Lía",s===45?"Las grietas están en la Ruta 2 Helada, la Ruta 3 Ceniza y la Ruta 4 Tempestad. Llevas "+a9Closed()+" de 3.":"¡El Capitán Sable está en Puerto Umbrío! El marinero de la Playa Coral te lleva.")));
  if(id==="lia8"&&EX.map==="lab"&&s>=48)return stRun(()=>sSay(S_("Lía","Sigo con los cálculos para abrir un Ultraumbral seguro. ¡Pronto te avisaré!")));
  if(id==="vega"&&EX.map==="lab"&&s===44)return STX.a9lab();
  if(id==="vega"&&EX.map==="lab"&&s===47)return STX.a9epi();
  if(/^a9g/.test(id)&&STX[id])return STX[id]();
  if(id==="a9p0"||id==="a9p1"||id==="a9sab")return STX[id]();
  return _t(n)}}
{const _e=stEnter;stEnter=function(m){const s=stSt().s;if(EX.cut||EX.title)return _e(m);
  if(m==="lab"&&s===44&&!a9F().c44){a9F().c44=1;save();return STX.a9lab()}
  if(m==="lab"&&s===47)return STX.a9epi();
  return _e(m)}}
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&!EX.trans&&stSt().s===45){const u=A9U.find(q=>q.m===EX.map&&!a9F()["c_"+q.k]);
    if(u&&Math.abs(EX.x-u.x)+Math.abs(EX.y-u.y)<=1)a9Umbral(u)}}catch(e){console.error(e)}return r}}
{const _i=exInteract;exInteract=function(){try{if(!EX.dlg&&!EX.cut&&stSt().s===45){const[dx,dy]=EXDIR[EX.f],u=A9U.find(q=>q.m===EX.map&&!a9F()["c_"+q.k]);
    if(u&&EX.x+dx===u.x&&EX.y+dy===u.y)return a9Umbral(u)}}catch(e){}return _i.apply(this,arguments)}}
// ---------- dibujo del Ultraumbral: un remolino de luz que flota sobre la casilla ----------
{const _x=exExtraEnts;exExtraEnts=function(ents,g,cx,cy,ts){const r=_x.apply(this,arguments);try{if(stSt().s!==45)return r;const u=A9U.find(q=>q.m===EX.map&&!a9F()["c_"+q.k]);if(!u)return r;
  const X=u.x*32-cx+16,Y=u.y*32-cy+4+Math.sin(ts/500)*3;ents.push({y:u.y+.4,d:()=>{g.save();
    g.globalAlpha=.25;xdisc(g,X,u.y*32-cy+28,18,5,"#3a0a5e");g.globalAlpha=1;
    for(let i=0;i<5;i++){const a=ts/700+i*1.26,rr=22-i*3.6;g.strokeStyle=["#ff6ad5","#c774e8","#8795e8","#94d0ff","#ffffff"][i];g.lineWidth=3;g.globalAlpha=.85-i*.08;
      g.beginPath();g.ellipse(X,Y,rr,rr*.62,a,0.2,Math.PI*1.7);g.stroke()}
    g.globalAlpha=.9;const gr=g.createRadialGradient(X,Y,0,X,Y,10);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"rgba(255,106,213,0)");g.fillStyle=gr;g.beginPath();g.arc(X,Y,10,0,7);g.fill();g.restore()}})}catch(e){}return r}}
// (9.12.1) el mapa de la región se dibuja con la resolución del tamaño al que se ve (más nítido en pantallas grandes)
{const _w=wmShow;wmShow=function(){const r=_w.apply(this,arguments);try{const cv=$("wmCv");if(cv){const fit=()=>{const w=cv.getBoundingClientRect().width||1000,k=Math.min(3,Math.max(1,w/1000)*Math.min(2,window.devicePixelRatio||1));
  if(Math.abs(cv.width-1000*k)>2){cv.width=Math.round(1000*k);cv.height=Math.round(720*k)}
  // en el móvil (el mapa se desliza) se centra en el lugar donde estás
  const box=cv.parentElement,n=typeof wmNode==="function"&&wmNode(wmHere());if(box&&n&&box.scrollWidth>box.clientWidth+4){const sc=cv.getBoundingClientRect().width/1000;box.scrollLeft=Math.max(0,n.x*sc-box.clientWidth/2);box.scrollTop=Math.max(0,n.y*sc-box.clientHeight/2)}};requestAnimationFrame(fit)}}catch(e){}return r}}
