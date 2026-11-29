// =====================================================================================
// MISIONES SECUNDARIAS DE LA EXPLORACIÓN (9.6) · las misiones
// Cadenas que cruzan regiones (Iris, la aprendiz que te sigue por todo Alba; la red de fareros; la Pokédex de la
// Profesora Vega) y misiones de cada pueblo y ruta, con vecinos que ya vivían allí.
// req.s: paso mínimo de la historia (2 Ruta 1 · 3 Bosque · 4 Cueva · 5 Playa · 11 Escarcha · 16 Brasa · 21 Tormenta
// · 25 Celeste · 28 Campeón) · req.b: medallas · req.q: misiones que hay que haber terminado antes
// =====================================================================================
Object.assign(QD,{
// ---------------------------------------------------------------- PRADERA ----------------------------------------------------------------
rosa:{n:"El collar de la abuela",reg:"pra",req:{s:2},g:{m:"pueblo",n:"Abuela Rosa"},
  intro:["¡Ay, cielo! ¿Tienes un momento?","Ayer paseé por la Ruta 1, junto al estanque, y se me cayó el collar que me regaló mi marido.","Mis rodillas ya no son lo que eran… ¿Podrías buscarlo por mí?"],
  st:[{o:"Busca el collar de la Abuela Rosa junto al estanque de la Ruta 1",k:"find",at:{m:"ruta",x:7,y:4},say:["Entre la hierba brilla algo plateado…","¡Es el collar de la Abuela Rosa! Tiene grabado: «Para Rosa, con cariño»."]},
    {o:"Devuélvele el collar a la Abuela Rosa (Pueblo Brisa)",k:"back",say:["¡Mi collar! ¡Lo has encontrado!","Llevaba cincuenta años sin quitármelo… Gracias, de corazón.","Toma, para tus Pokémon. Y ven a verme cuando quieras: siempre tengo galletas."]}],
  rw:{t:30000,it:{pot:5}},after:["¿Ya has merendado? Tengo galletas recién hechas.","Mi marido también fue entrenador, ¿sabes? Le habría encantado conocerte."]},
tomas:{n:"Semillas del Bosque Verde",reg:"pra",req:{s:3},g:{m:"pueblo",n:"Jardinero Tomás"},
  intro:["Hola, joven. Mi jardín está triste este año…","En lo más profundo del Bosque Verde crecen unas flores que dan semillas mágicas.","Si me traes un puñado, el pueblo entero lucirá precioso."],
  st:[{o:"Recoge semillas en lo más profundo del Bosque Verde",k:"find",at:{m:"bosque",x:38,y:8},say:["Al pie de un árbol hay flores azules que brillan con luz propia.","Recoges un puñado de semillas. Huelen a lluvia."]},
    {o:"Lleva las semillas al Jardinero Tomás (Pueblo Brisa)",k:"back",say:["¡Semillas de flor celeste! ¡Hacía años que no veía una!","Las plantaré junto a la fuente. Cuando florezcan, acuérdate de que fue gracias a ti."]}],
  rw:{t:40000,it:{spot:3,"leaf-stone":1}},after:["Las flores celestes ya han brotado. ¡Mira qué bonitas!","Un jardín es como un equipo Pokémon: hay que cuidarlo cada día."]},
lia_n:{n:"La primera Pokédex de Lía",reg:"pra",req:{s:2},g:{m:"pueblo",n:"Niña Lía"},
  intro:["¡Hola! ¡Yo también quiero ser entrenadora como tú!","Estoy haciendo mi propia Pokédex de dibujos, pero nunca he visto un Pokémon Bicho de cerca…","¿Me enseñas uno? ¡Porfa, porfa!"],
  st:[{o:"Enséñale a la Niña Lía un Pokémon de tipo Bicho de tu equipo",k:"have",ty:"bug",say:["¡Hala! ¡Qué antenas! ¡Qué patitas!","Ya está dibujado. ¡Es el mejor dibujo de toda mi Pokédex!"],need:["Todavía no llevas ningún Pokémon de tipo Bicho en tu equipo…","¡En la hierba alta de la Ruta 1 y en el Bosque Verde hay muchos!"]}],
  rw:{t:20000,it:{pb:10}},after:["¡Mira mi Pokédex! Ya tengo veinte dibujos.","Cuando sea mayor, ¡te retaré a un combate!"]},
iris1:{n:"Iris, la aprendiz",reg:"pra",req:{s:2},g:{m:"ruta",n:"Aprendiz Iris",x:24,y:12,f:"l"},
  intro:["¡Eh, tú! Te he visto salir del laboratorio de la Profesora Vega.","Me llamo Iris y voy a ser la mejor entrenadora de Alba. ¡Empezando por ganarte a ti!","¿Aceptas mi reto?"],
  st:[{o:"Combate contra la Aprendiz Iris (Ruta 1)",k:"fight",team:["Pidgey","Rattata"],b:0,say:["¡Allá vamos! ¡No me lo pongas fácil!"],win:["¡Grr! ¡Me has ganado!","Vale… Eres bueno de verdad. Pero esto no se queda así."],lose:["¡Jaja! ¡Gané! Vuelve cuando hayas entrenado."]},
    {o:"Consigue la Medalla Brote y enséñasela a Iris (Ruta 1)",k:"badge",n:1,say:["¿Eso es… la Medalla Brote? ¡Increíble!","Muy bien. Me voy de viaje a entrenar. La próxima vez que nos veamos, ¡no tendrás ninguna oportunidad!"],need:["¿Aún no tienes la Medalla Brote? El gimnasio de Brezo está en Pueblo Brisa.","¡Vuelve cuando la tengas!"]}],
  rw:{t:35000,it:{spot:2,ub:3}}},
teo:{n:"El Caterpie perdido",reg:"pra",req:{s:3},g:{m:"bosque",n:"Explorador Teo",x:9,y:30,f:"u"},
  intro:["¡Snif…! Mi Caterpie se ha perdido en el bosque.","Se asustó con un Beedrill y salió corriendo hacia el norte.","Si lo encuentras, ¿me lo traerás?"],
  st:[{o:"Encuentra al Caterpie de Teo en el Bosque Verde",k:"find",at:{m:"bosque",x:30,y:20},say:["Entre unas hojas asoma una carita verde y temblorosa.","¡Es el Caterpie de Teo! Se sube a tu hombro sin dudarlo."]},
    {o:"Devuélvele su Caterpie a Teo (Bosque Verde)",k:"back",say:["¡Caterpie! ¡Estás bien!","Gracias, gracias, gracias. Toma, son mis mejores Poké Balls."]}],
  rw:{t:30000,it:{ub:3}},after:["Caterpie y yo ya no nos separamos nunca.","¡Algún día será un Butterfree precioso!"]},
ramiro:{n:"Las notas del Equipo Ocaso",reg:"pra",req:{s:5},g:{m:"cueva",n:"Investigador Ramiro",x:6,y:16,f:"r"},
  intro:["Soy Ramiro, investigador. El Equipo Ocaso pasó por esta cueva…","Dejaron unas notas por aquí. Si las encontramos, sabremos qué tramaban con la Escama Celeste.","Mis gafas no ven bien en la oscuridad. ¿Me ayudas?"],
  st:[{o:"Busca las notas del Equipo Ocaso en la Cueva Roca",k:"find",at:{m:"cueva",x:22,y:6},say:["Bajo una roca hay unas hojas arrugadas con el sello del Equipo Ocaso.","«…la Piedra Aurora despertará a los tres guardianes… el Doctor Ícaro paga bien…»","¿Doctor Ícaro? Ese nombre no suena nada bien."]},
    {o:"Lleva las notas a la Profesora Vega (laboratorio de Pueblo Brisa)",k:"talk",at:{m:"lab",n:"Profesora Vega"},say:["¿Notas del Equipo Ocaso? Déjame ver…","«Doctor Ícaro»… Conozco ese nombre. Un científico brillante que perdió el rumbo.","Gracias. Guardaré esto. Algo me dice que volveremos a oír hablar de él."]},
    {o:"Cuéntaselo al Investigador Ramiro (Cueva Roca)",k:"back",say:["¿La Profesora Vega lo conoce? Entonces no me equivocaba.","Has hecho un gran trabajo. Toma, te lo has ganado."]}],
  rw:{t:60000,it:{rev:2,ppup:1}},after:["Sigo estudiando estas cuevas. ¡Hay inscripciones antiquísimas!"]},
coral:{n:"Mensaje en una botella",reg:"pra",req:{s:5},g:{m:"playa",n:"Bañista Coral",x:22,y:24,f:"d"},
  intro:["¡Hola! ¿Has visto eso que brilla en la orilla?","Parece una botella con un mensaje dentro, pero me da miedo acercarme a los Tentacool.","¿La recoges tú?"],
  st:[{o:"Recoge la botella de la orilla de la Playa Coral",k:"find",at:{m:"playa",x:22,y:12},say:["Una botella de cristal azul con un papel enrollado dentro.","«Si alguien lee esto: el faro de Puerto Escarcha necesita ayuda. Firmado: N.»"]},
    {o:"Lleva el mensaje al faro de Puerto Escarcha (región de Escarcha)",k:"talk",at:{m:"pe",n:"Farero Nilo"},say:["¿Mi botella? ¡La lancé hace meses! Pensé que nadie la encontraría.","Gracias por traerla hasta aquí. El faro ya funciona, pero tu gesto vale más que mil luces."]},
    {o:"Cuéntale a la Bañista Coral quién escribió el mensaje (Playa Coral)",k:"back",say:["¿Un farero de la región de Escarcha? ¡Qué romántico!","Toma, por ser tan valiente. ¡Y saluda a Nilo de mi parte la próxima vez!"]}],
  rw:{t:80000,it:{"water-stone":1,hpot:3}},after:["Cada mañana miro el mar por si llega otra botella."]},
cartero:{n:"Cartas de casa",reg:"pra",req:{s:11},g:{m:"pueblo",n:"Cartero Ramón",x:27,y:20,f:"d"},
  intro:["¡Por fin te encuentro! Llevo días buscándote.","Tengo una carta para tu madre, pero dice que solo la abra si se la entregas tú.","¿Me haces el favor?"],
  st:[{o:"Entrégale la carta a Mamá (tu casa, Pueblo Brisa)",k:"talk",at:{m:"casa",n:"Mamá"},say:["¿Una carta? ¡Es de tu padre!","Dice que está muy orgulloso de ti… y que vio tu combate en la televisión.","Ay, cariño. Ve a darle las gracias al cartero de mi parte, ¿vale?"]},
    {o:"Dale las gracias al Cartero Ramón (Pueblo Brisa)",k:"back",say:["¿Era de tu padre? ¡Qué bonito!","Me alegra que haya llegado a buen puerto. Toma, me sobran unos sellos… digo, ¡unos caramelos!"]}],
  rw:{t:50000,it:{cand:1}},after:["Hoy reparto en Puerto Escarcha. ¡Hace un frío que pela!"]},
// ---------------------------------------------------------------- ESCARCHA ----------------------------------------------------------------
nilo:{n:"El faro apagado",reg:"esc",req:{s:13},g:{m:"pe",n:"Farero Nilo"},
  intro:["La lente del faro se ha agrietado con el frío…","En la Caverna Glaciar hay un cristal de hielo eterno que nunca se derrite.","Con él podría arreglarla. ¿Me lo traes?"],
  st:[{o:"Consigue un cristal de hielo eterno en la Caverna Glaciar",k:"find",at:{m:"glaciar",x:8,y:8},say:["Incrustado en la pared hay un cristal que brilla como una estrella.","Al tocarlo se desprende solo, como si quisiera ir contigo."]},
    {o:"Lleva el cristal al Farero Nilo (Puerto Escarcha)",k:"back",say:["¡Un cristal de hielo eterno! ¡Es perfecto!","Esta noche el faro volverá a guiar a los barcos. Gracias, grumete."]}],
  rw:{t:120000,it:{"ice-stone":1,ub:5}},after:["Desde arriba del faro se ve hasta el Pico Escarcha.","¿Sabes que hay otros fareros en Brasa y Celeste? Nos escribimos cartas."]},
polo:{n:"El muñeco de nieve de Polo",reg:"esc",req:{s:11},g:{m:"pe",n:"Niño Polo"},
  intro:["¡Estoy haciendo el muñeco de nieve más grande de Escarcha!","Pero le falta la bufanda… Se la llevó el viento hacia la Ruta 2.","¿Me la traes? ¡Es roja y muy larga!"],
  st:[{o:"Encuentra la bufanda roja de Polo en la Ruta 2",k:"find",at:{m:"ruta2",x:20,y:30},say:["Enganchada en un arbusto nevado ondea una bufanda roja larguísima.","¡Es la bufanda de Polo!"]},
    {o:"Devuélvele la bufanda a Polo (Puerto Escarcha)",k:"back",say:["¡Mi bufanda! ¡Ahora sí que es perfecto!","¡Mira, mira! Le hemos puesto nombre: se llama Don Copito."]}],
  rw:{t:70000,it:{hpot:2,ub:3}},after:["¡Don Copito te saluda!","Mañana le haré una novia a Don Copito."]},
marco:{n:"El rey de las pistas",reg:"esc",req:{s:12},g:{m:"pn",n:"Esquiador Marco"},
  intro:["Dicen que eres rápido… pero nadie es más rápido que yo en la nieve.","Si me ganas en un combate, te enseño mi rincón secreto de entrenamiento."],
  st:[{o:"Gana al Esquiador Marco (Pueblo Nevado)",k:"fight",team:["Swinub","Snorunt","Sneasel"],b:2,say:["¡Tres, dos, uno… ¡a deslizarse!"],win:["¡Uf! Me has adelantado en la última curva.","Mi rincón secreto está en lo alto del Pico Escarcha. ¡Ve a verlo!"]},
    {o:"Visita el rincón secreto de Marco en el Pico Escarcha",k:"visit",m:"pico_e",say:["Desde aquí arriba se ve toda la región de Escarcha.","Entiendes por qué Marco entrena aquí: el viento helado templa el espíritu."]},
    {o:"Cuéntale a Marco que has estado en su rincón (Pueblo Nevado)",k:"back",say:["¿A que es increíble? Ahí arriba me siento invencible.","Toma, este caramelo me lo dio mi maestra. Te lo has ganado."]}],
  rw:{t:130000,it:{cand:2}},after:["¡La próxima vez te ganaré bajando por la ladera norte!"]},
copo:{n:"El Pokémon de hielo de Copo",reg:"esc",req:{s:12},g:{m:"pn",n:"Niña Copo"},
  intro:["En Pueblo Nevado todos tienen un Pokémon de hielo menos yo…","Mi abuelo dice que para elegir bien hay que ver uno de cerca.","¿Me enseñas el tuyo?"],
  st:[{o:"Enséñale a la Niña Copo un Pokémon de tipo Hielo de tu equipo",k:"have",ty:"ice",say:["¡Ooooh! ¡Es tan bonito como la nieve recién caída!","Ya sé cuál voy a querer. ¡Gracias!"],need:["¿No llevas ninguno de tipo Hielo? En la Ruta 2 y en la Caverna Glaciar hay muchos."]}],
  rw:{t:60000,it:{"ice-stone":1}},after:["¡Mi abuelo me va a regalar un Snorunt por mi cumpleaños!"]},
iris2:{n:"Iris en la nieve",reg:"esc",req:{s:12,q:"iris1"},g:{m:"ruta2",n:"Aprendiz Iris",x:24,y:18,f:"d"},
  intro:["¡Sabía que te encontraría aquí!","He entrenado sin parar desde la Ruta 1. Mis Pokémon han evolucionado… ¡y yo también!","¿Revancha?"],
  st:[{o:"Combate contra Iris en la Ruta 2",k:"fight",team:["Pidgeotto","Raticate","Snorunt"],b:2,say:["¡Esta vez va en serio!"],win:["…Otra vez. ¿Cómo lo haces?","Vale, lo reconozco: eres mi rival. Mi auténtico rival."],lose:["¡SÍ! ¡Por fin! …Aunque no cuenta si no vuelves a intentarlo."]},
    {o:"Habla con Iris (Ruta 2)",k:"back",say:["Oye… Gracias. Por no tomártelo a broma.","Toma esto. Me voy hacia Brasa a entrenar con calor. ¡Nos vemos allí!"]}],
  rw:{t:120000,it:{hpot:3,ppup:1}}},
// ---------------------------------------------------------------- BRASA ----------------------------------------------------------------
candela:{n:"Cartas entre faros",reg:"bra",req:{s:16,q:"nilo"},g:{m:"pb",n:"Farera Candela"},
  intro:["¿Vienes de Escarcha? ¿Conoces a Nilo, el farero?","Le escribo cartas, pero el barco correo lleva semanas sin salir por las cenizas del volcán.","¿Le llevarías esta?"],
  st:[{o:"Lleva la carta de Candela al Farero Nilo (Puerto Escarcha)",k:"talk",at:{m:"pe",n:"Farero Nilo"},say:["¡Una carta de Candela! Por fin…","Dile que el faro funciona de maravilla gracias a ti. Y que… que la echo de menos."]},
    {o:"Llévale la respuesta a la Farera Candela (Puerto Brasa)",k:"back",say:["¿Que me echa de menos? ¿Eso ha dicho?","…Gracias. Toma, era de mi abuela. A ella también le gustaban las historias con final feliz."]}],
  rw:{t:200000,it:{"fire-stone":1,mpot:2}},after:["Nilo y yo vamos a vernos en Puerto Celeste. ¡Qué nervios!"]},
hugo:{n:"Piedras de la ceniza",reg:"bra",req:{s:17},g:{m:"pb",n:"Vendedor Hugo"},
  intro:["Psst… ¿Te interesan los negocios?","Por la Ruta 3 aparecen piedras de fuego entre la ceniza. Los turistas pagan una fortuna.","Tráeme una y repartimos."],
  st:[{o:"Busca una piedra de fuego entre la ceniza de la Ruta 3",k:"find",at:{m:"ruta3",x:30,y:14},say:["Entre la ceniza asoma una piedra roja que quema al tocarla.","¡Es una Piedra Fuego auténtica!"]},
    {o:"Lleva la piedra al Vendedor Hugo (Puerto Brasa)",k:"back",say:["¡Perfecta! Brilla como el mismísimo volcán.","Trato es trato: aquí tienes tu parte. ¡Y una piedra para ti, socio!"]}],
  rw:{t:180000,it:{"fire-stone":1}},after:["Los negocios van viento en popa, socio."]},
sol:{n:"Aguas termales",reg:"bra",req:{s:17},g:{m:"vv",n:"Bañista Sol"},
  intro:["Las aguas termales de la villa se están enfriando…","Un Pokémon de tipo Agua bien entrenado sabría remover las corrientes calientes.","¿Tienes alguno?"],
  st:[{o:"Enséñale a la Bañista Sol un Pokémon de tipo Agua de tu equipo",k:"have",ty:"water",say:["¡Mira cómo burbujea el agua otra vez!","Ahhh… Perfecta. Gracias, de verdad. ¡Date un baño cuando quieras!"],need:["Necesito un Pokémon de tipo Agua. ¿Has probado a pescar?"]}],
  rw:{t:150000,it:{mpot:2,rev:2}},after:["Nada como un baño caliente después de un día de combates."]},
fumarola:{n:"El huevo del volcán",reg:"bra",req:{s:19},g:{m:"vv",n:"Anciano Fumarola"},
  intro:["Hace cien años, mi abuelo encontró un huevo en el Cráter. De él nació el Pokémon más leal que he conocido.","Dicen que cada siglo aparece otro igual…","¿Irías a buscarlo? Mis piernas ya no aguantan el calor."],
  st:[{o:"Busca el huevo del volcán dentro del Cráter",k:"find",at:{m:"crater",x:22,y:14},say:["Entre las rocas calientes hay un huevo moteado que late suavemente.","Está calentito. Algo se mueve dentro."]},
    {o:"Lleva el huevo al Anciano Fumarola (Villa Volcán)",k:"back",say:["¡Es igual que el de mi abuelo!","Escucha… Quiero que lo cuides tú. Este Pokémon te necesita más que a un viejo como yo."]}],
  rw:{t:250000,it:{cand:2}},mon:{n:"Larvesta",l:30},after:["¿Cómo está el pequeño Larvesta? Cuídalo mucho."]},
iris3:{n:"Iris y el fuego",reg:"bra",req:{s:18,q:"iris2"},g:{m:"ruta3",n:"Aprendiz Iris",x:22,y:24,f:"u"},
  intro:["¡Por fin llegas! El calor de Brasa me ha hecho más fuerte.","He oído que el Equipo Tempestad anda detrás de las aves legendarias… Y tú estás en medio.","Antes de que te enfrentes a ellos, ¡enfréntate a mí!"],
  st:[{o:"Combate contra Iris en la Ruta 3",k:"fight",team:["Pidgeot","Raticate","Glalie","Arcanine"],b:3,say:["¡Con todo lo que tengo!"],win:["…Eres increíble. Lo digo en serio.","Ve a por el Equipo Tempestad. Yo cuidaré de Villa Volcán mientras tanto."],lose:["¿Lo ves? ¡Ya estoy a tu nivel!"]},
    {o:"Habla con Iris (Ruta 3)",k:"back",say:["Prométeme que tendrás cuidado con ese Doctor Ícaro.","Toma. Mi madre me lo dio para un momento importante. Creo que es este."]}],
  rw:{t:250000,it:{cand:2,mpot:2}}},
// ---------------------------------------------------------------- TORMENTA ----------------------------------------------------------------
rayo:{n:"Rezagados del Equipo Tempestad",reg:"tor",req:{s:21},g:{m:"ct",n:"Guardia Rayo"},
  intro:["Alto ahí… ¡Ah, eres tú! Menos mal.","Dos reclutas del Equipo Tempestad se esconden en la Ruta 4 y asaltan a los viajeros.","No puedo dejar la ciudad sola. ¿Te encargas tú?"],
  st:[{o:"Derrota al primer recluta del Equipo Tempestad en la Ruta 4",k:"fight",at:{m:"ruta4",n:"Recluta Tempestad",x:14,y:30,f:"r"},team:["Electabuzz","Raichu"],b:2,say:["¿Qué miras? ¡Esta ruta es nuestra!"],win:["¡Grr! ¡Mi compañero te dará tu merecido!"]},
    {o:"Derrota a la segunda recluta del Equipo Tempestad en la Ruta 4",k:"fight",at:{m:"ruta4",n:"Recluta Tormenta",x:30,y:12,f:"l"},team:["Magneton","Jolteon","Manectric"],b:3,say:["¿Has vencido a mi compañero? ¡No volverá a pasar!"],win:["¡Retirada! ¡El Doctor Ícaro se va a enfadar muchísimo!"]},
    {o:"Informa al Guardia Rayo (Ciudad Trueno)",k:"back",say:["¿Los dos? ¡Impresionante!","La Ruta 4 vuelve a ser segura gracias a ti. Toma, en nombre de toda Ciudad Trueno."]}],
  rw:{t:300000,it:{rev:3,mpot:2,"thunder-stone":1}},after:["La ruta está tranquila desde que te encargaste de esos dos."]},
trueno:{n:"El Pichu asustado",reg:"tor",req:{s:22},g:{m:"ct",n:"Niño Trueno"},
  intro:["Durante la tormenta de anoche vi un Pichu temblando bajo un árbol de la Ruta 4…","Seguro que sigue allí, solito y con miedo.","¿Vas a buscarlo? Yo no puedo salir con este tiempo."],
  st:[{o:"Busca al Pichu asustado en la Ruta 4",k:"find",at:{m:"ruta4",x:38,y:26},say:["Bajo las raíces de un árbol, un Pichu chispea de miedo.","Le hablas con calma y, poco a poco, salta a tus brazos."]},
    {o:"Lleva al Pichu con el Niño Trueno (Ciudad Trueno)",k:"back",say:["¡Pichu! ¡Estás a salvo!","…Mira cómo te mira. Creo que te ha elegido a ti. Llévatelo, cuidará de ti tanto como tú de él."]}],
  rw:{t:200000,it:{"thunder-stone":1}},mon:{n:"Pichu",l:35},after:["¿Cómo está Pichu? ¡Dale muchos mimos!"]},
chispa:{n:"Baterías para la ciudad",reg:"tor",req:{s:21},g:{m:"ct",n:"Vendedora Chispa"},
  intro:["¡Ciudad Trueno se queda sin luz con cada tormenta!","Un Pokémon de tipo Eléctrico podría recargar las baterías de emergencia.","¿Nos echas una mano… o una chispa?"],
  st:[{o:"Enséñale a la Vendedora Chispa un Pokémon de tipo Eléctrico de tu equipo",k:"have",ty:"electric",say:["¡Las baterías están al cien por cien! ¡Mira cómo brilla todo!","Te debo una. Bueno, te debo varias. Toma."],need:["Necesito un Pokémon de tipo Eléctrico. ¡En la Ruta 4 abundan con las tormentas!"]}],
  rw:{t:220000,it:{hpot:5,ppup:1}},after:["¡Desde que recargaste las baterías no se ha ido la luz ni una vez!"]},
// ---------------------------------------------------------------- CELESTE ----------------------------------------------------------------
lola:{n:"El sombrero de Lola",reg:"cel",req:{s:25},g:{m:"pc",n:"Paseante Lola"},
  intro:["¡Ay, mi sombrero! ¡Se lo llevó un Pidgeot por la Ruta 5!","Era de paja, con una cinta azul. Mi favorito…","¿Me ayudas a recuperarlo?"],
  st:[{o:"Busca el sombrero de Lola en la Ruta 5",k:"find",at:{m:"ruta5",x:12,y:22},say:["En lo alto de un arbusto hay un sombrero de paja con una cinta azul.","¡Es el de Lola! Está intacto."]},
    {o:"Devuélvele el sombrero a la Paseante Lola (Puerto Celeste)",k:"back",say:["¡Mi sombrero! ¡Gracias, gracias!","Toma, te lo has ganado. Y ten cuidado con los Pidgeot: ¡les encantan los sombreros!"]}],
  rw:{t:250000,it:{mpot:3}},after:["¡Ahora lo llevo atado con un lazo!"]},
celso:{n:"La red de los faros",reg:"cel",req:{s:25,q:"candela"},g:{m:"pc",n:"Farero Celso"},
  intro:["Así que tú eres quien ha unido a Nilo y a Candela. ¡Se habla de ti en todos los faros!","Soy Celso, el farero más viejo de Alba. Quiero que los tres faros se enciendan a la vez por primera vez en cien años.","Necesito que hables con los tres… y con el capitán del barco."],
  st:[{o:"Avisa al Farero Nilo (Puerto Escarcha)",k:"talk",at:{m:"pe",n:"Farero Nilo"},say:["¿Celso quiere encender los tres faros a la vez? ¡Cuenta conmigo!"]},
    {o:"Avisa a la Farera Candela (Puerto Brasa)",k:"talk",at:{m:"pb",n:"Farera Candela"},say:["¿Los tres faros? ¿Y Nilo estará? …¡Por supuesto que sí!"]},
    {o:"Vuelve con el Farero Celso (Puerto Celeste)",k:"back",say:["¡Ya están todos!","Esta noche, por primera vez en un siglo, la luz de los tres faros cruzará el mar de Alba.","Esto es para ti. Lo guardé toda la vida esperando a alguien que lo mereciera."]}],
  rw:{t:500000,it:{mb:1,cand:3}},after:["¿Viste los tres faros encendidos anoche? Fue precioso."]},
dalia:{n:"Flores para los campeones",reg:"cel",req:{s:25},g:{m:"cl",n:"Florista Dalia"},
  intro:["¡Mañana llegan visitantes a la Liga y no tengo flores lunares!","Solo crecen en la Ruta 5, donde da la luz de la luna.","¿Me traes una? Te haré el ramo más bonito de Alba."],
  st:[{o:"Recoge una flor lunar en la Ruta 5",k:"find",at:{m:"ruta5",x:34,y:10},say:["Una flor plateada se abre lentamente al notar tu presencia.","Huele a noche estrellada."]},
    {o:"Lleva la flor lunar a la Florista Dalia (Ciudad Lunar)",k:"back",say:["¡Es perfecta! La pondré en el centro del ramo.","Y esto es para ti. Ojalá algún día te lleve flores a la Liga como campeón."]}],
  rw:{t:250000,it:{"moon-stone":1,hpot:3}},after:["Mis ramos ya adornan el vestíbulo de la Liga."]},
sabio:{n:"La danza de la luna",reg:"cel",req:{s:25},g:{m:"cl",n:"Sabio Lunar"},
  intro:["Dicen que los Clefairy bailan en este círculo de piedras bajo la luna llena.","Llevo cuarenta años esperando ver uno de cerca.","Si me enseñas un Clefairy, Cleffa o Clefable, te contaré un secreto."],
  st:[{o:"Enséñale al Sabio Lunar un Cleffa, Clefairy o Clefable de tu equipo",k:"have",sp:["Cleffa","Clefairy","Clefable"],say:["Por fin… Es tal y como lo imaginaba.","El secreto: la Piedra Lunar cae del cielo cada noche de luna llena en este círculo. Toma la de anoche."],need:["Aún no llevas ninguno… Se dice que los Clefairy viven en lugares tranquilos y llenos de magia."]}],
  rw:{t:300000,it:{"moon-stone":2}},after:["Esta noche hay luna llena. ¿Te quedas a ver la danza?"]},
vela:{n:"El capitán y el grumete",reg:"cel",req:{s:25},g:{m:"pc",n:"Niño Vela"},
  intro:["¡De mayor quiero ser marinero!","El marinero del muelle es el mejor capitán de Alba. ¿Le preguntas si me deja ser su grumete?"],
  st:[{o:"Pregúntale al marinero del muelle de Puerto Celeste",k:"talk",at:{m:"pc",n:"Marinero"},say:["¿Un grumete? Ja, ja. Dile que primero tiene que aprender a hacer nudos.","…Y que el sábado le espero en el muelle. Todo buen marinero empezó con un nudo."]},
    {o:"Dale la respuesta al Niño Vela (Puerto Celeste)",k:"back",say:["¿EN SERIO? ¡Voy a practicar nudos ahora mismo!","¡Toma! ¡Es mi tesoro! Ahora que voy a ser marinero, ya no lo necesito."]}],
  rw:{t:200000,it:{ub:10}},after:["¡Ya sé hacer el nudo de ocho y el as de guía!"]},
iris4:{n:"La gran final de Iris",reg:"cel",req:{s:28,q:"iris3"},g:{m:"cl",n:"Aprendiz Iris",x:28,y:22,f:"d"},
  intro:["Campeón… o campeona. Qué raro suena, ¿verdad?","Desde la Ruta 1 he soñado con este momento.","Una última vez. Sin excusas, sin miedo. ¿Me concedes la gran final?"],
  st:[{o:"Combate contra Iris en la gran final (Ciudad Lunar)",k:"fight",team:["Pidgeot","Glalie","Arcanine","Raichu","Dragonite"],b:5,say:["¡Todo lo que he aprendido viajando contigo está en este combate!"],win:["…Lo sabía. Y aun así, ha sido el mejor combate de mi vida.","Gracias por ser mi rival. Por ti he llegado hasta aquí."],lose:["¡LO HE CONSEGUIDO! …Pero quiero que me ganes la próxima vez, ¿eh?"]},
    {o:"Habla con Iris (Ciudad Lunar)",k:"back",say:["Me voy a la región de al lado a desafiar su Liga. Algún día volveré como Campeona.","Toma. Lo he llevado desde la Ruta 1 para dártelo cuando me ganaras de verdad."]}],
  rw:{t:1000000,it:{mb:1,cand:5}},stay:1,after:["¡Algún día volveremos a combatir, rival!"]},
// ---------------------------------------------------------------- LA POKÉDEX DE LA PROFESORA VEGA ----------------------------------------------------------------
dex1:{n:"Investigación Pokémon I",reg:"pra",req:{s:11},g:{m:"lab",n:"Ayudante Bruno",x:3,y:6,f:"r"},
  intro:["¡Hola! Soy Bruno, el nuevo ayudante de la Profesora Vega.","Ahora que la región está a salvo, la profesora quiere terminar su gran proyecto: la Pokédex de Alba.","Necesitamos datos de muchas especies distintas. ¿Empiezas registrando 40?"],
  st:[{o:"Registra 40 especies de Pokémon",k:"dex",n:40,say:["¡40 especies! Tus datos son increíbles."]},{o:"Vuelve con el Ayudante Bruno (laboratorio de Pueblo Brisa)",k:"back",say:["Con esto ya puedo publicar mi primer estudio. Toma, te lo has ganado."]}],
  rw:{t:100000,it:{ppup:2}},stay:1},
dex2:{n:"Investigación Pokémon II",reg:"pra",req:{s:11,q:"dex1"},g:{m:"lab",n:"Ayudante Bruno",x:3,y:6,f:"r"},
  intro:["Mi estudio ha causado sensación. ¡Todos quieren más datos!","¿Llegamos a las 120 especies?"],
  st:[{o:"Registra 120 especies de Pokémon",k:"dex",n:120,say:["¡120! Esto supera a cualquier investigador de Alba."]},{o:"Vuelve con el Ayudante Bruno (laboratorio de Pueblo Brisa)",k:"back",say:["Me han invitado a dar una conferencia en Ciudad Lunar gracias a ti. ¡Toma!"]}],
  rw:{t:400000,it:{ppmax:2,cand:3}},stay:1},
dex3:{n:"Investigación Pokémon III",reg:"pra",req:{s:11,q:"dex2"},g:{m:"lab",n:"Ayudante Bruno",x:3,y:6,f:"r"},
  intro:["Hay quien dice que nadie puede registrar 300 especies.","Yo creo que tú sí. ¿Lo intentamos?"],
  st:[{o:"Registra 300 especies de Pokémon",k:"dex",n:300,say:["¡300 especies! Esto es histórico."]},{o:"Vuelve con el Ayudante Bruno (laboratorio de Pueblo Brisa)",k:"back",say:["Tu nombre aparecerá en la portada de la Pokédex de Alba. Y esto… es lo más valioso que tengo en el laboratorio."]}],
  rw:{t:1500000,it:{mb:2,cand:10}},stay:1}
});

// =====================================================================================
// VECINOS CON VIDA (9.6): después de su frase de siempre, a veces añaden un comentario sobre lo que está pasando en
// la historia, tus medallas, la hora del día o alguien que necesita ayuda (así se descubren misiones).
// =====================================================================================
const GOSSIP=[
 [0,4,["Dicen que hay gente vestida de morado rondando la Ruta 1. Se hacen llamar Equipo Ocaso…","La Profesora Vega trabaja día y noche en su laboratorio. ¡Algo importante está investigando!","Mi abuelo dice que en la Cima Aurora duerme un Pokémon legendario."]],
 [4,9,["¿Te has enterado? El Equipo Ocaso busca unas escamas antiguas por toda la Pradera.","Anoche vi luces raras en la Cima Aurora… Me dio escalofríos.","Dicen que el jefe del Equipo Ocaso se llama Noctis. ¡Qué nombre más siniestro!"]],
 [9,15,["En la región de Escarcha ha nevado como nunca. Dicen que algo pasa en el Pico Escarcha…","Ahora salen barcos desde el muelle de la Playa Coral hacia el norte.","He oído hablar de un tal Equipo Tempestad. ¿Será peor que el Equipo Ocaso?"]],
 [15,20,["El volcán de Brasa no para de rugir. Cuentan que un ave de fuego vive en la cumbre.","¡Has salvado al ave de hielo! Todo el mundo habla de ti.","La ceniza llega hasta aquí con el viento del sur. Qué cosas…"]],
 [20,24,["Las tormentas no paran en Ciudad Trueno. Dicen que el Equipo Tempestad está detrás.","El Doctor Ícaro… dicen que construyó una torre para atrapar al ave del trueno.","Ya van dos aves legendarias a salvo gracias a ti. ¡Ánimo con la última!"]],
 [24,28,["¡Las tres aves legendarias vuelan libres! Alba entera te lo agradece.","La Liga Pokémon está al norte de Ciudad Lunar, pasando la Calle Victoria.","Dicen que el Campeón de la Liga no ha perdido nunca. ¿Serás tú quien lo consiga?"]],
 [28,99,["¡Eres el Campeón de la Liga! ¿Me firmas un autógrafo?","Desde que eres Campeón, los niños del pueblo quieren ser entrenadores.","Dicen que el Campeón anterior entrena cada día para recuperar el título…"]]];
const NIGHT=["Uy, qué tarde es. ¿No deberías estar descansando?","De noche salen Pokémon que no verás de día. ¡Explora con cuidado!","Me encanta el silencio del pueblo por la noche."];
const DAWN=["Me encanta madrugar: los Pokémon salen a desayunar a la hierba.","Buenos días. ¿Ya has desayunado? Un buen entrenador no combate con el estómago vacío."];
function gossipLine(n){const s=stSt().s|0,b=xbCount(),r=Math.random();
  // pista de una misión disponible en otro sitio
  const av=Object.keys(QD).filter(id=>!qOf(id)&&qReqOk(QD[id])&&QD[id].g.n!==n.n);
  if(av.length&&r<.3){const q=QD[exPick(av)];return "Por cierto, "+q.g.n+" anda buscando a alguien que le ayude en "+((EXM[q.g.m]||{}).n||"algún sitio")+"."}
  const ph=typeof dayPhase==="function"?dayPhase():"day";
  if(ph==="night"&&r<.45)return exPick(NIGHT);if(ph==="dawn"&&r<.45)return exPick(DAWN);
  if(b>=2&&r<.55)return exPick(["¡Llevas "+b+" medallas! Se nota que tus Pokémon te quieren.","¿"+b+" medallas ya? ¡Qué envidia me das!"]);
  const g=GOSSIP.find(x=>s>=x[0]&&s<x[1]);return g?exPick(g[2]):null}
{const _i=exInteract;exInteract=function(){let n=null;if(!EX.dlg&&!EX.mv&&!EX.trans&&!EX.cut&&EX.M){const[dx,dy]=EXDIR[EX.f];n=EX.npcs.find(q=>q.px===EX.x+dx&&q.py===EX.y+dy)||null}
  const r=_i.apply(this,arguments);
  try{if(n&&!n.story&&!(n.t&&n.t.length)&&!EX.cut&&EX.dlg&&!EX.dlg._gs&&Math.random()<.6){const t=gossipLine(n);if(t){EX.dlg.l=EX.dlg.l.concat(["«"+t+"»"]);EX.dlg._gs=1}}}catch(e){}
  return r}}

// =====================================================================================
// IMAGEN EN COMBATE (9.6.2): los personajes de misión y los reclutas de la historia usan una imagen de entrenador de
// la saga, como el resto (antes salía un muñeco 3D con su aspecto aleatorio).
// =====================================================================================
const QTRK=[[/^Aprendiz/,"acetrainerf"],[/^Recluta (Tempestad|Tormenta)/,"plasmagrunt"],[/^Investigador/,"scientist"],[/^Explorador/,"pokemonranger"],[/^Bañista/,"swimmerf"],[/^Cartero/,"worker"],[/^Ayudante/,"scientist"]];
{const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");for(const r of QTRK)if(r[0].test(nm))return r[1];
  if(/^Recluta$/.test(nm))return (stSt().s|0)<10?"galacticgrunt":"plasmagrunt";return _k.apply(this,arguments)}}
try{["acetrainerf","pokemonranger","swimmerf","scientist","worker"].forEach(k=>{if(!CH_SPRK.includes(k))CH_SPRK.push(k)})}catch(e){}
// Líderes de gimnasio, Alto Mando y Campeón de la Exploración: imagen de entrenador de su tipo (chico o chica según
// cómo se ven en el mapa), igual que el resto de entrenadores, en vez del muñeco generado.
// sexo de cada líder según su nombre (el aspecto aleatorio no lo respetaba): 1 = chica, 0 = chico
const XSEX={"lider-brezo":1,"lider-marina":1,"lider-albo":0,"lider-pedro":0,"lider-ignea":1,"lider-voltio":0,"lider-sibila":1,"lider-drakon":0,
  "alto-mando-umbra":0,"alto-mando-ferra":1,"alto-mando-lumen":1,"alto-mando-espectra":1,
  "q-Aprendiz Iris":1,"q-Bañista Coral":1,"q-Explorador Teo":0,"q-Investigador Ramiro":0,"q-Cartero Ramón":0,"q-Ayudante Bruno":0,"q-Recluta Tempestad":0,"q-Recluta Tormenta":1};
{const _l=exNpcLook;exNpcLook=function(id){const c=_l.apply(this,arguments);try{if(XSEX[id]==null)return c;const L=trDec(c),want=XSEX[id]?"f":"m",h=Math.abs(pvHash("sx"+id));L.b=XSEX[id];if(L.b===1){L.brd=0}else{L.mk=0}
    // peinado y ropa que encajen: si la prenda es del otro sexo, se cambia por una del suyo (o unisex)
    ["hs","top","bot","hat","ha","ear","shs","nk"].forEach((k,j)=>{if(trSex(k,L[k])!=="u"&&trSex(k,L[k])!==want){const o=TRO.find(x=>x[0]===k),n=Array.isArray(o[2])?o[2].length:0,ok=[];for(let v=0;v<n;v++){const sx=trSex(k,v);if((sx===want||(sx==="u"&&k!=="hs"))&&trOk(k,v))ok.push(v)}if(ok.length)L[k]=ok[(h>>j)%ok.length]}});
    return trEnc(L)}catch(e){return c}}}
{const sprOf=(o,i)=>{const pair=(typeof LGSPR!=="undefined"&&(LGSPR[o.ty]||LGSPR.normal))||["acetrainer","acetrainerf"];const fem=XSEX[o.lk]!=null?XSEX[o.lk]:i%2;return pair[fem]};
  const _k=exTrKey;exTrKey=function(nm){nm=String(nm||"");
    try{if(/^Líder /.test(nm)&&typeof XGYM!=="undefined"){const i=XGYM.findIndex(g=>g.n===nm);if(i>=0){const k=sprOf(XGYM[i],i);if(!CH_SPRK.includes(k))CH_SPRK.push(k);return k}}
      if(/^Alto Mando /.test(nm)&&typeof XELITE!=="undefined"){const i=XELITE.findIndex(e=>e.n===nm);if(i>=0){const k=sprOf(XELITE[i],i);if(!CH_SPRK.includes(k))CH_SPRK.push(k);return k}}
      if(/^Campe[oó]n Dani/.test(nm))return "hugh"}catch(e){}
    return _k.apply(this,arguments)}}

// =====================================================================================
// ASPECTO EN EL MAPA = IMAGEN DEL COMBATE (9.6.3): los personajes de misión, los Líderes y el Alto Mando usan en el
// mapa el aspecto de la clase de entrenador de su imagen de combate (y sus colores, si se pueden leer de la imagen),
// igual que los entrenadores de las rutas. Iris lleva las coletas azules y la ropa oscura de su imagen.
// =====================================================================================
try{CH_CLS.unshift(
  [/^acetrainerf$/,{b:1,hs:4,hc:7,top:11,tc:16,ac:1,bot:5,bc:16,sh:12,shs:4,hat:0,gl:0}],
  [/^galacticgrunt/,{b:0,hs:0,hc:14,top:9,tc:22,ac:10,bot:0,bc:10,sh:11,hat:0}],
  [/^plasmagrunt/,{b:0,hs:0,hc:11,hat:3,hac:6,top:2,tc:22,ac:6,bot:0,bc:6,sh:11}],
  [/^jupiter/,{b:1,hs:16,hc:8,top:0,tc:27,ac:26,bot:2,bc:26,shs:4,sh:26,hat:0}],
  [/^cyrus/,{b:0,hs:1,hc:7,top:8,tc:10,ac:11,bot:0,bc:11,sh:11,hat:0}],
  [/^mars/,{b:1,hs:11,hc:5,top:0,tc:27,ac:0,bot:12,bc:26,shs:4,sh:26,hat:0}],
  [/^saturn/,{b:0,hs:0,hc:14,top:18,tc:27,ac:26,bot:11,bc:26,sh:26,hat:0}],
  [/^colress/,{b:0,hs:11,hc:3,mch:2,mcc:7,gl:1,top:12,tc:27,ac:11,bot:0,bc:11,sh:11,hat:0}])}catch(e){}
{const _n=stNPCs;stNPCs=function(m){const L=_n.apply(this,arguments);try{L.forEach(n=>{if(!(n.qst||/^(Líder |Alto Mando |Recluta)/.test(n.n||"")||/^(Bruma|Noctis|Comandante|Líder Noctis|Gélida|Ascua|Doctor Ícaro|Ícaro)/.test(n.n||"")))return;const k=exTrKey(n.n);if(k)n.look=chClassLook(k,n.id||n.n)})}catch(e){}return L}}
// cuando llegan los colores de una imagen, se vuelve a dibujar el sprite de ese entrenador
{let seen=0;setInterval(()=>{try{const ks=Object.keys(CH_SAMPLED);if(ks.length===seen)return;seen=ks.length;Object.keys(CH_CLSOF).forEach(cd=>{if(CH_SAMPLED[CH_CLSOF[cd]])delete OVS[cd]})}catch(e){}},1500)}
// sprites de Tuxemon del mapa elegidos para que se parezcan a su imagen de combate
const TXN_NAMED=[[/^Aprendiz Iris/,"florist_blue"],[/^Noctis|^Líder Noctis/,"cooldude_blue"],[/^Gélida|^Comandante Gélida/,"homemaker_fiery"],[/^Ascua|^Comandante Ascua/,"tennisplayer_lapi"],
  [/Ícaro/,"professor"],[/^Bruma|^Comandante Bruma/,"magician"],[/^Investigador/,"scientist_black"],[/^Ayudante Bruno/,"scientist_brown"],[/^Cartero/,"postboy"],[/^Bañista Coral/,"tennisplayer"]];
if(typeof txnFor==="function"){const _t=txnFor;txnFor=function(n){try{const nm=String(n.pn||n.n||"");if(!(EX.M&&exAt(n.px!=null?n.px:n.x,n.py!=null?n.py:n.y)==="~"))for(const r of TXN_NAMED)if(r[0].test(nm))return r[1]}catch(e){}return _t.apply(this,arguments)}}
