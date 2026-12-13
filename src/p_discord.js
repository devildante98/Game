// =====================================================================================
// DISCORD: botón para entrar al servidor de Discord de los jugadores
// · Pantallas anchas: botón «Discord» en la barra de arriba, a la izquierda del chat (el recuadro Guardar/Salir se aparta).
// · En cualquier pantalla: acceso «Discord» en el menú Más.
// =====================================================================================
const DISCORD_URL="https://discord.gg/Eqt62JDPGF";
const DC_IC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19.3 5.4A16.6 16.6 0 0 0 15.2 4l-.5 1.1a15.3 15.3 0 0 0-5.4 0L8.8 4a16.6 16.6 0 0 0-4.1 1.4C2.1 9.3 1.4 13.1 1.8 16.8a16.8 16.8 0 0 0 5 2.6l1.1-1.7c-.6-.2-1.2-.5-1.7-.9l.4-.3a11.9 11.9 0 0 0 10.8 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.7a16.8 16.8 0 0 0 5-2.6c.5-4.3-.8-8.1-2.9-11.4zM8.7 14.6c-1 0-1.8-.9-1.8-2.1s.8-2.1 1.8-2.1 1.8.9 1.8 2.1-.8 2.1-1.8 2.1zm6.6 0c-1 0-1.8-.9-1.8-2.1s.8-2.1 1.8-2.1 1.8.9 1.8 2.1-.8 2.1-1.8 2.1z"/></svg>';
function dcOpen(){try{snd("ui")}catch(e){}window.open(DISCORD_URL,"_blank","noopener")}
// (9.30) WHATSAPP: grupo de WhatsApp de los jugadores; su botón va pegado a la izquierda del de Discord y los dos se
// encogen o se ocultan juntos. En cualquier pantalla también está en el menú Más.
const WA_URL="https://chat.whatsapp.com/KVuYBCb68g30o0gF1s4Ob2";
const WA_IC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 2.9a9.1 9.1 0 0 0-7.9 13.6L3 20.9l4.5-1.2A9.1 9.1 0 1 0 12 2.9z"/><path fill="currentColor" d="M8.9 7.6c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.1.4 0 .5a6.4 6.4 0 0 0 2.5 2.4c.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.3.3.3.5 0 .5-.2 1.1-.6 1.5-.5.5-1.4.8-2.2.6-1.3-.3-2.9-1.2-4.2-2.5-1.3-1.3-2-2.7-2.2-3.7-.2-.9 0-1.7.5-2.3z"/></svg>';
function waOpen(){try{snd("ui")}catch(e){}window.open(WA_URL,"_blank","noopener")}
// (9.35) WEB DEL JUEGO: pokegachaonline.es/web/ (portada, novedades, galería, contacto). Se abre en otra pestaña para no
// cerrar la partida. Accesos: botón «Web» del pueblo (debajo de Novedades), menú Más y la ventana de inicio de sesión
// (ese enlace, #aweb, está escrito en la portada de add_new.py porque la ventana sale antes de que arranque el juego).
const WEB_URL="/web/";
function webOpen(){try{snd("ui")}catch(e){}window.open(WEB_URL,"_blank","noopener")}
(function(){if(document.getElementById("dcb"))return;
  const a=document.createElement("a");a.id="dcb";a.href=DISCORD_URL;a.target="_blank";a.rel="noopener";a.title="Únete al servidor de Discord de Poke Gacha Online";a.setAttribute("aria-label",a.title);
  a.innerHTML=DC_IC+'<span>Discord</span>';a.addEventListener("click",()=>{try{snd("ui")}catch(e){}});document.body.appendChild(a);
  const w=document.createElement("a");w.id="wab";w.href=WA_URL;w.target="_blank";w.rel="noopener";w.hidden=true;w.title="Únete al grupo de WhatsApp de Poke Gacha Online";w.setAttribute("aria-label",w.title);
  w.innerHTML=WA_IC+'<span>WhatsApp</span>';w.addEventListener("click",()=>{try{snd("ui")}catch(e){}});document.body.appendChild(w)})();
// colocación: a la izquierda del primero de los botones redondos de arriba (chat, pantalla completa, ajustes)
function dcPlace(){const a=document.getElementById("dcb"),wa=document.getElementById("wab");if(!a)return;
  const vis=e=>{if(!e||e.hidden)return false;const c=getComputedStyle(e);return c.display!=="none"&&c.visibility!=="hidden"};// (son fijos: offsetParent siempre es null)
  const R=["chb","fsb","optb"].map(id=>document.getElementById(id)).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.top<80&&r.width>0);
  const ac=document.getElementById("acct");
  if(innerWidth<900||!R.length||document.body.classList.contains("hubon")||document.body.classList.contains("exfsOn")){a.hidden=true;if(wa)wa.hidden=true;if(ac&&ac._dcR){ac.style.right="";ac._dcR=0}return}
  const L=Math.min(...R.map(r=>r.left)),top=R[0].top,h=R[0].height;a.hidden=false;
  a.style.right=Math.round(innerWidth-L+8)+"px";a.style.top=Math.round(top)+"px";a.style.height=Math.round(h)+"px";if(wa){wa.hidden=false;wa.style.top=a.style.top;wa.style.height=a.style.height}
  // hasta dónde llega lo de la izquierda de la barra (avatar, tickets, racha, nivel)
  const gt=document.getElementById("gTop"),edge=gt?Math.max(0,...[...gt.children].filter(e=>e.id!=="acct"&&e.id!=="dcb"&&e.id!=="wab").map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.top<80).map(r=>r.right)):0;
  const acOn=ac&&!ac.hidden&&ac.getBoundingClientRect().top<80,acW=acOn?ac.getBoundingClientRect().width:0;
  // con texto si cabe; si no, solo el logo; y si tampoco, se oculta (sigue en el menú Más)
  // (con WhatsApp, «w» es el ancho de los dos juntos; _fw guarda lo que el reloj puede ganar encogiéndolos: _fw-40)
  const gw=()=>{const d=a.getBoundingClientRect().width;if(!wa)return d;const x=wa.getBoundingClientRect().width;wa.style.right=Math.round(innerWidth-L+8+d+6)+"px";return d+6+x};
  for(const mini of a._pm?[true]:[false,true]){a.classList.toggle("mini",mini);if(wa)wa.classList.toggle("mini",mini);if(!mini)a._fw=gw()-(wa?46:0);const w=gw(),leftAll=L-8-w-(acOn?10+acW:0);
    if(leftAll>edge+8){if(acOn){const r=Math.round(innerWidth-L+8+w+10);if(ac._dcR!==r){ac.style.right=r+"px";ac._dcR=r}}return}}
  a.hidden=true;if(wa)wa.hidden=true;if(ac&&ac._dcR){ac.style.right="";ac._dcR=0}}
// =====================================================================================
// RELOJ DEL JUEGO (9.23): hora del juego (la de España peninsular, la misma del servidor) y cuánto falta
// para el nuevo día: desde la 9.24 todo el juego cambia de día a las 00:00 de España (today(), v8Day y el servidor).
// Si el aparato está en otra zona horaria, al tocarlo dice también a qué hora llega el nuevo día en su hora.
// Va en la barra de arriba, a la izquierda de Discord / chat / Guardar.
// Si no cabe con la cuenta atrás, sale solo la hora; si tampoco, se oculta.
// =====================================================================================
let CLKF=null;
function clkParts(){const t=typeof window.srvNow==="function"?window.srvNow():Date.now(),o={};
  (CLKF||(CLKF=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}))).formatToParts(new Date(t)).forEach(x=>o[x.type]=x.value);
  const h=(+o.hour)%24,m=+o.minute,sg=+o.second,rest=Math.max(1,86400-(h*3600+m*60+sg)),hm=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
  // en la hora del aparato (solo si no coincide con la de España)
  const lh=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),ln=new Date(t),loc=lh(ln)!==hm?lh(new Date(t+rest*1000)):"";
  return {h,m,s:sg,hm,rest,loc}}
function clkCorto(r){const h=Math.floor(r/3600),m=Math.floor(r%3600/60);return h?h+"h "+m+"m":m?m+" min":r+" s"}
function clkFalta(r){const h=Math.floor(r/3600),m=Math.floor(r%3600/60);return h?h+" h "+m+" min":m?m+" min":r+" s"}
(function(){if(document.getElementById("gclk"))return;
  const b=document.createElement("button");b.id="gclk";b.type="button";b.hidden=true;
  b.innerHTML='<span class="clkic" aria-hidden="true">🕐</span><span class="clktx"><b></b><small></small></span>';
  b.addEventListener("click",()=>{try{snd("ui")}catch(e){}const c=clkParts();toast("🕐 Son las "+c.hm+" en España. El nuevo día llega a las 00:00 de España (faltan "+clkFalta(c.rest)+")"+(c.loc?", que en tu hora son las "+c.loc:"")+": regalo diario, racha, misiones, fichas del Casino…")});
  document.body.appendChild(b)})();
function clkTick(){const b=document.getElementById("gclk");if(!b)return;const c=clkParts(),f=clkFalta(c.rest);
  const B=b.querySelector("b"),M=b.querySelector("small");if(B.textContent!==c.hm)B.textContent=c.hm;const tx="Nuevo día: "+clkCorto(c.rest);if(M.textContent!==tx)M.textContent=tx;
  b.classList.toggle("soon",c.rest<=900);
  const ti="Hora del juego (España): "+c.hm+" · Nuevo día a las 00:00 de España"+(c.loc?" (las "+c.loc+" en tu hora)":"")+" · faltan "+f;if(b.title!==ti){b.title=ti;b.setAttribute("aria-label",ti)}}
function clkPlace(){const b=document.getElementById("gclk");if(!b)return;
  const vis=e=>{if(!e||e.hidden)return false;const c=getComputedStyle(e);return c.display!=="none"&&c.visibility!=="hidden"};
  const R=["chb","fsb","optb"].map(id=>document.getElementById(id)).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.top<80&&r.width>0);
  if(!R.length||document.body.classList.contains("exfsOn")){b.hidden=true;return}
  const ob=["dcb","wab","acct"].map(id=>document.getElementById(id)).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.top<80&&r.width>0);
  const L=Math.min(...R.concat(ob).map(r=>r.left)),top=R[0].top,h=R[0].height;
  const gt=document.getElementById("gTop"),edge=gt?Math.max(0,...[...gt.children].filter(e=>!["acct","dcb","wab","gclk"].includes(e.id)).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.top<80).map(r=>r.right)):0;
  b.hidden=false;clkTick();b.classList.remove("below");b.style.left="";b.style.top=Math.round(top)+"px";b.style.height=Math.round(h)+"px";b.style.right=Math.round(innerWidth-L+8)+"px";
  const dc=document.getElementById("dcb"),dcOn=dc&&vis(dc)&&dc.getBoundingClientRect().top<80;
  for(const md of ["","noic","mini","mini tiny"]){b.classList.remove("mini","tiny","noic");if(md)b.classList.add(...md.split(" "));const w=b.getBoundingClientRect().width,room=L-8-edge-6-onlRes();
    if(dc&&dc._pm&&dcOn&&dc._fw&&md!=="mini"&&md!=="mini tiny"&&w<room-(dc._fw-40)-4){dc._pm=0;setTimeout(dcPlace,0);return}// vuelve a caber Discord con texto
    if(md==="noic"&&dc){// con la cuenta atrás: si no cabe, el botón de Discord se queda solo con el logo
      const sv=dc._pm||!dcOn?0:Math.max(0,(dc._fw||0)-40);
      if(w<room){return}if(dcOn&&!dc._pm&&w<room+sv){dc._pm=1;setTimeout(dcPlace,0);return}if(dc._pm){dc._pm=0;setTimeout(dcPlace,0)}}
    else if(w<room&&(md!=="mini tiny"||innerWidth>=700))return}
  // móviles estrechos: debajo de la barra, centrado (solo en la pantalla del pueblo)
  if(innerWidth<700&&!document.body.classList.contains("hubon")&&gt){b.classList.remove("mini","tiny","noic");b.classList.add("below");const gb=gt.getBoundingClientRect().bottom;
    b.style.right="auto";b.style.left="50%";b.style.top=Math.round(gb+6)+"px";b.style.height="";return}
  b.hidden=true}
// =====================================================================================
// JUGADORES EN LÍNEA (9.45): cuántos entrenadores con cuenta están jugando ahora mismo, siempre a la vista
// en la barra de arriba, a la izquierda del reloj. Sale de la sala común (lobby) a la que ya entra cada
// jugador con cuenta al abrir el juego (latido cada 4 min; se cuenta a quien se ha visto en los últimos
// 10 min y al cerrar el juego se sale): no hace ninguna lectura más en Firestore.
// El reloj deja sitio para la versión corta («🟢 5»); si sobra, sale también «en línea».
// En móviles estrechos va debajo de la barra, junto al reloj. Sin cuenta («Jugar sin cuenta») no sale.
// =====================================================================================
const onlN=()=>{try{return typeof PR!=="undefined"&&PR&&PR.peers?PR.peers().length:0}catch(e){return 0}};
const onlOn=()=>onlN()>0&&!document.body.classList.contains("exfsOn");
(function(){if(document.getElementById("gonl"))return;
  const b=document.createElement("button");b.id="gonl";b.type="button";b.hidden=true;
  b.innerHTML='<span class="onldot" aria-hidden="true"></span><span class="clktx"><b></b><small>en línea</small></span>';
  b.addEventListener("click",()=>{try{snd("ui")}catch(e){}const n=onlN();toast("🟢 "+(n===1?"Ahora mismo solo estás tú en línea.":"Hay "+n+" entrenadores en línea ahora mismo (tú incluido). En Online → PVP puedes ver quiénes son y retarlos."));
    try{if(n>1)hubOpen("onl","pvpP")}catch(e){}});
  document.body.appendChild(b)})();
function onlTick(b){const n=onlN(),t=String(n),B=b.querySelector("b");if(B.textContent!==t)B.textContent=t;
  const ti=n+(n===1?" entrenador":" entrenadores")+" en línea ahora mismo (con cuenta, activos en los últimos minutos)";if(b.title!==ti){b.title=ti;b.setAttribute("aria-label",ti)}}
// sitio que el reloj tiene que dejar libre (la versión corta y el hueco)
function onlRes(){const b=document.getElementById("gonl");if(!b||!onlOn())return 0;onlTick(b);
  const h=b.hidden,c=b.className,v=b.style.visibility;b.hidden=false;b.style.visibility="hidden";b.className="mini";const w=b.getBoundingClientRect().width;
  b.hidden=h;b.className=c;b.style.visibility=v;return w?Math.ceil(w)+6:0}
function onlPlace(){const b=document.getElementById("gonl");if(!b)return;if(!onlOn()){b.hidden=true;return}onlTick(b);
  const vis=e=>{if(!e||e.hidden)return false;const c=getComputedStyle(e);return c.display!=="none"&&c.visibility!=="hidden"};
  const ck=document.getElementById("gclk"),below=ck&&vis(ck)&&ck.classList.contains("below");
  const R=["chb","fsb","optb"].map(id=>document.getElementById(id)).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.top<80&&r.width>0);
  const ob=["dcb","wab","acct"].concat(below?[]:["gclk"]).map(id=>document.getElementById(id)).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.top<80&&r.width>0);
  const gt=document.getElementById("gTop"),edge=gt?Math.max(0,...[...gt.children].filter(e=>!["acct","dcb","wab","gclk","gonl"].includes(e.id)).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.top<80).map(r=>r.right)):0;
  b.hidden=false;b.classList.remove("below","mini");b.style.left="";
  if(R.length){const L=Math.min(...R.concat(ob).map(r=>r.left)),room=L-8-edge-6;b.style.top=Math.round(R[0].top)+"px";b.style.height=Math.round(R[0].height)+"px";b.style.right=Math.round(innerWidth-L+8)+"px";
    for(const md of ["","mini"]){b.classList.toggle("mini",md==="mini");if(b.getBoundingClientRect().width<room)return}}
  // debajo de la barra, a la derecha del reloj (móviles estrechos)
  if(below){const r=ck.getBoundingClientRect();b.classList.remove("mini");b.classList.add("below");b.style.height="";b.style.right="auto";b.style.top=Math.round(r.top)+"px";b.style.left=Math.round(r.right+6)+"px";
    if(b.getBoundingClientRect().right<=innerWidth-6)return;b.classList.add("mini");if(b.getBoundingClientRect().right<=innerWidth-6)return}
  // sin sitio en la barra ni reloj debajo: debajo de la barra, a la derecha (solo en la pantalla del pueblo)
  else if(gt&&!document.body.classList.contains("hubon")){b.classList.remove("mini");b.classList.add("below");b.style.height="";b.style.left="auto";b.style.right="10px";b.style.top=Math.round(gt.getBoundingClientRect().bottom+6)+"px";return}
  b.hidden=true}
{const _dcP=dcPlace;dcPlace=function(){_dcP();try{clkPlace()}catch(e){}try{onlPlace()}catch(e){}}}
addEventListener("resize",dcPlace);setInterval(dcPlace,1000);setTimeout(dcPlace,300);
// acceso en el menú Más
{const g=HUB.find(x=>x.k==="mas");if(g){g.act=g.act||[];if(!g.act.some(x=>x[1]==="discord"))g.act.unshift(["💬 Discord","discord"]);if(!g.act.some(x=>x[1]==="whatsapp"))g.act.splice(1,0,["🟢 WhatsApp","whatsapp"]);if(!g.act.some(x=>x[1]==="web"))g.act.splice(2,0,["🌐 Web del juego","web"])}}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const b=t.closest('#hubTabs [data-ha="discord"]');if(b){e.preventDefault();dcOpen()}const w=t.closest('#hubTabs [data-ha="whatsapp"]');if(w){e.preventDefault();waOpen()}const wb=t.closest('#hubTabs [data-ha="web"]');if(wb){e.preventDefault();webOpen()}});
