// =====================================================================================
// TUTORIAL INTERACTIVO PARA JUGADORES NUEVOS
// =====================================================================================
// ⚠️ Los pasos de aquí son solo lo básico para empezar. Todo lo demás (y cada novedad que se añada al juego)
// va en la guía completa: GUIA en p_guia.js, con since:"<versión>" en los pasos nuevos.
const TUT=[
 {el:"#train",t:"🎟️ Consigue tickets",d:"Los tickets son la moneda del juego: con ellos haces tiradas, compras objetos y mejoras tu pueblo. Toca la Poké Ball grande 5 veces (o pulsa la tecla U).",ok:()=>(window._tutCk|0)>=5},
 {el:"#daily",t:"🎁 Tu regalo diario",d:"Cada día (a las 00:00 de España) tienes un regalo que crece con tu 🔥 racha: reclámalo todos los días para no perderla. Aquí también está el ticket automático, que te da tickets cada 30 segundos mientras juegas.",ok:()=>S.daily===today(),skipIf:()=>S.daily===today()},
 {el:"#p1",t:"🎰 Tu primera tirada",d:"Gasta tickets en una tirada para conseguir un Pokémon: Común, Raro, Épico o Legendario. Cada 30 tiradas tienes un Épico o mejor asegurado, y las ✨ Súper tiradas dan mejores rarezas.",ok:()=>(S.pulls|0)>0},
 {el:"#out .card",t:"🔍 Míralo de cerca",d:"Toca el Pokémon que te ha salido para abrir su ficha: ahí puedes ponerle mote, marcarlo como favorito, ver sus ataques y añadirlo a tu equipo.",ok:()=>{const m=$("pkv");return !!(m&&!m.hidden)},next:1},
 {el:"#team",t:"🧩 Forma tu equipo",d:"Pon al menos un Pokémon en tu equipo tocando una casilla (caben 6). Con ellos lucharás en combates, gimnasios, la Liga y el PVP.",ok:()=>(S.team||[]).some(n=>n&&S.owned[n])},
 {el:"#fgo",t:"⚔️ ¡A combatir!",d:"Pulsa «¡Combatir!» para luchar contra un Pokémon salvaje y elige un ataque en cada turno (los de tipo eficaz hacen más daño). Ganando, tus Pokémon suben de nivel y evolucionan. Ojo: los PS no se recuperan solos; cúralos en el Centro Pokémon.",ok:()=>!fcd&&(!!TS.fought||(stt().win|0)>0)},
 {el:'[data-gn="shop"]',t:"🏗️ Mejora tu pueblo",d:"En «Mejoras» compras Guantes (más tickets por cada toque) y edificios que generan tickets solos cada segundo, aunque no toques nada. ¡Es la clave para avanzar rápido!",ok:()=>false,next:1,skipIf:()=>!document.querySelector('[data-gn="shop"]')},
 {el:"#navb",t:"🧭 El menú",d:"Pulsa «Menú» para ver todo lo demás: Mochila, Aventura, Actividades, Retos, Minijuegos, Online, Casino, Social, Progreso, Tu entrenador y Más. Los números rojos te avisan de lo pendiente.",ok:()=>{const g=$("hubG");return !!(g&&!g.hidden)}}];
var TS={i:-1,box:null,spot:null,iv:0};
const TUT_RW={t:20000,it:{pb:5,pot:3}};
function tutStart(force){if(TS.i>=0||(typeof GDA!=="undefined"&&GDA.i>=0))return;if(!force&&(S.tutDone||(S.pulls|0)>0))return;TS.i=0;window._tutCk=0;tutStep();clearInterval(TS.iv);TS.iv=setInterval(tutTick,300)}
function tutEls(){if(!TS.box){TS.spot=document.createElement("div");TS.spot.id="tutSpot";TS.box=document.createElement("div");TS.box.id="tutBox";document.body.append(TS.spot,TS.box);
  TS.box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.tu==="skip"){tutEnd(false)}else if(b.dataset.tu==="next"){TS.i++;tutStep()}else if(b.dataset.tu==="done")tutEnd(true);else if(b.dataset.tu==="guide"){tutEnd(true);if(typeof gdChapter==="function")setTimeout(()=>gdChapter(0),300)}})}}
function tutStep(){
  tutEls();while(TS.i<TUT.length&&TUT[TS.i].skipIf&&TUT[TS.i].skipIf())TS.i++;
  if(TS.i>=TUT.length){TS.spot.hidden=true;TS.box.className="fin";TS.box.innerHTML='<b>🎉 ¡Ya sabes lo básico!</b><p>Premio por completar el tutorial: <b>'+rwTxt(TUT_RW)+'</b>.</p><p>Hay muchísimo más por descubrir. La <b>guía completa</b> te enseña cada menú paso a paso, y siempre la tienes en Menú → Más → 📖 Guía.</p><div><button class="red" data-tu="guide">📖 Seguir con la guía</button><button class="alt" data-tu="done">¡A jugar!</button></div>';TS.box.hidden=false;snd("lvl");return}
  const s=TUT[TS.i];TS.box.className="";TS.box.innerHTML='<small>Paso '+(TS.i+1)+' de '+TUT.length+'</small><b>'+s.t+'</b><p>'+s.d+'</p><div>'+(s.next?'<button class="red" data-tu="next">Siguiente</button>':'')+'<button class="alt" data-tu="skip">Saltar tutorial</button></div>';
  TS.box.hidden=false;TS.spot.hidden=false;const el=document.querySelector(s.el);if(el&&!/navb/.test(s.el))try{Element.prototype._siv.call(el,{behavior:"smooth",block:"center"})}catch(e){}
  snd("ui");tutPos();
}
function tutPos(){
  const s=TUT[TS.i];if(!s||!TS.box)return;const el=document.querySelector(s.el),bad=document.querySelector("#hubM:not([hidden]),#mgM:not([hidden]),#nxM:not([hidden]),#welc:not([hidden]),#strkM:not([hidden]),#newsM:not([hidden])");
  const hideSpot=!el||!el.offsetParent||(bad&&!/navb/.test(s.el));
  if(hideSpot){TS.spot.hidden=true;TS.box.classList.add("float")}
  else{TS.box.classList.remove("float");TS.spot.hidden=false;const r=el.getBoundingClientRect(),p=8;Object.assign(TS.spot.style,{left:(r.left-p)+"px",top:(r.top-p)+"px",width:(r.width+p*2)+"px",height:(r.height+p*2)+"px"});
    const bh=TS.box.offsetHeight||140,bw=Math.min(340,innerWidth-24),below=r.bottom+p+12+bh<innerHeight;
    TS.box.style.width=bw+"px";TS.box.style.left=Math.max(12,Math.min(innerWidth-bw-12,r.left+r.width/2-bw/2))+"px";TS.box.style.top=(below?r.bottom+p+12:Math.max(12,r.top-p-12-bh))+"px"}
}
function tutTick(){if(TS.i<0)return;
  // durante un combate el tutorial se aparta (no tapa nada ni cambia de pantalla) y espera a que termine
  if(typeof fcd!=="undefined"&&fcd){TS.fought=1;if(TS.box)TS.box.hidden=true;if(TS.spot)TS.spot.hidden=true;return}
  if(TS.box&&TS.box.hidden&&TS.i<TUT.length){TS.box.hidden=false}
  const s=TUT[TS.i];if(s&&s.ok()){TS.i++;tutStep();return}tutPos()}
function tutEnd(done){clearInterval(TS.iv);TS.i=-1;if(TS.box)TS.box.hidden=true;if(TS.spot)TS.spot.hidden=true;S.tutDone=1;if(typeof GUIA_V!=="undefined"&&!S.gdV)S.gdV=GUIA_V;if(done&&!S.tutRw){S.tutRw=1;grant(TUT_RW);snd("win");toast("🎁 ¡Premio del tutorial: "+rwTxt(TUT_RW)+"!")}save();render()}
document.addEventListener("click",e=>{if(TS.i>=0&&e.target.closest&&e.target.closest("#train"))window._tutCk=(window._tutCk|0)+1},true);
document.addEventListener("keydown",e=>{if(TS.i>=0&&(O.tkeys||["u"]).includes(String(e.key).toLowerCase()))window._tutCk=(window._tutCk|0)+1},true);
// empieza solo para jugadores nuevos, cuando no hay otras ventanas abiertas
setInterval(()=>{try{if(TS.i>=0||S.tutDone||(S.pulls|0)>0)return;if(!$("welc").hidden||!$("newsM").hidden||!$("strkM").hidden)return;if(typeof popBusy==="function"&&popBusy())return;if(typeof nkPopNeeded==="function"&&nkPopNeeded())return;tutStart(false)}catch(e){}},2000);
// repetir el tutorial desde «Cómo se juega»
(function(){const w=$("welcOk");if(!w||$("tutRe"))return;const b=document.createElement("button");b.id="tutRe";b.className="alt";b.type="button";b.textContent="🧭 Ver el tutorial guiado";b.onclick=()=>{$("welc").hidden=true;S.tutDone=0;TS.i=-1;tutStart(true)};w.after(b)})();
