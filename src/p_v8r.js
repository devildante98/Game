// =====================================================================================
// HISTORIA · ACTO VII «LA ISLA ECLIPSE» (9.10) — después del Acto VI
// 35 el barco está listo · 36 Puerto Umbrío · 37 las tres Piedras Lunares del Sendero Umbrío
// 38 Templo del Eclipse (Penumbra y Lía) · 39 el santuario (Eris y Necrozma) · 40 continuará (Acto VIII)
// Lía actúa según lo que elegiste en el altar (f.a6.lia): si la convenciste, te ayuda; si no, vuelve a combatir.
// =====================================================================================
const a7F=()=>{const f=stSt().f;f.a7=f.a7&&typeof f.a7==="object"?f.a7:{};return f.a7};
const A7MAP={"pu":["####################################","#..................................#","##...hhhhh..hhhh......#.hhhh......##","#....hhhhh..hhhh........hhhh.......#","#....hh6hh..h7hh........hhhh.......#","#......=.....=....................H#","#==================================1","#.................=.H..............#","#.................=...........o....#","#.##.......,,.....=.....,,.........#","#.#........,...=======...,...hhhh..#","#...hhhh.......==hhh==.......hhhh..#","#...hhhh.......==hhh==.......hhhh..#","#...hhhh.......=======.............#","#.................=.............##.#","#.....,,..#...o...=.......#..,.....#","#.................=..H.............#","~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"],
 "ruta6":["######################################2#######","#...........##........................=......#","#...TTTTT...##............TTTTTT......=.....I#","#...TTTTT...##......##....TTTTTT..Ao..=......#","#...TTTTT.A.##............TTTTTT......=..###.#","#...TTTTT...##............TTTTTT......=......#","#...TTTTT...##..#.........TTTTTT......=......#","#...........##........................=......#","#...........##....o...................=......#","#..H.................................H=.....o#","1======================================......#","#............................................#","#...............................##......TTTTT#","#---------....TTTTTTT...~~~~~~..##......TTTTT#","#.............TTTTTTT...~~~~~~..##......TTTTT#","#.........##..TTTTTTT...~~~~~~..##..#...TTTTT#","#..o..........TTTTTTT.A.~~~~~~..##......TTTTT#","#.............TTTTTTT...~~~~~~..##......TTTTT#","#..I.##.......TTTTTTT...........##......TTTTT#","#.............................I.##...........#","#...............................##...........#","##############################################"],
 "templo":["XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXcXcccAccccXcXXXXXXXXX","XXXXXXXXXcccXccccXcccXXXXXXXXX","XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXcXccccccccXcXXXXXXXXX","XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXXXXXcccXXXXXXXXXXXXXX","XXXXXXXXXXXXXcccXXXXXXXXXXXXXX","XXXXXXccccccccccccccccccXXXXXX","XXXXXXcwwcXcccccIccXcwwcXXXXXX","XXXXXXcwwcccccHccccccwwcXXXXXX","XXXXXXcwwcXccccccccXcwwcXXXXXX","XXXXXXccccccccccccccccccXXXXXX","XXXXXXXXXXXXXcccXXXXXXXXXXXXXX","XXXXXXXXXXXXXcccXXXXXXXXXXXXXX","XXXXXccccccccccccccccccccXXXXX","XXXXcccXccccccHcccccccXcccXXXX","XXXXcccccccXccccccXccccckcXXXX","XXXXckccccccccccccccccccccXXXX","XXXXcccXccccccccccccccXcccXXXX","XXXXccIcccccccccccccccccccXXXX","XXXXXccccccccccccccccccccXXXXX","XXXXXXXXXXXXXX1XXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"]};
// ---------- mapas nuevos: Puerto Umbrío, su Centro y su Tienda, Sendero Umbrío y Templo del Eclipse ----------
EXM.pu={n:"Puerto Umbrío",z:"",base:".",pal:"storm",music:"town",g:A7MAP.pu,
  bld:[{k:"center",x:5,y:2,w:5,h:3,door:2},{k:"mart",x:12,y:2,w:4,h:3,door:1},{k:"house",x:24,y:2,w:4,h:3,door:-1},{k:"house2",x:29,y:10,w:4,h:3,door:-1},{k:"house",x:4,y:11,w:4,h:3,door:-1},{k:"fountain",x:17,y:11,w:3,h:2,door:-1}],
  w:{"1":{to:"ruta6",x:1,y:10,f:"r",look:"path"},"6":{to:"centro_pu",x:7,y:8,f:"u",look:"door"},"7":{to:"tienda_pu",x:7,y:8,f:"u",look:"door"}},
  sg:{"20,7":"PUERTO UMBRÍO\nAquí el sol nunca termina de salir.","34,5":"→ SENDERO UMBRÍO\nAl norte, el Templo del Eclipse.","21,16":"↓ MUELLE\nEl barco de la Profesora Vega espera aquí."},
  npc:[{x:9,y:8,f:"d",n:"Pescadera Ivet",t:[],sight:0,txt:"",cls:"lady",chat:["Desde que llegaron los encapuchados, el sol no sale del todo.","Los peces ya no saben si es de día o de noche… y yo tampoco."]},
    {x:27,y:8,f:"d",n:"Anciano Orión",t:[],sight:0,txt:"",cls:"veteran",chat:["Mi abuelo decía que en el templo duerme un Pokémon que se come la luz.","Las Piedras Lunares del sendero lo mantenían dormido. Ojalá siga siendo así."]},
    {x:23,y:14,f:"l",n:"Niña Luna",t:[],sight:0,txt:"",cls:"lass",chat:["¿Tú también has venido a ver el eclipse? Mi mamá dice que no lo mire.","¡Me gusta el cielo morado! Pero echo de menos el sol."]}]};
EXM.centro_pu=Object.assign(JSON.parse(JSON.stringify(EXM.centro_pc)),{n:"Centro Pokémon de Puerto Umbrío",w:{"1":{to:"pu",x:7,y:5,f:"d",look:"mat"}},npc:[]});
EXM.tienda_pu=Object.assign(JSON.parse(JSON.stringify(EXM.tienda_pc)),{n:"Tienda Pokémon de Puerto Umbrío",w:{"1":{to:"pu",x:13,y:5,f:"d",look:"mat"}},npc:[]});
EXM.ruta6={n:"Sendero Umbrío",z:"tor",base:".",pal:"storm",music:"route",g:A7MAP.ruta6,
  w:{"1":{to:"pu",x:34,y:6,f:"l",look:"path"},"2":{to:"templo",x:14,y:23,f:"u",look:"cave"}},
  sg:{"3,9":"SENDERO UMBRÍO\n← Puerto Umbrío · Templo del Eclipse ↑","37,9":"TEMPLO DEL ECLIPSE ↑\nSolo se abre cuando brillan las tres Piedras Lunares."},
  npc:[{x:6,y:8,f:"d",n:"Médium Noa",t:["Haunter","Mismagius","Dusclops"],sight:4,txt:"Los espíritus de la isla están inquietos… ¡y yo también!"},
    {x:20,y:11,f:"u",n:"Psíquico Ulises",t:["Alakazam","Bronzong","Xatu"],sight:3,txt:"He previsto este combate. Y también tu derrota."},
    {x:30,y:8,f:"l",n:"Vidente Alma",t:["Gardevoir","Grumpig","Medicham"],sight:4,txt:"Las cartas dicen que hoy el sol volverá… si eres digno."},
    {x:40,y:7,f:"l",n:"Acólito Rufo",t:["Honchkrow","Banette","Skuntank"],sight:2,txt:"¡El templo es de la Orden! ¡Media vuelta!"}]};
EXM.templo={n:"Templo del Eclipse",z:"tor",base:"c",music:"cave",g:A7MAP.templo,npc:[],
  w:{"1":{to:"ruta6",x:38,y:1,f:"d",look:"ladder"}},
  sg:{"14,18":"TEMPLO DEL ECLIPSE\n«Aquí duerme el que devora la luz. Que nadie lo despierte.»","14,12":"INSCRIPCIÓN\nUn Pokémon de cristal negro abraza al sol… y el sol desaparece."}};
// ---------- integración: barco, zonas, mapa de la región y tienda ----------
REG.push({k:"ecl",n:"Isla Eclipse · Puerto Umbrío",m:"pu",x:18,y:16,need:8,from:35,pass:35});SAILOR.pu=[18,19];
Object.assign(XGZ,{ruta6:[72,76,75],templo:[75,78,77]});
Object.assign(XGGATE,{ruta6:[37,"Unos acólitos de la Orden cortan el camino. Habla primero con la gente de Puerto Umbrío."],templo:[38,"Las puertas de piedra del templo están selladas. Brillan tres huecos con forma de luna…"]});
try{WM_R.ecl={n:"Isla Eclipse",c:"#5d4b86",d:"#1e1535",tx:640,ty:452};
  // la región de Tormenta se aparta un poco a la derecha para dejar sitio a la isla
  const TP={ct:[800,585],ruta4:[910,585],torre:[910,505]};WM_N.forEach(n=>{const p=TP[n.k];if(p){n.x=p[0];n.y=p[1]}});if(WM_R.tor){WM_R.tor.tx=855;WM_R.tor.ty=452}
  if(typeof WM_DECO!=="undefined")WM_DECO.tor=[[760,520,"⚡"],[965,620,"🌩️"],[860,630,"⚡"]];
  WM_N.push({k:"pu",r:"ecl",t:"town",x:640,y:598},{k:"ruta6",r:"ecl",t:"route",x:640,y:543},{k:"templo",r:"ecl",t:"tower",x:640,y:488});
  WM_E.push(["pu","ruta6"],["ruta6","templo"]);WM_SEA.push(["playa","pu"]);Object.assign(WM_IN,{centro_pu:"pu",tienda_pu:"pu"});
  if(typeof WM_DECO!=="undefined")WM_DECO.ecl=[[592,520,"🌑"],[690,570,"🌙"]]}catch(e){}
XS_TOWN.pu={n:"Puerto Umbrío",it:["ub","hpot","mpot","mrev","elix","meter","melix"],st:["dusk-stone","moon-stone","dawn-stone","shiny-stone","reaper-cloth","razor-claw"],
  mt:[["ghost",3],["dark",3],["psychic",3],["fairy",2]],ms:["Maquinación","Paz Mental","Danza Espada","Agilidad"],hold:["cspecs","wglass","lorb","left","bsludge","ebelt"],mint:["mint1","mint3","mint5","mint10","mint13","mint15","mint17","mint20","mint23"]};
// ---------- capítulos y objetivos ----------
const A7C=STO_CH.length;
STO_CH.push({c:"Acto VII",t:"La Isla Eclipse"},{c:"Capítulo 27",t:"Las Piedras Lunares"},{c:"Capítulo 28",t:"El Templo del Eclipse"},{c:"Final del Acto VII",t:"El que devora la luz"});
const A7ST=[[10,4],[22,16],[34,3]];// Piedras Lunares del Sendero Umbrío
const a7Lit=()=>A7ST.filter((p,i)=>a7F()["st"+i]).length;
Object.assign(STO_OBJ,{34:[STO_OBJ[34][0],"La Profesora Vega te espera en su laboratorio: ¡el barco a la Isla Eclipse está listo!"],
  35:[A7C,"Habla con el marinero del muelle de la Playa Coral y viaja a la Isla Eclipse"],36:[A7C,"Habla con la Guardiana Nerea, junto a la fuente de Puerto Umbrío"],
  38:[A7C+2,"Entra en el Templo del Eclipse (Sendero Umbrío → norte)"],39:[A7C+2,"Llega al santuario del fondo del templo"],
  40:[A7C+3,"Necrozma vuela hacia la región de Alba… Continuará en el Acto VIII"]});
Object.defineProperty(STO_OBJ,37,{configurable:true,enumerable:true,get:()=>[A7C+1,"Enciende las tres Piedras Lunares del Sendero Umbrío ("+a7Lit()+"/3)"]});
// ---------- personajes nuevos ----------
Object.assign(STO_L,{nerea:chClassLook("lady","a7-nerea")});
try{Object.assign(GX_NAME,{"Guardiana Nerea":1,"Acólito Rufo":0});Object.assign(GX_TXN,{"Guardiana Nerea":"homemaker_brown","Acólito Rufo":"rogue_red"})}catch(e){}
{const _n=stNPCs;stNPCs=function(m){const L=_n(m),s=stSt().s,a=a7F(),a6=stSt().f.a6||{};
  const P=(id,x,y,fc,n,look,o)=>L.push(Object.assign({sid:id,x:x,y:y,f:fc,n:n,look:look,t:[],sight:0,txt:"",id:"sto:"+m+":"+id,story:1,still:1,beat:true,px:x,py:y,f0:fc},o||{}));
  if(m==="pu"&&s>=36){P("nerea",19,9,"d","Guardiana Nerea",STO_L.nerea);P("noc9",21,9,"d","Noctis",STO_L.noctis);if(a6.bru)P("bru9",22,14,"l","Bruma",STO_L.bruma);
    if(s<=37||s>=40)P("dan9",16,9,"d","Dani",STO_L.dani);if(s>=40&&a.liaJ)P("lia9",17,14,"r","Lía",STO_L.lia)}
  if(m==="ruta6"&&s===37){if(!a.g0)P("a7g0",10,6,"d","Acólito",STO_L.aco,{sight:3});if(!a.g1)P("a7g1",22,18,"u","Acólito",STO_L.aco,{sight:1});if(!a.g2)P("a7g2",34,5,"d","Acólito",STO_L.aco,{sight:3})}
  if(m==="ruta6"&&s===38)P("dan9",37,2,"r","Dani",STO_L.dani);
  if(m==="templo"&&s===38){if(!a.pen)P("a7pen",14,16,"d","Comandante Penumbra",STO_L.pen);P("a7lia",14,9,"d","Lía",STO_L.lia);P("a7eris",14,5,"d","Gran Maestra Eris",STO_L.eris)}
  if(m==="templo"&&s===39)P("a7eris",14,5,"d","Gran Maestra Eris",STO_L.eris);
  return L}}
// ---------- combates ----------
const A7T={a7g0:[["Banette",74],["Honchkrow",75],["Bronzong",75],["Absol",76]],a7g1:[["Mismagius",74],["Drapion",75],["Claydol",75],["Weavile",76]],a7g2:[["Chandelure",75],["Skuntank",75],["Sableye",76],["Crobat",76]],
  pen:[["Umbreon",78],["Mismagius",78],["Absol",79],["Bronzong",79],["Hydreigon",81]],
  lia:[["Espeon",79],["Porygon-Z",79],["Togekiss",80],["Ninetales",80],["Meganium",82]],
  eris:[["Lunatone",80],["Solrock",80],["Bronzong",81],["Chandelure",82],["Metagross",83],["Tyranitar",84]]};
const a7Aco=id=>stRun(async()=>{const g=stN(id);if(!g)return;await sApproach(g);
  await sSay(S_("Acólito",...({a7g0:["¡Esta Piedra Lunar no se toca! La Gran Maestra quiere el templo cerrado."],a7g1:["La luz de la piedra me da dolor de cabeza… ¡y tú también!"],a7g2:["Si enciendes las tres piedras, el templo se abrirá. ¡Y eso no puede pasar!"]})[id]));
  const r=await sBattle(xTr("Acólito del Eclipse",A7T[id]),"trainer");
  if(!r){if(r===false)await sSay(S_("Acólito","La isla es de la Orden. ¡Vuelve a tu barco!"));return}
  a7F()[id.slice(2)]=1;save();await sSay(S_("Acólito","¡No puede ser! Me retiro al templo…"));await sSay(["¡Recibes "+sGive({t:250000})+"!"]);await sFlash(1);sDel(id);snd("ui")});
["a7g0","a7g1","a7g2"].forEach(id=>{STX[id]=()=>a7Aco(id)});
// ---------- 34 · el barco está listo ----------
STX.a7barco=()=>stRun(async()=>{const v=stN("vega");if(v)sFaceTo(v);const a6=stSt().f.a6||{};
  await sSay(S_("Profesora Vega","¡Por fin! El barco ya está listo. Lo he preparado con el marinero de la Playa Coral.",
    a6.lia==="c"?"El cuaderno de Lía lo dejaba claro: la Isla Eclipse está al este del mar de Alba. Sin él no la habríamos encontrado.":"Noctis y yo hemos comparado las inscripciones con los mapas antiguos: la Isla Eclipse está al este del mar de Alba.",
    "Dani y Noctis ya están en el muelle. Tráenos a Lía de vuelta… y detén a Eris antes de que despierte a Necrozma."));
  await sSay(["¡Recibes "+sGive({t:500000,it:{mrev:3,meter:3}})+"!"]);sStep(35)});
// ---------- 35 → 36 · llegada a Puerto Umbrío ----------
STX.a7llegada=()=>stRun(async()=>{if(stSt().s!==35)return;sStep(36);await sCard(A7C);const a6=stSt().f.a6||{};
  await sSay(["El barco atraca en un puerto tranquilo. El cielo está teñido de morado y el sol, medio tapado por una sombra negra, no termina de salir…"]);
  const d=stN("dan9")||sAddNear("dan9","Dani",STO_L.dani);snd("ui");
  await sSay(S_("Dani","¡Qué sitio más raro! Son las doce del mediodía y parece que está anocheciendo."));
  await sSay(S_("Noctis","Es el Prisma Oscuro. Eris ya ha empezado a beberse la luz de la isla.","Busquemos a alguien de aquí: la gente de la fuente parece saber algo."));
  if(a6.bru)await sSay(S_("Bruma","Yo vigilo el puerto. Si la Orden intenta huir en barco, no llegará muy lejos."))});
STX.nerea=()=>stRun(async()=>{const s=stSt().s,n=stN("nerea");if(n)sFaceTo(n);
  if(s===36){await sSay(S_("Guardiana Nerea","Vosotros no sois de la Orden… Soy Nerea, guardiana de la isla. Mi familia cuida el Templo del Eclipse desde hace siglos.",
      "Hace unos días llegaron los encapuchados. Su jefa, Eris, apagó las tres Piedras Lunares del Sendero Umbrío y selló el templo por dentro.",
      "Las piedras mantenían dormido al Pokémon que devora la luz. Si las enciendes otra vez, las puertas del templo se abrirán.","Pero cuidado: sus acólitos las vigilan."));
    await sSay(S_("Dani","Tres piedras, tres acólitos… ¡Esto es lo tuyo, Campeón! Yo te espero a la entrada del templo."));
    await sSay(["¡Recibes "+sGive({t:300000,it:{hpot:5}})+"!"]);sStep(37);await sCard(A7C+1);return}
  if(s===37){await sSay(S_("Guardiana Nerea","Las tres Piedras Lunares están en el Sendero Umbrío, al este del pueblo. Llevas "+a7Lit()+" de 3."));return}
  if(s>=40){await sSay(S_("Guardiana Nerea","Necrozma ha escapado… pero has devuelto la esperanza a esta isla. Gracias.","Si necesitas descansar, el Centro Pokémon siempre está abierto."));return}
  await sSay(S_("Guardiana Nerea","El templo está al norte del sendero. Que la luz te acompañe."))});
// ---------- 37 · las Piedras Lunares ----------
const a7Stone=i=>stRun(async()=>{const a=a7F(),s=stSt().s;
  if(a["st"+i]){await sSay(["La Piedra Lunar brilla con una luz plateada y tranquila."]);return}
  if(s<37){await sSay(["Una piedra con forma de media luna. Está fría y apagada."]);return}
  if(!a["g"+i]){await sSay(["Un acólito de la Orden vigila esta Piedra Lunar. Primero tendrás que apartarlo."]);return}
  await sSay(["Pones la mano sobre la piedra apagada…"]);snd("lvl");await sFlash(1);a["st"+i]=1;save();
  const n=a7Lit();await sSay(["¡La Piedra Lunar se enciende con una luz plateada! ("+n+"/3)","¡Recibes "+sGive({t:100000})+"!"]);stHud();
  if(n>=3){await sW(300);await sFlash(2);snd("ui");await sSay(["Las tres Piedras Lunares brillan a la vez… ¡A lo lejos, se oye cómo se abren unas enormes puertas de piedra!"]);
    sStep(38);await sCard(A7C+2)}});
// ---------- 38 · Templo del Eclipse: Penumbra y Lía ----------
STX.a7pen=()=>stRun(async()=>{const a=a7F();if(a.pen)return;const p=stN("a7pen");if(p){sFaceTo(p);await sApproach(p)}
  await sSay(S_("Comandante Penumbra","Otra vez tú. ¿Es que no aprendiste nada en las ruinas?","Esta vez no hay sombras donde esconderse. ¡Lo daré todo!"));
  const r=await sBattle(xTr("Comandante Penumbra",A7T.pen),"trainer");
  if(!r){if(r===false)await sSay(S_("Comandante Penumbra","Vuelve cuando quieras… la oscuridad no tiene prisa."));return}
  a.pen=1;save();await sSay(S_("Comandante Penumbra","…Ya basta. Sigo a Eris porque me prometió un mundo sin miedo a la noche.","Pero ahí dentro está despertando algo que ni ella entiende. Si quieres pararla, date prisa."));
  await sFlash(1);sDel("a7pen");await sSay(["Penumbra se aparta y desaparece por un pasadizo lateral…","¡Recibes "+sGive({t:900000,it:{cand:4}})+"!"])});
STX.a7lia=()=>stRun(async()=>{const a=a7F(),a6=stSt().f.a6||{};if(a.liaJ)return;const L=stN("a7lia");if(L)sFaceTo(L);
  if(a6.lia==="c"){
    await sSay(S_("Lía","¡Por fin llegas! No digas nada… sé que no merezco que me escuches.","Después del altar no pude dejar de pensar en lo que me dijiste. Leí las inscripciones del templo con calma…",
      "…y Eris mintió. Necrozma no se puede controlar. Si despierta, se beberá toda la luz: la de la isla, la de Alba… la de todo.","Déjame ir contigo. Conozco el ritual: puedo ayudarte a romperlo."))}
  else{await sSay(S_("Lía","¿Tú otra vez? ¡No pienso dejar que estropees el ritual!"));
    const r=await sBattle(xTr("Lía",A7T.lia),"trainer");
    if(!r){if(r===false)await sSay(S_("Lía","Vete a casa. Esto ya no tiene nada que ver contigo."));return}
    await sSay(S_("Lía","…Otra vez. Mis Pokémon no quieren pelear contra los tuyos. Ni siquiera yo quiero, la verdad.","Esta mañana leí la inscripción de la sala central… Necrozma no se puede controlar. Eris lo sabe y no le importa.","Si de verdad queréis pararla… dejad que os ayude. Conozco el ritual."))}
  a.liaJ=1;save();await sSay(["¡Lía se une a ti para detener a Eris!"].concat(S_("Lía","Eris está en el santuario, al fondo. ¡Vamos!")));
  await sFade("fade",250);sDel("a7lia");await sFade("fadein",250);sStep(39)});
// ---------- 39 · el santuario: Eris y Necrozma ----------
STX.a7eris=()=>stRun(async()=>{if(stSt().s!==39)return;const a=a7F(),E=stN("a7eris");if(E)sFaceTo(E);
  await sSay(S_("Gran Maestra Eris","Lía… ¿tú también? Qué decepción.","Da igual. El Prisma Oscuro ya ha absorbido la luz de la isla. Solo falta un último paso…"));
  const lia=sAddNear("lia9","Lía",STO_L.lia);
  await sSay(S_("Lía","¡Eris, para! ¡Las inscripciones lo dicen claro: Necrozma no obedece a nadie!"));
  await sSay(S_("Gran Maestra Eris","Las inscripciones las escribieron quienes tenían miedo. Yo no lo tengo.","Si quieres detenerme, Campeón, tendrás que vencerme."));
  const r=await sBattle(xTr("Gran Maestra Eris",A7T.eris),"trainer");
  if(!r){if(r===false)await sSay(S_("Gran Maestra Eris","Lo sabía. La luz siempre acaba perdiendo."));sDel("lia9");return}
  await sSay(S_("Gran Maestra Eris","…Imposible. Toda mi investigación… vencida por un entrenador y su equipo."));
  await sFlash(3);snd("lvl");
  await sSay(["¡El Prisma Oscuro se le escapa de las manos y se clava en el altar!","El templo entero tiembla… Del altar surge un Pokémon de cristal negro, con los brazos abiertos como un sol apagado."]);
  await sSay(S_("Gran Maestra Eris","¡Necrozma! ¡Soy yo quien te ha despertado! ¡Obedéceme!"));
  await sFlash(3);await sSay(["Necrozma ni siquiera la mira. Absorbe el Prisma Oscuro con un destello cegador…","…y atraviesa el techo del templo, volando hacia el oeste. Hacia la región de Alba."]);
  sDel("a7eris");const d=sAddNear("dan9","Dani",STO_L.dani),n=sAddNear("noc9","Noctis",STO_L.noctis);
  await sSay(S_("Dani","¡Hemos oído el estruendo desde fuera! ¿Qué ha sido eso?"));
  await sSay(S_("Noctis","Necrozma. Y va hacia el oeste… hacia la Cima Aurora.","Si se bebe la luz de la Piedra Aurora, el eclipse no terminará nunca. En ningún sitio."));
  await sSay(S_("Lía","Es culpa mía. Yo ayudé a despertarlo.","…Pero también sé cómo funciona el Prisma. Si llegamos a tiempo, quizá podamos devolverle la luz."));
  await sSay(S_("Gran Maestra Eris","…Llevadme con vosotros. Yo lo empecé: quiero ayudar a terminarlo.","Quedaos con esto. Lo necesitaréis más que yo."));
  await sSay(["¡Recibes "+sGive({t:2500000,it:{mb:1,crys:2,cand:5}})+"!"]);
  await sSay(S_("Dani","¡Pues al barco! ¡Volvemos a Alba!"));
  await sFade("fade",350);sDel("dan9");sDel("noc9");sDel("lia9");await sFade("fadein",350);
  sStep(40);await sCard(A7C+3);await sSay(["✨ Fin del Acto VII. La historia continuará en el Acto VIII: la batalla por la luz."])});
// ---------- disparadores ----------
{const _t=stTalk;stTalk=function(n){const id=n.sid,s=stSt().s;
  if(id==="vega"&&EX.map==="lab"&&s===34)return STX.a7barco();
  if(id==="vega"&&EX.map==="lab"&&s>=35&&s<40)return stRun(()=>sSay(S_("Profesora Vega","El barco te espera en el muelle de la Playa Coral. ¡Tráenos a Lía!")));
  if(id==="vega"&&EX.map==="lab"&&s>=40)return stRun(()=>sSay(S_("Profesora Vega","¿Necrozma viene hacia aquí? …Prepárate. Estoy buscando la forma de enfrentarnos a él.")));
  if(id==="noc7"&&s>=35)return stRun(()=>sSay(S_("Noctis","Dani y yo nos adelantamos al muelle. ¡Te esperamos en la isla!")));
  if(id==="nerea")return STX.nerea();
  if(id==="a7pen")return STX.a7pen();
  if(id==="a7lia")return STX.a7lia();
  if(id==="a7eris")return STX.a7eris();
  if(id==="dan9")return stRun(()=>sSay(S_("Dani",s===38?"¡Las piedras brillan y las puertas están abiertas! Entra tú primero: yo vigilo que no salga nadie.":s>=40?"¡Necrozma va hacia Alba! Tenemos que prepararnos.":"¡Venga, Campeón! Esas piedras no se van a encender solas.")));
  if(id==="noc9")return stRun(()=>sSay(S_("Noctis",s>=40?"Lo que viene será lo más difícil. Entrena todo lo que puedas.":"Eris fue la maestra de mi maestro, el Doctor Ícaro. Conozco bien su forma de pensar… y su orgullo.")));
  if(id==="bru9")return stRun(()=>sSay(S_("Bruma",s>=40?"Al final la Orden se ha deshecho sola. Como nosotros, en su día.":"Ningún barco de la Orden saldrá de este puerto mientras yo esté aquí.")));
  if(id==="lia9")return stRun(()=>sSay(S_("Lía","Gracias por no rendirte conmigo. Cuando todo acabe, le pediré perdón a la Profesora en persona.")));
  return _t(n)}}
{const _e=stEnter;stEnter=function(m){const s=stSt().s;
  // la llegada en barco se hace mientras termina el viaje: se espera a que acabe la escena del marinero
  if(m==="pu"&&s===35){const go=k=>{if(EX.map!=="pu"||stSt().s!==35)return;if(EX.cut||EX.dlg||EX.trans){if(k<60)setTimeout(()=>go(k+1),300);return}STX.a7llegada()};go(0);return}
  if(EX.cut||EX.title)return _e(m);
  if(m==="lab"&&s===34)return STX.a7barco();
  return _e(m)}}
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&!EX.trans&&EX.map==="templo"){const s=stSt().s,a=a7F();
    if(s===38&&EX.y<=16&&!a.pen&&stN("a7pen"))STX.a7pen();
    else if(s===38&&EX.y<=10&&a.pen)STX.a7lia();
    else if(s===39&&EX.y<=7)STX.a7eris()}}catch(e){console.error(e)}return r}}
// las Piedras Lunares (encendidas o apagadas) y el altar del templo
{const _o=xObj;xObj=function(c,x,y){try{if(c==="A"&&EX.map==="ruta6"){const i=A7ST.findIndex(p=>p[0]===x&&p[1]===y);if(i>=0)return xAltar(!!a7F()["st"+i])}if(c==="A"&&EX.map==="templo")return xAltar(stSt().s<40)}catch(e){}return _o.apply(this,arguments)}}
{const _i=exInteract;exInteract=function(){try{if(!EX.dlg&&!EX.cut&&(EX.map==="ruta6"||EX.map==="templo")){const[dx,dy]=EXDIR[EX.f],x=EX.x+dx,y=EX.y+dy;if(exAt(x,y)==="A"){
      if(EX.map==="templo")return stRun(()=>sSay(stSt().s>=40?["El altar está vacío y frío. En el techo se ve el agujero por el que escapó Necrozma."]:["Un altar de cristal negro que late como un corazón. Da escalofríos."]));
      const i=A7ST.findIndex(p=>p[0]===x&&p[1]===y);if(i>=0)return a7Stone(i)}}}catch(e){}
  return _i.apply(this,arguments)}}
// el crepúsculo eterno de la Isla Eclipse: un velo morado y un sol tapado en el cielo (también con los gráficos de Tuxemon)
{const ECL={pu:1,ruta6:1};const _l=xLight;xLight=function(g,W,H,cx,cy){const r=_l.apply(this,arguments);try{if(ECL[EX.map]&&stSt().s<43){
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"rgba(46,18,92,.42)");gr.addColorStop(1,"rgba(70,30,110,.26)");g.fillStyle=gr;g.fillRect(0,0,W,H)}}catch(e){}return r}}
// los NPC de regalos se colocan antes que los personajes de los actos nuevos: si alguno queda pegado a uno de ellos, se
// recoloca en otro sitio libre (mismo id, así no cambia si ya diste o recibiste su regalo)
{const _n=stNPCs;stNPCs=function(m){const L=_n(m);try{const gifts=L.filter(n=>/^gift\d/.test(n.sid||""));if(!gifts.length)return L;
  const others=L.filter(n=>!/^gift\d/.test(n.sid||"")),near=g=>others.some(o=>Math.abs(o.x-g.x)<=1&&Math.abs(o.y-g.y)<=1);if(!gifts.some(near))return L;
  const M=EXM[m],taken=new Set();(M.npc||[]).forEach(n=>taken.add(n.x+","+n.y));others.forEach(n=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)taken.add((n.x+a)+","+(n.y+b))});
  const sp=xGiftSpots(m,M,taken);gifts.forEach((g,i)=>{const s=sp[i];if(s){g.x=g.px=s[0];g.y=g.py=s[1]}else g._del=1});return L.filter(n=>!n._del)}catch(e){return L}}}
