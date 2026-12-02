// =====================================================================================
// HISTORIA · ACTO VIII «LA BATALLA POR LA LUZ» (9.11) — final de la saga del Eclipse
// 40 vuelve a Alba (en sombras) · 41 reunión en el laboratorio → sube a la Cima Aurora y ayuda a tus aliados contra las sombras
// 42 Necrozma en el lago de la cima · 43 vuelve al laboratorio · 44 epílogo: la luz ha vuelto
// Tus decisiones anteriores cambian escenas: quién te ayuda en la ladera (Bruma o Penumbra) y cómo se reconcilian Lía y Vega.
// =====================================================================================
const a8F=()=>{const f=stSt().f;f.a8=f.a8&&typeof f.a8==="object"?f.a8:{};return f.a8};
const A8C=STO_CH.length;
STO_CH.push({c:"Acto VIII",t:"La batalla por la luz"},{c:"Capítulo 31",t:"La ladera en sombras"},{c:"Capítulo 32",t:"El que devora la luz"},{c:"Epílogo",t:"Un nuevo amanecer… otra vez"});
// en la ladera te ayudan Dani, Noctis y Bruma (si te acompañó en el Acto VI) o Penumbra (si no)
const a8Third=()=>((stSt().f.a6||{}).bru?["bru","Bruma"]:["pen","Comandante Penumbra"]);
const A8AL=[{k:"dan",n:"Dani",x:15,y:33,f:"l",m:"Banette"},{k:"noc",n:"Noctis",x:13,y:24,f:"r",m:"Mismagius"},{k:"thr",x:15,y:14,f:"l",m:"Hydreigon"}];
const a8Help=()=>A8AL.filter(a=>a8F()[a.k]).length;
Object.assign(STO_OBJ,{40:[STO_OBJ[40][0],"Vuelve a Alba con el marinero del muelle y reúnete con la Profesora Vega en su laboratorio"],
  42:[A8C+2,"Llega al lago de lo alto de la Cima Aurora y enfréntate a Necrozma"],
  43:[A8C+3,"Vuelve al laboratorio de la Profesora Vega"],
  44:[A8C+3,"¡Has devuelto la luz a Alba! La saga del Eclipse ha terminado (vuelve a ver a tus amigos cuando quieras)"]});
Object.defineProperty(STO_OBJ,41,{configurable:true,enumerable:true,get:()=>[A8C+1,"Sube a la Cima Aurora (Pueblo Brisa → norte) y ayuda a tus aliados contra las sombras ("+a8Help()+"/3)"]});
// ---------- quién está en cada mapa ----------
{const _n=stNPCs;stNPCs=function(m){const L=_n(m),s=stSt().s,a=a8F(),a6=stSt().f.a6||{};
  const P=(id,x,y,fc,n,look,o)=>L.push(Object.assign({sid:id,x:x,y:y,f:fc,n:n,look:look,t:[],sight:0,txt:"",id:"sto:"+m+":"+id,story:1,still:1,beat:true,px:x,py:y,f0:fc},o||{}));
  if(m==="lab"&&(s===40||s>=43)){P("lia8",12,4,"l","Lía",STO_L.lia);P("eri8",2,4,"r","Gran Maestra Eris",STO_L.eris);if(s===40||s===43)P("dan8",4,6,"r","Dani",STO_L.dani)}
  if(m==="cima"&&s>=41&&s<=42){const th=a8Third();
    A8AL.forEach(al=>{const nm=al.k==="thr"?th[1]:al.n,look=al.k==="dan"?STO_L.dani:al.k==="noc"?STO_L.noctis:th[0]==="bru"?STO_L.bruma:STO_L.pen;P("a8"+al.k,al.x,al.y,al.f,nm,look)});
    P("a8lia",12,8,"r","Lía",STO_L.lia);P("a8eri",16,8,"l","Gran Maestra Eris",STO_L.eris)}
  return L}}
// en la Liga y en el laboratorio, Noctis y Bruma ya tenían su sitio desde el Acto VI (noc7, bru8)
// ---------- 40 → 41 · reunión en el laboratorio ----------
STX.a8lab=()=>stRun(async()=>{if(stSt().s!==40)return;await sCard(A8C);const a6=stSt().f.a6||{},v=stN("vega");if(v)sFaceTo(v);
  await sSay(["Pueblo Brisa está casi a oscuras. Las farolas llevan horas encendidas… y apenas es mediodía."]);
  await sSay(S_("Profesora Vega","¡Por fin! ¿Estáis todos bien? Desde esta mañana el sol se apaga cada vez más.","…¿Lía?"));
  await sSay(S_("Lía",...(a6.lia==="c"?["Profesora… Lo siento muchísimo. Me fui sin decir nada y dejé que Eris me usara.","Leí mi cuaderno mil veces en esa isla. Usted tenía razón: hay cosas que no se deben tocar."]:["Profesora… No hace falta que diga nada. Sé que lo he estropeado todo.","En el altar elegí a Eris. Y ha hecho falta que me derrotaran dos veces para darme cuenta."])));
  await sSay(S_("Profesora Vega",...(a6.lia==="c"?["…Lía, la culpa también es mía. Llevabas años pidiéndome que leyera tus teorías y nunca encontré el momento.","Cuando esto acabe, las leeremos juntas. Todas. Te lo prometo."]:["…Lía, has vuelto. Eso es lo único que importa ahora.","Yo tampoco te escuché cuando debía. Cuando esto acabe, empezaremos de nuevo, las dos."])));
  await sSay(S_("Gran Maestra Eris","Vega.","…Hace veinte años te dije que la Piedra Aurora escondía un poder enorme. Tenía razón. Pero no entendí que no era mío.","Necrozma se ha posado sobre la Piedra, en lo alto de la Cima Aurora. Se está bebiendo su luz… y la del sol."));
  await sSay(S_("Profesora Vega","Eris… Ya hablaremos tú y yo. Ahora dime cómo pararlo."));
  await sSay(S_("Lía","El Prisma Oscuro sigue dentro de Necrozma. Si alguien lo debilita en combate, el Prisma se agrietará.","En ese momento, Eris y yo podemos usar el altar para invertir el ritual y devolver la luz a la Piedra."));
  await sSay(S_("Noctis","Pero Necrozma no estará solo. Desde esta mañana bajan sombras por la ladera: Pokémon atrapados en su oscuridad."));
  const th=a8Third();
  await sSay(S_("Dani","Pues está claro. Noctis, "+(th[0]==="bru"?"Bruma":"Penumbra")+" y yo frenaremos a las sombras en la ladera.","Tú solo tienes que llegar arriba, Campeón. ¡Y esta vez no pienso quedarme vigilando una piedra!"));
  if(th[0]==="pen")await sSay(["Al salir del laboratorio te espera una sorpresa: la Comandante Penumbra, sin capucha."].concat(S_("Comandante Penumbra","Eris me prometió un mundo sin miedo a la noche. Lo que ha despertado es una noche sin final.","Esta vez lucharé de vuestro lado. Me lo debo.")));
  await sSay(S_("Profesora Vega","Toma todo lo que necesites. Y vuelve. Esa es la única condición."));
  await sSay(["¡Recibes "+sGive({t:1500000,it:{mrev:5,meter:5,cand:5}})+"!"]);
  await sFade("fade",300);sDel("dan8");sDel("lia8");sDel("eri8");await sFade("fadein",300);sStep(41);await sCard(A8C+1)});
// ---------- 41 · la ladera en sombras: ayuda a tus aliados ----------
const A8SH={dan:["Banette",82],noc:["Mismagius",83],thr:["Hydreigon",84]};
const a8Ally=k=>stRun(async()=>{const a=a8F(),n=stN("a8"+k),th=a8Third(),nm=k==="dan"?"Dani":k==="noc"?"Noctis":th[1];if(n)sFaceTo(n);
  if(a[k]){await sSay(S_(nm,...({dan:["¡Yo me encargo de las que bajen! ¡Sigue subiendo!"],noc:["Las sombras retroceden. Ve, Necrozma te espera arriba."],thr:["¡Aquí no pasa ni una sombra más! ¡Corre!"]})[k]));return}
  await sSay(S_(nm,...({dan:["¡Campeón! ¡Una sombra enorme me está acorralando!","¡Échame una mano y luego sigue tú hacia arriba!"],noc:["Esta sombra es más fuerte que las demás. Sola no se irá.","¿Combatimos juntos?"],
    thr:th[0]==="bru"?["¡Ya era hora! Esta cosa tiene tres cabezas y muy mal humor.","¡Acaba con ella y llega hasta Necrozma!"]:["Es un Hydreigon… o lo era. La oscuridad lo ha engullido.","Libéralo. Yo te cubro la espalda."]})[k]));
  const[sp,lv]=A8SH[k],me=mkEnemy(stageFor(PM[sp],lv)||PM[sp],lv);me.mx=Math.round(me.mx*1.25);me.mh=me.mx;
  await sSay(["¡Un "+sp+" envuelto en sombras te ataca!"]);
  const r=await sBattle({eteam:[me],cap:sp},"wild");
  if(r===null)return;if(r===false){await sSay(S_(nm,"¡Retírate y cura a tus Pokémon! Yo la entretengo."));return}
  a[k]=1;save();await sFlash(1);
  await sSay([r==="cap"?"¡La sombra se disipa dentro de la Poké Ball! "+sp+", ya libre, se une a ti.":"La sombra se deshace en mil chispas… y el "+sp+" huye ladera abajo, libre por fin."].concat(S_(nm,...({dan:["¡Genial! Ahora vete, ¡no me robes todo el protagonismo!"],noc:["Gracias. Ahora sube: cada segundo cuenta."],thr:["Bien hecho. El camino al lago está libre."]})[k])));
  await sSay(["¡Recibes "+sGive({t:400000})+"! ("+a8Help()+"/3)"]);stHud();
  if(a8Help()>=3){await sSay(["Las sombras de la ladera se retiran. En lo alto, junto al lago, algo enorme brilla con una luz negra…"]);sStep(42);await sCard(A8C+2)}});
["dan","noc","thr"].forEach(k=>{STX["a8"+k]=()=>a8Ally(k)});
// ---------- 42 · Necrozma ----------
STX.a8necro=()=>stRun(async()=>{if(stSt().s!==42)return;const a=a8F();
  if(!a.n0){a.n0=1;save();
    await sSay(["Necrozma flota sobre la Piedra Aurora con los brazos abiertos. La piedra, antes brillante, está negra como el carbón."]);
    await sSay(S_("Gran Maestra Eris","Está terminando de beberse la luz. ¡Ahora o nunca!"));
    await sSay(S_("Lía","¡Debilítalo! En cuanto el Prisma se agriete, Eris y yo haremos el resto. ¡Confiamos en ti!"))}
  await sSay(["Necrozma clava sus ojos en ti… ¡y desciende!"]);
  const lv=clampL(86),m=mkEnemy(PM.Necrozma,lv);m.mx=Math.round(m.mx*1.6);m.mh=m.mx;
  const r=await sBattle({eteam:[m],cap:"Necrozma"},"wild");
  if(r===null)return;
  if(r===false){await sSay(["Necrozma vuelve a elevarse sobre la Piedra Aurora…"].concat(S_("Lía","¡Cura a tu equipo y vuelve a intentarlo! ¡Aguantaremos!")));return}
  await sFlash(3);snd("lvl");
  await sSay(["¡El Prisma Oscuro se agrieta con un crujido de cristal!"].concat(S_("Gran Maestra Eris","¡Lía, ahora!"),S_("Lía","¡Juntas!")));
  await sFlash(3);
  await sSay(["Lía y Eris apoyan las manos en el altar. La luz negra se vuelve blanca… luego dorada…","¡La Piedra Aurora vuelve a brillar con todos los colores del amanecer!","El sol sale de detrás de la sombra. Por primera vez en días, la Cima Aurora se llena de luz."]);
  await sSay(["Desde el horizonte llega volando Latias. Da una vuelta alrededor de la Piedra… y se posa a tu lado."]);
  if(r==="cap"){try{stTeamAdd("Necrozma")}catch(e){}
    await sSay(["Sin el Prisma Oscuro, Necrozma ya no tiene hambre de luz. Desde la Poké Ball, brilla con calma.","¡Necrozma se ha unido a ti!"])}
  else{if(typeof xgGive==="function")xgGive("Necrozma",lv);
    await sSay(["Sin el Prisma Oscuro, Necrozma se queda quieto, flotando. Ya no hay oscuridad en sus ojos.","Se acerca despacio… y decide quedarse contigo. ¡Necrozma se ha unido a ti!"])}
  await sSay(S_("Gran Maestra Eris","…Lo has conseguido. Lo hemos conseguido.","Vuelve al laboratorio. Vega querrá oírlo de tu boca."));
  await sSay(["¡Recibes "+sGive({t:3000000,it:{mb:2,crys:3,zx_unec:1,cand:10}})+"!"]);
  sDel("a8lia");sDel("a8eri");sStep(43)});
// ---------- 43 → 44 · epílogo ----------
STX.a8epi=()=>stRun(async()=>{if(stSt().s!==43)return;const v=stN("vega"),a6=stSt().f.a6||{};if(v)sFaceTo(v);
  await sCard(A8C+3);
  await sSay(S_("Profesora Vega","Lo he visto desde la ventana: el sol volviendo a salir sobre la Cima Aurora. Creo que no he llorado tanto en mi vida.","Gracias. Por Alba… y por traerme a Lía de vuelta."));
  await sSay(S_("Lía","A partir de hoy vuelvo a ser la ayudante de la Profesora. Y esta vez, ella leerá mis teorías.","…Todas. Lo ha prometido."));
  await sSay(S_("Gran Maestra Eris","Yo me quedaré en Pueblo Brisa una temporada. Vega dice que hay mucho que reparar. Empezando por nosotras dos."));
  await sSay(S_("Noctis","Las sombras se han ido de toda la región. Hasta en la Isla Eclipse vuelve a salir el sol."));
  if(a6.bru)await sSay(S_("Bruma","Quién me iba a decir que acabaría salvando Alba en vez de intentar oscurecerla. Me gusta más así."));
  else await sSay(["Afuera, la Comandante Penumbra mira el cielo sin capucha. Por primera vez, sonríe."]);
  await sSay(S_("Dani","¡Bueno, bueno! Ahora que todo ha acabado…","Mañana te espero en la Liga. Que hayas salvado el mundo no significa que vaya a dejarte el título tan fácilmente, ¿eh?"));
  await sSay(["¡Recibes "+sGive({t:2000000,it:{mb:1,crys:2}})+"!"]);
  await sFade("fade",300);sDel("dan8");await sFade("fadein",300);
  sStep(44);await sSay(["🌅 ¡Fin de la saga del Eclipse! Gracias por jugar.","(Los gimnasios, la Liga, las misiones secundarias y las regiones siguen esperándote.)"])});
// ---------- disparadores ----------
{const _t=stTalk;stTalk=function(n){const id=n.sid,s=stSt().s;
  if(id==="vega"&&EX.map==="lab"&&s===40)return STX.a8lab();
  if(id==="vega"&&EX.map==="lab"&&s===43)return STX.a8epi();
  if(id==="vega"&&EX.map==="lab"&&(s===41||s===42))return stRun(()=>sSay(S_("Profesora Vega","Necrozma está en la Cima Aurora, al norte del pueblo. ¡Todos confiamos en ti!")));
  if(id==="vega"&&EX.map==="lab"&&s>=44)return stRun(()=>sSay(S_("Profesora Vega","Lía y yo estamos leyendo sus teorías. ¡Algunas son brillantes! Gracias por todo, de verdad.")));
  if(/^a8(dan|noc|thr)$/.test(id))return STX[id]();
  if(id==="a8lia"||id==="a8eri")return s===42?STX.a8necro():stRun(()=>sSay(S_(id==="a8lia"?"Lía":"Gran Maestra Eris","Primero ayuda a los demás en la ladera. ¡Necrozma no puede bajar mientras ellos aguanten!")));
  if(id==="lia8")return stRun(()=>sSay(S_("Lía",s>=44?"¿Sabes? Mi primera teoría la escribí a los diez años: «Los Pokémon de luz y los de sombra son el mismo». Puede que no fuera tan mala.":"Cuando todo acabe, le pediré perdón a la Profesora como es debido.")));
  if(id==="eri8")return stRun(()=>sSay(S_("Gran Maestra Eris",s>=44?"Ya no soy Gran Maestra de nada. Llámame Eris, simplemente.":"Necrozma está en la cima. Lía y yo subiremos contigo.")));
  if(id==="dan8")return stRun(()=>sSay(S_("Dani","¡Esta vez voy contigo hasta el final!")));
  if(id==="noc7"&&s>=40)return stRun(()=>sSay(S_("Noctis",s>=44?"Volveré a viajar. Pero ahora sé que siempre tendré un sitio al que volver.":"Las sombras bajan por la ladera de la Cima Aurora. Estaré allí.")));
  if(id==="bru8"&&s>=40)return stRun(()=>sSay(S_("Bruma",s>=44?"La Profesora me ha ofrecido trabajo en el laboratorio. ¿Te lo puedes creer?":"Yo también subiré a la cima. ¡Esta vez estamos en el mismo bando!")));
  return _t(n)}}
{const _e=stEnter;stEnter=function(m){const s=stSt().s;if(EX.cut||EX.title)return _e(m);
  if(m==="lab"&&s===40)return STX.a8lab();
  if(m==="lab"&&s===43)return STX.a8epi();
  if(m==="cima"&&s===41&&!a8F().c41){a8F().c41=1;save();return stRun(async()=>{await sSay(["La Cima Aurora está cubierta de una niebla oscura. Desde arriba bajan sombras con forma de Pokémon…","Tus aliados ya están en la ladera. ¡Ayúdales!"])})}
  return _e(m)}}
// al pasar junto a un aliado, te llama; arriba, junto al lago, aparece Necrozma
{const _a=exArrive;exArrive=function(){const r=_a.apply(this,arguments);try{if(!EX.cut&&!EX.dlg&&!EX.trans&&EX.map==="cima"){const s=stSt().s,a=a8F();
    if(s===41){const al=A8AL.find(q=>!a[q.k]&&Math.abs(EX.y-q.y)<=1&&Math.abs(EX.x-q.x)<=2);if(al)STX["a8"+al.k]();
      else if(EX.y<=10){const st=exSt();snd("ui");exSay(["Una pared de sombras te cierra el paso hacia el lago.","(Ayuda primero a tus aliados de la ladera: "+a8Help()+"/3)"],()=>{exStepBack();st.x=EX.x;st.y=EX.y;st.f=EX.f})}}
    else if(s===42&&EX.y<=9&&Math.abs(EX.x-14)<=3)STX.a8necro()}}catch(e){console.error(e)}return r}}
{const _i=exInteract;exInteract=function(){try{if(EX.map==="cima"&&!EX.dlg&&!EX.cut){const[dx,dy]=EXDIR[EX.f];if(exAt(EX.x+dx,EX.y+dy)==="A"){const s=stSt().s;
      if(s===42)return STX.a8necro();if(s===41)return stRun(()=>sSay(["La Piedra Aurora está negra como el carbón. Sobre ella flota una silueta de cristal oscuro…"]))}}}catch(e){}
  return _i.apply(this,arguments)}}
// ---------- Alba en sombras (pasos 40-42): velo oscuro en los exteriores, Necrozma sobre la Piedra Aurora ----------
{const ALBA={pueblo:1,ruta:1,bosque:1,playa:1,cima:1};const _l=xLight;xLight=function(g,W,H,cx,cy){const r=_l.apply(this,arguments);try{const s=stSt().s;if(ALBA[EX.map]&&s>=40&&s<=42){
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"rgba(20,8,40,.55)");gr.addColorStop(1,"rgba(40,16,70,.38)");g.fillStyle=gr;g.fillRect(0,0,W,H)}}catch(e){}return r}}
{const _x=exExtraEnts;exExtraEnts=function(ents,g,cx,cy,ts){const r=_x.apply(this,arguments);try{const s=stSt().s;if(EX.map==="cima"&&s>=41&&s<=42){const im=stMonImg("Necrozma");
  if(im.complete&&im.naturalWidth){const X=14*32-cx+16,bob=Math.sin(ts/650)*6,Y=5*32-cy+2+bob;ents.push({y:5.5,d:()=>{xdisc(g,X,5*32-cy+30,18-bob/2,5,"rgba(10,0,30,.45)");const a=(Math.sin(ts/400)+1)/2;g.globalAlpha=.25+a*.2;xdisc(g,X,Y-10,48,48,"#1a0a33");g.globalAlpha=1;g.drawImage(im,X-48,Y-62,96,96)}})}}}catch(e){}return r}}
// la Piedra Aurora, apagada mientras Necrozma está encima
{const _o=xObj;xObj=function(c,x,y){try{if(c==="A"&&EX.map==="cima"){const s=stSt().s;if(s>=40&&s<=42)return xAltar(false)}}catch(e){}return _o.apply(this,arguments)}}
