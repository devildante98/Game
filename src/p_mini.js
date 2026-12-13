// =====================================================================================
// MINIJUEGOS: ¿Quién es ese Pokémon?, Memoria, Golpea al Diglett, Pesca y Lanzamiento perfecto
// Las 3 primeras partidas de cada minijuego al día dan premio; después se puede seguir jugando por el récord.
// =====================================================================================
var MG={g:null,t:[],raf:0,score:0,busy:false};
const MG_DAY=3;
function mgState(){const d=today();S.mg=S.mg||{};if(S.mg.d!==d){S.mg.d=d;S.mg.n={}}S.mg.n=S.mg.n||{};S.mg.best=S.mg.best||{};return S.mg}
const mgLeft=id=>Math.max(0,MG_DAY-(mgState().n[id]|0));
const mgT=(f,ms)=>{const h=setTimeout(f,ms);MG.t.push(h);return h};
const mgI=(f,ms)=>{const h=setInterval(f,ms);MG.t.push(h);return h};
function mgStop(){MG.runKey=null;MG.t.forEach(h=>{clearTimeout(h);clearInterval(h)});MG.t=[];if(MG.raf)cancelAnimationFrame(MG.raf);MG.raf=0}
const mgPick=(a,n)=>{const c=a.slice(),o=[];while(o.length<n&&c.length)o.push(c.splice(Math.floor(Math.random()*c.length),1)[0]);return o};
// ---- azar de cada partida ----
// (8.6.3) Antes la partida n.º k de la semana tenía la misma secuencia para todos (semana + juego + n.º de partida), pero eso
// se podía aprovechar: el mismo orden salía otra vez en otro dispositivo o al recargar, y se podía «ver» la partida con otra
// cuenta y repetirla. Ahora cada partida empieza con una semilla imprevisible (crypto.getRandomValues). La igualdad entre
// partidas la dan las reglas de cada juego (p. ej., en «¡Golpea al Diglett!», 2 Dugtrio y 1 Voltorb por cada 7 topos).
const mgR=()=>MG.rng?MG.rng():Math.random();
// ---- imágenes listas antes de que corra el tiempo ----
// Los botones de la ronda se desactivan hasta que sus imágenes se han descargado (como mucho 4 s, por si alguna falla)
// y solo entonces empieza el reloj: una conexión lenta ya no hace perder tiempo.
// (9.42.2) se espera a que cada imagen se vea de verdad (también mientras se reintenta en el otro servidor o se cambia por
// la imagen sencilla). Si a los 12 s alguna sigue sin cargar, se pone el dibujo propio del Pokémon, que sale al instante.
function mgImgFallback(i){try{const p=PM[i.dataset.n];if(!p||typeof icoSVG!=="function")return;i.onerror=null;i.removeAttribute("onerror");
  i.src="data:image/svg+xml,"+encodeURIComponent(icoSVG(p,+i.dataset.s||64).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" '))}catch(e){}}
function mgImgsReady(root,max){max=max||12000;const t0=performance.now(),pend=()=>[...root.querySelectorAll("img")].filter(i=>!(i.complete&&i.naturalWidth));
  if(!pend().length)return Promise.resolve();
  return new Promise(r=>{const chk=()=>{const L=pend();L.forEach(i=>{try{if(i.loading!=="eager")i.loading="eager"}catch(e){}});if(!L.length){r();return}
    if(performance.now()-t0>max){L.forEach(mgImgFallback);setTimeout(r,60);return}setTimeout(chk,120)};chk()})}
// descarga fiable de una imagen: prueba los servidores de imágenes uno tras otro (y una vez más sin caché); da la URL que ha
// funcionado o null
function mgFetchImg(src,ms){const H=[typeof sprHost==="function"?sprHost():SPRU,SPRU,typeof SPRU2!=="undefined"?SPRU2:SPRU].filter((x,i,a)=>a.indexOf(x)===i);
  const h0=H.find(h=>src.indexOf(h)===0);let L=[src];
  if(h0){const rest=src.slice(h0.length).split("?")[0],R=[rest];if(rest.indexOf("other/showdown/")===0)R.push(rest.replace(/^other\/showdown\//,"").replace(/\.gif$/,".png"));
    L=[];R.forEach(x=>H.forEach(h=>L.push(h+x)));L=L.concat(L.map(u=>u+"?r=1"))}
  const one=u=>new Promise(r=>{const im=new Image();const t=setTimeout(()=>{im.src="";r(null)},ms||6000);im.onload=()=>{clearTimeout(t);r(im.naturalWidth?u:null)};im.onerror=()=>{clearTimeout(t);r(null)};im.src=u});
  return L.reduce((pr,u)=>pr.then(x=>x||one(u)),Promise.resolve(null))}
function mgGo(B,sel,go){const bs=[...B.querySelectorAll(sel)],first=bs[0];bs.forEach(b=>b.disabled=true);B.classList.add("mgload");
  mgImgsReady(B).then(()=>{if(first&&!first.isConnected)return;B.classList.remove("mgload");bs.forEach(b=>b.disabled=false);go()})}
// descarga por adelantado las imágenes de un trozo de HTML (la siguiente ronda), sin enseñarlas
function mgPre(html){try{const d=document.createElement("div");d.innerHTML=html;d.querySelectorAll("img").forEach(i=>{const im=new Image();im.decoding="async";im.src=i.getAttribute("src")})}catch(e){}}
const mgPickR=(a,n)=>{const c=a.slice(),o=[];while(o.length<n&&c.length)o.push(c.splice(Math.floor(mgR()*c.length),1)[0]);return o};
const mgShuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(mgR()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a};
function mgSeed(id){try{const w=typeof isoWeek==="function"?isoWeek(new Date()):"";if(!S.mgAt||S.mgAt.w!==w)S.mgAt={w:w,n:{}};const k=(S.mgAt.n[id]|0)+1;S.mgAt.n[id]=k;
  let a;try{const u=new Uint32Array(1);crypto.getRandomValues(u);a=u[0]>>>0}catch(e){a=Math.floor(Math.random()*4294967296)>>>0}
  MG.rng=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};MG.att=k}catch(e){MG.rng=null}}
const mgSet=s=>{MG.score=Math.max(0,Math.round(s));const e=$("mgSc");if(e)e.textContent=fmt(MG.score)};
function mgPop(x,y,txt,col){const b=$("mgB");if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement("span");s.className="mgpop";s.textContent=txt;s.style.left=(x-r.left)+"px";s.style.top=(y-r.top)+"px";if(col)s.style.color=col;b.appendChild(s);s.animate([{transform:"translate(-50%,-50%) scale(.6)",opacity:1},{transform:"translate(-50%,-160%) scale(1.15)",opacity:0}],{duration:800,easing:"ease-out"}).onfinish=()=>s.remove()}
function mgConfetti(){if(hubCalm())return;const b=$("mgB");if(!b)return;for(let i=0;i<40;i++){const s=document.createElement("span");s.className="mgconf";s.textContent=["🎉","✨","⭐","🎊","💥"][i%5];s.style.left=Math.random()*100+"%";b.appendChild(s);s.animate([{transform:"translateY(-20px) rotate(0)",opacity:1},{transform:"translateY("+(250+Math.random()*250)+"px) rotate("+(Math.random()*720-360)+"deg)",opacity:0}],{duration:1400+Math.random()*900,delay:Math.random()*300,easing:"ease-in"}).onfinish=()=>s.remove()}}

// ---------------- ¿QUIÉN ES ESE POKÉMON? ----------------
const G_WHO={id:"who",n:"¿Quién es ese Pokémon?",ic:"❓",c:"#2f6fd8",d:"Adivina el Pokémon por su silueta antes de que acabe el tiempo. 10 rondas.",
  rw:s=>s*60,
  start(B,end){
    let r=0,streak=0,nxt=null;const R=10;
    const round=()=>{
      if(r>=R){end(MG.score);return}r++;
      const pool=P.filter(p=>p[2]!=="M"),ans=nxt||pool[Math.floor(mgR()*pool.length)],same=pool.filter(p=>p!==ans&&p[3]===ans[3]),opts=mgShuf(mgPickR(same.length>=3?same:pool.filter(p=>p!==ans),3).concat([ans]));
      B.innerHTML='<div class="whohd"><span>Ronda <b>'+r+'</b>/'+R+'</span>'+(streak>1?'<span class="whost">🔥 Racha ×'+streak+'</span>':'')+'</div><div class="whobg"><div class="whosil">'+icoHD(ans,190,false,false)+'</div><div class="whoq">¿Quién es ese Pokémon?</div></div><div class="mgtime"><i id="whoT"></i></div><div class="whoopt">'+opts.map(o=>'<button data-who="'+esc(o[0])+'">'+esc(o[0])+'</button>').join("")+'</div>';
      // la silueta de la ronda siguiente se va descargando mientras juegas esta
      nxt=r<R?pool[Math.floor(mgR()*pool.length)]:null;if(nxt)mgPre(icoHD(nxt,190,false,false));
      const T=8000,bar=$("whoT");let t0=performance.now(),done=false;
      const tick=()=>{if(done)return;const k=1-(performance.now()-t0)/T;if(bar)bar.style.width=Math.max(0,k*100)+"%";if(k<=0){pick(null);return}MG.raf=requestAnimationFrame(tick)};
      mgGo(B,"[data-who]",()=>{t0=performance.now();MG.raf=requestAnimationFrame(tick)});
      const pick=name=>{
        if(done)return;done=true;cancelAnimationFrame(MG.raf);const ok=name===ans[0],left=Math.max(0,1-(performance.now()-t0)/T);
        B.querySelectorAll("[data-who]").forEach(b=>{b.disabled=true;if(b.dataset.who===ans[0])b.classList.add("ok");else if(b.dataset.who===name)b.classList.add("bad")});
        B.querySelector(".whosil").classList.add("rev");B.querySelector(".whoq").innerHTML=ok?'¡Es <b>'+esc(ans[0])+'</b>!':'Era <b>'+esc(ans[0])+'</b>';
        if(ok){streak++;const pts=100+Math.round(left*100)+(streak>2?25*(streak-2):0);mgSet(MG.score+pts);snd("lvl");const s=B.querySelector(".whosil").getBoundingClientRect();mgPop(s.left+s.width/2,s.top+s.height/2,"+"+pts,"#ffd35c");try{cry(ans[0])}catch(e){}}
        else{streak=0;snd("miss")}
        mgT(round,ok?1300:1700);
      };
      B.querySelectorAll("[data-who]").forEach(b=>b.onclick=()=>pick(b.dataset.who));
    };
    mgSet(0);round();
  }};

// ---------------- MEMORIA ----------------
const G_MEM={id:"mem",n:"Memoria Pokémon",ic:"🃏",c:"#7a4ae0",d:"Encuentra las 8 parejas con el menor número de intentos y lo más rápido posible.",
  rw:s=>s*90,
  start(B,end){
    const pk=mgPickR(P.filter(p=>p[2]!=="M"),8),cards=mgShuf(pk.concat(pk));let open=[],moves=0,pairs=0,lock=true,t0=0;
    // (9.42.2) las 8 imágenes se descargan antes de empezar (en memoria, no en las cartas) y el reloj arranca cuando están;
    // al dar la vuelta se usa la que ha funcionado o, si ninguna, el dibujo propio del Pokémon
    const GOOD=new Map(),srcOf=p=>{const m=/src="([^"]+)"/.exec(ico(p,64));return m?m[1]:null};
    const face=p=>{const h=ico(p,64),u=GOOD.get(p);if(u===undefined)return h;if(u)return h.replace(/src="[^"]+"/,'src="'+u+'"').replace('loading="lazy"','loading="eager"');
      return '<img class="pk" alt="" width="90" height="90" src="data:image/svg+xml,'+encodeURIComponent(icoSVG(p,64).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" '))+'">'};
    B.innerHTML='<div class="whohd"><span>Intentos: <b id="memM">0</b></span><span>Parejas: <b id="memP">0</b>/8</span><span>⏱️ <b id="memT">0</b> s</span></div><div class="memg">'+cards.map((p,i)=>'<button class="memc" data-mi="'+i+'" aria-label="Carta"><span class="memf memb"></span><span class="memf memp '+p[2]+'"></span></button>').join("")+'</div>';
    mgSet(0);B.classList.add("mgload");const grid=B.querySelector(".memg");
    Promise.race([Promise.all(pk.map(p=>{const s=srcOf(p);return s?mgFetchImg(s,6000).then(u=>{GOOD.set(p,u)}):Promise.resolve()})),new Promise(r=>setTimeout(r,20000))]).then(()=>{
      if(!grid.isConnected)return;B.classList.remove("mgload");lock=false;t0=Date.now();mgI(()=>{const e=$("memT");if(e)e.textContent=Math.floor((Date.now()-t0)/1000)},250)});
    B.querySelectorAll(".memc").forEach(c=>c.onclick=()=>{
      if(lock||c.classList.contains("up"))return;
      // la imagen solo se pone al dar la vuelta a la carta (así no se puede ver antes arrastrando o seleccionando)
      {const f=c.querySelector(".memp");if(f)f.innerHTML=face(cards[+c.dataset.mi]);clearTimeout(c._clr)}c.classList.add("up");snd("click");open.push(c);
      if(open.length<2)return;moves++;$("memM").textContent=moves;const [a,b]=open;open=[];
      if(cards[+a.dataset.mi]===cards[+b.dataset.mi]){pairs++;$("memP").textContent=pairs;snd("buff");mgT(()=>{a.classList.add("done");b.classList.add("done")},250);const r=b.getBoundingClientRect();mgPop(r.left+r.width/2,r.top,"¡Pareja!","#3ecf8e");
        if(pairs===8){const sec=(Date.now()-t0)/1000;mgSet(Math.max(100,1600-moves*40-sec*8));mgT(()=>end(MG.score),900)}}
      else{lock=true;mgT(()=>{a.classList.remove("up");b.classList.remove("up");lock=false;
        [a,b].forEach(x=>{x._clr=setTimeout(()=>{if(!x.classList.contains("up")){const f=x.querySelector(".memp");if(f)f.innerHTML=""}},450)})},800)}
    });
  }};

// ---------------- GOLPEA AL DIGLETT ----------------
const G_DIG={id:"dig",n:"¡Golpea al Diglett!",ic:"🔨",c:"#c0782a",d:"Toca a los Diglett (+1) y a los Dugtrio (+3) antes de que se escondan. ¡Cuidado con Voltorb (−3)! 30 segundos. En ordenador también puedes usar el teclado numérico: cada número es un hueco (7 8 9 arriba, 4 5 6 en medio, 1 2 3 abajo).",
  rw:s=>s*2500,
  start(B,end){
    // reloj propio (performance.now) que no depende de la cadena de apariciones: si algo falla, la partida termina igual a los 30 s
    const D=PM.Diglett||P[0],T=PM.Dugtrio||D,V=PM.Voltorb||D,dur=30000,now=()=>performance.now(),t0=now();let hits=0,combo=0,over=false;
    B.innerHTML='<div class="whohd"><span>⏱️ <b id="digT">30</b> s</span><span id="digC"></span></div><div class="digg">'+[...Array(9)].map((_,i)=>'<div class="digh" data-h="'+i+'"><div class="digback"></div><div class="digclip"><div class="digm"></div></div><div class="diglip"></div></div>').join("")+'</div>';
    mgSet(0);const holes=[...B.querySelectorAll(".digh")];
    // (8.4.4) mismas oportunidades en todas las partidas: los topos salen siempre en los mismos momentos y, en cada
    // bloque de 7, hay exactamente 2 Dugtrio y 1 Voltorb (este, pasados 4 s) en posiciones al azar. Así la puntuación
    // perfecta es 136 en cualquier partida; lo que cambia es dónde y en qué orden salen.
    const DT=[];{let t=0;while(t<dur){DT.push(t);t+=Math.max(330,780-t/60)}}
    const KS=DT.map(()=>"d");for(let b=0;b<DT.length;b+=7){const idx=[];for(let i=b;i<Math.min(b+7,DT.length);i++)idx.push(i);
      const ev=idx.filter(i=>DT[i]>4000);if(ev.length){const iv=ev[Math.floor(mgR()*ev.length)];KS[iv]="v";idx.splice(idx.indexOf(iv),1)}
      for(let q=0;q<2&&idx.length;q++){const et=idx.filter(i=>DT[i]<dur-1500),pool=et.length?et:idx,it=pool[Math.floor(mgR()*pool.length)];KS[it]="t";idx.splice(idx.indexOf(it),1)}}
    let si=0;
    const finish=()=>{if(over)return;over=true;const e=$("digT");if(e)e.textContent="0";holes.forEach(h=>h.querySelector(".digm").classList.remove("up"));mgT(()=>end(MG.score),600)};
    // termina a los 30 s… pero si el dispositivo va con retraso, espera a que hayan salido todos los topos (como mucho 3 s más)
    mgI(()=>{if(over)return;const el=now()-t0,e=$("digT");if(e)e.textContent=Math.max(0,Math.ceil((dur-el)/1000));if(el>=dur&&(si>=DT.length||el>=dur+3000))finish()},200);
    const spawn=()=>{
      if(over)return;const el=now()-t0;if(si>=DT.length||el>=dur+3000){if(el>=dur)finish();return}
      try{const nw=now(),free0=holes.filter(h=>!h.querySelector(".digm").classList.contains("up")),
        // (un topo no sale en el hueco del que acaba de irse otro: así no parece que parpadee)
        fr=free0.filter(h=>nw-(+h.querySelector(".digm").dataset.off||0)>300),free=fr.length?fr:free0;
      if(free.length&&si<DT.length){const h=free[Math.floor(mgR()*free.length)],m=h.querySelector(".digm"),tt=DT[si],k=KS[si++],p=k==="t"?T:k==="v"?V:D;
        const sid=(+m.dataset.sid||0)+1;m.dataset.sid=sid;m.innerHTML=ico(p,88);m.dataset.k=k;m.classList.remove("hit");m.classList.add("up");const up=Math.max(520,1050-tt/45);
        mgT(()=>{if(+m.dataset.sid===sid&&m.classList.contains("up")&&!m.classList.contains("hit")){m.classList.remove("up");m.dataset.off=now();if(k!=="v")combo=0;const c=$("digC");if(c)c.textContent=""}},up)}}catch(e){}
      // si el dispositivo se ha atascado, los topos atrasados salen poco a poco (al menos 0,28 s entre uno y otro), nunca de golpe
      if(si<DT.length)mgT(spawn,Math.max(280,DT[si]-(now()-t0)));
    };
    // golpe en un hueco: con el ratón/dedo o con el teclado numérico (7 8 9 / 4 5 6 / 1 2 3, como la cuadrícula)
    const hitHole=(h,cx,cy)=>{const m=h.querySelector(".digm");if(over||!m.classList.contains("up")||m.classList.contains("hit"))return;m.classList.add("hit");
      const k=m.dataset.k;let pts=k==="t"?3:k==="v"?-3:1;
      if(k==="v"){combo=0;snd("hit",1);h.animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:180,iterations:2})}else{combo++;hits++;snd("pop");if(combo>=5)pts+=1}
      mgSet(MG.score+pts);mgPop(cx,cy,(pts>0?"+":"")+pts+(k==="v"?" 💥":""),pts>0?"#ffd35c":"#ff5a5a");$("digC").textContent=combo>=5?"🔥 Combo ×"+combo:"";
      mgT(()=>{m.classList.remove("up");m.dataset.off=now();mgT(()=>{if(!m.classList.contains("up"))m.classList.remove("hit")},200)},180)};
    holes.forEach(h=>h.addEventListener("pointerdown",e=>hitHole(h,e.clientX,e.clientY)));
    const KMAP={7:0,8:1,9:2,4:3,5:4,6:5,1:6,2:7,3:8};
    holes.forEach((h,i)=>{const n=Object.keys(KMAP).find(k=>KMAP[k]===i);const s=document.createElement("span");s.className="digk";s.textContent=n;h.appendChild(s)});
    const onKey=e=>{if(!B.isConnected||over){document.removeEventListener("keydown",onKey,true);return}
      const c=e.code||"",d=/^Numpad([1-9])$/.test(c)?c.slice(-1):/^Digit([1-9])$/.test(c)?c.slice(-1):/^[1-9]$/.test(e.key)?e.key:null;if(!d)return;
      e.preventDefault();e.stopPropagation();if(e.repeat)return;const h=holes[KMAP[d]];if(!h)return;const r=h.getBoundingClientRect();
      h.animate([{transform:"scale(.94)"},{transform:"none"}],{duration:120});hitHole(h,r.left+r.width/2,r.top+r.height*.35)};
    document.addEventListener("keydown",onKey,true);
    spawn();
  }};

// ---------------- PESCA ----------------
const FISH=[["Magikarp",40],["Goldeen",18],["Poliwag",14],["Tentacool",12],["Horsea",9],["Staryu",8],["Chinchou",7],["Remoraid",6],["Feebas",4],["Lapras",2],["Gyarados",1.4],["Dratini",1.2]].filter(f=>PM[f[0]]);
const G_FISH={id:"fish",n:"Pesca",ic:"🎣",c:"#1e88c8",d:"Lanza la caña y pulsa en cuanto pique (¡!). Cuanto más raro el Pokémon, menos tiempo tienes. Los raros pueden quedarse contigo.",
  rw:s=>s*700,
  start(B,end){
    let cast=0,st="idle";const N=8,caught=[];
    B.innerHTML='<div class="whohd"><span>Lanzamientos: <b id="fiN">0</b>/'+N+'</span><span id="fiC"></span></div><div class="fiw" id="fiW"><canvas class="fic3" id="fiC3"></canvas><div class="fisky"></div><div class="fiwater"><div class="fiwave"></div></div><div class="filine" id="fiL"></div><div class="fibob" id="fiB"></div><div class="fiex" id="fiE" hidden>¡!</div><div class="fimsg" id="fiM">Pulsa «Lanzar» para empezar</div><div class="ficatch" id="fiK"></div></div><div class="fibtns"><button class="red big" id="fiGo">🎣 Lanzar</button></div><div class="fibag" id="fiG"></div>';
    mgSet(0);const W=$("fiW"),bob=$("fiB"),ex=$("fiE"),msg=$("fiM"),go=$("fiGo");let bite=0,win=0,fish=null;
    // en 3D si el navegador tiene WebGL: el «¡!» y el Pokémon pescado siguen al flotador
    let F3=null;try{F3=typeof FI3D==="function"?FI3D($("fiC3")):null}catch(e){F3=null}
    if(F3){W.classList.add("fi3on");const fit=()=>{const r=W.getBoundingClientRect();F3.resize(Math.max(200,r.width),Math.max(160,r.height),Math.min(2,window.devicePixelRatio||1))};fit();
      const onRs=()=>{if(!W.isConnected){window.removeEventListener("resize",onRs);return}fit()};window.addEventListener("resize",onRs);
      const K=$("fiK");F3.start(b=>{ex.style.left=(b[0]*100)+"%";ex.style.top=(b[1]*100)+"%";if(K){K.style.left=(b[0]*100)+"%";K.style.top=(b[1]*100)+"%"}})}
    else{const c3=$("fiC3");if(c3)c3.remove()}
    const f3=k=>{if(F3)try{F3.ev(k)}catch(e){}};
    const pickFish=()=>{const t=FISH.reduce((a,f)=>a+f[1],0);let x=mgR()*t;for(const f of FISH){x-=f[1];if(x<=0)return PM[f[0]]}return PM[FISH[0][0]]};
    const reset=()=>{st="idle";f3("idle");ex.hidden=true;bob.className="fibob";go.textContent=cast>=N?"🏁 Ver resultado":"🎣 Lanzar";go.disabled=false};
    const doCast=()=>{
      if(cast>=N){end(MG.score);return}
      cast++;$("fiN").textContent=cast;st="wait";go.textContent="✋ ¡Tirar!";msg.textContent="Esperando a que pique…";snd("throw");bob.className="fibob in";fish=pickFish();f3("cast");mgT(()=>{if(st==="wait")f3("wait")},900);
      // amagos antes de picar de verdad
      const wait=1600+mgR()*3800;let t=600;while(t<wait-500){const q=t;mgT(()=>{if(st==="wait"){bob.classList.remove("nib");void bob.offsetWidth;bob.classList.add("nib");snd("click");f3("nib")}},q);t+=500+mgR()*900}
      mgT(()=>{if(st!=="wait")return;st="bite";bite=performance.now();win=fish[2]==="C"?900:fish[2]==="R"?620:430;ex.hidden=false;bob.className="fibob bite";snd("flash");msg.textContent="¡Ha picado!";f3("bite");
        mgT(()=>{if(st==="bite"){st="miss";f3("miss");ex.hidden=true;msg.textContent="Se ha escapado… ¡Has tardado demasiado!";snd("miss");mgT(reset,1100)}},win)},wait);
    };
    const pull=()=>{
      if(st==="idle"){doCast();return}
      if(st==="wait"){st="miss";f3("miss");msg.textContent="¡Demasiado pronto! Has asustado a los peces.";snd("miss");bob.className="fibob";mgT(reset,1100);return}
      if(st==="bite"){st="got";f3("got");const rt=performance.now()-bite,p=fish,base={C:10,R:30,E:90,L:150}[p[2]]||10,bonus=Math.max(0,Math.round((1-rt/win)*base*.5)),pts=base+bonus;
        ex.hidden=true;bob.className="fibob";mgSet(MG.score+pts);snd("capok");caught.push(p);
        const k=$("fiK");k.innerHTML=ico(p,96);k.classList.remove("jump");void k.offsetWidth;k.classList.add("jump");
        msg.innerHTML='¡Has pescado un <b>'+esc(p[0])+'</b>! '+STAR[p[2]]+' <b>+'+pts+'</b>'+(rt<200?' ⚡ ¡Reflejos de campeón!':'');
        $("fiG").innerHTML=caught.map(c=>'<span class="'+c[2]+'">'+ico(c,40)+'</span>').join("");mgT(reset,1500)}
    };
    go.onclick=pull;W.addEventListener("pointerdown",e=>{if(st==="bite"||st==="wait")pull()});
    MG.fish=caught;
  },
  after(score){// los Pokémon raros que pesques se quedan contigo (uno por partida)
    const best=(MG.fish||[]).filter(p=>p[2]!=="C").sort((a,b)=>"CREML".indexOf(b[2])-"CREML".indexOf(a[2]))[0];
    if(!best)return "";const lv=clampL(Math.min(lvCap(),leadLevel())-3),isNew=giveMon(best[0],lv,Math.random()<SHINY_W*2);save();render();
    return '<div class="mgget">'+ico(best,56)+'<span>¡<b>'+esc(best[0])+'</b> se queda contigo!'+(isNew?' <b class="mgnew">¡NUEVO!</b>':'')+'</span></div>';
  }};

// ---------------- LANZAMIENTO PERFECTO ----------------
const G_THR={id:"thr",n:"Lanzamiento perfecto",ic:"🎯",c:"#e63950",d:"Lanza la Poké Ball cuando el círculo sea pequeño y el Pokémon esté en el centro. ¡Excelente, Genial o Bien! 10 lanzamientos.",
  rw:s=>s*90,
  start(B,end){
    let n=0,combo=0,busy=false;const N=10;
    B.innerHTML='<div class="whohd"><span>Lanzamiento <b id="thN">1</b>/'+N+'</span><span id="thC"></span></div><div class="thw" id="thW"><div class="thgr"></div><div class="thmon" id="thMon"><div class="thring" id="thR"></div><div class="thspr" id="thS"></div></div><div class="thball" id="thB"></div><div class="thmsg" id="thM">¡Toca para lanzar!</div></div>';
    mgSet(0);const W=$("thW"),mon=$("thMon"),ring=$("thR"),spr=$("thS"),ball=$("thB"),msg=$("thM");let p=null,t0=0,amp=0,per=1500,spd=1;
    const next=()=>{if(n>=N){end(MG.score);return}n++;$("thN").textContent=n;const pool=P.filter(x=>x[2]!=="M");p=pool[Math.floor(mgR()*pool.length)];spr.innerHTML=ico(p,96);spr.style.opacity=1;amp=n<=3?0:Math.min(110,(n-3)*18);per=Math.max(700,1500-n*70);spd=.6+n*.08;t0=performance.now();busy=false;ball.className="thball";msg.textContent=amp?"¡Se mueve! Espera a que pase por el centro…":"¡Toca para lanzar!";loop()};
    const st=()=>{const t=performance.now()-t0,k=(t%per)/per,sc=1-.78*k,x=amp*Math.sin(t/1000*spd*3.2);return{sc:sc,x:x}};
    const loop=()=>{const s=st();ring.style.transform="translate(-50%,-50%) scale("+s.sc.toFixed(3)+")";ring.style.borderColor=s.sc<.45?"#3ecf8e":s.sc<.7?"#ffd35c":"#ff8a3c";mon.style.transform="translateX("+s.x.toFixed(1)+"px)";MG.raf=requestAnimationFrame(loop)};
    const throwB=async()=>{
      if(busy||!p)return;busy=true;const s=st();cancelAnimationFrame(MG.raf);snd("throw");
      const hit=Math.abs(s.x)<34,q=s.sc<.45?["¡Excelente!",100,"#3ecf8e"]:s.sc<.7?["¡Genial!",60,"#ffd35c"]:["¡Bien!",30,"#ff8a3c"];
      const wr=W.getBoundingClientRect(),mr=mon.getBoundingClientRect(),tx=hit?mr.left+mr.width/2-wr.left:wr.width/2+(s.x>0?-60:60),ty=mr.top+mr.height/2-wr.top;
      ball.style.left=tx+"px";ball.style.top=ty+"px";
      if(!hubCalm())await ball.animate([{transform:"translate(calc(-50% + "+(wr.width/2-tx)+"px),"+(wr.height-ty-40)+"px) scale(1.4) rotate(0)"},{transform:"translate(-50%,-140%) scale(.9) rotate(540deg)",offset:.6},{transform:"translate(-50%,-50%) scale(.7) rotate(720deg)"}],{duration:520,easing:"cubic-bezier(.3,.6,.4,1)"}).finished;
      if(!hit){ball.className="thball miss";combo=0;$("thC").textContent="";msg.textContent="¡Fallaste! El Pokémon se movió.";snd("miss");mgT(next,1100);return}
      ball.className="thball in";spr.style.opacity=0;snd("open");combo++;const pts=q[1]+(combo>=3?(combo-2)*10:0);mgSet(MG.score+pts);
      mgPop(mr.left+mr.width/2,mr.top,q[0]+" +"+pts,q[2]);$("thC").textContent=combo>=3?"🔥 Combo ×"+combo:"";msg.textContent=q[0];
      await new Promise(r=>mgT(r,500));snd("capok");ball.className="thball ok";mgT(next,800);
    };
    W.addEventListener("pointerdown",throwB);next();
  }};

const MGS=[G_WHO,G_MEM,G_DIG,G_FISH,G_THR];

// ---------------- ventana del minijuego ----------------
function mgOpen(id){
  const g=MGS.find(x=>x.id===id);if(!g)return;if(fcd){toast("Termina el combate primero.");return}
  if(MG.onClose){const f=MG.onClose;MG.onClose=null;try{f()}catch(e){}}hubClose();mgStop();MG.g=g;MG.score=0;MG.fish=null;
  let m=$("mgM");if(!m){m=document.createElement("div");m.id="mgM";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m)}
  m.style.setProperty("--mc",g.c);
  m.innerHTML='<div class="mgw"><div class="mgh"><span class="mgic">'+g.ic+'</span><b>'+g.n+'</b><span class="mgsc">⭐ <b id="mgSc">0</b></span><button class="mgx" aria-label="Salir del minijuego">✕</button></div><div class="mgb" id="mgB"></div></div>';
  m.hidden=false;m.querySelector(".mgx").onclick=mgClose;
  const left=mgLeft(id),best=mgState().best[id]|0;
  $("mgB").innerHTML='<div class="mgintro"><div class="mgbig">'+g.ic+'</div><h3>'+g.n+'</h3><p>'+(g.dl||g.d)+'</p><div class="mginf"><span>🏆 Récord: <b>'+fmt(best)+'</b></span><span>🎁 Partidas con premio hoy: <b>'+left+'/'+MG_DAY+'</b></span></div><button class="red big" id="mgGo">▶ ¡Jugar!</button>'+(typeof mgHow==="function"?mgHow(g.id):"")+(left?'':'<small class="mut">Hoy ya has ganado todos los premios de este minijuego, pero puedes seguir jugando para batir tu récord.</small>')+'</div>';
  $("mgGo").onclick=()=>{snd("ui");MG.t0=Date.now();mgPlayStart(g.id);g.start($("mgB"),mgEnd)};
  m.querySelector(".mgw").animate([{transform:"scale(.85)",opacity:0},{transform:"none",opacity:1}],{duration:240,easing:"cubic-bezier(.2,.9,.3,1.2)"});
}
function mgClose(){MG.rng=null;if(MG.onClose){const f=MG.onClose;MG.onClose=null;try{f()}catch(e){}}mgStop();const m=$("mgM");if(m){m.hidden=true;m.innerHTML=""}MG.g=null;try{if(nxOpen("mgP"))mgUI()}catch(e){}}
function mgEnd(score){
  const g=MG.g;if(!g)return;MG.rng=null;MG.onClose=null;mgStop();score=Math.max(0,Math.round(score));const st=mgState(),old=st.best[g.id]|0,rec=score>old&&score>0,left=mgLeft(g.id);
  if(rec)st.best[g.id]=score;let rw=null,extra="";
  if(left>0&&score>0){st.n[g.id]=(st.n[g.id]|0)+1;rw={t:Math.min(400000,Math.round(g.rw(score)))*(typeof hhMul==="function"?hhMul("mg"):1),it:{}};
    const q=Math.random();if(q<.12)rw.it.ub=1;else if(q<.35)rw.it.sb=2;else if(q<.5)rw.it.pot=2;
    if(rec&&old>0&&Math.random()<.25)rw.it.cand=1;grant(rw)}
  if(g.after)extra=g.after(score,!!rw)||"";
  if(typeof tourSubmit==="function")try{extra+=tourSubmit(g.id,score)||""}catch(e){}
  if(typeof mgrSubmit==="function")try{extra+=mgrSubmit(g.id,score)||""}catch(e){}
  // las misiones y el pase de temporada solo cuentan partidas jugadas de verdad (con puntos y al menos 10 s)
  if(score>0&&Date.now()-(MG.t0||0)>=10000)qEv("mg");save();render();
  if(rec){snd("lvl");setTimeout(()=>snd("win"),400);mgConfetti()}else snd("win");
  $("mgB").innerHTML='<div class="mgintro"><div class="mgbig">'+(rec?"🏆":g.ic)+'</div><h3>'+(rec?"¡Nuevo récord!":"¡Partida terminada!")+'</h3><div class="mgfinal">'+fmt(score)+'<small>puntos</small></div>'+
    (rw?'<p>Premio: <b>'+rwTxt(rw)+'</b></p>':'<p class="mut">'+(score>0?'Hoy ya no quedan premios en este minijuego.':'¡Sin puntos esta vez!')+'</p>')+extra+
    '<div class="mginf"><span>🏆 Récord: <b>'+fmt(st.best[g.id]|0)+'</b></span><span>🎁 Premios hoy: <b>'+mgLeft(g.id)+'/'+MG_DAY+'</b></span></div><div class="mgbtns"><button class="red big" id="mgAg">🔁 Otra vez</button><button class="alt" id="mgBk">Volver a los minijuegos</button></div></div>';
  $("mgAg").onclick=()=>{MG.score=0;mgSet(0);MG.fish=null;MG.t0=Date.now();mgPlayStart(g.id);g.start($("mgB"),mgEnd)};$("mgBk").onclick=()=>{mgClose();hubOpen("mg")};
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const m=$("mgM");if(m&&!m.hidden)mgClose()}});

// ---------------- panel y accesos ----------------
nxPanel("mgP","🎮 Minijuegos","¡Juega, bate tus récords y gana tickets y objetos! Cada minijuego da premio en sus 3 primeras partidas del día.");
if(!HUB.some(x=>x.k==="mg"))HUB.splice(HUB.findIndex(x=>x.k==="act")+1,0,{k:"mg",n:"Minijuegos",ic:"🎮",c:"#e0447a",d:"¡Juega y gana premios!",tabs:[["mgP","Minijuegos"]]});
HUBP.mgP="mg";HUBR.mgP=()=>mgUI();
function mgUI(){
  const box=$("mgPB");if(!box)return;const st=mgState();
  box.innerHTML='<div class="mggrid">'+MGS.map(g=>{const l=mgLeft(g.id);return '<button class="mgcard" data-mgo="'+g.id+'" style="--mc:'+g.c+'"><span class="mgcic">'+g.ic+'</span><b>'+g.n+'</b><small>'+g.d+'</small><span class="mgcf"><span>🏆 '+fmt(st.best[g.id]|0)+'</span><span class="'+(l?'on':'')+'">🎁 '+l+'/'+MG_DAY+'</span></span><span class="mgplay">▶ Jugar</span></button>'}).join("")+'</div>';
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mgo]");if(b){snd("ui");mgOpen(b.dataset.mgo)}});
{const _hb=hubBadges;hubBadges=function(){const o=_hb();try{const n=MGS.filter(g=>mgLeft(g.id)>0).length;if(n)o.mg=n}catch(e){}return o}}
// anuncio llamativo en la página principal
(function(){const ep=$("earnP");if(!ep||$("mgBan"))return;const d=document.createElement("button");d.id="mgBan";d.type="button";
  d.innerHTML='<span class="mgbi">🎮</span><span class="mgbt"><b>¡Minijuegos!</b><small>¿Quién es ese Pokémon?, Pesca, Diglett… ¡gana tickets jugando!</small></span><span class="mgbg">JUGAR ▶</span>';
  d.onclick=()=>{snd("ui");hubOpen("mg")};const h=ep.querySelector("h2");if(h)h.after(d);else ep.prepend(d)})();
// el servidor apunta la hora a la que empieza cada partida (sirve para comprobar que la puntuación es posible)
// el servidor cuenta el tiempo de cada partida desde aquí; antes se espera a que se haya subido la marca de la anterior
// (si no, al pulsar «Otra vez» muy rápido la marca llegaba con el reloj ya reiniciado y se rechazaba)
function mgPlayStart(id){mgSeed(id);try{if(typeof mgrW==="function")mgrW().ls[id]=Date.now()}catch(e){}
  try{if(window.FB&&window.FB.playStart&&window.FB.uid&&window.FB.uid()){const go=()=>window.FB.playStart(id);const b=typeof MGR!=="undefined"&&MGR.busy;if(b)Promise.race([b,new Promise(r=>setTimeout(r,8000))]).then(go,go);else go()}}catch(e){}}

// (minijuegos) nada se puede arrastrar ni abrir con el botón derecho: así no se ven las imágenes ocultas o en silueta
document.addEventListener("dragstart",e=>{if(e.target&&e.target.closest&&e.target.closest("#mgM"))e.preventDefault()},true);
document.addEventListener("contextmenu",e=>{if(e.target&&e.target.closest&&e.target.closest("#mgM img,#mgM canvas"))e.preventDefault()},true);
document.addEventListener("selectstart",e=>{const t=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;if(t&&t.closest&&t.closest("#mgM")&&!t.closest("input,textarea"))e.preventDefault()},true);
