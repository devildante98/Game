// =====================================================================================
// HISTORIA · ACTO VI «LA ORDEN DEL ECLIPSE» (9.9) — después de ser Campeón de la Liga
// 29 la Profesora Vega te llama · 30 Cueva Roca: Bruma vigila el pasadizo · 31 Ruinas del Eclipse
// 32 el altar: Lía y la Gran Maestra Eris · 33 vuelve al laboratorio · 34 continuará (Acto VII)
// Decisiones: llevar a Bruma contigo (f.a6.bru) y convencer a Lía o detenerla por la fuerza (f.a6.lia = "c" / "f").
// =====================================================================================
const a6F=()=>{const f=stSt().f;f.a6=f.a6&&typeof f.a6==="object"?f.a6:{};return f.a6};
// ---------- mapa nuevo: Ruinas del Eclipse (bajo la Cueva Roca, por el pasadizo por el que huyó Bruma) ----------
EXM.ruinas={n:"Ruinas del Eclipse",z:"cue",base:"c",music:"cave",npc:[],
  w:{"1":{to:"cueva",x:15,y:3,f:"d",look:"ladder"}},
  sg:{"14,18":"RUINAS DEL ECLIPSE\n«Cuando el sol se apague a mediodía, el Prisma despertará al que devora la luz.»",
    "9,12":"INSCRIPCIÓN ANTIGUA\nUn sol y una luna se tocan. Debajo, un Pokémon de cristal oscuro con los brazos abiertos.",
    "20,12":"INSCRIPCIÓN ANTIGUA\n«La Piedra Aurora guarda la luz. Quien la apague abrirá la puerta de la Isla Eclipse.»"},
  g:["XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXcccccAccccccXXXXXXXXX","XXXXXXXXXcXccccccccXcXXXXXXXXX",
    "XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXcccXccccXcccXXXXXXXXX","XXXXXXXXXcXccccccccXcXXXXXXXXX","XXXXXXXXXccccccccccccXXXXXXXXX","XXXXXXXXXXXXXcccXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXcccXXXXXXXXXXXXXX","XXXXXcccccckcccccckccccccXXXXX","XXXXcwwwcHccccccccccHcwwwcXXXX","XXXXcwwwccccccccccccccwwwcXXXX","XXXXcwwwccccccccccccccwwwcXXXX",
    "XXXXcckcccccccccccccccckccXXXX","XXXXXcccIccccccccccccccccXXXXX","XXXXXXXXXXXXcccccXXXXXXXXXXXXX","XXXXccccccccccHcccccccccccXXXX","XXXckcXccccccccccccccccXcccXXX",
    "XXXcccccccXccccccccXcccccccXXX","XXXccccccccccccccccccccckccXXX","XXXcccXccccccccccccccccXcIcXXX","XXXXccccckccccccccccccccccXXXX","XXXXXXXXXXXXXX1XXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"]};
// el pasadizo de la Cueva Roca (fila 2, donde estaba la pared del fondo)
try{const g=EXM.cueva.g;if(g[2][15]==="c")g[2]=g[2].slice(0,15)+"2"+g[2].slice(16);EXM.cueva.w["2"]={to:"ruinas",x:14,y:23,f:"u",look:"ladder"}}catch(e){}
XGGATE.ruinas=[31,"Una losa de piedra con el dibujo de un sol negro tapa el pasadizo. Alguien la vigila desde dentro de la cueva."];
XGZ.ruinas=[66,70,70];
try{WM_N.push({k:"ruinas",r:"alba",t:"cave",x:255,y:372});WM_E.push(["cueva","ruinas"]);if(WM_R.alba){WM_R.alba.tx=112;WM_R.alba.ty=372}}catch(e){}
// ---------- capítulos y objetivos ----------
const A6C=STO_CH.length;
STO_CH.push({c:"Acto VI",t:"La Orden del Eclipse"},{c:"Capítulo 23",t:"El pasadizo de Bruma"},{c:"Capítulo 24",t:"Las Ruinas del Eclipse"},{c:"Capítulo 25",t:"Traición en el altar"},{c:"Epílogo",t:"La sombra se extiende"});
Object.assign(STO_OBJ,{29:[A6C,"La Profesora Vega te ha llamado: ve a su laboratorio en Pueblo Brisa"],30:[A6C+1,"Busca a Lía en la Cueva Roca (Ruta 1 → norte)"],
  31:[A6C+2,"Explora las Ruinas del Eclipse (pasadizo del fondo de la Cueva Roca)"],32:[A6C+3,"Llega al altar del fondo de las Ruinas del Eclipse"],
  33:[A6C+4,"Vuelve al laboratorio y cuéntale a la Profesora Vega lo ocurrido"],34:[A6C+4,"La Orden del Eclipse ha huido a la Isla Eclipse… Continuará en el Acto VII"]});
// ---------- personajes nuevos: aspecto, imagen de combate, sprite del mapa y género ----------
Object.assign(STO_L,{aco:chClassLook("flaregrunt","a6-aco"),pen:chClassLook("mable","a6-pen"),eris:chClassLook("lusamine","a6-eris")});
const A6TRK=[[/^Acólito/,"flaregrunt"],[/Penumbra/,"mable"],[/Eris/,"lusamine"],[/^Lía$/,"scientistf"]];
A6TRK.forEach(r=>{if(typeof CH_SPRK!=="undefined"&&!CH_SPRK.includes(r[1]))CH_SPRK.push(r[1])});
{const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");for(const r of A6TRK)if(r[0].test(nm))return r[1];return _k.apply(this,arguments)}}
try{Object.assign(GX_NAME,{"Acólito":0,"Acólito del Eclipse":0,"Comandante Penumbra":1,"Gran Maestra Eris":1});
  Object.assign(GX_TXN,{"Acólito":"rogue_blue","Comandante Penumbra":"homemaker_black","Gran Maestra Eris":"homemaker_blonde"});
  TXN_NAMED.forEach(r=>{if(String(r[0]).includes("Bruma"))r[1]="goth_green"})}catch(e){}
// ---------- quién está en cada mapa ----------
{const _n=stNPCs;stNPCs=function(m){const L=_n(m),s=stSt().s,a=a6F();
  const P=(id,x,y,fc,n,look,o)=>L.push(Object.assign({sid:id,x:x,y:y,f:fc,n:n,look:look,t:[],sight:0,txt:"",id:"sto:"+m+":"+id,story:1,still:1,beat:true,px:x,py:y,f0:fc},o||{}));
  if(m==="cueva"&&s===30){if(!a.a1)P("a6a1",11,6,"r","Acólito",STO_L.aco,{sight:4});if(!a.a2)P("a6a2",19,7,"l","Acólito",STO_L.aco,{sight:4});P("bru7",17,3,"l","Bruma",STO_L.bruma)}
  if(m==="cueva"&&s>=31&&!a.bru)P("bru7",17,3,"l","Bruma",STO_L.bruma);
  if(m==="ruinas"&&s===31){if(!a.r1)P("a6r1",8,21,"r","Acólito",STO_L.aco,{sight:6});if(!a.r2)P("a6r2",21,19,"l","Acólito",STO_L.aco,{sight:7});
    if(!a.r3&&!a.bru)P("a6r3",14,13,"d","Acólito",STO_L.aco,{sight:3});if(a.bru)P("bru7",17,22,"l","Bruma",STO_L.bruma);P("a6pen",14,9,"d","Comandante Penumbra",STO_L.pen)}
  if(m==="ruinas"&&s===32){P("a6lia",13,4,"d","Lía",STO_L.lia);P("a6eris",15,4,"d","Gran Maestra Eris",STO_L.eris);if(a.bru)P("bru7",17,22,"l","Bruma",STO_L.bruma)}
  if(m==="lab"&&s>=33){P("noc7",10,4,"l","Noctis",STO_L.noctis);if(s===33)P("dan7",4,4,"r","Dani",STO_L.dani);if(a.bru)P("bru8",11,6,"l","Bruma",STO_L.bruma)}
  return L}}
// ---------- combates ----------
const A6T={a6a1:[["Golbat",70],["Mightyena",70],["Sableye",71]],a6a2:[["Banette",70],["Honchkrow",71],["Bronzong",71]],
  a6r1:[["Crobat",71],["Absol",71],["Drapion",72]],a6r2:[["Mismagius",71],["Skuntank",72],["Claydol",72]],a6r3:[["Chandelure",72],["Weavile",72],["Bronzong",73]],
  pen:[["Umbreon",73],["Mismagius",74],["Absol",74],["Bronzong",75],["Hydreigon",76]],
  lia:[["Espeon",75],["Porygon-Z",75],["Togekiss",76],["Ninetales",76],["Meganium",77]],
  eris:[["Lunatone",77],["Solrock",77],["Bronzong",78],["Chandelure",78],["Metagross",79],["Tyranitar",80]]};
const A6TX={a6a1:["¡Alto! La Gran Maestra ha prohibido el paso.","La Orden del Eclipse no tolera curiosos."],a6a2:["¿El Campeón de la Liga? La Orden ya contaba con tu visita…"],
  a6r1:["El sol se apagará y la luz será nuestra. ¡Apártate!"],a6r2:["Estas ruinas esperaron mil años al eclipse. ¡No vas a estropearlo ahora!"],a6r3:["La Comandante Penumbra no quiere interrupciones. ¡Lárgate!"]};
const a6Key={a6a1:"a1",a6a2:"a2",a6r1:"r1",a6r2:"r2",a6r3:"r3"};
const a6Aco=id=>stRun(async()=>{const g=stN(id);if(!g)return;await sApproach(g);await sSay(S_("Acólito",...A6TX[id]));
  const r=await sBattle(xTr("Acólito del Eclipse",A6T[id]),"trainer");
  if(!r){if(r===false)await sSay(S_("Acólito","El eclipse no espera a nadie. ¡Vuelve a casa!"));return}
  a6F()[a6Key[id]]=1;save();await sSay(S_("Acólito","Imposible… La Gran Maestra tenía razón contigo."));await sSay(["¡Recibes "+sGive({t:150000})+"!"]);await sFlash(1);sDel(id);snd("ui")});
["a6a1","a6a2","a6r1","a6r2","a6r3"].forEach(id=>{STX[id]=()=>a6Aco(id)});
// ---------- 29 · la llamada de la Profesora Vega ----------
STX.a6call=()=>stRun(async()=>{sStep(29);await sCard(A6C);snd("ui");
  await sSay(["📞 ¡Te está llamando la Profesora Vega!"].concat(S_("Profesora Vega","¿Me oyes? ¡Menos mal! Ha pasado algo muy extraño.","Hoy, a mediodía, el sol se ha apagado unos segundos sobre la Cima Aurora… y Latias ha salido huyendo.","Ven al laboratorio en cuanto puedas, por favor. Y… Lía no ha vuelto desde ayer.")))});
STX.a6lab=()=>stRun(async()=>{const v=stN("vega");if(v){sFaceTo(v)}
  await sSay(S_("Profesora Vega","¡Ya estás aquí! Gracias por venir tan rápido.","Lo de hoy no ha sido un eclipse normal. Ningún calendario lo anunciaba y solo se ha visto sobre la Cima Aurora.","La Piedra Aurora ha perdido su brillo. Es como si algo… se hubiera bebido su luz.","Lía estaba obsesionada con unas inscripciones de la Cueva Roca. Ayer fue a estudiarlas y no ha vuelto."));
  const d=sAddNear("dani","Dani",STO_L.dani);snd("ui");
  await sSay(S_("Dani","¡Tía! ¡He visto el eclipse desde Pueblo Brisa! ¡Todos los Pokémon se han escondido a la vez!","…Espera, ¿Lía ha desaparecido? Entonces no perdamos tiempo."));
  await sSay(S_("Profesora Vega","Dani, sube a la Cima Aurora y vigila la Piedra. Si vuelve a oscurecerse, avísame enseguida.","Y tú, por favor, ve a la Cueva Roca y busca a Lía. Ten cuidado: Ramiro dice que ha visto gente encapuchada por allí."));
  await sSay(S_("Dani","¡Entendido! Y oye… si encuentras a quien está detrás de esto, déjame un poco a mí, ¿eh?"));
  await sFade("fade",300);sDel("dani");await sFade("fadein",300);
  await sSay(["¡Recibes "+sGive({t:300000,it:{hpot:5,mrev:2}})+"!"]);sStep(30)});
// ---------- 30 · Cueva Roca: Bruma y el pasadizo ----------
STX.bru7=()=>stRun(async()=>{const s=stSt().s,a=a6F(),b=stN("bru7");
  if(s>=31){await sSay(S_("Bruma",a.bru?"¡Vamos! Lía está ahí abajo.":"Yo vigilo la entrada. Si alguien de la Orden intenta salir, se las verá conmigo."));return}
  if(!a.met){a.met=1;save();
    await sSay(S_("Bruma","¿Tú? Vaya… Cuánto tiempo.","Tranquilidad: ya no soy del Equipo Ocaso. Desde lo de la Cima Aurora intento arreglar lo que hice.","Esta mañana unos encapuchados han abierto el pasadizo por el que huí aquella vez. Se hacen llamar la Orden del Eclipse.","Una chica con bata entró detrás de ellos. Por la descripción… era Lía, la ayudante de la Profesora."))}
  if(!(a.a1&&a.a2)){await sSay(S_("Bruma","Esos dos acólitos vigilan la cueva. Mientras sigan ahí, la losa del pasadizo no se moverá.","Apártalos y yo me encargo de abrirla."));return}
  await sSay(S_("Bruma","¡Bien hecho! Así me gusta.","Mira: la losa tiene un sol negro grabado. Si empujamos las dos a la vez…"));snd("ui");await sFlash(1);
  await sSay(["¡La losa de piedra se desliza y deja al descubierto unas escaleras que bajan a las profundidades!"]);
  await sSay(S_("Bruma","Las Ruinas del Eclipse. Antes del Equipo Ocaso, ya había gente que adoraba este sitio.","Oye… ¿me dejas acompañarte? Conozco estas galerías. Y les debo una a los de la Orden."));
  const c=await sChoice("¿Dejas que Bruma te acompañe?",[{t:"Sí, vamos juntos",s:"Bruma te cubrirá en las ruinas"},{t:"Mejor vigila la entrada",s:"Así nadie de la Orden podrá escapar"}]);
  a.bru=c===0?1:0;save();
  await sSay(S_("Bruma",...(a.bru?["¡Gracias! No te arrepentirás. Te sigo de cerca."]:["Tiene sentido. Me quedo aquí: si alguien de la Orden intenta salir, se las verá conmigo."])));
  if(a.bru){await sFade("fade",250);sDel("bru7");await sFade("fadein",250)}else if(b){b.f="l"}
  sStep(31)});
// ---------- 31 · Ruinas del Eclipse ----------
STX.a6ruinas=()=>stRun(async()=>{const a=a6F();if(a.c31)return;a.c31=1;save();await sCard(A6C+2);
  await sSay(["El aire es frío y huele a piedra mojada. En las paredes brillan dibujos de soles y lunas…"]);
  if(a.bru){const b=stN("bru7");await sSay(S_("Bruma","Oigo pasos en la sala central. Yo me ocupo de ese acólito: tú sigue hacia el fondo.","¡Y lee las inscripciones! Puede que expliquen qué buscan."))}});
STX.a6pen=()=>stRun(async()=>{const a=a6F();if(a.pen)return;const p=stN("a6pen");if(p){sFaceTo(p);await sApproach(p)}
  await sSay(S_("Comandante Penumbra","Así que el Campeón de la Liga ha bajado hasta aquí. Qué honor tan… inoportuno.","Soy Penumbra, comandante de la Orden del Eclipse. La Gran Maestra está a punto de terminar el ritual.","Tu amiguita la investigadora nos ha sido muy útil. ¿No te lo ha contado? Vino por voluntad propia."));
  const r=await sBattle(xTr("Comandante Penumbra",A6T.pen),"trainer");
  if(!r){if(r===false)await sSay(S_("Comandante Penumbra","La luz siempre acaba apagándose. Vuelve cuando aceptes la oscuridad."));return}
  a.pen=1;save();await sSay(S_("Comandante Penumbra","…Tu luz es más fuerte de lo que pensaba.","Pasa, si tanto quieres. Pero lo que veas en el altar no te va a gustar."));
  await sFlash(2);sDel("a6pen");await sSay(["Penumbra se desvanece entre las sombras…","¡Recibes "+sGive({t:600000,it:{cand:3}})+"!"]);sStep(32)});
// ---------- 32 · el altar: Lía y la Gran Maestra Eris ----------
STX.a6altar=()=>stRun(async()=>{const a=a6F();if(stSt().s!==32)return;await sCard(A6C+3);
  const L=stN("a6lia"),E=stN("a6eris");
  await sSay(S_("Gran Maestra Eris","Llegas tarde. El Prisma Oscuro ya ha bebido la luz de la Piedra Aurora.","Soy Eris, Gran Maestra de la Orden del Eclipse. Quizá la Profesora Vega te haya hablado de mí… o quizá no se atreva."));
  if(L)L.f=dirTo(L.px,L.py,EX.x,EX.y)||"d";
  await sSay(S_("Lía","…Hola. No pongas esa cara.","Nadie me ha obligado. Durante años le dije a la Profesora que la Piedra Aurora escondía algo más, y nunca me escuchó.","Eris sí me escuchó. Con el Prisma podremos estudiar a un Pokémon que nadie ha visto en mil años."));
  const c=await sChoice("¿Qué haces?",[{t:"Intentar convencer a Lía",s:"Hablarle de Vega y de lo que arriesga"},{t:"Detenerla por la fuerza",s:"Quitarle el Prisma Oscuro en combate"}]);
  a.lia=c===0?"c":"f";save();let r;
  if(a.lia==="c"){
    await sSay(S_("Lía","…¿Que la Profesora no ha dormido desde que me fui? ¿Que ha mandado a medio pueblo a buscarme?","Yo… no lo sabía."));
    await sSay(S_("Gran Maestra Eris","Basta. Lía, no escuches a quien solo quiere que todo siga igual.","Si hay que convencerte a ti, Campeón, lo haré a mi manera."));
    r=await sBattle(xTr("Gran Maestra Eris",A6T.eris),"trainer")}
  else{await sSay(S_("Lía","¿De verdad vas a pelear conmigo? …Está bien. ¡Te enseñaré todo lo que he aprendido en el laboratorio!"));
    r=await sBattle(xTr("Lía",A6T.lia),"trainer")}
  if(!r){if(r===false)await sSay(S_("Gran Maestra Eris","Lo suponía. Vuelve cuando entiendas lo que está en juego."));return}
  await sSay(S_(a.lia==="c"?"Gran Maestra Eris":"Lía",...(a.lia==="c"?["…Qué fuerza. Tus Pokémon confían en ti sin dudar.","Pero el ritual ya ha terminado. Lía, nos vamos."]:["…He perdido. Tus Pokémon son increíbles.","Pero no pienso volver. Eris, ¡vámonos!"])));
  await sFlash(3);snd("ui");
  await sSay(["El Prisma Oscuro brilla con una luz negra… ¡Todo se oscurece durante un instante!"]);
  sDel("a6eris");sDel("a6lia");
  await sSay(S_("Gran Maestra Eris","Te espero en la Isla Eclipse, donde el sol nunca llega a salir. Allí despertará Necrozma."));
  if(a.lia==="c")await sSay(["Antes de desaparecer, Lía deja caer algo a tus pies…","¡Es su cuaderno de notas! En la última página pone: «Lo siento. Isla Eclipse, al este del mar de Alba.»"]);
  else await sSay(["Lía y Eris desaparecen. En el suelo solo queda un trozo de cristal negro, frío como la noche."]);
  await sSay(["¡Recibes "+sGive({t:1200000,it:{mb:1,cand:5}})+"!"]);
  if(a.bru){const b=stN("bru7");await sSay(S_("Bruma","¡He oído el estruendo! ¿Estás bien? …¿Se han ido?","Vamos al laboratorio. La Profesora tiene que saber esto."))}
  sStep(33)});
// ---------- 33 · epílogo en el laboratorio ----------
STX.a6epi=()=>stRun(async()=>{const a=a6F();if(stSt().s!==33)return;const v=stN("vega");if(v)sFaceTo(v);
  await sSay(S_("Profesora Vega","Por tu cara… ya sé que no traes buenas noticias.","¿Eris? ¿Has dicho Eris?","…Hace muchos años, Eris y yo estudiábamos juntas la Piedra Aurora. Era la mejor investigadora que he conocido.","Hasta que quiso «apagar» la Piedra para ver qué había dentro. Me negué, la expulsaron de la universidad… y desapareció."));
  await sSay(S_("Profesora Vega",...(a.lia==="c"?["Y Lía… me dejó su cuaderno. Siempre me pedía que leyera sus teorías y yo siempre estaba ocupada.","Esto también es culpa mía."]:["Y Lía se ha ido con ella. Siempre me pedía que leyera sus teorías y yo siempre estaba ocupada.","Esto también es culpa mía."])));
  await sSay(S_("Noctis","No es momento de culparse, Profesora. Conozco bien ese camino: yo también quise controlar algo que no entendía.","Necrozma es un Pokémon que devora la luz. Si Eris lo controla, el eclipse no terminará nunca."));
  await sSay(S_("Dani","Pues no hay más que hablar: vamos a la Isla Eclipse, traemos a Lía de vuelta y paramos a esa tal Eris.","…¿Alguien sabe dónde está esa isla?"));
  await sSay(S_("Profesora Vega",a.lia==="c"?"Según el cuaderno de Lía, al este del mar de Alba. Prepararé un barco: tardaré unos días.":"Según las inscripciones, más allá del mar de Alba. Tendré que investigar dónde exactamente: tardaré unos días.","Mientras tanto, entrena todo lo que puedas. Y toma esto: os hará falta a ti y a tus Pokémon."));
  if(a.bru)await sSay(S_("Bruma","Contad conmigo. Esta vez estaré en el lado correcto."));
  await sSay(["¡Recibes "+sGive({t:800000,it:{crys:2,mb:1}})+"!"]);
  try{if(typeof xgGive==="function"&&PM.Absol){xgGive("Absol",70);await sSay(S_("Noctis","Llévate también a Absol. Siente los desastres antes de que lleguen: te avisará del próximo eclipse.").concat(["¡Absol se ha unido a tu equipo de Exploración!"]))}}catch(e){}
  await sSay(S_("Dani","¡Yo me voy a entrenar! Cuando el barco esté listo, avisadme.","Lía… vamos a traerte de vuelta, ¿me oyes?"));await sFade("fade",300);sDel("dan7");await sFade("fadein",300);
  await sCard(A6C+4);sStep(34);
  await sSay(["✨ Fin del Acto VI. La historia continuará en el Acto VII: la Isla Eclipse."])});
// ---------- disparadores ----------
{const _t=stTalk;stTalk=function(n){const id=n.sid,s=stSt().s;
  if(id==="vega"&&EX.map==="lab"&&s===29)return STX.a6lab();
  if(id==="vega"&&EX.map==="lab"&&s===33)return STX.a6epi();
  if(id==="vega"&&EX.map==="lab"&&s===30)return stRun(()=>sSay(S_("Profesora Vega","Lía fue a la Cueva Roca, al norte de la Ruta 1. Por favor, encuéntrala.")));
  if(id==="vega"&&EX.map==="lab"&&s===34)return stRun(()=>sSay(S_("Profesora Vega","Sigo buscando la forma de llegar a la Isla Eclipse. Mientras tanto, entrena mucho: Eris no se lo pondrá fácil a nadie.")));
  if(id==="a6pen")return STX.a6pen();
  if(id==="a6lia"||id==="a6eris")return STX.a6altar();
  if(id==="noc7")return stRun(()=>sSay(S_("Noctis",s>=34?"Estoy ayudando a la Profesora a buscar la Isla Eclipse. Mientras tanto, entrena: Necrozma no es un Pokémon cualquiera.":"Necrozma… Ojalá no tengamos que verlo nunca. Pero si hace falta, estaré a tu lado.")));
  if(id==="dan7")return stRun(()=>sSay(S_("Dani","¡Cuando salga el barco, avísame! Esta vez no pienso quedarme vigilando una piedra.")));
  if(id==="bru8")return stRun(()=>sSay(S_("Bruma","La Profesora me ha dejado quedarme a ayudar. Quién me iba a decir que acabaría aquí…")));
  return _t(n)}}
{const _e=stEnter;stEnter=function(m){const s=stSt().s;if(EX.cut||EX.title)return _e(m);
  // al salir de la Liga después de ser Campeón, la Profesora Vega te llama
  if(s===28&&stSt().f.champ&&m!=="liga"){if(m==="lab"){sStep(29);return STX.a6lab()}return STX.a6call()}
  if(m==="lab"&&s===29)return STX.a6lab();
  if(m==="lab"&&s===33)return STX.a6epi();
  if(m==="cueva"&&s===30&&!a6F().c30){a6F().c30=1;save();return stRun(()=>sCard(A6C+1))}
  if(m==="ruinas"&&s===31)return STX.a6ruinas();
  return _e(m)}}
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&!EX.trans&&EX.map==="ruinas"){const s=stSt().s;
    if(s===31&&EX.y<=10&&!a6F().pen&&stN("a6pen"))STX.a6pen();
    else if(s===32&&EX.y<=7)STX.a6altar()}}catch(e){console.error(e)}return r}}
// el altar de las ruinas
{const _i=exInteract;exInteract=function(){try{if(EX.map==="ruinas"&&!EX.dlg&&!EX.cut){const[dx,dy]=EXDIR[EX.f];if(exAt(EX.x+dx,EX.y+dy)==="A"){const s=stSt().s;
      return stRun(()=>sSay(s>=33?["Un altar de piedra negra. En el hueco del centro aún queda el frío del Prisma Oscuro."]:["Un altar de piedra negra con un hueco en el centro. Algo muy frío descansaba aquí."]))}}}catch(e){}
  return _i.apply(this,arguments)}}
