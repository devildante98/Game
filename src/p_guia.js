// =====================================================================================
// GUÍA COMPLETA DEL JUEGO (9.47)
// Capítulos con pasos que se enseñan en pantalla (foco amarillo + explicación) y que también se leen
// enteros en Menú → ❓ Ayuda sobre el juego → 📖 Guía. El tutorial básico (p_tut.js) enlaza aquí al terminar.
//
// ⚠️ AL AÑADIR UNA NOVEDAD AL JUEGO: añade (o actualiza) su paso en GUIA con since:"<versión>"
//    (por ejemplo since:"9.48"). A quien ya había visto la guía le saldrá una vez el aviso
//    «📖 Novedades en la guía» con solo los pasos nuevos, y en la guía escrita llevan la marca 🆕.
//
// Cada paso: {t:título, d:explicación (HTML sencillo), go:dónde ir, el:qué resaltar (opcional), since:versión (opcional)}
//   go: "home" (pantalla principal) · "menu" (cuadrícula del menú) · "g:<pantalla>" (stage, batP, shopP, earnP)
//       · "h:<grupo>/<pestaña>" (abre esa pestaña del menú; si ahora no existe, por ejemplo un evento
//         de temporada, el paso se salta en pantalla pero se sigue leyendo en la guía escrita)
//   el: selector o lista de selectores (se usa el primero visible). Con "h:" se resalta la pestaña.
// =====================================================================================
const GUIA_V0="9.47";
const GUIA=[
 {k:"ini",ic:"🏠",n:"La pantalla principal",d:"Qué es cada cosa que ves al entrar.",steps:[
  {go:"home",el:"#train",t:"🔴 La Poké Ball grande",d:"Tócala (o pulsa la tecla <b>U</b>) para ganar 🎟️ tickets, la moneda del juego. Cada toque da más tickets cuantos más Guantes tengas (en Mejoras). Puedes cambiar su aspecto en Tu entrenador → Aspectos de Poké Ball."},
  {go:"home",el:"#gTk",t:"🎟️ Tus tickets",d:"Aquí ves cuántos tickets tienes y, debajo, cuántos ganas por segundo gracias a tu pueblo. Tócalo para ir a <b>Premios</b>: regalo diario, racha y ticket automático."},
  {go:"home",el:"#gStk",t:"🔥 Tu racha",d:"Los días seguidos que has reclamado el regalo diario. Cada día de racha el regalo es mayor; si un día no lo reclamas, la racha vuelve a empezar."},
  {go:"home",el:"#gPass",t:"🎫 Pase de temporada",d:"Tu nivel del pase de este mes. Subes haciendo de todo (tiradas, combates, minijuegos, PVP…) y cada nivel tiene premio. Tócalo para verlos."},
  {go:"home",el:["#gTop .gpl"],t:"🧑 Tu perfil y tus medallas",d:"Tu entrenador, tu apodo y las medallas de gimnasio que llevas. Toca tu foto para personalizarlo, o las medallas para ir a los Gimnasios."},
  {go:"home",el:"#gonl",t:"🟢 Jugadores en línea",d:"Cuántos entrenadores están jugando ahora mismo. Tócalo para ir al PVP y retar a alguien. Solo se ve con la cuenta iniciada."},
  {go:"home",el:"#gclk",t:"🕐 El reloj del juego",d:"La hora de España, que es la misma para todos. A las <b>00:00 de España</b> empieza un día nuevo: regalo diario, racha, misiones, fichas del Casino, minijuegos con premio… Tócalo para ver a qué hora es eso en tu zona."},
  {go:"home",el:"#gSideL",t:"⬅️ Botones de la izquierda",d:"<b>Premios</b> (regalo diario, racha y ticket automático), <b>Minijuegos</b>, <b>Pase</b> de temporada y <b>Evento</b> (la hora feliz o el evento que haya). Un globo rojo te avisa de lo que tienes pendiente."},
  {go:"home",el:"#gSideR",t:"➡️ Botones de la derecha",d:"<b>Misiones</b> diarias, <b>Mochila</b>, <b>Novedades</b> (todo lo que cambia en cada versión) y la <b>Web</b> del juego."},
  {go:"home",el:["#gTown","#gLand3","#gTown3"],t:"🏘️ Tu pueblo",d:"Los edificios que compras en <b>Mejoras</b> aparecen aquí y generan tickets solos, aunque no toques nada. Desliza o usa las flechas ‹ › para verlo entero, y toca un edificio para mejorarlo."},
  {go:"home",el:["#gTown","#gLand3","#gTown3"],since:"9.53",t:"🌳 Especializaciones y modo automático",d:"En <b>Mejoras</b>, cada edificio con estrellas tiene su botón <b>🌳 Especialización</b>: cada estrella da 1 punto para repartir entre más producción, mejoras más baratas o un premio cada pocas horas (tickets, objetos, huevos o el ×2 del Estadio). Arriba de Mejoras tienes los interruptores <b>🤖 Automático</b>: <b>Recoger premios</b> recoge solos todos los premios en cuanto estén listos y <b>Activar ×2 del Estadio</b> lo enciende solo cada vez que se recarga. Funcionan mientras tengas el juego abierto."},
  {go:"home",el:"#gNav",t:"🧭 La barra de abajo",d:"<b>Pokédex</b>, <b>Combate</b>, <b>Explorar</b>, <b>Gacha</b> (el botón grande del centro), <b>Mejoras</b>, <b>Social</b> y <b>Menú</b>, donde está todo lo demás. Pulsa otra vez un botón encendido para volver aquí."},
  {go:"home",el:"#chb",t:"💬 El chat",d:"Habla con todos los jugadores, con tu gremio o en privado con tus amigos. Se abre en un lado de la pantalla, así que puedes seguir jugando. Necesita la cuenta iniciada."},
  {go:"home",el:["#dcb","#wab"],t:"💬 Discord y WhatsApp",d:"Únete a la comunidad: avisos del Mercader, la pista del tesoro del día siguiente por adelantado, sorteos, eventos y ayuda de otros jugadores."},
  {go:"home",el:["#acct #sync","#acct"],t:"💾 Guardar y tu cuenta",d:"Con la cuenta iniciada, tu partida se guarda sola en la nube cada pocos minutos y puedes seguir en cualquier aparato. Pulsa <b>Guardar</b> para guardar al momento (por ejemplo, antes de cambiar de móvil)."},
  {go:"home",el:"#optb",t:"⚙️ Ajustes y música",d:"Música, volumen de efectos, saltar animaciones, combates en ventana grande o pantalla completa, fondo decorativo y más opciones."}]},
 {k:"gacha",ic:"🎰",n:"Gacha y Pokédex",d:"Tiradas, rarezas, tu colección y qué hacer con los repetidos.",steps:[
  {go:"g:stage",el:"#p1",t:"🎰 Las tiradas",d:"Cada tirada te da un Pokémon al azar. En la normal: Común 75&nbsp;%, Raro 20&nbsp;%, Épico 4&nbsp;% y Legendario 1&nbsp;%. Puedes tirar de 1 en 1, de 10 en 10 o de 100 en 100. Cada 10 tiradas el precio de las siguientes sube, así que mejora tu pueblo para poder seguir."},
  {go:"g:stage",el:"#stage .sup,#p1",t:"✨ Las Súper tiradas",d:"Cuestan más, pero dan Común 45&nbsp;%, Raro 33&nbsp;%, Épico 17&nbsp;% y Legendario 5&nbsp;%, y el doble de probabilidad de variocolor (1 de cada 250 en vez de 1 de cada 500)."},
  {go:"g:stage",t:"🎯 Garantizado y Pokémon de la semana",d:"Cada <b>30 tiradas</b> te toca seguro un Épico o mejor: el contador de la máquina te dice cuánto falta. Además, el <b>⭐ Pokémon de la semana</b> sale mucho más a menudo hasta el lunes."},
  {go:"h:dex/collP",t:"📚 La Pokédex",d:"Más de 1.200 Pokémon, con megaevoluciones, Gigamax y formas regionales. Filtra por rareza, tipo, generación, los que tienes o te faltan, repetidos, variocolores, favoritos, fecha o cantidad, y ordénalos como quieras."},
  {go:"h:dex/collP",t:"🔍 La ficha de cada Pokémon",d:"Toca cualquier Pokémon para abrir su ficha: ponle mote, márcalo como ⭐ favorito, mira sus estadísticas y ataques, hazlo evolucionar, equípale un objeto o un cristal Z, enséñale MT o cambia su teratipo."},
  {go:"h:dex/albP",t:"📔 Álbum de pegatinas",d:"Cada Pokémon tiene tres pegatinas: normal (al conseguirlo), brillante (con 5 copias) y holográfica (si es variocolor). Completa páginas para ganar premios."},
  {go:"h:dex/tlrP",t:"♻️ Taller de repetidos",d:"Convierte los repetidos en ✨ polvo de estrellas y fabrica con él los Pokémon que te faltan (hasta 10 al día, con 1 legendario y 1 mega por semana). Tu copia principal, tus variocolores y tus favoritos se respetan."}]},
 {k:"bat",ic:"⚔️",n:"Combate",d:"Equipo, combates salvajes, captura, PS y PP, teracristal y movimientos Z.",steps:[
  {go:"g:batP",el:"#team",t:"🧩 Tu equipo",d:"Hasta 6 Pokémon. Toca una casilla para elegir; en «Filtros y sets de equipo» puedes guardar varios equipos y cambiar entre ellos de un toque."},
  {go:"g:batP",el:"#fgo",t:"⚔️ Combates salvajes",d:"Elige una zona (se desbloquean más con las medallas) y pulsa «¡Combatir!». Lucha por turnos, cambia de Pokémon en tu turno y usa los tipos a tu favor. Ganar o capturar da tickets, experiencia y a veces objetos. Hay también combates dobles."},
  {go:"g:batP",el:"#fgo",since:"9.56",t:"🌀 Movimientos especiales",d:"Muchos ataques funcionan como en los juegos. <b>Vuelo, Excavar, Buceo, Golpe Umbrío</b>: el primer turno te escondes (casi nada te alcanza) y atacas en el siguiente; <b>Rayo Solar</b> y <b>Cuchilla Solar</b> también cargan un turno, salvo con sol. Mientras cargas, el combate sigue solo. <b>Enfado, Saña y Danza Pétalo</b> atacan 2 o 3 turnos seguidos y después te confunden. <b>Premonición</b> golpea dos turnos más tarde. <b>Fachada</b> pega el doble si tu Pokémon está quemado, envenenado o paralizado. <b>Giro Bola</b> pega más cuanto más lento seas que el rival. <b>Búnker</b> envenena a quien te ataque por contacto mientras te proteges. <b>Drenadoras</b> roba PS cada turno y <b>Trampa Rocas</b> daña a cada rival que salga. <b>Teraexplosión</b> toma el teratipo si te has teracristalizado. Los movimientos huevo se aprenden en el Recordador de la ficha del Pokémon."},
  {go:"g:batP",el:"#dbGo",since:"9.47.1",t:"💥 Combates dobles y ataques en área",d:"En el <b>Combate doble</b> y en las salas 2 vs 2 del PVP luchas con un compañero contra dos rivales. Los ataques en área funcionan como en los juegos: Terremoto, Surf o Explosión golpean a todos los de alrededor (¡también a tu compañero!), y Avalancha o Vozarrón, a los dos rivales. Al golpear a varios, hacen un 75&nbsp;% del daño a cada uno."},
  {go:"g:batP",t:"🔴 Capturar Pokémon",d:"Durante el combate, abre la Bolsa y lanza una Poké Ball. Cuanto menos PS le quede al salvaje y mejor sea la Ball (Super, Ultra, Master), más fácil. Los gimnasios marcan hasta qué nivel puedes capturar."},
  {go:"g:batP",t:"❤️ PS y PP",d:"Los PS (vida) y los PP (usos de cada ataque) <b>no se recuperan solos</b>. Usa pociones, Éter o Elixir de la Mochila, o cura a todo el equipo en el Centro Pokémon."},
  {go:"g:batP",since:"9.63",t:"💎 Teracristal y Movimientos Z",d:"Una vez por combate puedes <b>teracristalizar</b> a un Pokémon (sus ataques de su teratipo pegan más); el Teraorbe se recarga en el Centro Pokémon. Como en los juegos, un Pokémon teracristalizado no puede dinamaxizarse ni uno Dinamax teracristalizarse, y la Dinamax se acaba si el Pokémon se debilita o vuelve al equipo. Con un <b>cristal Z</b> equipado aparece un ataque Z, muchísimo más fuerte, una vez por combate."}]},
 {k:"cen",ic:"🏥",n:"Centro Pokémon",d:"Curar a tu equipo, Guardería, entrenamiento y compañero (Menú → 🏥 Centro Pokémon).",steps:[
  {go:"h:cen/healP",since:"9.58",t:"🏥 Centro Pokémon",d:"Ahora tiene su propio menú (Menú → 🏥 Centro Pokémon), junto a la Guardería, la Zona de entrenamiento y tu compañero. Cura del todo a tu equipo: PS, PP y debilitados, y recarga el Teraorbe. Cuesta tickets."},
  {go:"h:cen/dcP",t:"🥚 Guardería",d:"Deja dos Pokémon compatibles (del mismo tipo, o cualquiera con Ditto) y cada 30 minutos aparece un huevo, que eclosiona con combates o con el tiempo."},
  {go:"h:cen/tzP",t:"🎯 Zona de entrenamiento",d:"Prueba cualquier Pokémon contra el rival que quieras sin gastar PS, PP ni objetos. Ideal para ver cómo funcionan habilidades y ataques."},
  {go:"h:cen/budP",t:"🤝 Tu compañero",d:"Un Pokémon que te acompaña. Hazle mimos y dale bayas para subir vuestra amistad: cuanto mayor sea, más regalos encuentra y mejor lucha."}]},
 {k:"bag",ic:"🎒",n:"Mochila y tiendas",d:"Tus objetos, la Tienda de objetos, la de MT y el Mercader.",steps:[
  {go:"h:bag/bagU",t:"🎒 La Mochila",d:"Tus objetos. Pociones, Revivir, PP, Caramelos Raros, piedras evolutivas y MT se usan desde aquí, fuera de combate. Las Poké Balls se usan en combate."},
  {go:"h:bag/bagP",t:"🛒 Tienda de objetos",d:"Compra con tickets curación, Poké Balls, objetos de PP, Caramelos Raros y objetos evolutivos. Escribe la cantidad y pulsa Enter."},
  {go:"h:bag/mtP",t:"💿 Tienda de MT",d:"Las MT enseñan un ataque nuevo a un Pokémon (solo los que puede aprender en los juegos originales). Filtra por tipo o por los que pueden aprender tus Pokémon."},
  {go:"h:bag/merP",t:"🧳 Mercader misterioso",d:"Viene 3 veces al día, a horas distintas cada día (míralas aquí, en el Calendario o en Discord), y se queda 30 minutos con 8 ofertas: una ⚡ relámpago a mitad de precio los 10 primeros minutos, Pokémon (a veces variocolor), kits, una caja misteriosa y una exclusiva, como aspectos de Poké Ball que no hay en ningún otro sitio."}]},
 {k:"adv",ic:"🏆",n:"Gimnasios y Liga",d:"Gimnasios, Liga Pokémon, Torre Batalla, dominantes y Salón de la Fama.",steps:[
  {go:"h:adv/gymP",t:"🏅 Gimnasios",d:"Vence a los 8 Líderes en orden. Cada medalla da premio y abre zonas nuevas. Ojo: cada gimnasio marca un <b>límite de nivel</b>; tus Pokémon no pasan de él (ni puedes capturar salvajes más fuertes) hasta conseguir la medalla."},
  {go:"h:adv/lgP",t:"🏆 Liga Pokémon",d:"Con las 8 medallas, reta a las 9 Ligas: 4 miembros del Alto Mando y el Campeón seguidos, sin curarte entre rondas (usa la Mochila). Si caes, se acaba."},
  {go:"h:adv/twP",t:"🗼 Torre Batalla",d:"Combates seguidos contra entrenadores cada vez más fuertes; tu equipo se cura antes de cada uno. Cada victoria da Puntos Torre para su tienda. Si pierdes, la racha empieza de nuevo."},
  {go:"h:adv/totP",t:"🌟 Pokémon dominantes",d:"Pokémon con un aura que los hace más fuertes. Véncelos para conseguir el cristal Z de su tipo."},
  {go:"h:adv/hofP",t:"🏛️ Salón de la Fama",d:"Cada Liga que ganas guarda aquí tu equipo para siempre, y los demás pueden verlo en tu perfil."}]},
 {k:"xpl",ic:"🧭",n:"Exploración",d:"La historia de la región de Alba, las expediciones y la Zona Safari.",steps:[
  {go:"h:xpl/explP",since:"9.58",t:"🗺️ Exploración",d:"Tiene su propio menú (🧭 Exploración, o el botón Explorar de abajo) con las Expediciones y la Zona Safari. Vive la historia de la región de Alba: recorre rutas y cuevas, habla con la gente, combate en la hierba alta y contra entrenadores, y busca objetos escondidos que se renuevan cada día. Moverse: flechas o WASD · correr: Mayús o X · hablar: Espacio o Intro · minimapa: M · mapa: N · equipo y mochila: I."},
  {go:"h:xpl/explP",since:"9.60",t:"🔒🎲 Retos de partida (Modo Locke y Modo Random)",d:"Al empezar una partida de Exploración te despiertas en tu habitación y mamá sube a enseñarte <b>el PC de tu escritorio</b>. Ahí eliges los retos: el <b>Modo Locke</b> (solo el primer Pokémon de cada zona, motes y muerte permanente) y el <b>Modo Random</b> (Pokémon salvajes y entrenadores al azar). Son opcionales y solo se activan <b>antes de bajar la escalera</b>: después quedan fijados para toda la partida. Si ya empezaste, crea una Partida nueva para usarlos."},
  {go:"h:xpl/expP",t:"🧭 Expediciones",d:"Manda a explorar a los Pokémon que no usas (1, 4 u 8 horas). Vuelven con tickets, objetos y experiencia; si su tipo encaja con el lugar, traen más."},
  {go:"h:xpl/safP",t:"🌾 Zona Safari",d:"Una salida gratis al día con 20 Safari Balls. Aquí no se combate: lanza cebo para que no huyan, rocas para que sean más fáciles de atrapar, y apunta bien."}]},
 {k:"act",ic:"🎪",n:"Actividades y eventos",d:"Concursos, Adviento, horas felices, calendario, sorteos y códigos.",steps:[
  {go:"h:act/conP",t:"🎀 Concursos",d:"Luce a tus Pokémon en Belleza, Carisma, Dulzura, Ingenio y Dureza. Elige ataques que encajen con cada categoría para ganarte al público y conseguir cintas."},
  {go:"h:act/advP",t:"🎄 Calendario de Adviento",d:"Del 1 al 24 de diciembre se abre una casilla cada día, con regalos cada vez mayores. Solo se puede abrir la del día."},
  {go:"h:act/hhP",t:"🎉 Horas felices",d:"Cada día a las 13:00 y a las 20:00 de España hay una hora con un bonus distinto (experiencia, tickets, minijuegos, legendarios o variocolores ×3), y los sábados de 16:00 a 19:00, el Día de la Comunidad."},
  {go:"h:act/calP",t:"📅 Calendario de eventos",d:"Todo lo que va a pasar en los próximos 7 días: jefes de incursión, horas felices, visitas del Mercader, eventos especiales… a la misma hora para todos."},
  {go:"h:act/rafP",t:"🎉 Sorteos",d:"Pulsa «🎟️ ¡Apuntarme!» en cada sorteo: solo participa quien se apunta. No hace falta estar conectado cuando se sortea, y si te toca el premio te espera aquí sin caducar."},
  {go:"h:act/rafP",since:"9.67",t:"🔔 Avisos en pantalla",d:"El juego te avisa de lo que está a punto de pasar: cuando a un <b>sorteo</b> le queda un día o menos (si no estás apuntado, para que te apuntes; si ya lo estás, para recordártelo) y otra vez en su última hora; cuando se sortea, a todos les sale quién ha ganado (y si no te apuntaste, un botón para apuntarte al siguiente); cuando sale un <b>código de regalo</b> nuevo o a uno que no has canjeado le queda poco; el día antes del <b>Día de la Comunidad</b> y de cada <b>evento de temporada</b>; y el último día del Torneo semanal, de la Guerra de Gremios y del pase. Antes de cada hora feliz y cuando se abre la inscripción de la Supervivencia sale un aviso corto arriba, que puedes silenciar en Ajustes › Juego."},
  {go:"h:act/codeP",since:"9.50",t:"🎁 Canjear código",d:"Escribe los códigos de regalo que damos en sorteos, eventos y redes. Cada uno, una vez por cuenta. Algunos son <b>personales</b>: van a tu nombre de jugador y solo los puedes canjear tú, aunque otra persona sepa el código. Si el equipo del juego te manda uno, te llega por mensaje privado en el chat (🛡️) con un botón para canjearlo al momento."}]},
 {k:"ret",ic:"🎯",n:"Retos",d:"Retos diarios y semanales con premio.",steps:[
  {go:"h:ret/cmuP",t:"🌍 Meta de la comunidad",d:"Una meta semanal de todos a la vez: cada tirada suma. Al llegar a cada marca, todos los que han participado se llevan premio."},
  {go:"h:ret/pddP",t:"🔎 Pokémon del día",d:"Adivina tu Pokémon del día en 6 intentos con pistas de tipo, generación, rareza y peso. Cada entrenador tiene el suyo."},
  {go:"h:ret/rivP",t:"🥊 Rival",d:"Un rival que crece contigo y te reta cada 2 días con un equipo a tu nivel. Gánale 3 veces seguidas para un regalo especial."},
  {go:"h:ret/resP",t:"🔬 Investigaciones",d:"Encargos de la Profesora Vega por etapas, con historia, tareas y una gran recompensa final. Cada etapa nueva llega al día siguiente."},
  {go:"h:ret/wchP",t:"📜 Reto semanal",d:"Cada semana una regla distinta (por ejemplo, solo generación 1). Elige 3 Pokémon que la cumplan y vence a 10 entrenadores seguidos. Hay clasificación."},
  {go:"h:ret/treP",t:"🗺️ Tesoro semanal",d:"Cada semana hay un tesoro escondido en la Exploración y cada día se desbloquea una pista. Ve a la casilla y pulsa A. Los primeros entran en el cuadro de honor (en Discord se adelanta la pista del día siguiente)."}]},
 {k:"mg",ic:"🎮",n:"Minijuegos",d:"Más de 15 minijuegos, torneo semanal y fósiles.",steps:[
  {go:"h:mg/mgP",t:"🎮 Minijuegos",d:"¿Quién es ese Pokémon?, Memoria, Diglett, Pesca, Carrera de Rapidash, Excavación… Cada uno da premio en sus <b>3 primeras partidas del día</b>. Arriba está el <b>torneo semanal</b>, con Pokémon exclusivos para los mejores."},
  {go:"h:mg/fosP",t:"🧪 Laboratorio de fósiles",d:"Mete un fósil en la máquina y en unos minutos revive el Pokémon que guardaba. Los fósiles salen en Cazafósiles y en la Excavación subterránea."},
  {go:"h:mg/mgrP",t:"📊 Clasificación de minijuegos",d:"Los mejores de cada minijuego esta semana. Cada lunes, los 25 primeros de cada uno reciben premio."},
  {go:"h:mg/mgP",since:"9.54",t:"🕛 Premios a las 00:00",d:"No hace falta recargar la página: si estás jugando a medianoche (hora de España), en menos de un minuto te salta solo el <b>regalo diario</b> del nuevo día y, la noche del domingo al lunes, los <b>premios del torneo semanal</b> y de las clasificaciones. Si estás en un combate o con otra ventana abierta, aparecen en cuanto termines. Con cuenta, los tickets de estos premios dependen de tu producción normal: el ×2 del Estadio no cambia lo que recibes, así que no pierdes nada por cobrarlos más tarde."}]},
 {k:"onl",ic:"🌐",n:"Online",d:"PVP, incursiones, clasificaciones y torneos.",steps:[
  {go:"h:onl/pvpP",t:"⚔️ PVP",d:"Combate contra otros jugadores con tus equipos. Necesitas cuenta y un apodo. En la <b>Clasificatoria</b> (todos a Nv50) ganas puntos y subes de rango cada temporada mensual; el <b>duelo normal</b> no da puntos. También puedes retar a un amigo o crear salas 2 vs 2 con código."},
  {go:"h:onl/pvpP",since:"9.59",t:"🎲 Combate aleatorio",d:"En el PVP, pulsa <b>Combate aleatorio</b> para buscar rival sin usar tu equipo: antes de empezar, a cada uno se le monta un equipo de 6 Pokémon al azar (como los Random Battle de Showdown), con ataques de su tipo y de cobertura, naturaleza, objeto y habilidad. Los más flojos van a más nivel para que esté equilibrado. No da puntos y no hace falta tener equipo. Al empezar verás qué te ha tocado."},
  {go:"h:onl/raidP",t:"🔴 Incursiones",d:"Uníos hasta 4 entrenadores contra un jefe gigante que cambia cada 3 horas. Si lo vencéis, cada uno puede intentar capturarlo."},
  {go:"h:onl/svP",since:"9.52",t:"👑 Supervivencia",d:"Partidas en directo a horas fijas (13:00, 17:00, 20:00 y 22:00). Media hora antes se abre la inscripción, que cuesta tickets; si no se llega a 50 entrenadores, el resto son bots 🤖. Todos empezáis con 1 Pokémon al azar a nivel 50 en un mapa de 11×11 zonas. Cada ronda (25 s) eliges: <b>moverte</b> a una zona vecina, <b>explorar</b> (Pokémon salvajes para tu equipo, Pociones, Revivir…), <b>curarte</b> o <b>esconderte</b>. Si coincides con otro entrenador, combatís, y quien pierde queda fuera. La 🌪️ tormenta cierra el mapa hacia el centro. Premios del 1.º al 10.º y por cada eliminación; el ganador lleva una 👑 en el chat durante una semana."},
  {go:"h:onl/rkP",t:"📊 Clasificación",d:"Los mejores de todos los jugadores en Pokédex, PVP, combates, variocolores, temporada, prestigio y gremios. Se actualiza al guardar."},
  {go:"h:onl/ftP",t:"🏟️ Torneos de amigos",d:"Crea un torneo por eliminatorias de 4, 8 o 16 entrenadores e invita con un código. El campeón se lleva un trofeo."},
  {go:"h:onl/spxP",t:"👀 Espectador",d:"Mira en directo los duelos PVP de otros y anímalos con reacciones que les salen en pantalla."}]},
 {k:"cas",ic:"🎲",n:"Casino",d:"Bingo en directo y juegos con fichas gratis.",steps:[
  {go:"h:cas/bngP",t:"🎱 Bingo",d:"Compra hasta 4 cartones por partida con tickets y juega en directo con otros entrenadores: la presentadora va sacando Pokémon y se marcan en tus cartones. Canta <b>línea</b> o <b>bingo</b> para llevarte el bote. Las ganancias seguidas dan racha, y tiene chat con mensajes rápidos."},
  {go:"h:cas/bngP",el:".bngpv",since:"9.48",t:"🔒 Salas privadas del bingo",d:"¿Quieres jugar solo con tus colegas? Pulsa <b>Crear sala privada</b> y pásales el código de 6 letras (o invítalos por privado o en el chat del gremio). Solo quien tenga el código puede ver y entrar en esa partida. El horario y el precio del cartón son los de la sala que elijas, y el bote es el 90&nbsp;% de lo vendido sin mínimo; no dan Puntos del Casino ni cuentan para la racha. Tus últimos códigos se guardan para volver con un toque."},
  {go:"h:cas/casSlP",t:"🪙 Las fichas del Casino",d:"En el Casino <b>no se apuesta nada</b>: cada día tienes 15 fichas gratis, cada jugada gasta una y siempre tiene premio. Si quieres más, puedes comprarlas con tickets. Ganas tickets, objetos y ⭐ Puntos del Casino."},
  {go:"h:cas/casSlP",t:"🎰 Tragaperras",d:"Tira de la palanca y consigue tres iguales."},
  {go:"h:cas/casRuP",t:"🎡 Ruleta de tipos",d:"Elige un tipo y gira: si sale tu tipo, o uno de su trío, el premio es mayor."},
  {go:"h:cas/casCrP",t:"🏁 Carreras",d:"Seis Pokémon a toda velocidad: elige a quién animar y mira la carrera."},
  {go:"h:cas/casBjP",t:"🃏 Veintiuno",d:"Acércate a 21 sin pasarte y gana a la crupier."},
  {go:"h:cas/casRkP",t:"🏆 Clasificación del Casino",d:"Quién ha ganado más Puntos del Casino esta semana."},
  {go:"h:cas/casPzP",t:"🎁 Mostrador de premios",d:"Canjea tus Puntos del Casino por objetos y Pokémon."}]},
 {k:"soc",ic:"👥",n:"Social",d:"Amigos, buzón, chat, gremios, intercambios y mercadillo.",steps:[
  {go:"h:soc/frP",t:"👥 Amigos",d:"Envía solicitudes con el apodo de otro jugador. Verás cuándo están conectados y podrás retarlos o invitarlos a tu sala 2 vs 2."},
  {go:"h:soc/bzP",since:"9.57",t:"📬 Buzón",d:"Envía <b>objetos</b> de tu Mochila a otro jugador escribiendo su apodo (solo objetos: ni Pokémon ni tickets; hasta 8 objetos distintos por paquete y 10 paquetes al día). Le llegan a su buzón y los recoge cuando quiera. Si no los recoge en <b>7 días</b>, vuelven solos a tu Mochila; mientras tanto puedes cancelar el envío. Necesitas cuenta (de al menos 1 día)."},
  {go:"h:soc/chatP",t:"💬 Chat",d:"Chat general, de gremio y privado con tus amigos, en un panel lateral."},
  {go:"h:soc/gdP",t:"🛡️ Gremios",d:"Únete a uno o funda el tuyo con nombre, siglas, icono y bandera (hasta 30 miembros). Sus siglas salen junto a tu apodo en el PVP."},
  {go:"h:soc/ggP",since:"9.51",t:"⚔️ Guerra de Gremios",d:"Cada semana (de lunes a domingo) los gremios se disputan 12 territorios del mapa a base de combates. Tienes <b>5 ataques al día</b>: eliges 3 de tus Pokémon (máximo 1 legendario o singular; arrastra las casillas de arriba para cambiar el orden, el 1.º sale primero) y luchas contra el equipo que dejó un defensor del gremio dueño, o contra los Guardianes si el territorio es neutral. Cada victoria baja el control de la zona; cuando llega a 0, tu gremio la conquista. Para proteger lo vuestro, deja un equipo <b>defendiendo</b>: lucha por ti aunque no estés conectado. Todos los combates son a nivel 50 y los decide el servidor. El lunes, cobra el premio según los territorios de tu gremio (y extra si quedó campeón)."},
  {go:"h:soc/wonP",t:"✨ Intercambio Milagroso",d:"Manda un Pokémon y recibe al azar el que haya mandado otro entrenador."},
  {go:"h:soc/mktP",t:"🛒 Mercadillo",d:"Compra y vende Pokémon y objetos con otros jugadores por tickets. Al vender cobras solo (con un 5&nbsp;% de comisión)."},
  {go:"h:soc/parP",t:"💞 Pareja",d:"Forma pareja con otro jugador de la Exploración: más experiencia juntos, un regalo al día y los días que lleváis juntos."}]},
 {k:"prg",ic:"🏅",n:"Progreso",d:"Pase, misiones, logros y prestigio.",steps:[
  {go:"h:prg/passP",since:"9.48.1",t:"🎫 Pase de temporada",d:"Cada mes, un pase con 30 niveles y premios cada vez mejores. En el nivel 30, un legendario variocolor. La experiencia se gana con casi todo, y sobre todo combatiendo: +30 por combate ganado, +20 extra contra entrenadores y hasta +50 en PVP (máximo 1.500 al día por combates)."},
  {go:"h:prg/qP",t:"📅 Misiones diarias",d:"Cada día, una Fácil, una Normal y una Difícil (puedes cambiar 2 al día). Al reclamar las 3 se abre el cofre diario, y las ★ de la semana abren los cofres semanales."},
  {go:"h:prg/achP",since:"9.55",t:"🏅 Logros",d:"Objetivos a largo plazo por niveles. Cuantas más ★ tiene un logro, mejor es su premio. Los tickets crecen con tu pueblo: cada nivel da su premio fijo o unas horas de tu producción (de 6 minutos con ★ a 4 horas con ★★★★★★), lo que sea mayor. El ×2 del Estadio no cuenta. Usa «Reclamar todos»."},
  {go:"h:prg/prsP",since:"9.58",t:"🌟 Prestigio",d:"Con el <b>60 % de los niveles de logro</b> (reclamados; los «extra» no cuentan) puedes reiniciar la partida para subir de prestigio: ventajas para siempre, más tickets al empezar y logros nuevos. <b>Conservas tu equipo</b> (hasta 6 Pokémon, a nivel 5) <b>y tu Pokédex</b>. ¡Si reinicias sin los logros necesarios, lo pierdes todo!"}]},
 {k:"trn",ic:"🧑",n:"Tu entrenador",d:"Aspecto, tarjeta, vitrina, aspectos de Poké Ball y base secreta.",steps:[
  {go:"h:trn/trP",t:"🧑 Tu entrenador",d:"Personaliza cara, pelo, ropa y accesorios. Sale en tus combates y los demás lo ven en el PVP. Guarda hasta 5 conjuntos."},
  {go:"h:trn/myCardP",since:"9.64",t:"🪪 Mi tarjeta",d:"Así ven tu perfil los demás. Elige una pose, animada o fija. Las animadas (Saludar, ¡Victoria!, Lanzar Poké Ball, Señalar, Bailar y Pensativo) se mueven con naturalidad: el codo y la mano siguen al hombro, la cabeza acompaña y el cuerpo gira y bota con el gesto."},
  {go:"h:trn/trShopP",since:"9.73",t:"🛍️ Tienda de Evento",d:"Ropa, fondos y marcos animados para tu tarjeta y títulos. En cada evento hay disfraces y ropa típica: en <b>Navidad</b>, el traje y el pantalón de Papá Noel, el vestido y la falda de Mamá Noel, el disfraz y las mallas de elfo, el jersey navideño, el abrigo con pelo y las botas de Papá Noel; en <b>Halloween</b>, esqueleto, vampiro con capa, bruja y calabaza; en <b>San Valentín</b>, ropa de corazones; en <b>Primavera</b>, de flores; y en <b>Verano</b>, ropa de playa. Puedes cambiarles el color como al resto de la ropa. Lo de temporada solo se vende durante su evento, y lo que compras es tuyo para siempre."},
  {go:"h:trn/trAchP",t:"🏆 Logros conseguidos",d:"Los logros que ya has reclamado."},
  {go:"h:trn/shwP",t:"🖼️ Vitrina y estadísticas",d:"Elige los 3 Pokémon y el título que verán los demás, y mira todas tus estadísticas."},
  {go:"h:trn/diaP",t:"📔 Diario",d:"Tus grandes momentos se apuntan solos: primeros variocolores y legendarios, medallas, Liga, récords… y puedes compartirlos."},
  {go:"h:trn/skinP",t:"🎨 Aspectos de Poké Ball",d:"Cambia el aspecto de la Poké Ball grande. Unos se compran, otros se ganan con logros, otros son de eventos y algunos solo los trae el Mercader."},
  {go:"h:trn/specP",t:"🎓 Especialidad",d:"Elige ser Criador, Coleccionista o Estratega. Cuanto más practiques, más sube y mejores ventajas da. Se desbloquea con la primera medalla o 50 Pokémon distintos."},
  {go:"h:trn/baseP",t:"🏠 Base secreta",d:"Tu habitación en 3D: decórala con muebles, peluches y trofeos, publícala y visita las de otros para dejarles un «me gusta»."}]},
 {k:"mas",ic:"⚙️",n:"Más: novedades y sugerencias",d:"Novedades, próximamente, invitar amigos, sugerencias y apoyo.",steps:[
  {go:"h:mas/newsP",t:"📰 Novedades",d:"Todo lo que cambia en cada versión del juego. Cuando hay algo nuevo, te sale un aviso al entrar."},
  {go:"h:mas/roadP",t:"🚀 Próximamente",d:"Lo que se está preparando. Vota las ideas que más te gusten para que lleguen antes."},
  {go:"h:mas/refP",t:"📨 Invitar amigos",d:"Comparte tu código: cuando alguien nuevo empieza con él, ganáis los dos, y tú sigues ganando cuando avanza."},
  {go:"h:mas/sugP",t:"💡 Sugerencias",d:"Manda ideas o fallos (con fotos si quieres). En «Mis sugerencias» ves en qué estado están y la respuesta."},
  {go:"h:mas/supP",t:"💝 Apoyar",d:"El juego es gratis. Si quieres, puedes donar para pagar los servidores; no da ninguna ventaja dentro del juego."}]},
 {k:"red",ic:"📣",n:"Redes sociales",d:"Discord, WhatsApp y la web del juego.",steps:[
  {go:"h:red/redP",since:"9.68",t:"📣 Redes sociales",d:"En el menú <b>📣 Redes sociales</b> tienes el Discord, el grupo de WhatsApp y la web del juego, con lo que encontrarás en cada uno: avisos, sorteos, códigos y gente con la que jugar e intercambiar."}]},
 {k:"ayu",ic:"❓",n:"Ayuda sobre el juego",d:"Esta guía y cómo se juega.",steps:[
  {go:"h:ayu/guiaP",since:"9.68",t:"📖 Guía y cómo se juega",d:"En el menú <b>❓ Ayuda sobre el juego</b> está esta guía (cada capítulo se puede ver en pantalla con ▶) y el botón «❓ Cómo se juega» con lo básico para empezar."},
  {go:"h:ayu/guiaP",el:"#hubQ",t:"❓ La ayuda de cada sección",d:"En casi todas las pantallas hay un botón <b>(?)</b> arriba con la explicación detallada de esa sección. ¡Úsalo cuando tengas dudas! Y esta guía siempre está en Menú → ❓ Ayuda sobre el juego → 📖 Guía."}]}
];
// ---------- versiones ----------
const gdVn=v=>{const p=String(v||"0").split(".").map(x=>parseInt(x)||0);return (p[0]||0)*1e6+(p[1]||0)*1e3+(p[2]||0)};
const GUIA_V=Math.max(gdVn(GUIA_V0),...GUIA.flatMap(c=>c.steps.map(s=>gdVn(s.since||GUIA_V0))));
const gdNew=s=>S&&S.gdV&&gdVn(s.since||GUIA_V0)>S.gdV;
// ---------- motor del recorrido en pantalla ----------
const GDA={st:[],i:-1,ch:-1,title:"",iv:0,dir:1,t0:0};
window.gdBusy=()=>GDA.i>=0; // las demás ventanas esperan mientras la guía está en pantalla
function gdOk(s){if(!s.go||s.go.slice(0,2)!=="h:")return true;const [g,t]=s.go.slice(2).split("/");const h=hubG((typeof HUBP!=="undefined"&&HUBP[t])||g);return !!(h&&h.tabs.some(x=>x[0]===t)&&$(t))}
function gdVis(e){if(!e)return false;const r=e.getBoundingClientRect();return e.getClientRects().length>0&&r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"}
function gdEl(s){let a=s.el;if(!a&&s.go&&s.go.slice(0,2)==="h:")a='#hubTabs [data-ht="'+s.go.split("/")[1]+'"]';if(!a)return null;a=Array.isArray(a)?a:[a];
  for(const q of a){for(const e of document.querySelectorAll(q))if(gdVis(e))return e}return null}
function gdGo(s){const g=s.go||"";const gm=typeof gmOn==="function"&&gmOn()&&typeof GM!=="undefined"&&GM.init;
  try{if(typeof chToggle==="function"&&typeof CH!=="undefined"&&CH.open&&g!=="home")chToggle(false)}catch(e){}
  try{if($("optp")&&!$("optp").hidden)$("optp").hidden=true}catch(e){}
  if(g==="home"){try{hubMenu(false)}catch(e){}try{if(!$("hubM").hidden)hubClose()}catch(e){}try{if(gm&&GM.scr)gmClose()}catch(e){}}
  else if(g==="menu"){try{if(gm&&GM.scr)gmClose(1)}catch(e){}try{if(!$("hubM").hidden)hubClose()}catch(e){}hubMenu(true)}
  else if(g.slice(0,2)==="g:"){const id=g.slice(2);if(gm)gmOpen(id);else{try{hubMenu(false)}catch(e){}try{if(!$("hubM").hidden)hubClose()}catch(e){}const p=$(id);if(p)try{p.scrollIntoView({block:"start"})}catch(e){}}}
  else if(g.slice(0,2)==="h:"){const [k,t]=g.slice(2).split("/");if(!($("hubM").hidden===false&&HB.g===k&&HB.t===t))hubOpen(k,t);
    setTimeout(()=>{try{const b=document.querySelector('#hubTabs [data-ht="'+t+'"]'),w=$("hubTabs");if(b&&w&&w.scrollWidth>w.clientWidth)w.scrollTo({left:b.offsetLeft-w.clientWidth/2+b.offsetWidth/2,behavior:"smooth"})}catch(e){}},60)}
  const el=gdEl(s);if(el&&s.el&&!el.closest("#gTop,#gNav,#gSideL,#gSideR,#hubTabs")&&getComputedStyle(el).position!=="fixed")setTimeout(()=>{try{(el._siv||el.scrollIntoView).call(el,{block:"center",behavior:"smooth"})}catch(e){}},90)}
function gdStart(list,title,from){if(typeof TS!=="undefined"&&TS.i>=0)return;
  GDA.st=list.filter(s=>s);if(!GDA.st.length)return;GDA.title=title||"Guía";GDA.i=Math.max(0,from|0);GDA.dir=1;GDA.t0=performance.now();
  tutEls();gdBind();TS.box.classList.add("gd");TS.spot.classList.add("gd");clearInterval(GDA.iv);GDA.iv=setInterval(gdTick,250);gdShow()}
function gdChapter(ci,from){const c=GUIA[ci];if(!c)return;GDA.ch=ci;gdStart(c.steps,c.ic+" "+c.n,from)}
function gdShow(){
  // los pasos de pestañas que ahora no existen (eventos de temporada…) se saltan
  while(GDA.i>=0&&GDA.i<GDA.st.length&&!gdOk(GDA.st[GDA.i]))GDA.i+=GDA.dir<0?-1:1;
  if(GDA.i<0){GDA.i=0;GDA.dir=1;while(GDA.i<GDA.st.length&&!gdOk(GDA.st[GDA.i]))GDA.i++}
  if(GDA.i>=GDA.st.length){gdFin();return}
  const s=GDA.st[GDA.i];gdGo(s);
  const nv=GDA.st.filter(gdOk).length,k=GDA.st.slice(0,GDA.i+1).filter(gdOk).length;
  TS.box.className="gd";TS.box.innerHTML='<small>📖 '+GDA.title+' · '+k+' de '+nv+(gdNew(s)?' · <span class="gdnew">🆕 Nuevo</span>':'')+'</small><b>'+s.t+'</b><p>'+s.d+'</p><div>'+
    (k>1?'<button class="alt" data-gd="prev" aria-label="Anterior">◀</button>':'')+'<button class="red" data-gd="next">'+(k<nv?'Siguiente ▶':'Terminar ✓')+'</button><button class="alt" data-gd="x">Cerrar</button></div>';
  TS.box.hidden=false;try{snd("ui")}catch(e){}
  gdPos();setTimeout(gdPos,120);setTimeout(gdPos,450)}
function gdFin(){const nx=GDA.ch>=0&&GUIA[GDA.ch+1]?GDA.ch+1:-1;TS.spot.hidden=true;TS.box.className="gd fin";
  TS.box.innerHTML='<b>✅ ¡'+(GDA.ch>=0?'Capítulo terminado':'Listo')+'!</b><p>'+(nx>=0?'Siguiente capítulo: <b>'+GUIA[nx].ic+' '+GUIA[nx].n+'</b> — '+GUIA[nx].d:'Puedes volver a ver cualquier capítulo en Menú → ❓ Ayuda sobre el juego → 📖 Guía.')+'</p><div>'+
    (nx>=0?'<button class="red" data-gd="ch" data-c="'+nx+'">Siguiente capítulo ▶</button>':'')+'<button class="alt" data-gd="idx">📖 Ver la guía</button><button class="alt" data-gd="x">Cerrar</button></div>';
  TS.box.hidden=false;GDA.i=GDA.st.length;try{snd("lvl")}catch(e){}gdSeen()}
function gdEnd(){clearInterval(GDA.iv);GDA.i=-1;GDA.ch=-1;if(TS.box){TS.box.hidden=true;TS.box.classList.remove("gd","fin")}if(TS.spot){TS.spot.hidden=true;TS.spot.classList.remove("gd")}}
function gdSeen(){try{if(!S.gdV||S.gdV<GUIA_V){S.gdV=GUIA_V;save()}}catch(e){}}
function gdPos(){if(GDA.i<0||GDA.i>=GDA.st.length||!TS.box)return;const s=GDA.st[GDA.i],el=gdEl(s);
  if(!el){TS.spot.hidden=true;TS.box.classList.add("float");TS.box.style.width="";return}
  TS.box.classList.remove("float");TS.spot.hidden=false;const r=el.getBoundingClientRect(),p=6;
  Object.assign(TS.spot.style,{left:(r.left-p)+"px",top:(r.top-p)+"px",width:(r.width+p*2)+"px",height:(r.height+p*2)+"px"});
  const bh=TS.box.offsetHeight||160,bw=Math.min(360,innerWidth-24);TS.box.style.width=bw+"px";
  let top,left;const below=r.bottom+p+10+bh<=innerHeight-8,above=r.top-p-10-bh>=8;
  if(below||above){top=below?r.bottom+p+10:r.top-p-10-bh;left=Math.max(12,Math.min(innerWidth-bw-12,r.left+r.width/2-bw/2))}
  else{// elemento muy alto (una barra lateral, el pueblo…): la caja va al lado, o centrada si no cabe
    top=Math.max(12,Math.min(innerHeight-bh-12,r.top+r.height/2-bh/2));
    if(r.right+p+10+bw<=innerWidth-8)left=r.right+p+10;else if(r.left-p-10-bw>=8)left=r.left-p-10-bw;else{left=(innerWidth-bw)/2;top=r.top+r.height/2>innerHeight/2?Math.min(70,innerHeight-bh-12):Math.max(12,innerHeight-bh-90)}}
  TS.box.style.left=left+"px";TS.box.style.top=top+"px"}
function gdTick(){if(GDA.i<0)return;if(typeof fcd!=="undefined"&&fcd){TS.box.hidden=true;TS.spot.hidden=true;return}
  if(TS.box.hidden)TS.box.hidden=false;if(GDA.i<GDA.st.length)gdPos()}
function gdBind(){if(TS.box._gd)return;TS.box._gd=1;
  TS.box.addEventListener("click",e=>{const b=e.target.closest("[data-gd]");if(!b||GDA.i<0)return;e.stopPropagation();const a=b.dataset.gd;
    if(a==="next"){GDA.dir=1;GDA.i++;gdShow()}else if(a==="prev"){GDA.dir=-1;GDA.i--;gdShow()}else if(a==="x"){gdSeen();gdEnd()}
    else if(a==="ch"){gdEnd();gdChapter(+b.dataset.c)}else if(a==="idx"){gdSeen();gdEnd();hubOpen("mas","guiaP")}
    else if(a==="tour"){gdEnd();gdNewTour()}})}
document.addEventListener("keydown",e=>{if(GDA.i<0||!TS.box||TS.box.hidden)return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
  const b=k=>TS.box.querySelector('[data-gd="'+k+'"]');let x=null;
  if(e.key==="ArrowRight")x=b("next")||b("ch");else if(e.key==="ArrowLeft")x=b("prev");else if(e.key==="Escape")x=b("x");
  if(x){e.preventDefault();e.stopPropagation();x.click()}},true);
// recorrido con solo los pasos nuevos desde la última vez
function gdNewList(){return GUIA.flatMap(c=>c.steps.filter(gdNew))}
function gdNewTour(){const l=gdNewList();if(l.length){GDA.ch=-1;gdStart(l,"Novedades de la guía")}else hubOpen("mas","guiaP")}
// ---------- guía escrita: Menú → ❓ Ayuda sobre el juego → 📖 Guía ----------
nxPanel("guiaP","📖 Guía del juego","Todo lo que se puede hacer en PokeGacha, explicado paso a paso. Pulsa ▶ en un capítulo y te lo enseñamos en pantalla, o léelo aquí.");
{const g=HUB.find(x=>x.k==="mas");if(g&&!g.tabs.some(t=>t[0]==="guiaP"))g.tabs.splice(1,0,["guiaP","📖 Guía"]);HUBP.guiaP="mas";HUBR.guiaP=()=>gdUI()}
const GDU={q:"",open:{}};
function gdUI(){const B=$("guiaPB");if(!B)return;
  if(!B._init){B._init=1;
    B.innerHTML='<div class="gdtop"><button class="red" data-gu="all">▶ Ver la guía completa en pantalla</button><button class="alt" data-gu="tut">🧭 Repetir el tutorial básico</button><span id="gdNewB"></span></div>'+
      '<input id="gdQ" type="search" placeholder="🔍 Buscar en la guía (bingo, mercader, MT, PS…)" aria-label="Buscar en la guía" autocomplete="off"><div id="gdL"></div>';
    $("gdQ").addEventListener("input",e=>{GDU.q=e.target.value;gdList()});
    B.addEventListener("click",e=>{const b=e.target.closest("[data-gu]");if(!b)return;const a=b.dataset.gu;
      if(a==="all"){hubClose();gdChapter(0)}else if(a==="tut"){hubClose();S.tutDone=0;TS.i=-1;tutStart(true)}
      else if(a==="new"){hubClose();gdNewTour()}
      else if(a==="ch"){hubClose();gdChapter(+b.dataset.c,+b.dataset.s||0)}
      else if(a==="tg"){const c=+b.dataset.c;GDU.open[c]=!GDU.open[c];gdList()}})}
  const nn=gdNewList().length;$("gdNewB").innerHTML=nn?'<button class="alt gdnb" data-gu="new">🆕 Ver lo nuevo ('+nn+')</button>':'';
  gdList()}
function gdList(){const L=$("gdL");if(!L)return;const q=GDU.q.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  const strip=h=>String(h).replace(/<[^>]+>/g,"");const nrm=t=>strip(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  let h="",hits=0;
  GUIA.forEach((c,ci)=>{const st=c.steps.map((s,si)=>[s,si]).filter(([s])=>!q||nrm(s.t+" "+s.d+" "+c.n).includes(q));if(!st.length)return;hits+=st.length;
    const op=q||GDU.open[ci],nw=c.steps.filter(gdNew).length;
    h+='<div class="gdch'+(op?' op':'')+'"><div class="gdh"><button class="gdtg" data-gu="tg" data-c="'+ci+'" aria-expanded="'+!!op+'"><span class="gdi">'+c.ic+'</span><span><b>'+c.n+'</b><small>'+c.d+' · '+c.steps.length+' pasos'+(nw?' · <span class="gdnew">🆕 '+nw+'</span>':'')+'</small></span><i>'+(op?'▾':'▸')+'</i></button><button class="red gdplay" data-gu="ch" data-c="'+ci+'" title="Verlo en pantalla">▶</button></div>'+
      (op?'<ol class="gdst">'+st.map(([s,si])=>'<li><b>'+s.t+(gdNew(s)?' <span class="gdnew">🆕</span>':'')+'</b><p>'+s.d+'</p>'+(gdOk(s)?'<button class="alt gdsee" data-gu="ch" data-c="'+ci+'" data-s="'+si+'">👁️ Enséñamelo</button>':'<small class="mut">Ahora no está disponible (es de temporada o aún no lo has desbloqueado).</small>')+'</li>').join("")+'</ol>':'')+'</div>'});
  L.innerHTML=h||'<p class="mut">No hay nada en la guía con «'+esc(GDU.q)+'».</p>'}
// ---------- aviso único: guía nueva o pasos nuevos ----------
setInterval(()=>{try{
  if(GDA.i>=0||GDA.asked||(typeof TS!=="undefined"&&TS.i>=0))return;if(!S||!S.owned||(!S.tutDone&&!((S.pulls|0)>0)))return;
  if(S.gdV&&S.gdV>=GUIA_V)return;if(performance.now()<45000)return;
  if(typeof popFree==="function"&&!popFree())return;if(document.querySelector(".uidlg")||(typeof fcd!=="undefined"&&fcd))return;
  if(!$("hubM").hidden||($("hubG")&&!$("hubG").hidden))return;if(typeof EX!=="undefined"&&EX.on)return;
  GDA.asked=1;const nw=S.gdV?gdNewList():[];tutEls();gdBind();
  TS.box.className="gd float";TS.spot.hidden=true;
  TS.box.innerHTML=nw.length?'<b>📖 Novedades en la guía</b><p>Hemos añadido a la guía '+(nw.length===1?'un paso nuevo':nw.length+' pasos nuevos')+': '+nw.slice(0,4).map(s=>strip0(s.t)).join(", ")+(nw.length>4?'…':'')+'.</p><div><button class="red" data-gd="tour">▶ Enséñamelo</button><button class="alt" data-gd="x">Ahora no</button></div>'
    :'<b>📖 ¡Nueva guía del juego!</b><p>Ahora tienes una guía completa que te enseña en pantalla cada menú y cada novedad: Mercader, Bingo, Casino, PVP, Base secreta… Está siempre en Menú → ❓ Ayuda sobre el juego → 📖 Guía.</p><div><button class="red" data-gd="idx">📖 Abrir la guía</button><button class="alt" data-gd="x">Ahora no</button></div>';
  GDA.i=0;GDA.st=[{}];TS.box.hidden=false;try{snd("ui")}catch(e){}
  }catch(e){}},3000);
function strip0(t){return String(t).replace(/<[^>]+>/g,"")}
// ---------- botones en «Cómo se juega» ----------
(function(){const w=$("welcOk");if(!w||$("gdRe"))return;const b=document.createElement("button");b.id="gdRe";b.className="alt";b.type="button";b.textContent="📖 Guía completa";b.onclick=()=>{$("welc").hidden=true;hubOpen("mas","guiaP")};(($("tutRe"))||w).after(b)})();
