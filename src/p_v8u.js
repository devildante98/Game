// =====================================================================================
// HISTORIA · ACTO X «EL ULTRAESPACIO» (9.13) — final de la saga de los Ultraumbrales
// 48 → 49 Lía abre un Ultraumbral estable en la Cima Aurora · 50 Ultraespacio: Kael · 51 la Torre Prisma: Naganadel
// 52 decisión: cómo devolver la luz a Ciudad Prisma (f.a10.luz = "nec" | "est") · 53 vuelve al laboratorio · 54 fin de la saga
// =====================================================================================
const a10F=()=>{const f=stSt().f;f.a10=f.a10&&typeof f.a10==="object"?f.a10:{};return f.a10};
const A10C=STO_CH.length;
STO_CH.push({c:"Acto X",t:"El Ultraespacio"},{c:"Capítulo 38",t:"El viajero de Ciudad Prisma"},{c:"Capítulo 39",t:"La Torre Prisma"},{c:"Epílogo",t:"Dos mundos, una luz"});
// ---------- mapa nuevo: el Ultraespacio (islas de cristal sobre el vacío) ----------
EXM.ultra={n:"Ultraespacio",z:"",base:"c",pal:"ultra",music:"cave",npc:[],
  w:{"1":{to:"cima",x:17,y:10,f:"d",look:"ladder"}},
  sg:{"17,27":"ULTRAESPACIO\nEl suelo es de cristal y el cielo no tiene sol. A lo lejos brilla una torre.","16,13":"CIUDAD PRISMA ↑\n«Quien devuelva la luz a la Torre, devolverá la vida a la ciudad.»"},
  g:["XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXcccccccccccccccXXXXXXXXXXXX","XXXXXXXXXXXXXcXcccccAcccccXcXXXXXXXXXXXX","XXXXXXXXXXXXXcccccccccccccccXXXXXXXXXXXX",
    "XXXXXXXXXXXXXccccXcccccXccccXXXXXXXXXXXX","XXXXXXXXXXXXXcccccccccccccccXXXXXXXXXXXX","XXXXXXXXXXXXXcXcccccccccccXcXXXXXXXXXXXX","XXXXXXXXXXXXXcccccccccccccccXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXcccXXXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXXXXcccXXXXXXXXXXXcccccXX","XXXXXXXXXXXXXXXXXXXcccXXXXXXXXXXXcccIcXX","XXXXXXXXXXXcccccccccccccccccccXXXcccccXX","XXXXXXXXXXccwwccHccccccccccccccXXcccccXX","XXXXXXXXXXccwwccccccccccccccccccccccccXX",
    "XXXXXXXXXXcccccccccccccccccccccccccckcXX","XXXXXXXXXXcccccccccccccccccwwccXXcccccXX","XXXcccccwccccccccccccccckccwwccXXXXXXXXX","XXXccIccwcXcccccccccccccccccccXXXXXXXXXX","XXXccccccccccccccccccXXXXXXXXXXXXXXXXXXX",
    "XXXcccccccXXcccXXXXXXXXXXXXXXXXXXXXXXXXX","XXXckcccccXXccccccccccXXXXXXXXXXXXXXXXXX","XXXcccccccXXccccccccccXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXcccXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXcccXXXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXcccccccccXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXcccccccckccXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXccHccccccccXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXcccccccccccXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXcccccccccXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXXXXX1XXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"]};
// el portal: junto al lago de la Cima Aurora
try{const g=EXM.cima.g;if(g[9][17]===",")g[9]=g[9].slice(0,17)+"3"+g[9].slice(18);EXM.cima.w["3"]={to:"ultra",x:20,y:29,f:"u",look:"path"}}catch(e){}
XGGATE.ultra=[49,"Notas un cosquilleo extraño en el aire, como si algo empujara desde el otro lado…"];
XGZ.ultra=[86,90,90];
try{WM_R.ult={n:"Ultraespacio",c:"#3a2a6e",d:"#140a33",tx:78,ty:142};WM_N.push({k:"ultra",r:"ult",t:"tower",x:78,y:76});if(typeof WM_DECO!=="undefined"){WM_DECO.ult=[[28,40,"✨"],[128,40,"✨"]];if(WM_DECO.esc)WM_DECO.esc=WM_DECO.esc.filter(d=>!(d[0]<100&&d[1]<200))}}catch(e){}
// colores del Ultraespacio: cristal violeta y cian sobre el vacío
{const UC=new WeakMap();const _p=xPal;xPal=function(c,pal){if(pal!=="ultra")return _p.apply(this,arguments);if(!c)return c;const k=UC.get(c);if(k)return k;
  const o=document.createElement("canvas");o.width=c.width;o.height=c.height;const g=o.getContext("2d");g.drawImage(c,0,0);let d;try{d=g.getImageData(0,0,o.width,o.height)}catch(e){UC.set(c,c);return c}
  const p=d.data,cl=v=>v<0?0:v>255?255:v;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const l=(p[i]+p[i+1]+p[i+2])/3,t=l/255;
    if(t>.9){p[i]=cl(120+t*80);p[i+1]=cl(200+t*40);p[i+2]=255}else{p[i]=cl(l*.42+34);p[i+1]=cl(l*.26+18);p[i+2]=cl(l*.62+62)}}
  g.putImageData(d,0,0);UC.set(c,o);return o}}
{const _l=xLight;xLight=function(g,W,H,cx,cy){const r=_l.apply(this,arguments);try{if(EX.map==="ultra"){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,"rgba(255,90,210,.12)");gr.addColorStop(1,"rgba(80,200,255,.12)");g.fillStyle=gr;g.fillRect(0,0,W,H)}}catch(e){}return r}}
// en el Ultraespacio solo aparecen Ultraentes
const A10UE=["Nihilego","Buzzwole","Pheromosa","Xurkitree","Celesteela","Kartana","Guzzlord","Blacephalon","Stakataka","Poipole"];
{const _e=exEncounter;exEncounter=function(){if(EX.map!=="ultra")return _e.apply(this,arguments);if(!exTeamOk()){exSay(["¡Algo se mueve entre los cristales!","…pero tus Pokémon están demasiado cansados. Vuelve a la Cima Aurora y cúralos."]);return}
  const L=A10UE.filter(n=>PM[n]);if(!L.length)return _e.apply(this,arguments);const n=Math.random()<.08&&PM.Poipole?"Poipole":L[Math.floor(Math.random()*L.length)];
  const lv=clampL(86+Math.floor(Math.random()*5)),m=mkEnemy(stageFor(PM[n],lv)||PM[n],lv);if(Math.random()<SHINY_W*(typeof shcK==="function"?shcK():1))m.sh=1;
  EX.keys={};EX.kst=[];snd("wild");EX.trans={t:0,d:1300,k:"wild",done:()=>exBattle({eteam:[m],wild:1})}}}
// ---------- objetivos ----------
Object.assign(STO_OBJ,{48:[STO_OBJ[48][0],"Lía ha terminado sus cálculos: ve a verla al laboratorio"],
  49:[A10C,"Ve a la Cima Aurora y cruza el Ultraumbral que hay junto al lago"],50:[A10C+1,"Explora el Ultraespacio y encuentra a quien abrió las grietas"],
  51:[A10C+2,"Llega a la Torre Prisma, al norte del Ultraespacio"],53:[A10C+3,"Vuelve a Alba y cuéntaselo todo a la Profesora Vega"],
  54:[A10C+3,"¡Has terminado la saga de los Ultraumbrales! El Ultraespacio sigue abierto para buscar Ultraentes"]});
// ---------- personajes ----------
Object.assign(STO_L,{kael:chClassLook("dulse","a10-kael")});
{const K=[[/^Kael/,"dulse"]];K.forEach(r=>{if(typeof CH_SPRK!=="undefined"&&!CH_SPRK.includes(r[1]))CH_SPRK.push(r[1])});
  const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");for(const r of K)if(r[0].test(nm))return r[1];return _k.apply(this,arguments)}}
try{Object.assign(GX_NAME,{"Kael":0});Object.assign(GX_TXN,{"Kael":"magician"})}catch(e){}
{const _n=stNPCs;stNPCs=function(m){const L=_n(m),s=stSt().s,a=a10F();
  const P=(id,x,y,fc,n,look,o)=>L.push(Object.assign({sid:id,x:x,y:y,f:fc,n:n,look:look,t:[],sight:0,txt:"",id:"sto:"+m+":"+id,story:1,still:1,beat:true,px:x,py:y,f0:fc},o||{}));
  if(m==="cima"&&s===49){P("a10lia",16,11,"u","Lía",STO_L.lia);P("a10eri",18,11,"u","Gran Maestra Eris",STO_L.eris)}
  if(m==="ultra"&&s===50)P("a10kael",20,15,"d","Kael",STO_L.kael);
  if(m==="ultra"&&s>=51&&s<=52)P("a10kael",22,8,"l","Kael",STO_L.kael);
  if(m==="ultra"&&s>=53)P("a10kael",20,6,"d","Kael",STO_L.kael);
  // en otra dimensión no hay vecinos repartiendo regalos
  return m==="ultra"?L.filter(n=>!/^gift\d/.test(n.sid||"")):L}}
// ---------- 48 → 49 · el Ultraumbral estable ----------
STX.a10lab=()=>stRun(async()=>{if(stSt().s!==48)return;await sCard(A10C);const l=stN("lia8");if(l)sFaceTo(l);
  await sSay(S_("Lía","¡Lo tengo! Con los restos del Prisma Oscuro y el Estabilizador he abierto un Ultraumbral estable.","Está junto al lago de la Cima Aurora, donde estuvo Necrozma. Allí la frontera entre los dos mundos es más fina."));
  const v=stN("vega");if(v)sFaceTo(v);
  await sSay(S_("Profesora Vega","La señal que detectó Lía viene del otro lado. No es una máquina: es alguien pidiendo ayuda.","Eris y Lía vigilarán el portal desde la cima. Tú cruzarás. Ten mucho cuidado: nadie sabe qué hay allí."));
  await sSay(["¡Recibes "+sGive({t:1000000,it:{mrev:5,meter:5,ub:20}})+"!"]);sStep(49)});
// ---------- 49 · la cima: el portal ----------
STX.a10cima=()=>stRun(async()=>{const a=a10F();if(a.c49||stSt().s!==49)return;a.c49=1;save();
  await sSay(["Junto al lago, el aire se dobla como el agua: un remolino de luz violeta gira sin parar."].concat(S_("Lía","¡Ya estás aquí! El Ultraumbral está estable. Solo tienes que pisarlo para cruzar.","Si algo sale mal, vuelve por el mismo sitio: te estaremos esperando."),S_("Gran Maestra Eris","Y si encuentras a quien abrió las grietas… escúchale antes de pelear. Yo aprendí eso demasiado tarde.")))});
// ---------- 50 · el Ultraespacio: Kael ----------
STX.a10llegada=()=>stRun(async()=>{if(stSt().s!==49)return;sStep(50);await sCard(A10C+1);
  await sSay(["Cruzas el portal… y caes con suavidad sobre un suelo de cristal.","No hay sol. El cielo es violeta y lleno de luces que se mueven. Muy lejos, al norte, brilla débilmente una torre."])});
STX.a10kael=()=>stRun(async()=>{const s=stSt().s,a=a10F(),k=stN("a10kael");if(k)sFaceTo(k);
  if(s===50){await sApproach(k);
    await sSay(S_("Kael","¿Una persona… de Alba? Entonces el umbral funcionó.","Me llamo Kael. Vengo de Ciudad Prisma, al otro lado de esta torre. Fui yo quien abrió las grietas.","Hace mil años, Necrozma era la luz de mi mundo. Un día se marchó por una grieta y nunca volvió. Desde entonces, Ciudad Prisma se apaga poco a poco."));
    await sSay(S_("Kael","Las grietas que abrí dejaron escapar a nuestros Ultraentes a tu mundo. Lo siento.","Pero necesito saber si vienes a ayudar… o a llevarte lo poco que nos queda. ¡Demuéstramelo!"));
    const r=await sBattle(xTr("Kael",[["Naganadel",90],["Celesteela",90],["Nihilego",91],["Pheromosa",91],["Stakataka",91],["Buzzwole",92]]),"trainer");
    if(!r){if(r===false)await sSay(S_("Kael","Eres fuerte… pero no lo suficiente. Vuelve cuando estés preparado."));return}
    await sSay(S_("Kael","…Luchas con el corazón. Tus Pokémon te siguen porque quieren, no porque se lo ordenes.","Te creo. Escucha: el Corazón Prisma, en lo alto de la torre, se está apagando del todo.","Su guardián, Naganadel, ha perdido la cabeza en la oscuridad y no deja acercarse a nadie. ¡Ayúdame a llegar!"));
    await sSay(["¡Recibes "+sGive({t:1500000,it:{cand:5}})+"!"]);await sFade("fade",250);sDel("a10kael");await sFade("fadein",250);sStep(51);await sCard(A10C+2);return}
  if(s===51){await sSay(S_("Kael","Naganadel está encima del Corazón Prisma. Ten cuidado con su veneno."));return}
  if(s>=53){await sSay(S_("Kael",a.luz==="nec"?"Mira la ciudad: ¡las luces vuelven a encenderse! Gracias a ti y a Necrozma.":"El Estabilizador de Lía funciona de maravilla. Ciudad Prisma vuelve a tener luz.","El umbral seguirá abierto. Vuelve cuando quieras: los Ultraentes de aquí ya te conocen."));return}});
// ---------- 51 → 52 · la Torre Prisma: Naganadel y la decisión ----------
STX.a10torre=()=>stRun(async()=>{const s0=stSt().s;if(s0!==51&&s0!==52)return;const a=a10F();if(a.luz)return;
  if(!a.nag){if(!a.t0){a.t0=1;save();await sSay(["En lo alto de la torre late una piedra de cristal casi negra: el Corazón Prisma.","Sobre ella, un Pokémon largo y venenoso se retuerce entre chispas oscuras: ¡Naganadel!"])}
  const m=mkEnemy(PM.Naganadel||PM.Poipole,clampL(92));m.mx=Math.round(m.mx*1.6);m.mh=m.mx;
  const r=await sBattle({eteam:[m],cap:m.p[0]},"wild");
  if(r===null)return;if(r===false){await sSay(["Naganadel vuelve a enroscarse sobre el Corazón Prisma. (Cura a tu equipo y vuelve a intentarlo.)"]);return}
  if(r!=="cap"&&typeof xgGive==="function")xgGive(m.p[0],92);
  a.nag=1;save();await sFlash(2);await sSay([r==="cap"?"¡Naganadel, ya tranquilo, descansa en tu Poké Ball!":"Naganadel se calma de golpe, como si despertara de una pesadilla… y decide acompañarte."]);
  sStep(52)}const k=stN("a10kael");if(k){sFaceTo(k)}
  await sSay(S_("Kael","¡Lo has conseguido! Pero el Corazón sigue casi apagado. Solo hay dos formas de encenderlo.","Una: que Necrozma, que vino de aquí, le devuelva parte de su luz. No le hará daño, pero se quedará unido a esta torre para siempre.","Dos: el Estabilizador de Lía. Funcionaría… pero alguien de tu mundo tendría que venir a cuidarlo de vez en cuando."));
  const c=await sChoice("¿Cómo devolvéis la luz a Ciudad Prisma?",[{t:"Con la luz de Necrozma",s:"Necrozma brillará como nunca, unido a su hogar"},{t:"Con el Estabilizador de Lía",s:"Lía vendrá de vez en cuando a mantenerlo"}]);
  a.luz=c===0?"nec":"est";save();await sFlash(3);snd("lvl");
  if(a.luz==="nec"){await sSay(["Necrozma sale de su Poké Ball y se posa sobre el Corazón Prisma. Por un instante, todo el Ultraespacio se llena de luz dorada…","¡El Corazón Prisma se enciende! Necrozma vuelve a tu lado, brillando más que nunca."].concat(S_("Kael","Gracias, Necrozma. Gracias a los dos. Toma esto: el cristal de los guardianes de mi pueblo.")));
    await sSay(["¡Recibes "+sGive({t:3000000,it:{zx_unec:1,crys:3,mb:1}})+"!"])}
  else{await sSay(["Colocas el Estabilizador de Lía junto al Corazón Prisma. Zumba, brilla… ¡y la piedra se enciende poco a poco!"].concat(S_("Kael","¡Funciona! Mi pueblo tendrá luz… y Lía tendrá una excusa para visitarnos. Toma: un amigo para el camino.")));
    if(typeof xgGive==="function"&&PM.Poipole)xgGive("Poipole",70);
    await sSay(["¡Poipole se ha unido a tu equipo de Exploración!","¡Recibes "+sGive({t:3000000,it:{crys:3,mb:1,cand:10}})+"!"])}
  await sSay(S_("Kael","A lo lejos, Ciudad Prisma vuelve a encenderse… Vuelve a tu mundo y cuéntaselo a los tuyos. Esto no es un adiós."));sStep(53)});
// ---------- 53 → 54 · epílogo ----------
STX.a10epi=()=>stRun(async()=>{if(stSt().s!==53)return;const a=a10F();await sCard(A10C+3);const v=stN("vega");if(v)sFaceTo(v);
  await sSay(S_("Profesora Vega","¡Has vuelto! Lía y Eris me han contado que el portal se iluminó de golpe.","…¿Otro mundo, con una ciudad entera que dependía de Necrozma? Esto cambia todo lo que sabíamos de la Piedra Aurora."));
  await sSay(S_("Lía",...(a.luz==="nec"?["¡Necrozma les ha devuelto la luz! Siempre supe que no era un Pokémon malo: solo estaba lejos de casa."]:["¿Mi Estabilizador ilumina una ciudad entera? ¡Tengo que ir a verlo! …Con permiso de la Profesora, claro."])));
  await sSay(S_("Gran Maestra Eris","Yo quise apagar la luz para estudiarla. Tú la has compartido entre dos mundos. Ahora entiendo la diferencia."));
  await sSay(S_("Profesora Vega","El Ultraumbral de la cima seguirá abierto y vigilado. Puedes volver al Ultraespacio cuando quieras: dicen que allí viven Ultraentes de todo tipo.","Gracias. Una vez más."));
  await sSay(["¡Recibes "+sGive({t:2000000,it:{mb:1,crys:2}})+"!"]);sStep(54);
  await sSay(["🌌 ¡Fin de la saga de los Ultraumbrales! Gracias por jugar.","(El Ultraespacio sigue abierto: cruza el portal de la Cima Aurora para buscar Ultraentes.)"])});
// ---------- disparadores ----------
{const _t=stTalk;stTalk=function(n){const id=n.sid,s=stSt().s;
  if((id==="lia8"||id==="vega")&&EX.map==="lab"&&s===48)return STX.a10lab();
  if(id==="vega"&&EX.map==="lab"&&s===53)return STX.a10epi();
  if(id==="lia8"&&EX.map==="lab"&&s>=49&&s<=52)return stRun(()=>sSay(S_("Lía","El Ultraumbral está junto al lago de la Cima Aurora. ¡Suerte al otro lado!")));
  if(id==="lia8"&&EX.map==="lab"&&s>=54)return stRun(()=>sSay(S_("Lía","¿Vuelves al Ultraespacio? Dile a Kael que tengo nuevas teorías sobre su torre.")));
  if(id==="a10lia"||id==="a10eri")return stRun(()=>sSay(S_(id==="a10lia"?"Lía":"Gran Maestra Eris","El portal está ahí mismo, junto a nosotras. ¡Písalo para cruzar!")));
  if(id==="a10kael")return STX.a10kael();
  return _t(n)}}
{const _e=stEnter;stEnter=function(m){const s=stSt().s;if(EX.cut||EX.title)return _e(m);
  if(m==="lab"&&s===48&&!a10F().c48){a10F().c48=1;save();return STX.a10lab()}
  if(m==="lab"&&s===53)return STX.a10epi();
  if(m==="cima"&&s===49)return STX.a10cima();
  if(m==="ultra"&&s===49)return STX.a10llegada();
  return _e(m)}}
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&!EX.trans&&EX.map==="ultra"){const s=stSt().s;
    if(s===50&&(EX.y<=14||(EX.y<=17&&Math.abs(EX.x-20)<=3))&&stN("a10kael"))STX.a10kael();
    else if((s===51||s===52)&&EX.y<=6)STX.a10torre()}}catch(e){console.error(e)}return r}}
{const _i=exInteract;exInteract=function(){try{if(EX.map==="ultra"&&!EX.dlg&&!EX.cut){const[dx,dy]=EXDIR[EX.f];if(exAt(EX.x+dx,EX.y+dy)==="A"){const s=stSt().s;
    if(s===51||(s===52&&!a10F().luz))return STX.a10torre();return stRun(()=>sSay(s>=52?["El Corazón Prisma brilla con fuerza. Desde aquí se ven las luces de Ciudad Prisma."]:["Una piedra de cristal casi negra. Late muy despacio, como un corazón cansado."]))}}}catch(e){}return _i.apply(this,arguments)}}
// ---------- dibujo: el portal de la cima, el Corazón Prisma y Naganadel ----------
function a10Swirl(g,X,Y,ts,big){const k=big?1.4:1;g.save();for(let i=0;i<5;i++){const a=ts/700+i*1.26,rr=(22-i*3.6)*k;g.strokeStyle=["#ff6ad5","#c774e8","#8795e8","#94d0ff","#ffffff"][i];g.lineWidth=3;g.globalAlpha=.85-i*.08;
  g.beginPath();g.ellipse(X,Y,rr,rr*.62,a,0.2,Math.PI*1.7);g.stroke()}g.globalAlpha=.9;const gr=g.createRadialGradient(X,Y,0,X,Y,10*k);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"rgba(255,106,213,0)");g.fillStyle=gr;g.beginPath();g.arc(X,Y,10*k,0,7);g.fill();g.restore()}
{const _x=exExtraEnts;exExtraEnts=function(ents,g,cx,cy,ts){const r=_x.apply(this,arguments);try{const s=stSt().s;
  if(EX.map==="cima"&&s>=49){const X=17*32-cx+16,Y=9*32-cy+8+Math.sin(ts/500)*3;ents.push({y:9.4,d:()=>a10Swirl(g,X,Y,ts,true)})}
  if(EX.map==="ultra"){const X=20*32-cx+16,Y=3*32-cy-4,lit=s>=52,a=(Math.sin(ts/(lit?300:900))+1)/2;
    ents.push({y:3.2,d:()=>{g.save();g.globalAlpha=lit?.55+a*.35:.25+a*.15;const gr=g.createRadialGradient(X,Y,0,X,Y,lit?70:40);gr.addColorStop(0,lit?"#fff7c0":"#6a4aa0");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(X,Y,lit?70:40,0,7);g.fill();g.restore()}});
    if(s===51){const im=stMonImg("Naganadel");if(im.complete&&im.naturalWidth){const Xn=20*32-cx+16,bob=Math.sin(ts/600)*5,Yn=4*32-cy+bob;ents.push({y:4.5,d:()=>g.drawImage(im,Xn-44,Yn-60,88,88)})}}}}catch(e){}return r}}
