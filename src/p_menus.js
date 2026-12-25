// =====================================================================================
// (9.58) MENÚS MÁS ORDENADOS: cada cosa en el sitio donde la buscarías.
//   🎒 Mochila y tiendas · 🏥 Centro Pokémon (curar, Guardería, entrenamiento, compañero) · 🏆 Gimnasios y Liga
//   (con la Torre Batalla) · 🧭 Exploración (historia, expediciones, Safari) · 🎪 Actividades y eventos
// Se aplica al final, cuando todos los módulos ya han puesto sus pestañas. Los enlaces antiguos (hubOpen("act","dcP"),
// pasos de la guía, etc.) siguen funcionando: hubOpen busca el menú donde está ahora cada pestaña.
// =====================================================================================
const MENU_G={
  bag:{n:"Mochila y tiendas",ic:"🎒",c:"#d06a00",d:"Tus objetos, tiendas y Mercader",tabs:["bagU","bagP","mtP","merP"]},
  cen:{n:"Centro Pokémon",ic:"🏥",c:"#d93a4a",d:"Cura a tu equipo, Guardería, entrenamiento y compañero",tabs:["healP","dcP","tzP","budP"]},
  adv:{n:"Gimnasios y Liga",ic:"🏆",c:"#0e7f63",d:"Gimnasios, Liga, Torre Batalla y Salón de la Fama",tabs:["gymP","lgP","twP","totP","hofP"]},
  xpl:{n:"Exploración",ic:"🧭",c:"#1f8fb0",d:"La historia de Alba, expediciones y Zona Safari",tabs:["explP","expP","safP"]},
  act:{n:"Actividades y eventos",ic:"🎪",c:"#e0782a",d:"Concursos, horas felices, calendario, sorteos y códigos",tabs:null,add:["rafP","codeP","codeAP"]},
  // (9.68) menús nuevos, al final de la cuadrícula junto a «Más»
  red:{n:"Redes sociales",ic:"📣",c:"#5865f2",d:"Discord, WhatsApp y la web del juego",tabs:["redP"]},
  ayu:{n:"Ayuda sobre el juego",ic:"❓",c:"#2f6fd8",d:"Guía paso a paso y cómo se juega",tabs:["guiaP"],act:[["❓ Cómo se juega","welc"]]}
};
const MENU_LAST=["red","ayu","mas"];
// botones que ya no van en «Más» porque tienen su propio menú
const MENU_ACT_OUT=["discord","whatsapp","web","welc"];
const MENU_ORDER=["dex","bag","cen","adv","xpl","act"];
const MENU_LBL={redP:"📣 Redes sociales",guiaP:"📖 Guía",rafP:"🎉 Sorteos",codeP:"🎁 Canjear código",codeAP:"🛠️ Códigos (admin)",healP:"💊 Curar equipo",dcP:"🥚 Guardería",tzP:"🎯 Entrenamiento",budP:"🤝 Compañero",twP:"🗼 Torre Batalla",expP:"🧭 Expediciones",safP:"🌾 Zona Safari",explP:"🗺️ Exploración"};
function menuReorg(){
  // todas las pestañas que existen ahora, con su nombre
  const all={};HUB.forEach(g=>g.tabs.forEach(t=>{all[t[0]]=t}));
  for(const k in MENU_G){const m=MENU_G[k];let g=HUB.find(x=>x.k===k);
    if(!g){g={k,n:m.n,ic:m.ic,c:m.c,d:m.d,tabs:[]};HUB.push(g)}
    Object.assign(g,{n:m.n,ic:m.ic,c:m.c,d:m.d});if(m.act)g.act=m.act.slice();
    // pestañas que se añaden al final de este menú (vengan de donde vengan)
    if(m.add){HUB.forEach(x=>{if(x!==g)x.tabs=x.tabs.filter(t=>!m.add.includes(t[0]))});m.add.forEach(id=>{if(all[id]&&!g.tabs.some(t=>t[0]===id))g.tabs.push([id,MENU_LBL[id]||all[id][1]])})}
    if(!m.tabs)continue;
    // saca estas pestañas de donde estén y ponlas aquí, en este orden
    HUB.forEach(x=>{if(x!==g)x.tabs=x.tabs.filter(t=>!m.tabs.includes(t[0]))});
    const extra=g.tabs.filter(t=>!m.tabs.includes(t[0]));
    g.tabs=m.tabs.filter(id=>all[id]||(MENU_LBL[id]&&$(id))).map(id=>[id,MENU_LBL[id]||all[id][1]]).concat(extra);
  }
  // orden de la cuadrícula: los de MENU_ORDER primero y el resto como estaban
  {const mas=HUB.find(x=>x.k==="mas");if(mas&&mas.act)mas.act=mas.act.filter(a=>!MENU_ACT_OUT.includes(a[1]))}
  const first=MENU_ORDER.map(k=>HUB.find(x=>x.k===k)).filter(Boolean),last=MENU_LAST.map(k=>HUB.find(x=>x.k===k)).filter(Boolean),rest=HUB.filter(x=>!MENU_ORDER.includes(x.k)&&!MENU_LAST.includes(x.k));
  HUB.splice(0,HUB.length,...first,...rest,...last);
  HUB.forEach(g=>g.tabs.forEach(t=>{HUBP[t[0]]=g.k}));
}
// ---------- (9.68) Redes sociales: Discord, WhatsApp y la web, con su explicación ----------
nxPanel("redP","📣 Redes sociales","Únete a la comunidad de Poke Gacha Online: avisos, sorteos, códigos y gente con la que jugar.");
HUBR.redP=()=>redUI();
function redUI(){const b=$("redPB");if(!b||b.querySelector(".redl"))return;
  const C=[["discord","💬","Discord","El servidor de la comunidad: avisos del Mercader, la pista del tesoro del día siguiente, sorteos, códigos y canales para charlar y buscar intercambios.","#5865f2"],
    ["whatsapp","🟢","WhatsApp","La comunidad de WhatsApp: los avisos importantes (eventos, sorteos y códigos nuevos) directamente en tu móvil.","#25a35a"],
    ["web","🌐","Web del juego","La página del juego: qué es, novedades, guía y enlaces para compartirlo con tus amigos.","#2f6fd8"]];
  b.innerHTML='<div class="redl">'+C.map(c=>'<button type="button" class="redc" data-red="'+c[0]+'" style="--rc:'+c[4]+'"><span class="redi">'+c[1]+'</span><span class="redt"><b>'+c[2]+'</b><small>'+c[3]+'</small></span><span class="redgo">Abrir ↗</span></button>').join("")+'</div>'}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-red]");if(!t)return;const k=t.dataset.red;try{if(k==="discord")dcOpen();else if(k==="whatsapp")waOpen();else if(k==="web")webOpen()}catch(x){}});
menuReorg();setTimeout(menuReorg,3000);
// el menú de códigos de los administradores aparece más tarde: se vuelve a colocar cada pocos segundos (no cuesta nada)
setInterval(()=>{try{const g=HUB.find(x=>x.k==="mas");if(g&&g.tabs.some(t=>MENU_G.act.add.includes(t[0])))menuReorg()}catch(e){}},4000);
// los enlaces antiguos abren el menú donde está ahora la pestaña
{const _ho=hubOpen;hubOpen=function(k,tab){if(tab&&HUBP[tab]&&HUBP[tab]!==k)k=HUBP[tab];return _ho.call(this,k,tab)}}
// avisos de los menús que han cambiado: la suma de los avisos de sus pestañas
{const _tb=tabBadges;tabBadges=function(){const o=_tb.apply(this,arguments);try{const w=merNow();if(w){const st=merSt(w);if(Object.keys(st.b).length<merOffers(w).length)o.merP=1}}catch(e){}return o}}
{const _hb=hubBadges;hubBadges=function(){const o=_hb.apply(this,arguments);let tb={};try{tb=tabBadges()}catch(e){}
  for(const k in MENU_G){const g=HUB.find(x=>x.k===k);if(!g)continue;let n=0,bang=false;
    g.tabs.forEach(t=>{const v=tb[t[0]];if(v==="!")bang=true;else if(typeof v==="number")n+=v});
    if(n)o[k]=n;else if(bang)o[k]="!";else delete o[k]}
  return o}}
// la barra de abajo: «Explorar» abre el nuevo menú de Exploración
{const _gn=typeof gmNav==="function"?gmNav:null;if(_gn)gmNav=function(){_gn.apply(this,arguments);try{const n=document.querySelector('[data-gn="exp"]');if(n&&!$("hubM").hidden&&HB.g==="xpl"){document.querySelectorAll("[data-gn]").forEach(b=>b.classList.toggle("on",b===n))}}catch(e){}}}
// acceso directo al Centro Pokémon desde la pantalla de Combate (junto a «¡Combatir!»)
function batHealBtn(){const go=$("fgo");if(!go)return;let b=$("batHeal");
  if(!b){b=document.createElement("button");b.id="batHeal";b.type="button";b.className="alt";b.textContent="🏥 Centro Pokémon";b.title="Curar a tu equipo";
    b.onclick=()=>{snd("ui");try{if(typeof GM!=="undefined"&&GM.scr&&typeof gmClose==="function")gmClose(1)}catch(e){}hubOpen("cen","healP")};go.after(b)}
  let hurt=false;try{hurt=(S.team||[]).some(n=>n&&S.owned[n]&&S.hp&&S.hp[n]!==undefined&&S.hp[n]<stH(PM[n],lvd(n).l))}catch(e){}
  b.classList.toggle("red",hurt);b.classList.toggle("alt",!hurt)}
setInterval(()=>{try{batHealBtn()}catch(e){}},1500);
