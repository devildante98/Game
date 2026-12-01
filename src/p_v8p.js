// =====================================================================================
// GÉNERO DE LOS PERSONAJES (9.8.5): el sprite del mapa (Tuxemon), el aspecto generado y la imagen del combate de cada
// entrenador/NPC coinciden con su género. Antes, a quien no tenía un oficio reconocible (p. ej. Dani) se le daba un
// sprite al azar de toda la lista, y oficios en femenino («Profesora», «Científica», «Exploradora»…) usaban el de chico.
// El género sale de: personajes de la historia (tabla) → oficio («Señora», «Bombero»…) → nombre propio → su aspecto.
// =====================================================================================
// sprites de Tuxemon del mapa: chica (f) / chico (m); los que no están (nadadores, tenistas, robot…) valen para todos
const TXG_F=/^(florist|homemaker|catgirl|goth|picnicker|barmaid)/,TXG_M=/^(scientist|fisher|miner|monk|childactor|cooldude|dragonrider|firefighter|shopassistant|soldier|rogue|ceo|postboy|beachcomber|professor|magician|knightlord)/;
const txG=s=>!s?null:TXG_F.test(s)?1:TXG_M.test(s)?0:null;
// personajes con nombre fijo
const GX_NAME={"Dani":0,"Campeón Dani":0,"Lía":1,"Profesora Vega":1,"Mamá":1,"Enfermera":1,"Vecina":1,"Niño":0,"Abuelo":0,"Aldeano":0,"Bruma":1,"Comandante Bruma":1,
  "Gélida":1,"Comandante Gélida":1,"Noctis":0,"Líder Noctis":0,"Ascua":0,"Comandante Ascua":0,"Doctor Ícaro":0,"Ícaro":0,"Estela":1,"Pablito":0,"Chispa":1,"Copito":0,"Luno":0,"Llama":0,"Ciclista":1};
// oficio (primera palabra)
const GX_F=/^(Abuela|Alfarera|Anciana|Bombera|Botánica|Buceadora|Cazadora|Cometera|Chica|Científica|Dependienta|Domadora|Doctora|Entrenadora|Esquiadora|Exploradora|Farera|Geóloga|Ingeniera|Inventora|Investigadora|Jardinera|Maestra|Marinera|Montañera|Nadadora|Niña|Novia|Ornitóloga|Patinadora|Pescadera|Pintora|Posadera|Profesora|Psíquica|Relojera|Señora|Señorita|Tejedora|Vecina|Vendedora|Gemelas|Hermanas|Aprendiza|Astrónoma|Cartera|Capitana|Escultora|Guardiana|Viajera|Veterana|Herrera|Carpintera|Guía\s+\S+a$)\b/;
const GX_M=/^(Abuelo|Anciano|Astrónomo|Bombero|Buzo|Campeón|Capitán|Carpintero|Cartero|Cartógrafo|Cazabichos|Chico|Científico|Doctor|Domador|Entrenador|Escultor|Esquiador|Explorador|Farero|Fogonero|Herrero|Ingeniero|Inventor|Investigador|Jardinero|Marinero|Montañero|Motero|Nadador|Niño|Novio|Ornitólogo|Patinador|Pescador|Picapedrero|Psíquico|Radioaficionado|Sabio|Señor|Vendedor|Veterano|Viajero|Vulcanólogo|Aldeano|Ayudante Bruno|Gemelos|Hermanos)\b/;
// nombres propios (última palabra) cuando el oficio vale para los dos (Bañista, Electricista, Paseante, Karateka…)
const GX_FN=new Set("Ana Aroa Ada Alba Alma Aura Brisa Candela Celeste Celia Ceniza Clara Coral Dalia Elsa Escarcha Estela Estrella Eva Flor Iris Inés Lía Lola Lux Luz Mar Marga Marina Marta Mía Nieves Noa Nora Nuria Nívea Ola Olaia Olga Pía Rocío Rosa Sara Selene Sol Vega Vera Brezo Ígnea Sibila Ferra Lumen Espectra Lava Copo Copito Chispa Tormenta Gélida Bruma Luna".split(" "));
const GX_MN=new Set("Aitor Albo Aurelio Blas Bruno Celso Ciro Darío Drakón Edi Elio Elías Fidel Gorka Gus Hiro Hugo Izan Kai Leandro Leo Lucas Marco Marcos Mauro Musgo Nico Nilo Noé Paco Pablo Pedro Polo Puño Ramón Roque Rubén Saúl Sirio Teo Tesla Tino Tomás Tor Unai Umbra Víctor Volt Voltio Watio Yago Zen Íker Íñigo Óscar Témpano Trueno Rayo Ancla Fuego Escama Lunar Nevado Vela Molina".split(" "));
function npcGender(nm,n){nm=String(nm||"").trim();if(!nm)return null;
  try{if(n&&(n.sid==="dani"||n.sid==="rival")||nm===rvName())return 0}catch(e){}
  if(GX_NAME[nm]!=null)return GX_NAME[nm];
  if(/ y /.test(nm))return null;// parejas («Novios Hugo y Vera»): una imagen para los dos
  if(GX_F.test(nm))return 1;if(GX_M.test(nm))return 0;
  const w=nm.split(/\s+/),last=w[w.length-1];if(w.length>1){if(GX_FN.has(last))return 1;if(GX_MN.has(last))return 0}
  return null}

// ---------- imagen del combate ----------
const SDG_F=/^(acetrainerf|acetrainersnowf|aromalady|battlegirl|beauty|cowgirl|cyclistf|idol|kimonogirl|lady|lass|madame|medium|parasollady|picnicker|pokefanf|pokemonrangerf|psychicf|scientistf|skierf|swimmerf|twins|nurse|jupiter|mars|veteranf|backpackerf)/;
const SDG_M=/^(acetrainer(?!f)|acetrainersnow$|backpacker$|biker|blackbelt|bugcatcher|dragontamer|firebreather|fisherman|guitarist|hiker|ninjaboy|psychic$|roughneck|sailor|scientist$|skier$|swimmer$|veteran$|worker|youngster|pokemonranger$|hugh|cyrus|saturn|colress|galacticgrunt|plasmagrunt)/;
const sdG=k=>SDG_F.test(k||"")?1:SDG_M.test(k||"")?0:null;
const SDG_TO_F={acetrainer:"acetrainerf",acetrainersnow:"acetrainersnowf",swimmer:"swimmerf",skier:"skierf",scientist:"scientistf",psychic:"psychicf",pokemonranger:"pokemonrangerf",youngster:"lass",
  hiker:"picnicker","hiker-gen4":"picnicker",backpacker:"picnicker",biker:"cyclistf",blackbelt:"battlegirl",ninjaboy:"battlegirl",roughneck:"battlegirl",sailor:"swimmerf",fisherman:"swimmerf",
  worker:"acetrainerf",veteran:"madame",guitarist:"acetrainerf",firebreather:"battlegirl",dragontamer:"battlegirl","bugcatcher-gen4dp":"lass"};
const SDG_TO_M={acetrainerf:"acetrainer","acetrainerf-gen4":"acetrainer",acetrainersnowf:"acetrainersnow",swimmerf:"swimmer",skierf:"skier",scientistf:"scientist",psychicf:"psychic",pokemonrangerf:"pokemonranger",
  "pokemonrangerf-gen4":"pokemonranger",lass:"youngster",picnicker:"hiker",cyclistf:"biker",battlegirl:"blackbelt",aromalady:"acetrainer",parasollady:"acetrainer",lady:"acetrainer",madame:"veteran",pokefanf:"acetrainer",medium:"psychic"};
// oficios con imagen propia (antes caían en una al azar de la lista)
const GX_TRK=[[/^Entrenadora/,"acetrainerf"],[/^Entrenador/,"acetrainer"],[/^Jardinera/,"aromalady"],[/^Ornitóloga/,"pokefanf"],[/^Marinero/,"sailor"],[/^Psíquica|^Médium/,"psychicf"],[/^Psíquico/,"psychic"],
  [/^Exploradora/,"pokemonrangerf"],[/^Bombera/,"battlegirl"]];
{const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");const k=_k.apply(this,arguments);
  try{if(/^(Líder|Alto Mando|Campe)/.test(nm)||/ y /.test(nm))return k;for(const r of GX_TRK)if(r[0].test(nm))return r[1];
    const g=npcGender(nm),kg=sdG(k);if(g==null||kg==null||g===kg)return k;return g?(SDG_TO_F[k]||"acetrainerf"):(SDG_TO_M[k]||"acetrainer")}catch(e){return k}}}

// ---------- aspecto generado (se ve sin los sprites de Tuxemon y en algunos combates) ----------
function lookSex(code,g,seed){try{const L=trDec(code);if(L.b===g)return code;const want=g?"f":"m",h=Math.abs(pvHash("sx"+seed));L.b=g;if(g===1)L.brd=0;else L.mk=0;
  ["hs","top","bot","hat","ha","ear","shs","nk"].forEach((k,j)=>{if(trSex(k,L[k])!=="u"&&trSex(k,L[k])!==want){const o=TRO.find(x=>x[0]===k);if(!o)return;const n=Array.isArray(o[2])?o[2].length:0,ok=[];
    for(let v=0;v<n;v++){const sx=trSex(k,v);if((sx===want||(sx==="u"&&k!=="hs"))&&trOk(k,v))ok.push(v)}if(ok.length)L[k]=ok[(h>>j)%ok.length]}});return trEnc(L)}catch(e){return code}}
const gxFix=n=>{try{if(!n||!n.look||n.story&&/^(Mamá|Enfermera)$/.test(n.n||""))return;const g=npcGender(n.pn||n.n,n);if(g!=null)n.look=lookSex(n.look,g,n.id||n.sid||n.n)}catch(e){}};
// personajes de la historia que se crean con un aspecto fijo
try{[["dani",0],["mama",1],["vega",1],["lia",1],["bruma",1],["noctis",0],["enf",1],["v1",1],["v2",0],["v3",0],["aldeano",0]].forEach(([k,g])=>{if(STO_L[k])STO_L[k]=lookSex(STO_L[k],g,"sto-"+k)})}catch(e){}
{const _n=stNPCs;stNPCs=function(m){const L=_n.apply(this,arguments);try{L.forEach(gxFix)}catch(e){}return L}}
{const _l=exLoad;exLoad=function(){const r=_l.apply(this,arguments);try{(EX.npcs||[]).forEach(gxFix);TXN.m=null}catch(e){}return r}}

// ---------- sprite del mapa (Tuxemon) del género correcto ----------
const TXN_FR=[[/^(Científica|Geóloga|Inventora|Ingeniera|Investigadora|Botánica|Relojera|Profesora|Doctora|Astrónoma)/,["goth","goth_green"]],
  [/^(Exploradora|Excursionista|Montañera|Cometera|Guía|Cazadora|Viajera)/,["picnicker","catgirl_green","catgirl_blonde"]],
  [/^(Marinera|Farera|Pescadera|Bañista|Nadadora|Buceadora|Capitana)/,["catgirl_blue","barmaid","catgirl"]],
  [/^(Bombera|Domadora|Entrenadora|Electricista|Vendedora|Dependienta|Posadera)/,["barmaid","barmaid_blonde","catgirl"]],
  [/^(Pintora|Alfarera|Tejedora|Vidente|Médium|Maestra|Psíquica|Escultora)/,["homemaker_black","homemaker_brown","goth"]],
  [/^(Chica|Niña|Esquiadora|Patinadora|Gemelas|Aprendiza|Chispa$|Estela$)/,["catgirl","catgirl_blonde","catgirl_blue","catgirl_green"]]];
const TXN_MR=[[/^(Jardinero|Ornitólogo|Paseante|Vigía)/,["postboy_olive","miner_green","beachcomber"]],[/^(Radioaficionado|Electricista)/,["shopassistant","shopassistant_black","shopassistant_grey"]],
  [/^(Buzo|Bañista|Nadador)/,["beachcomber","beachcomber_gray","cooldude_blue"]],[/^(Niño|Joven|Pablito$|Copito$|Llama$|Luno$)/,["childactor_black","childactor_blonde","childactor_brown"]],[/^(Motero)/,["cooldude_black","cooldude_red","cooldude"]]];
const TXN_GPOOL=g=>(TXN.list||[]).filter(s=>txG(s)===g&&TXN_POOL(s));
// los personajes que salen en varios sitios se ven siempre igual (antes el sprite cambiaba según el mapa)
const GX_TXN={"Dani":"cooldude_red","Lía":"catgirl_green","Profesora Vega":"goth","Pablito":"childactor_black","Copito":"childactor_blonde","Llama":"childactor_brown","Luno":"childactor",
  "Chispa":"catgirl","Estela":"catgirl_blue","Vecina":"homemaker_brown","Niño":"childactor_brown","Abuelo":"ceo","Aldeano":"postboy_olive"};
{const _t=txnFor;txnFor=function(n){const s=_t.apply(this,arguments);
  try{if(!s||/^swimmer/.test(s))return s;const nm=String(n.pn||n.n||"");let fx=GX_TXN[nm];try{if(n.sid==="dani"||nm===rvName())fx=GX_TXN.Dani}catch(e){}if(fx&&TXN.list.includes(fx))return fx;let g=npcGender(nm,n);if(g==null){try{g=trDec(n.look).b}catch(e){}}if(g!==0&&g!==1)return s;
    if(txG(s)===g)return s;let L=null;for(const[re,l]of(g?TXN_FR:TXN_MR))if(re.test(nm)){L=l;break}
    L=(L||TXN_GPOOL(g)).filter(x=>TXN.list.includes(x)&&txG(x)===g);if(!L.length)return s;return L[(pvHash(nm+"|g|"+(EX.map||""))>>>0)%L.length]}catch(e){return s}}}
// sprites con nombre propio que no encajaban: Bruma es una chica, Ascua un chico, Coral una bañista
try{TXN_NAMED.forEach(r=>{if(String(r[0]).includes("Bruma"))r[1]="goth";if(String(r[0]).includes("Ascua"))r[1]="cooldude_red";if(String(r[0]).includes("Coral"))r[1]="catgirl_blue"})}catch(e){}
