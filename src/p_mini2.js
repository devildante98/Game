// =====================================================================================
// MÁS MINIJUEGOS: Carrera de Rapidash, Excavación subterránea, Peso y altura,
// Duelo de siluetas en directo (contra amigos) y Torneo semanal de récords
// =====================================================================================
const WTH=__WEIGHTS__;// peso en hectogramos por número de sprite
const pkId=p=>window._spr&&window._spr[p[0]];
const pkW=p=>WTH[pkId(p)]||0,pkH=p=>(typeof HDH!=="undefined"&&HDH[pkId(p)])||0;
const kgTxt=hg=>(hg/10).toLocaleString("es",{maximumFractionDigits:1})+" kg",mTxt=dm=>(dm/10).toLocaleString("es",{maximumFractionDigits:1})+" m";

// ---------------- CARRERA DE RAPIDASH ----------------
// Se dibuja en 3D (p_run3d.js) con la cámara detrás de Rapidash; si no hay WebGL, se usa el dibujo clásico en 2D de este archivo:
// paisaje en capas que se mueven a distinta velocidad, ciclo de día/atardecer/noche y Rapidash galopando con su llama.
// La velocidad no para de subir (hasta un máximo muy alto) y, a partir de los 1.200 m, los obstáculos salen más juntos, aparecen
// zigzags y hay menos potenciadores: llegar muy lejos es un reto, pero siempre hay un hueco para pasar.
// Controles: tocar/espacio = saltar (mantén para más alto, otra vez en el aire = doble salto) · deslizar abajo/↓ = agacharse.
const RU_SPD0=250,RU_SPDMAX=1400;
// velocidad según la distancia: sube rápido al principio y después sigue subiendo poco a poco, sin tope práctico
const ruSpeed=d=>Math.min(RU_SPDMAX,RU_SPD0+330*(1-Math.exp(-d/600))+d*.07);
// nivel de dificultad: cada nivel añade obstáculos más difíciles y los junta un poco más
const ruTier=d=>d<150?0:d<400?1:d<800?2:d<1200?3:4+Math.floor((d-1200)/600);
const G_RUN={id:"run",n:"Carrera de Rapidash",ic:"🔥",c:"#f07a2a",d:"Galopa por tres carriles: salta, agáchate y cambia de carril para esquivar obstáculos y recoge potenciadores. ¡Cuanto más lejos llegas, más rápido y más difícil!",
  dl:"Galopa con Rapidash por un camino de tres carriles: salta vallas, rocas y troncos, agáchate ante los Zubat y cambia de carril para esquivar columnas y carros, que no se pueden saltar. Cuidado con los Snorlax dormidos: ocupan dos carriles, pero si caes sobre su barriga, ¡rebotas! Recoge potenciadores como Tickets ×2, Velocidad Extrema o Revivir. Cuanto más lejos llegas, más rápido vas y más difíciles son los obstáculos: a partir de los 1.200 m salen más juntos, hay zigzags y casi no quedan potenciadores.",
  rw:s=>s*180,
  start(B,end){
    const R=PM.Rapidash||PM.Ponyta||P[0],Z=PM.Zubat||null,SN=PM.Snorlax||null;
    B.innerHTML='<div class="whohd"><span>📏 <b id="ruD">0</b> m</span><span id="ruT"></span><span id="ruPw"></span></div>'+
      '<div class="ruw2" id="ruW"><canvas id="ruC3" class="ru3"></canvas><canvas id="ruC"></canvas><div class="rumsg" id="ruM">Toca o pulsa espacio para empezar</div></div>'+
      '<div class="rubtn"><button type="button" class="alt" id="ruL" aria-label="Carril izquierdo">◀</button><button type="button" class="alt" id="ruDn">⬇ Agacharse</button><button type="button" class="red" id="ruUp">⬆ Saltar</button><button type="button" class="alt" id="ruR" aria-label="Carril derecho">▶</button></div>'+
      '<small class="mut rukeys">W, Espacio o ↑: saltar (mantén para más alto; otra vez en el aire = doble salto) · S o ↓: agacharse · A/D o ←/→: cambiar de carril · En móvil: desliza hacia los lados, arriba o abajo</small>';
    const cv=$("ruC"),g=cv.getContext("2d"),msg=$("ruM");let W=300,H=280,dpr=1;
    // dibujo en 3D si el navegador tiene WebGL; si no, el clásico en 2D
    let r3=null;try{r3=typeof RU3D==="function"?RU3D($("ruC3")):null}catch(e){r3=null}
    if(r3)$("ruW").classList.add("ru3on");else{const c3=$("ruC3");if(c3)c3.remove()}
    const fit=()=>{const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(200,r.width);H=Math.max(160,r.height);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);if(r3)r3.resize(W,H,dpr)};fit();
    const im=new Image(),zi=new Image(),sni=new Image();im.src=mgImgSrc(R);if(Z)zi.src=mgImgSrc(Z);if(SN)sni.src=mgImgSrc(SN);
    const PX=70,PW=64,PH=64,GH=46;const GY=()=>H-GH;
    let y=0,vy=0,jumps=0,hold=false,holdT=0,duck=false,started=false,dead=false,spd=RU_SPD0,lane=0,lx=0,tierN=0,dist=0,bonus=0,cam=0,t=0,last=0,nextO=400,shield=0,magnet=0,combo=0,shake=0,landFx=false,coin=0,turbo=0,life=0,grace=0;
    // Moneda Amuleto: todo lo que ganas cuenta doble mientras dura
    const MULT=()=>coin>0?2:1,ppos=()=>r3?r3.playerScreen(-y/RU3_S,lx):[cv.getBoundingClientRect().left+PX+PW,cv.getBoundingClientRect().top+GY()+y-PH];
    let obs=[],items=[],parts=[],deadAt=0;
    // acceso para las pruebas automáticas (no cambia nada en la partida)
    MG.runDbg={get:()=>({dist,spd,lx,lane,tier:tierN,dead,y,bonus,coin,turbo,life,grace,obs:obs.map(o=>({k:o.k,x:Math.round(o.x),ln:o.ln,hit:o.hit}))}),set:(d,sh)=>{dist=d;if(sh)shield=sh},
      put:(k,ln,dx)=>{const G=GY(),X=(r3?PX+PW/2+RU3_FAR*RU3_S:W+30)+(dx||0);if(k==="snor")obs.push({k,w:70,h:80,ln:ln||[-1,0],x:X,y:G-80});else items.push({k,x:X,y:G-30,ln:ln==null?lane:ln})}};
    const rnd=(a,b)=>a+Math.random()*(b-a),hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
    // ---------- controles ----------
    const press=()=>{if(dead)return;if(!started){started=true;msg.textContent="";last=performance.now();MG.raf=requestAnimationFrame(loop);return}
      if(y>=-.5){vy=-620;jumps=1;hold=true;holdT=0;snd("pop")}else if(jumps<2){vy=-560;jumps=2;hold=true;holdT=0;snd("pop");for(let i=0;i<10;i++)parts.push({x:PX+PW/2,y:GY()+y,vx:rnd(-90,90),vy:rnd(20,120),l:.5,t:0,c:"#fff6",r:rnd(3,6)})}};
    const release=()=>{hold=false};
    const duckOn=()=>{if(!started||dead)return;duck=true},duckOff=()=>{duck=false};
    // cambio de carril (-1 izquierda, 0 centro, 1 derecha)
    const side=d=>{if(dead)return;if(!started){press();return}const n=Math.max(-1,Math.min(1,lane+d));if(n!==lane){lane=n;snd("click")}};
    MG.runKey={down:k=>{if(k==="d")duckOn();else if(k==="l")side(-1);else if(k==="r")side(1);else press()},up:k=>{if(k==="d")duckOff();else if(k==="u")release()}};
    // en el lienzo: tocar = saltar; deslizar hacia abajo = agacharse; deslizar a los lados = cambiar de carril
    let py0=null,px0=null,swiped=false,tapT=0;
    cv.addEventListener("pointerdown",e=>{e.preventDefault();py0=e.clientY;px0=e.clientX;swiped=false;tapT=performance.now()});
    cv.addEventListener("pointermove",e=>{if(py0==null||swiped)return;const dx=e.clientX-px0,dy=e.clientY-py0;
      if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)){swiped=true;side(dx>0?1:-1)}else if(dy>28){swiped=true;duckOn();hold=false}else if(dy<-34){swiped=true;press()}});
    const up=()=>{if(py0!=null&&!swiped)press();if(py0!=null&&!swiped)setTimeout(release,Math.max(0,140-(performance.now()-tapT)));else release();py0=null;duckOff()};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",()=>{py0=null;release();duckOff()});cv.addEventListener("pointerleave",()=>{if(py0!=null){py0=null;release();duckOff()}});
    const bU=$("ruUp"),bD=$("ruDn");
    bU.addEventListener("pointerdown",e=>{e.preventDefault();press()});["pointerup","pointerleave","pointercancel"].forEach(ev=>bU.addEventListener(ev,release));
    bD.addEventListener("pointerdown",e=>{e.preventDefault();duckOn()});["pointerup","pointerleave","pointercancel"].forEach(ev=>bD.addEventListener(ev,duckOff));
    $("ruL").addEventListener("pointerdown",e=>{e.preventDefault();side(-1)});$("ruR").addEventListener("pointerdown",e=>{e.preventDefault();side(1)});
    const onRs=()=>{if(!cv.isConnected){window.removeEventListener("resize",onRs);return}fit();if(!started||dead)draw()};window.addEventListener("resize",onRs);
    // ---------- obstáculos y objetos ----------
    // Obstáculos de todo el ancho (se saltan o se pasan agachado) y, según el nivel, obstáculos en uno o dos carriles
    // (columnas y carros: no se pueden saltar, hay que cambiar de carril). Siempre queda al menos un carril libre.
    const LN=[-1,0,1],shuf=a=>a.slice().sort(()=>Math.random()-.5),TALL=1000;
    const arcTk=(o,ln)=>{const G=GY(),cx=o.x+(o.k==="fence2"?o.w+o.gap/2:o.w/2);
      // los tickets siguen la trayectoria real de un salto bien hecho (corto, o largo si el obstáculo lo pide), con el punto más alto justo encima
      const long=o.k==="fence2"||o.k==="high"||o.k==="log"||o.k==="snor",sA=ruSpeed(dist+(o.x-PX-PW/2)/20),ht=long?.24:.09,P2=[];let yy=0,v=-620,tt=0,ap=0,apH=0;
      while(tt<2){v+=((tt<ht&&v<0)?950:2100)*.004;yy+=v*.004;tt+=.004;if(yy>=0)break;P2.push([tt,-yy]);if(-yy>apH){apH=-yy;ap=tt}}
      const n=long?5:3+Math.floor(Math.random()*2);for(let i=0;i<n;i++){const f=.2+.6*i/(n-1),q=P2[Math.min(P2.length-1,Math.floor(f*P2.length))];items.push({k:"tk",x:cx+(q[0]-ap)*sA,y:G-q[1]-26,ln})}};
    const groundTk=(x0,w,ln)=>{const G=GY(),n=3+Math.floor(Math.random()*3);for(let i=0;i<n;i++)items.push({k:"tk",x:x0+((i/(n-1))-.5)*Math.max(110,w+60),y:G-22,ln})};
    const spawn=()=>{const G=GY(),T=ruTier(dist),k=Math.random(),X=r3?PX+PW/2+RU3_FAR*RU3_S:W+30,os=[];
      const full=()=>{const q=Math.random();let o;if(T>=1&&q<.16)o={k:"bat",w:40,h:30,y:G-74};else if(q<.42)o={k:"fence",w:24,h:40};else if(q<.6)o={k:"rock",w:40,h:28};
        else if(q<.76)o={k:"log",w:70,h:26};else if(T>=1&&q<.9)o={k:"high",w:26,h:62};else o={k:"fence2",w:24,h:40,gap:72};return o};
      const pSide=T<5?[.14,.3,.4,.46,.52][T]:Math.min(.66,.52+(T-4)*.03),pCombo=T>=3?.18+Math.min(.22,(T-3)*.035):0;
      if(dist>40&&k<pSide){const q=Math.random();
        // Snorlax dormido de lado a lado de dos carriles: se esquiva cambiando de carril o con un salto largo (y en su barriga se rebota)
        if(T>=1&&Math.random()<.24+Math.min(.16,(T-1)*.02)){const a=Math.random()<.5?-1:0;os.push({k:"snor",w:70,h:80,ln:[a,a+1]})}
        else if(T>=2&&q<.32){const a=Math.random()<.5?-1:0;os.push({k:"wagon",w:96,h:TALL,ln:[a,a+1]})}
        else if(T>=2&&q<.58){const L=shuf(LN);os.push({k:"pillar",w:40,h:TALL,ln:[L[0]]},{k:"pillar",w:40,h:TALL,ln:[L[1]]})}
        else if(T>=1&&q<.8){const L=shuf(LN).slice(0,T>=3?2:1);os.push({k:"bat",w:40,h:30,y:G-74,ln:L})}
        else os.push({k:"pillar",w:40,h:TALL,ln:[shuf(LN)[0]]})}
      else if(k<pSide+pCombo){const L=shuf(LN),f=Math.random()<.5?{k:"fence",w:24,h:40}:{k:"rock",w:40,h:28};f.ln=[L[2]];
        os.push({k:"pillar",w:40,h:TALL,ln:[L[0]]},{k:"pillar",w:40,h:TALL,ln:[L[1]]},f)}
      else os.push(full());
      for(const o of os){o.x=X;if(o.y==null)o.y=o.h>=TALL?G-TALL:G-o.h;obs.push(o)}
      // desde el nivel 6, «zigzag»: poco después llega otro grupo de columnas con el hueco libre en un carril distinto
      let extra=0;if(T>=5&&os.some(o=>o.h>=TALL)&&Math.random()<Math.min(.35,(T-4)*.07)){const blk=new Set();os.forEach(o=>{if(o.h>=TALL)o.ln.forEach(l=>blk.add(l))});const f1=LN.filter(l=>!blk.has(l)),f2=shuf(LN.filter(l=>!f1.includes(l)))[0];
        if(f2!=null){const gap=spd*.55+110;for(const l of LN)if(l!==f2)obs.push({k:"pillar",w:40,h:TALL,ln:[l],x:X+gap,y:G-TALL});extra=gap}}
      // tickets: sobre el salto, o en el carril libre si hay que esquivar
      if(Math.random()<.62){const blocked=new Set();os.forEach(o=>(o.ln||[]).forEach(l=>{if(o.h>=TALL||o.k==="bat")blocked.add(l)}));
        const free=LN.filter(l=>!blocked.has(l)),o=os[os.length-1];
        if(os.some(o=>o.ln&&o.h>=TALL)){const jumpable=os.find(o=>o.h<TALL&&o.k!=="bat");const fl=free[Math.floor(Math.random()*free.length)];if(jumpable)arcTk(jumpable,jumpable.ln?jumpable.ln[0]:fl);else groundTk(X+20,os[0].w,fl)}
        else if(o.k==="bat")groundTk(X+20,o.w,o.ln?(free.length?free[Math.floor(Math.random()*free.length)]:o.ln[0]):LN[Math.floor(Math.random()*3)]);
        else arcTk(o,LN[Math.floor(Math.random()*3)])}
      else if(Math.random()<.26*Math.max(.3,1-dist/5000)){const PW2=[["fire",22*Math.max(.4,1-dist/5000)],["mag",22],["coin",24*Math.max(.35,1-dist/6000)]].concat(dist>100?[["speed",16*Math.max(.3,1-dist/5000)]]:[],life?[]:[["life",14*Math.max(.25,1-dist/4000)]]),tot=PW2.reduce((a,b)=>a+b[1],0);let r=Math.random()*tot,pk=PW2[0][0];for(const q of PW2){if((r-=q[1])<0){pk=q[0];break}}
        items.push({k:pk,x:X+os[0].w+140,y:G-110,ln:LN[Math.floor(Math.random()*3)]})}
      return{extra,long:os.some(o=>o.k==="high"||o.k==="fence2"||o.k==="log"||o.k==="snor")}};
    // ¿el obstáculo está en el carril de Rapidash? (a mitad de un cambio de carril puede tocar los dos)
    const inLane=o=>!o.ln||o.ln.some(l=>Math.abs(lx-l)<.66);
    const crash=()=>{dead=true;deadAt=performance.now();snd("hit",1);shake=.4;msg.textContent="¡Has chocado! "+Math.floor(dist)+" m";MG.runKey=null;
      for(let i=0;i<24;i++)parts.push({x:PX+PW/2,y:GY()+y-PH/2,vx:rnd(-220,220),vy:rnd(-260,40),l:.9,t:0,c:i%2?"#ff9a3c":"#ffd35c",r:rnd(3,7),gr:1});
      const fin=performance.now(),tail=n=>{if(n<=0||!cv.isConnected)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;stepParts(dt);draw();requestAnimationFrame(()=>tail(n-1))};last=fin;tail(70);
      mgT(()=>end(MG.score),1500)};
    const stepParts=dt=>{for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.vy+=900*dt}parts=parts.filter(p=>p.t<p.l)};
    // ---------- bucle ----------
    const loop=ts=>{if(dead||!cv.isConnected)return;const dt=Math.max(0,Math.min(.05,(ts-last)/1000));last=ts;t+=dt;
      spd=Math.min(1800,ruSpeed(dist)*(turbo>0?1.5:1));const mv=spd*dt;dist+=mv/20;if(coin>0)bonus+=mv/20;cam+=mv;
      // cambio de carril suave (unas 0,13 s por carril)
      if(lx!==lane){const d=lane-lx,st2=7.5*dt;lx=Math.abs(d)<=st2?lane:lx+Math.sign(d)*st2}
      {const T=ruTier(dist);if(T>tierN){tierN=T;msg.textContent=T===1?"¡Nivel 2! Columnas y Snorlax dormidos: cambia de carril (o rebota en su barriga)":T===2?"¡Nivel 3! Carros y columnas dobles":T===3?"¡Nivel 4! Columnas con vallas: esquiva y salta":T===5?"¡Nivel 6! Zigzag: columnas seguidas con el hueco en otro carril":T===8?"¡Nivel 9! Casi no quedan potenciadores: ¡aguanta!":"¡Nivel "+(T+1)+"! Más rápido y más juntos";mgT(()=>{if(!dead&&msg.textContent.indexOf("Nivel")>0)msg.textContent=""},2200);snd("lvl")}}
      // salto: mantener pulsado = menos gravedad un momento; agachado en el aire = cae más rápido
      const air=y<-.5;let grav=2100;if(hold&&vy<0&&holdT<.24){holdT+=dt;grav=950}if(duck&&air)grav=4200;
      vy+=grav*dt;y+=vy*dt;if(y>=0){if(air&&vy>300){landFx=true}y=0;vy=0;jumps=0}
      if(landFx){landFx=false;for(let i=0;i<8;i++)parts.push({x:PX+PW/2+rnd(-20,20),y:GY(),vx:rnd(-160,-40),vy:rnd(-80,-10),l:.45,t:0,c:"#c9a46a",r:rnd(2,5)})}
      if(shield>0)shield=Math.max(0,shield-dt);if(magnet>0)magnet=Math.max(0,magnet-dt);if(coin>0)coin=Math.max(0,coin-dt);if(turbo>0){turbo=Math.max(0,turbo-dt);if(!turbo)grace=Math.max(grace,1)}if(grace>0)grace=Math.max(0,grace-dt);
      // separación mínima según la velocidad: cada nivel la acorta un poco, pero tras un salto largo siempre queda tiempo para aterrizar
      nextO-=mv;if(nextO<=0){let sp={extra:0,long:false};if(!MG.runDbg.calm)sp=spawn()||sp;const T=ruTier(dist),mn=spd*Math.max(.72,.95-.035*T)+Math.max(110,180-12*T);nextO=mn+Math.random()*spd*Math.max(.18,.8-.09*T)+(sp.long?spd*.15:0)+sp.extra}
      const G=GY(),ducking=duck&&!air,top=G+y-(ducking?34:PH-8),bot=G+y-4,L=PX+12,Rr=PX+PW-12;
      for(const o of obs){o.x-=mv;if(o.k==="bat")o.y=G-74+Math.sin(t*6+o.x*.02)*4;
        const parts2=o.k==="fence2"?[[o.x,o.w],[o.x+o.w+o.gap,o.w]]:[[o.x,o.w]];
        for(const [ox,ow] of parts2){if(o.hit)break;if(ox<Rr&&ox+ow>L&&inLane(o)&&(o.h>=TALL||bot>o.y+3&&top<o.y+o.h-3)){
          // Snorlax: si caes sobre su barriga, rebotas muy alto
          if(o.k==="snor"&&vy>=0&&bot-o.y<28){y=o.y+4-G;vy=-760;jumps=1;hold=false;combo++;const p=8*MULT();bonus+=p;snd("pop");const pp=ppos();mgPop(pp[0],pp[1],"¡Boing! +"+p,"#9be7ff");for(let i=0;i<8;i++)parts.push({x:PX+PW/2,y:o.y,ln:lx,vx:rnd(-120,120),vy:rnd(-160,-40),l:.5,t:0,c:"#fff6",r:rnd(3,6)});continue}
          if(shield>0||turbo>0||grace>0){o.hit=1;if(o.k!=="snor")o.smash=1;bonus+=5*MULT();snd("hit");for(let i=0;i<14;i++)parts.push({x:ox+ow/2,y:o.h>=TALL?G-60:o.y+o.h/2,ln:lx,vx:rnd(-80,260),vy:rnd(-260,-40),l:.7,t:0,c:o.k==="bat"?"#7a5bd6":o.k==="rock"?"#9aa0a8":"#a0703a",r:rnd(2,5),gr:1})}
          else if(life>0){life=0;grace=1.6;o.hit=1;if(o.k!=="snor")o.smash=1;shake=.25;snd("lvl");const pp=ppos();mgPop(pp[0],pp[1],"💖 ¡Revivir!","#ff7ab8")}
          else{crash();return}}}
        // ¡justo! = pasar muy cerca por encima
        const ex=o.k==="fence2"?o.x+o.w*2+o.gap:o.x+o.w;if(!o.hit&&!o.pass&&ex<L){o.pass=1;if(o.h>=TALL){if(Math.abs(lx-o.ln[0])<1.6&&!o.ln.some(l=>Math.abs(lx-l)<.66)){bonus+=2*MULT()}}else if(o.k!=="bat"&&inLane(o)&&air&&o.y-bot<16){combo++;const p=(3+Math.min(7,combo))*MULT();bonus+=p;const pp=ppos();mgPop(pp[0],pp[1],"¡Justo! +"+p,"#7df9ff")}else if(o.k!=="bat")combo=0}}
      obs=obs.filter(o=>o.x>(r3?-320:-160)&&!o.smash);
      for(const it of items){it.x-=mv;
        if(magnet>0&&it.k==="tk"){const dx=PX+PW/2-it.x,dy=G+y-PH/2-it.y,d=Math.hypot(dx,dy);if(d<260){it.x+=dx/d*520*dt;it.y+=dy/d*520*dt}}
        // sin imán, los tickets que pasan cerca también se acercan un poco: no hace falta clavar el salto
        else if(it.k==="tk"){const dx=PX+PW/2-it.x,dy=G+y-PH/2-it.y,d=Math.hypot(dx,dy);if(d<78&&d>1){const k2=Math.min(d,330*dt);it.x+=dx/d*k2;it.y+=dy/d*k2}}
        if(!it.got&&it.x>L-18&&it.x<Rr+18&&it.y>top-18&&it.y<bot+14&&(it.ln==null||Math.abs(lx-it.ln)<.6||magnet>0)){it.got=1;
          if(it.k==="tk"){bonus+=15*MULT();snd("click")}else if(it.k==="fire"){shield=5;snd("lvl");toast("🔥 ¡Llamarada! Atraviesas los obstáculos durante 5 s")}else if(it.k==="mag"){magnet=7;snd("lvl");toast("🧲 ¡Imán! Atraes los tickets durante 7 s")}
          else if(it.k==="coin"){coin=10;snd("lvl");toast("🪙 ¡Moneda Amuleto! Tickets ×2 durante 10 s")}else if(it.k==="speed"){turbo=4;snd("lvl");toast("⚡ ¡Velocidad Extrema! Vas a toda velocidad y arrasas con todo durante 4 s")}else if(it.k==="life"){life=1;snd("lvl");toast("💖 ¡Revivir! Si chocas, sigues corriendo una vez")}
          for(let i=0;i<6;i++)parts.push({x:it.x,y:it.y,vx:rnd(-60,60),vy:rnd(-120,-20),l:.4,t:0,c:"#ffd35c",r:rnd(2,4)})}}
      items=items.filter(it=>!it.got&&it.x>-40);
      // llama de Rapidash
      const fy=G+y-PH*.62,n=shield>0||turbo>0?4:2;for(let i=0;i<n;i++)parts.push({x:PX+16+rnd(-4,6),y:fy+rnd(-10,10),vx:-spd*.55+rnd(-40,20),vy:rnd(-60,10),l:rnd(.25,.45),t:0,c:turbo>0?"#ffe45c":shield>0?"#ffb03c":"#ff7a2a",r:rnd(4,8),fl:1});
      stepParts(dt);
      mgSet(Math.floor(dist+bonus));$("ruD").textContent=Math.floor(dist);
      $("ruT").textContent="⚡ Nivel "+(tierN+1)+" · "+Math.round(spd/250*100)+"%";
      const pw=(shield>0?"🔥 "+shield.toFixed(1)+" s ":"")+(magnet>0?"🧲 "+magnet.toFixed(1)+" s ":"")+(coin>0?"🪙×2 "+coin.toFixed(1)+" s ":"")+(turbo>0?"⚡ "+turbo.toFixed(1)+" s ":"")+(life?"💖":"");const pe=$("ruPw");if(pe&&pe.textContent!==pw)pe.textContent=pw;
      draw();MG.raf=requestAnimationFrame(loop)};
    // ---------- dibujo ----------
    const sky=()=>{const ph=(dist%1800)/1800;// 0-0.55 día, 0.55-0.7 atardecer, 0.7-0.92 noche, 0.92-1 amanecer
      const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
      const D=[[110,190,255],[200,235,255]],S2=[[255,140,90],[255,214,150]],N=[[18,24,60],[52,60,120]];
      let c;if(ph<.55)c=D;else if(ph<.7){const k=(ph-.55)/.15;c=[mix(D[0],S2[0],k),mix(D[1],S2[1],k)]}else if(ph<.78){const k=(ph-.7)/.08;c=[mix(S2[0],N[0],k),mix(S2[1],N[1],k)]}else if(ph<.92)c=N;else{const k=(ph-.92)/.08;c=[mix(N[0],D[0],k),mix(N[1],D[1],k)]}
      return {c,ph,night:ph>.72&&ph<.95}};
    const draw=()=>{if(r3){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(shake>0)shake=Math.max(0,shake-.016);
        r3.draw({t:started?t:performance.now()/1000,dist,cam,spd,y,vy,duck,started,dead,lx,lane,deadT:dead?(performance.now()-deadAt)/1000:0,shield:Math.max(shield,turbo,grace),magnet,coin,turbo,life,obs,items,parts,sky:sky(),shake,PX,PW,PH,G:GY()});return}
      g.setTransform(dpr,0,0,dpr,0,0);const G=GY();let sx=0,sy=0;if(shake>0){sx=rnd(-5,5)*shake*2;sy=rnd(-4,4)*shake*2;shake=Math.max(0,shake-.016)}g.translate(sx,sy);
      const s=sky(),sg=g.createLinearGradient(0,0,0,G);sg.addColorStop(0,"rgb("+s.c[0]+")");sg.addColorStop(1,"rgb("+s.c[1]+")");g.fillStyle=sg;g.fillRect(-10,-10,W+20,G+20);
      // estrellas y sol/luna
      if(s.night){g.fillStyle="#fff";for(let i=0;i<40;i++){const x=(hash(i)*W*1.3-cam*.02)%(W*1.3);g.globalAlpha=.4+.6*hash(i+9);g.fillRect((x+W*1.3)%(W*1.3),hash(i+3)*G*.6,1.5,1.5)}g.globalAlpha=1;
        g.fillStyle="#f4f1d0";g.beginPath();g.arc(W*.78,G*.22,16,0,7);g.fill()}
      else{const sp=(dist%1800)/1800,syy=G*.18+Math.max(0,(sp-.4))*G*1.4;g.fillStyle=sp>.5?"#ffb070":"#fff4b0";g.beginPath();g.arc(W*.8,syy,20,0,7);g.fill();g.globalAlpha=.25;g.beginPath();g.arc(W*.8,syy,34,0,7);g.fill();g.globalAlpha=1}
      // nubes
      g.fillStyle=s.night?"rgba(200,210,255,.15)":"rgba(255,255,255,.85)";for(let i=0;i<5;i++){const x=((hash(i+20)*W*1.6-cam*.06)%(W*1.6)+W*1.6)%(W*1.6)-80,yy=18+hash(i+30)*G*.3;g.beginPath();g.ellipse(x,yy,34,10,0,0,7);g.ellipse(x+22,yy-6,24,10,0,0,7);g.ellipse(x-20,yy-3,20,8,0,0,7);g.fill()}
      // montañas lejanas, colinas y árboles (cada capa se mueve a distinta velocidad)
      const layer=(par,base,amp,f,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(-10,G);for(let x=-10;x<=W+10;x+=8){const u=(x+cam*par)*f;g.lineTo(x,base-amp*(Math.sin(u)*.6+Math.sin(u*2.3+1.3)*.3+Math.sin(u*5.1)*.1))}g.lineTo(W+10,G);g.closePath();g.fill()};
      const dk=s.night?.45:1,col=(r,gg,b)=>"rgb("+Math.round(r*dk)+","+Math.round(gg*dk)+","+Math.round(b*dk)+")";
      layer(.1,G-70,40,.006,col(122,140,190));layer(.25,G-34,24,.011,col(96,160,110));
      const tp=.55,step=46;for(let i=Math.floor(cam*tp/step)-1;i<Math.floor((cam*tp+W)/step)+2;i++){if(hash(i)<.45)continue;const x=i*step-cam*tp,hh=26+hash(i+5)*22;g.fillStyle=col(40,110,60);g.beginPath();g.moveTo(x,G-12-hh);g.lineTo(x-12,G-12);g.lineTo(x+12,G-12);g.closePath();g.fill();g.fillStyle=col(90,60,40);g.fillRect(x-2,G-12,4,8)}
      // cerca del fondo
      const fp=.85;g.fillStyle=col(170,120,70);for(let i=Math.floor(cam*fp/38)-1;i<Math.floor((cam*fp+W)/38)+2;i++){const x=i*38-cam*fp;g.fillRect(x,G-20,4,16)}g.fillRect(-10,G-17,W+20,3);
      // pista
      const tg=g.createLinearGradient(0,G,0,H);tg.addColorStop(0,col(196,150,96));tg.addColorStop(1,col(150,104,62));g.fillStyle=tg;g.fillRect(-10,G,W+20,H-G+10);
      g.fillStyle=col(86,170,80);g.fillRect(-10,G-4,W+20,6);
      g.fillStyle="rgba(0,0,0,.12)";for(let i=Math.floor(cam/30)-1;i<Math.floor((cam+W)/30)+2;i++){const x=i*30-cam;g.fillRect(x,G+12+(i%3)*8,10+hash(i)*10,2)}
      // líneas de velocidad
      if(spd>430&&started&&!dead){g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=1.5;for(let i=0;i<6;i++){const yy=G*.3+hash(i+Math.floor(t*12))*G*.6,x=((t*900+i*137)%(W+200))-100;g.beginPath();g.moveTo(W-x,yy);g.lineTo(W-x+40,yy);g.stroke()}}
      // objetos
      const LO=l=>(l||0)*9;for(const it of items){const bob=Math.sin(t*6+it.x*.05)*3+LO(it.ln);g.font="22px serif";g.textAlign="center";g.textBaseline="middle";g.fillText(({tk:"🎟️",fire:"🔥",mag:"🧲",coin:"🪙",speed:"⚡",life:"💖"})[it.k]||"⭐",it.x,it.y+bob);if(it.k!=="tk"){g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=2;g.beginPath();g.arc(it.x,it.y+bob,17,0,7);g.stroke()}}
      // obstáculos
      // en 2D los carriles se ven como franjas: los obstáculos de carril llevan una marca de su carril
      for(const o of obs){if(o.k==="snor"){for(const l of o.ln){g.save();g.translate(o.x+o.w/2,G-o.h/2+LO(l)+4);if(sni.complete&&sni.naturalWidth){g.rotate(-Math.PI/2);const sz=o.h*1.45;g.drawImage(sni,-sz/2,-sz/2,sz,sz)}else{g.fillStyle="#2f6b7a";g.beginPath();g.ellipse(0,0,o.w*.7,o.h/2,0,0,7);g.fill();g.fillStyle="#efe2c0";g.beginPath();g.ellipse(0,-o.h*.18,o.w*.5,o.h*.3,0,0,7);g.fill()}g.restore()}
          g.font="bold 16px sans-serif";g.textAlign="center";g.fillStyle="#cfe8ff";g.fillText("💤",o.x+o.w/2+Math.sin(t*2)*6,G-o.h-10-((t*20)%14));continue}
        if(o.h>=1000){for(const l of o.ln){g.fillStyle=o.k==="wagon"?"#8a5a2c":"#7d838c";g.fillRect(o.x,G-110+LO(l),o.w,110);g.fillStyle="rgba(255,255,255,.25)";g.fillRect(o.x+4,G-104+LO(l),6,98);g.fillStyle="#e8434a";g.font="bold 13px sans-serif";g.textAlign="center";g.fillText(l<0?"◀":l>0?"▶":"●",o.x+o.w/2,G-118+LO(l))}continue}
        if(o.k==="fence"||o.k==="high"||o.k==="fence2"){const one=(x,w,h)=>{g.fillStyle="#8b5a2b";g.fillRect(x,G-h,5,h);g.fillRect(x+w-5,G-h,5,h);g.fillStyle="#c8874a";for(let k=0;k<3;k++)g.fillRect(x-2,G-h+6+k*(h-12)/2.5,w+4,6);g.strokeStyle="rgba(0,0,0,.25)";g.strokeRect(x-2,G-h+6,w+4,6)};one(o.x,o.w,o.h);if(o.k==="fence2")one(o.x+o.w+o.gap,o.w,o.h)}
        else if(o.k==="rock"){g.fillStyle="#8d939c";g.beginPath();g.moveTo(o.x,G);g.lineTo(o.x+6,G-o.h*.7);g.lineTo(o.x+o.w*.45,G-o.h);g.lineTo(o.x+o.w-5,G-o.h*.6);g.lineTo(o.x+o.w,G);g.closePath();g.fill();g.fillStyle="rgba(255,255,255,.25)";g.beginPath();g.moveTo(o.x+8,G-o.h*.65);g.lineTo(o.x+o.w*.45,G-o.h+3);g.lineTo(o.x+o.w*.5,G-o.h*.55);g.closePath();g.fill()}
        else if(o.k==="log"){g.fillStyle="#7a4b25";g.fillRect(o.x,G-o.h,o.w,o.h);g.fillStyle="#a8703f";g.beginPath();g.ellipse(o.x+o.w,G-o.h/2,8,o.h/2,0,0,7);g.fill();g.strokeStyle="#6a3d1c";g.beginPath();g.ellipse(o.x+o.w,G-o.h/2,4,o.h/4,0,0,7);g.stroke();g.fillStyle="rgba(0,0,0,.15)";g.fillRect(o.x,G-o.h/2,o.w,2)}
        else if(o.k==="bat"){const fl=1+Math.sin(t*22)*.18;g.save();g.translate(o.x+o.w/2,o.y+o.h/2);g.scale(fl,1);if(zi.complete&&zi.naturalWidth)g.drawImage(zi,-28,-28,56,56);else{g.font="30px serif";g.textAlign="center";g.textBaseline="middle";g.fillText("🦇",0,0)}g.restore()}}
      // sombra y Rapidash
      const ducking=duck&&y>=-.5,gal=y>=-.5&&started&&!dead?Math.sin(t*spd/22):0;
      g.fillStyle="rgba(0,0,0,.25)";g.beginPath();g.ellipse(PX+PW/2,G+2,PW*.42*(1+y/400),6,0,0,7);g.fill();
      // aura de la Llamarada
      if(shield>0){g.fillStyle="rgba(255,150,40,"+(.25+.1*Math.sin(t*20))+")";g.beginPath();g.arc(PX+PW/2,G+y-PH/2,PW*.75,0,7);g.fill()}
      for(const p of parts){const k=1-p.t/p.l;g.globalAlpha=Math.max(0,k);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r*(p.fl?k:1),0,7);g.fill()}g.globalAlpha=1;
      g.save();g.translate(PX+PW/2,G+y-(ducking?PH*.32:PH/2)+(gal?Math.abs(gal)*-4:0)+LO(lx));g.rotate(dead?.9:Math.max(-.35,Math.min(.35,vy/1800))+gal*.04);g.scale(-1,ducking?.62:1);
      if(im.complete&&im.naturalWidth){const sz=PW*1.5;g.drawImage(im,-sz/2,-sz/2-(ducking?-6:6),sz,sz)}else{g.font="54px serif";g.textAlign="center";g.textBaseline="middle";g.fillText("🐴",0,0)}
      g.restore();g.setTransform(1,0,0,1,0,0)};
    mgSet(0);draw();im.onload=()=>{if(!started)draw()};
    // en 3D, Rapidash respira y la llama se mueve también antes de empezar
    if(r3){const idle=()=>{if(started||!cv.isConnected)return;draw();requestAnimationFrame(idle)};requestAnimationFrame(idle)}
  }};
// teclas: W/Espacio/↑ saltar (mantener = más alto), S/↓ agacharse, A/← y D/→ cambiar de carril
const ruKey=e=>e.code==="Space"||e.key===" "||e.key==="ArrowUp"||e.code==="KeyW"?"u":e.key==="ArrowDown"||e.code==="KeyS"?"d":e.key==="ArrowLeft"||e.code==="KeyA"?"l":e.key==="ArrowRight"||e.code==="KeyD"?"r":null;
document.addEventListener("keydown",e=>{if(!MG.runKey)return;const m=$("mgM");if(!m||m.hidden)return;if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=ruKey(e);if(!k)return;e.preventDefault();e.stopPropagation();if(!e.repeat)MG.runKey.down(k)},true);
document.addEventListener("keyup",e=>{if(!MG.runKey)return;const k=ruKey(e);if(k)MG.runKey.up(k)},true);

// ---------------- EXCAVACIÓN SUBTERRÁNEA ----------------
const EXT=[// [id, nombre, ancho, alto, valor, tipo de premio]
 ["red","Esfera Roja",1,1,40,{t:30000}],["blu","Esfera Azul",1,1,40,{t:30000}],["prl","Perla",1,1,60,{t:60000}],["big","Esfera Grande",2,2,120,{t:150000}],
 ["nug","Pepita",1,1,90,{t:120000}],["star","Trozo Estrella",2,2,160,{t:220000}],["bone","Hueso Raro",3,1,140,{t:180000}],
 ["evo","Piedra evolutiva",2,2,200,{evo:1}],["hold","Objeto escondido",2,1,220,{hold:1}],["cand","Caramelo Raro",1,1,260,{it:{cand:1}}],
 ["helix","Fósil Hélix",3,3,300,{fos:"helix"}],["dome","Fósil Domo",3,3,300,{fos:"dome"}]];
const G_EXC={id:"exc",n:"Excavación subterránea",ic:"⛏️",c:"#8a5a2b",d:"Pica la pared para desenterrar tesoros: esferas, piedras evolutivas, objetos y fósiles. ¡Si golpeas demasiado, la pared se derrumba!",
  rw:s=>s*150,
  start(B,end){excRun(B,end,{pool:EXT,weights:[12,12,9,5,8,4,4,6,5,2,1,1],want:4})},
  after(score,prize){return excAfter(score,prize,"⛏️ Tesoros")}};
// pared de excavación común (12x12: múltiplo de 3 para el martillo 3x3 y el pico en cruz)
// o: {pool, weights, want, must (tesoros que salen siempre), art}
function excRun(B,end,o){
    const CW=12,CH=12,cells=[],items=[],EXP=o.pool,weights=o.weights,want=o.want,art=o.art||exArt;let stab=100,tool="pick",over=false;
    for(let i=0;i<CW*CH;i++)cells.push({h:1+Math.floor(mgR()*3)+(mgR()<.25?2:0),it:-1});
    const must=(o.must||[]).slice();
    for(let tries=0;items.length<want&&tries<300;tries++){let e;if(must.length)e=must[0];else{let t=weights.reduce((a,b)=>a+b,0),x=mgR()*t,k=0;for(;k<EXP.length;k++){x-=weights[k];if(x<=0)break}e=EXP[Math.min(k,EXP.length-1)]}
      const cx=Math.floor(mgR()*(CW-e[2]+1)),cy=Math.floor(mgR()*(CH-e[3]+1));let free=true;for(let a=0;a<e[2];a++)for(let b=0;b<e[3];b++)if(cells[(cy+b)*CW+cx+a].it>=0)free=false;if(!free)continue;
      if(must.length&&must[0]===e)must.shift();
      const id=items.length;items.push({e:e,x:cx,y:cy,got:false});for(let a=0;a<e[2];a++)for(let b=0;b<e[3];b++)cells[(cy+b)*CW+cx+a].it=id}
    B.innerHTML='<div class="whohd"><span>💎 Tesoros: <b id="exF">0</b>/'+items.length+'</span><div class="exstab"><i id="exS"></i></div></div><div class="exwall" id="exW" style="--cw:'+CW+';--ch:'+CH+'">'+cells.map((c,i)=>'<button class="excell h'+Math.min(5,c.h)+'" data-ec="'+i+'" style="grid-column:'+(i%CW+1)+';grid-row:'+(Math.floor(i/CW)+1)+'" aria-label="Roca"></button>').join("")+'</div>'+
      '<div class="extools"><button class="on" data-et="pick">⛏️ Pico<small>Rompe poco, daña poco la pared</small></button><button data-et="ham">🔨 Martillo<small>Rompe mucho, daña más la pared</small></button><button class="alt" data-et="stop">✋ Terminar</button></div>';
    mgSet(0);const W=$("exW");
    const updStab=()=>{const s=$("exS");s.style.width=Math.max(0,stab)+"%";s.style.background=stab>50?"#3ecf8e":stab>25?"#ffd35c":"#e63950"};updStab();
    // los tesoros no están en la página hasta que se destapa alguna de sus casillas (así no se pueden ver con las herramientas del navegador)
    const showIt=k=>{if(W.querySelector('[data-ei="'+k+'"]'))return;const it=items[k],d=document.createElement("div");d.className="exitm ex-"+it.e[0];d.dataset.ei=k;d.style.gridColumn=(it.x+1)+" / span "+it.e[2];d.style.gridRow=(it.y+1)+" / span "+it.e[3];d.innerHTML=art(it.e);W.prepend(d)};
    const hit=(i,d)=>{const c=cells[i];if(!c||c.h<=0)return;c.h=Math.max(0,c.h-d);const el=W.querySelector('[data-ec="'+i+'"]');el.className="excell h"+Math.min(5,c.h)+(c.h<=0?" gone":"");if(c.h<=0&&c.it>=0)showIt(c.it)};
    const check=()=>{let f=0;items.forEach((it,k)=>{if(it.got)return;let all=true;for(let a=0;a<it.e[2];a++)for(let b=0;b<it.e[3];b++)if(cells[(it.y+b)*CW+it.x+a].h>0)all=false;
      if(all){it.got=true;snd("lvl");showIt(k);const el=W.querySelector('[data-ei="'+k+'"]');el.classList.add("found");const r=el.getBoundingClientRect();mgPop(r.left+r.width/2,r.top,"¡"+it.e[1]+"!","#ffd35c");mgSet(MG.score+it.e[4])}});
      f=items.filter(x=>x.got).length;$("exF").textContent=f;if(f===items.length&&!over){over=true;
        // bonus por desenterrarlo todo con la pared entera: cuenta la habilidad, no la suerte
        const bon=Math.max(0,Math.round(stab*3));if(bon){mgSet(MG.score+bon);try{const r=W.getBoundingClientRect();mgPop(r.left+r.width/2,r.top+r.height/2,"🧱 Bonus de estabilidad +"+bon,"#7ae7ff")}catch(e){}}
        mgT(()=>finish(true),900)}};
    const finish=ok=>{over=true;MG.exc=items.filter(x=>x.got).map(x=>x.e);if(!ok){snd("hit",1);W.classList.add("collapse")}mgT(()=>end(MG.score),ok?300:1200)};
    W.addEventListener("click",e=>{const b=e.target.closest("[data-ec]");if(!b||over)return;const i=+b.dataset.ec,x=i%CW,y=Math.floor(i/CW);
      if(tool==="pick"){hit(i,2);[[1,0],[-1,0],[0,1],[0,-1]].forEach(q=>{const X=x+q[0],Y=y+q[1];if(X>=0&&X<CW&&Y>=0&&Y<CH)hit(Y*CW+X,1)});stab-=2.2;snd("click")}
      else{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const X=x+a,Y=y+c;if(X>=0&&X<CW&&Y>=0&&Y<CH)hit(Y*CW+X,a===0&&c===0?3:2)}stab-=4.4;snd("hit",1);if(!hubCalm())W.animate([{transform:"translate(-3px,2px)"},{transform:"translate(3px,-2px)"},{transform:"none"}],{duration:160})}
      updStab();check();if(stab<=0&&!over){$("exF").parentNode.innerHTML='💥 ¡La pared se ha derrumbado!';finish(false)}});
    B.querySelector(".extools").addEventListener("click",e=>{const b=e.target.closest("[data-et]");if(!b||over)return;if(b.dataset.et==="stop"){finish(true);return}tool=b.dataset.et;B.querySelectorAll(".extools [data-et]").forEach(x=>x.classList.toggle("on",x===b))});
}
function excAfter(score,prize,lab){
    const L=MG.exc||[];MG.exc=null;if(!L.length)return "";
    if(!prize)return '<p class="mut">Has desenterrado: '+L.map(e=>e[1]).join(", ")+'. (Hoy ya no quedan premios: los tesoros vuelven a la tierra.)</p>';
    const rw={t:0,it:{}},fos=[];L.forEach(e=>{const q=e[5];if(q.t)rw.t+=q.t;if(q.it)Object.keys(q.it).forEach(k=>rw.it[k]=(rw.it[k]||0)+q.it[k]);if(q.fos&&typeof fosAdd==="function"){fosAdd(q.fos,1);fos.push(e[1])}
      if(q.evo){const ev=ITEMS.filter(i=>i[7]==="evo");const k=ev[Math.floor(Math.random()*ev.length)][0];rw.it[k]=(rw.it[k]||0)+1}
      if(q.hold){const k=HOLD[Math.floor(Math.random()*HOLD.length)][0];rw.it[k]=(rw.it[k]||0)+1}});
    if(rw.t||Object.keys(rw.it).length)grant(rw);save();render();
    return '<div class="mgget"><span>'+lab+': <b>'+[rw.t||Object.keys(rw.it).length?rwTxt(rw):"",...fos.map(f=>"🦴 "+f)].filter(Boolean).join(", ")+'</b></span></div>'+(fos.length?'<p class="mut">Los fósiles se guardan en el <a href="#" data-fosgo>🧪 Laboratorio de fósiles</a>, donde puedes revivirlos.</p>':'');
}
function exArt(e){
  const k=e[0];
  if(k==="red"||k==="blu"||k==="prl"||k==="big"){const c=k==="red"?"#ff4d5e":k==="blu"?"#4da3ff":k==="prl"?"#f4f0ff":"#b06cff";return '<span class="exorb" style="--oc:'+c+'"></span>'}
  if(k==="nug")return '<span class="exorb" style="--oc:#ffcc33"></span>';
  if(k==="star")return '<span class="exstar">★</span>';
  if(k==="bone")return '<span class="exbone"></span>';
  if(k==="evo")return '<span class="exorb ev"></span>';
  if(k==="hold")return '<span class="exbox">🎁</span>';
  if(k==="cand")return itemIco("cand",30);
  if(k==="helix")return '<span class="exfos">🐚</span>';
  if(k==="dome")return '<span class="exfos">🦀</span>';
  return "";
}

// ---------------- PESO Y ALTURA (antes «¿Quién pesa más?»): ¿cuál pesa más o menos?, ¿cuál es más alto o más bajo? ----------------
const G_WGT={id:"wgt",n:"Peso y altura",ic:"⚖️",c:"#13a37f",d:"Dos Pokémon: ¿cuál pesa más o menos?, ¿cuál es más alto o más bajo? Acierta seguidas todas las que puedas. Un fallo y se acaba.",
  rw:s=>s*110,
  start(B,end){
    const pool=P.filter(p=>p[2]!=="M"&&pkW(p)>0&&pkH(p)>0);let a=pool[Math.floor(mgR()*pool.length)],streak=0,busy=false;
    const round=()=>{
      const mode=mgR()<.6?"w":"h",inv=mgR()<.5,val=p=>mode==="w"?pkW(p):pkH(p),oth=p=>mode==="w"?pkH(p):pkW(p),va=val(a),hard=Math.min(.9,.55+streak*.04),trick=mgR()<.35;
      // cuanto más larga la racha, más parecidos los datos; a veces "trampa": el que parece más grande pesa menos (o al revés)
      const fits=b=>{if(b===a)return false;const vb=val(b);if(vb===va)return false;const r=Math.max(va,vb)/Math.max(1,Math.min(va,vb));if(mgR()<hard){if(r>1.3)return false}if(trick){const big=va>vb?a:b,sm=va>vb?b:a;return oth(sm)>oth(big)}return true};
      let b=null;for(let g=0;g<400&&!b;g++){const c=pool[Math.floor(mgR()*pool.length)];if(fits(c))b=c}
      if(!b)for(let g=0;g<200&&!b;g++){const c=pool[Math.floor(mgR()*pool.length)];if(c!==a&&val(c)!==va)b=c}
      const T=Math.max(5000,10000-streak*350);let t0=performance.now();busy=false;
      B.innerHTML='<div class="whohd"><span>🔥 Racha: <b>'+streak+'</b></span><span>⏱️ <b id="wgS">'+Math.round(T/1000)+'</b> s</span></div><div class="wgq '+mode+(inv?' inv':'')+'"><span>'+(mode==="w"?"⚖️":"📏")+'</span>'+(mode==="w"?(inv?'¿Cuál <b>PESA MENOS</b>?':'¿Cuál <b>PESA MÁS</b>?'):(inv?'¿Cuál es <b>MÁS BAJO</b>?':'¿Cuál es <b>MÁS ALTO</b>?'))+'</div><div class="mgtime"><i id="wgT"></i></div><div class="wgvs">'+[a,b].map((p,i)=>'<button class="wgc '+p[2]+'" data-wg="'+i+'"><div class="wgs">'+icoHD(p,150,false,false)+'</div><b>'+esc(p[0])+'</b><span class="wgv" data-v="'+val(p)+'">?</span></button>').join('<span class="wgor">VS</span>')+'</div>';
      const tick=()=>{if(busy)return;const k=1-(performance.now()-t0)/T,bar=$("wgT");if(bar)bar.style.width=Math.max(0,k*100)+"%";{const sv=$("wgS"),sec=String(Math.max(0,Math.ceil(k*T/1000)));if(sv&&sv.textContent!==sec)sv.textContent=sec}if(k<=0){pick(-1);return}MG.raf=requestAnimationFrame(tick)};mgGo(B,"[data-wg]",()=>{t0=performance.now();MG.raf=requestAnimationFrame(tick)});
      const pick=i=>{if(busy)return;busy=true;cancelAnimationFrame(MG.raf);const va=val(a),vb=val(b),win=(inv?va<vb:va>vb)?0:1,ok=i===win,left=Math.max(0,1-(performance.now()-t0)/T);
        B.querySelectorAll(".wgc").forEach((c,j)=>{c.disabled=true;c.classList.add(j===win?"ok":"bad");const v=c.querySelector(".wgv"),tv=+v.dataset.v;let s0=performance.now();const an=()=>{const k=Math.min(1,(performance.now()-s0)/600);v.textContent=mode==="w"?kgTxt(tv*k):mTxt(tv*k);if(k<1)requestAnimationFrame(an)};an()});
        if(ok){streak++;const pts=100+Math.round(left*60)+streak*10;mgSet(MG.score+pts);snd("lvl");const c=B.querySelectorAll(".wgc")[i].getBoundingClientRect();mgPop(c.left+c.width/2,c.top+20,"+"+pts,"#ffd35c");a=[a,b][win];mgT(round,1500)}
        else{snd("miss");mgT(()=>end(MG.score),1800)}};
      B.querySelectorAll("[data-wg]").forEach(c=>c.onclick=()=>pick(+c.dataset.wg));
    };
    mgSet(0);round();
  }};

MGS.push(G_RUN,G_EXC,G_WGT);

// ================= TORNEO SEMANAL DE RÉCORDS =================
function isoWeek(d){const q=madP(d.getTime());d=new Date(Date.UTC(q.y,q.m-1,q.d));const n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);const y=new Date(Date.UTC(d.getUTCFullYear(),0,1));return d.getUTCFullYear()+"-W"+String(Math.ceil(((d-y)/864e5+1)/7)).padStart(2,"0")}
const tourWeek=()=>isoWeek(new Date());
const tourPrevWeek=()=>isoWeek(new Date(Date.now()-7*864e5));
// rotación fija del torneo: un minijuego nuevo entra a partir de una semana FUTURA (si se añadiera sin más,
// cambiaría el torneo de la semana en curso). Para añadir otro: nueva fila con la semana en la que empieza.
const TOUR_ROT=[["","who mem dig fish thr run exc wgt"],["2026-W45","who mem dig fish thr run exc wgt fos"]];
function tourGameOf(w){const n=parseInt(String(w).split("-W")[1],10)+parseInt(w,10)*53;let ids=TOUR_ROT[0][1];for(const r of TOUR_ROT)if(String(w)>=r[0])ids=r[1];
  const L=ids.split(" ").map(id=>MGS.find(g=>g.id===id)).filter(Boolean);return L[n%L.length]}
// desde 2026-W44 el torneo usa la clasificación semanal de su minijuego (tours/{semana}_{juego}): así ambas coinciden siempre
const TOUR_MGR_FROM="2026-W44",tourKey=w=>String(w)>=TOUR_MGR_FROM?w+"_"+tourGameOf(w).id:w;
const tourBest=w=>Math.max(S.tour&&S.tour.w===w?S.tour.b|0:0,S.mgw&&S.mgw.w===w?(S.mgw.b[tourGameOf(w).id]|0):0);
// (9.24) hasta el lunes a las 00:00 de Madrid, como el servidor
const tourEndsIn=()=>{const q=madP(),k=(8-(q.wd||7))%7||7;return Math.max(0,k*864e5-((q.h*60+q.mi)*60+q.s)*1000)};
// premios del torneo: cada semana tiene su propio legendario, su forma especial y su variocolor de premio
// premios fijados a mano (semana → {leg|mega|shy|top: nombre}); el servidor usa la misma tabla (datos.json → semanal)
const TOUR_FIX={"2026-W47":{mega:"Mega-Pidgeot"}};
function tourMons(w){let h=0;for(const ch of String(w))h=(h*31+ch.charCodeAt(0))|0;const r=rngSeed(h),pk=a=>a[Math.floor(r()*a.length)];
  // (los Pokémon añadidos después, como las Megas de Z-A, no entran: así los premios ya anunciados no cambian)
  const P0=P.filter(p=>!(typeof MEGA_ZA!=="undefined"&&MEGA_ZA.has(p[0])));
  const o={leg:pk(P0.filter(p=>p[2]==="L")),mega:pk(P0.filter(p=>p[2]==="M")),shy:null};o.shy=pk(P0.filter(p=>p[2]==="E"));o.top=pk(P0.filter(p=>p[2]==="E"&&p!==o.shy));
  // premios fijados a mano para alguna semana
  const fx=TOUR_FIX[w];if(fx)for(const k in fx)if(PM[fx[k]])o[k]=PM[fx[k]];return o}
// los tickets de premio crecen con tu pueblo: te llevas lo que sea mayor entre una cantidad fija y unas horas de tu producción
const prodH=h=>{let p=0;try{p=tps()}catch(e){}return Math.round(p*3600*(h||0))};
const tkOf=T=>Math.max(T.t,prodH(T.h));
const hTxt=h=>h>=1?(h%1?String(h).replace(".",","):h)+" h":Math.round(h*60)+" min";
// sh: 1 = variocolor seguro, entre 0 y 1 = probabilidad (si no, un 5 %)
const TOUR_TIERS=[
 {k:1,ic:"🥇",n:"Campeón",t:50000000,h:24,it:{mb:5,cand:10,ppmax:3},hold:2,mon:"leg",sh:1,tit:"👑 Campeón semanal"},
 {k:2,ic:"🥈",n:"Subcampeón",t:25000000,h:12,it:{mb:3,cand:6,ppmax:2},hold:1,mon:"mega",sh:.5,tit:"🥈 Subcampeón semanal"},
 {k:3,ic:"🥉",n:"Tercer puesto",t:15000000,h:8,it:{mb:2,cand:4,ppmax:1},hold:1,mon:"shy",sh:1,tit:"🥉 Podio semanal"},
 {k:10,ic:"🎖️",n:"Top 10",t:6000000,h:3,it:{mb:1,cand:2,ub:10},hold:1,mon:"top",sh:.1},
 {k:25,ic:"🏅",n:"Top 25",t:3000000,h:1.5,it:{ub:8,cand:1}},
 {k:0,ic:"🎟️",n:"Participación",t:1000000,h:.5,it:{ub:5,cand:1}}];
const tierOf=pos=>pos<0?TOUR_TIERS[5]:pos<3?TOUR_TIERS[pos]:pos<10?TOUR_TIERS[3]:pos<25?TOUR_TIERS[4]:TOUR_TIERS[5];
const tierItTxt=T=>Object.keys(T.it).map(k=>T.it[k]+" "+IN2(k)).concat(T.hold?[(T.hold>1?T.hold+" objetos equipables":"objeto equipable")]:[]).join(" + ");
function tourGive(pos,w){
  const T=tierOf(pos),rw={t:tkOf(T),it:Object.assign({},T.it)},M=tourMons(w);let mon=null,isNew=false,sh=false;
  for(let n=0;n<(T.hold|0);n++){const k=HOLD[Math.floor(Math.random()*HOLD.length)][0];rw.it[k]=(rw.it[k]||0)+1}
  grant(rw);
  if(T.mon){mon=M[T.mon];const lv=clampL(Math.max(10,Math.min(lvCap(),leadLevel())));sh=T.sh>=1||Math.random()<(T.sh||.05);isNew=giveMon(mon[0],lv,sh)}
  if(pos>=0&&pos<10){S.trophies=S.trophies||[];S.trophies.push({w:w,p:pos+1,g:tourGameOf(w).id});if(pos<3)S.crown={w:tourWeek(),p:pos+1}}
  save();render();return{rw:rw,mon:mon,isNew:isNew,T:T,sh:sh};
}
let TR_={w:"",top:null,at:0};
function tourSubmit(id,score){
  const w=tourWeek(),g=tourGameOf(w);if(!g||g.id!==id||score<=0)return "";
  S.tour=S.tour&&S.tour.w===w?S.tour:{w:w,b:0};const best=tourBest(w);if(score<=best)return '<p class="tourm">🏆 Torneo semanal: tu mejor marca sigue siendo <b>'+fmt(best)+'</b>.</p>';
  S.tour.b=score;save();
  if(String(w)<TOUR_MGR_FROM&&window.FB&&window.FB.tourSet&&window.FB.uid&&window.FB.uid())window.FB.tourSet(w,{sc:score,cr:myCrown(),n:pvClean(pvNick()).slice(0,30),tr:trEnc(myLook()),g:GS.doc&&GS.doc.tag?String(GS.doc.tag).slice(0,4):"",at:Date.now()}).then(()=>{TR_.at=0}).catch(()=>{});
  return '<p class="tourm">🏆 ¡Nueva mejor marca en el Torneo semanal: <b>'+fmt(score)+'</b>!'+(window.FB?'':' (Inicia sesión para aparecer en la clasificación.)')+'</p>';
}
async function tourLoad(force){
  const w=tourWeek();if(!window.FB||!window.FB.tourTop)return null;if(!force&&TR_.w===w&&TR_.top&&Date.now()-TR_.at<60e3)return TR_.top;
  try{TR_.top=await window.FB.tourTop(tourKey(w),25);TR_.w=w;TR_.at=Date.now()}catch(e){TR_.top=TR_.top||[]}return TR_.top;
}
async function tourClaim(){
  const pw=tourPrevWeek();if(!window.FB||!window.FB.tourTop||!(tourBest(pw)>0)||S.tourDone===pw)return;
  let top=null;try{top=await window.FB.tourTop(tourKey(pw),25)}catch(e){return}S.tourDone=pw;const me=window.FB.uid(),i=(top||[]).findIndex(x=>x.id===me);
  const g=tourGiveShow(i,pw);
}
// rr: premio ya calculado (con cuenta lo calcula el servidor: p_srv.js)
function tourGiveShow(i,pw,rr){
  const r=rr||tourGive(i,pw),T=r.T,big=i>=0&&i<3;snd(big?"lvl":"win");setTimeout(()=>snd("win"),big?500:0);
  const m=nxModal('<div class="tourwin'+(big?' big':'')+'"><div class="tourrays"></div><div class="hofb">'+T.ic+'</div></div><h3>'+(i>=0&&i<25?'¡Has quedado '+(i+1)+'º en el Torneo semanal!':'¡Gracias por participar en el Torneo semanal!')+'</h3><p class="mut">'+esc(tourGameOf(pw).n)+' · semana '+pw.split("-W")[1]+'</p>'+
    (r.mon?'<div class="tourmonw">'+icoHD(r.mon,150,false,!!r.sh)+'<b>'+(r.sh?"✨ ":"")+esc(r.mon[0])+(r.isNew?' <span class="mgnew">¡NUEVO!</span>':'')+'</b><small>¡Se une a tu equipo!</small></div>':'')+
    '<p>Premio: <b>'+rwTxt(r.rw)+'</b></p>'+(T.tit?'<p class="tourtit">Esta semana luces el título <b>'+T.tit+'</b> en el chat y en tu perfil.</p>':'')+'<button id="tourOk">¡Increíble!</button>');
  if(big&&!hubCalm()){const w=m.querySelector(".nxmw");for(let k=0;k<50;k++){const s=document.createElement("span");s.className="mgconf";s.textContent=["🎉","✨","⭐","🏆","🎊"][k%5];s.style.left=Math.random()*100+"%";w.appendChild(s);s.animate([{transform:"translateY(-20px)",opacity:1},{transform:"translateY("+(300+Math.random()*200)+"px) rotate("+(Math.random()*720-360)+"deg)",opacity:0}],{duration:1600+Math.random()*1000,delay:Math.random()*500,easing:"ease-in"}).onfinish=()=>s.remove()}}
  $("tourOk").onclick=nxModalClose;return r;
}
// (9.7.3) insignia del podio del Torneo semanal anterior junto al nombre: distinta de las medallas de puesto de las clasificaciones
function crBadge(c){c=c|0;if(c<1||c>3)return "";return '<span class="crb crb'+c+'" title="'+["Campeón","Subcampeón","Tercero"][c-1]+' del Torneo semanal">🏆'+c+'º</span> '}
function myCrown(){try{return S.crown&&S.crown.w===tourWeek()?S.crown.p:0}catch(e){return 0}}
setTimeout(()=>{try{tourClaim()}catch(e){}},6000);
function tourHTML(){
  const w=tourWeek(),g=tourGameOf(w),ms=tourEndsIn(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),my=tourBest(w),me=window.FB&&window.FB.uid?window.FB.uid():null;
  const L=TR_.w===w&&TR_.top?TR_.top:null,M=tourMons(w),myPos=L?L.findIndex(x=>x.id===me):-1;
  const pod=(T,p,cls)=>'<div class="tpod '+cls+'"><div class="tpm">'+icoHD(p,cls==="p1"?120:92,false,T.sh>=1)+(T.sh>=1?'<span class="tpsh">✨</span>':'')+'</div><span class="tpic">'+T.ic+'</span><b>'+(T.sh>=1?"✨ ":"")+esc(p[0])+'</b><small>'+fmt(Math.round(tkOf(T)*RMUL()))+' 🎟️ + '+tierItTxt(T)+(T.sh>0&&T.sh<1?' · '+Math.round(T.sh*100)+' % variocolor':'')+'</small><div class="tpbar"></div></div>';
  const tro=(S.trophies||[]),cnt=k=>tro.filter(x=>k===4?x.p>3:x.p===k).length;
  return '<div class="tourb" style="--mc:'+g.c+'"><div class="tourh"><span class="tourc">🏆</span><div><small>TORNEO SEMANAL · termina en '+(d?d+" d ":"")+h+' h</small><b>'+g.ic+' '+g.n+'</b><small>¡Consigue la mejor puntuación de la semana y gana Pokémon exclusivos!</small></div><button class="tourgo" data-mgo="'+g.id+'">▶ Jugar</button></div>'+
    '<div class="tpods">'+pod(TOUR_TIERS[1],M.mega,"p2")+pod(TOUR_TIERS[0],M.leg,"p1")+pod(TOUR_TIERS[2],M.shy,"p3")+'</div>'+
    '<div class="tourx">'+[3,4,5].map(i=>{const T=TOUR_TIERS[i];return '<span>'+T.ic+' <b>'+(i===5?'Por participar':T.n)+':</b> '+fmt(Math.round(tkOf(T)*RMUL()))+' 🎟️ + '+tierItTxt(T)+(T.mon?' + un Pokémon épico ('+esc(M[T.mon][0])+')':'')+'</span>'}).join("")+'<span>📈 Los tickets crecen con tu pueblo: el 1º gana <b>'+hTxt(TOUR_TIERS[0].h)+'</b> de tu producción (mínimo '+fmt(TOUR_TIERS[0].t)+' 🎟️), el 2º '+hTxt(TOUR_TIERS[1].h)+', el 3º '+hTxt(TOUR_TIERS[2].h)+', el top 10 '+hTxt(TOUR_TIERS[3].h)+'…</span><span>👑 Los 3 primeros lucen un <b>título</b> en el chat y en su perfil toda la semana siguiente</span></div>'+
    '<div class="tourl">'+(!window.FB?'<small>Inicia sesión para competir en la clasificación.</small>':!L?'<small>Cargando clasificación…</small>':L.length?L.slice(0,10).map((x,i)=>'<div class="tourr'+(x.id===me?' me':'')+(i<3?' top':'')+'"><span class="tourp">'+(["🥇","🥈","🥉"][i]||(i+1)+"º")+'</span><span class="chav">'+chAv(x.tr)+'</span><b class="plink" data-prof="'+esc(x.id)+'">'+crBadge(x.cr)+esc(pvClean(x.n||"Entrenador"))+'</b>'+(x.g?' <span class="gtag">'+esc(String(x.g).slice(0,4))+'</span>':'')+'<span class="tours">'+fmt(x.sc|0)+'</span></div>').join(""):'<small>Nadie ha jugado todavía esta semana. ¡Sé el primero y llévate el legendario!</small>')+
    '<div class="tourmy">Tu mejor marca esta semana: <b>'+fmt(my)+'</b>'+(myPos>=0?' · vas <b>'+(myPos+1)+'º</b>'+(myPos<3?' 🔥':myPos>=10?' (Top 25)':''):my?' · fuera del top 25, ¡sigue intentándolo!':'')+(tro.length?'<span class="tourvit">Tu vitrina: 🥇×'+cnt(1)+' 🥈×'+cnt(2)+' 🥉×'+cnt(3)+' 🎖️×'+cnt(4)+'</span>':'')+'</div></div></div>';
}
// ================= DUELO DE SILUETAS EN DIRECTO =================
const DU_R=8,DU_T=7000,DU_GAP=2600,DU_STEP=DU_T+DU_GAP;
var DU={inv:[],cur:null,unsub:null,seen:{}};
function rngSeed(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function duRounds(seed){const r=rngSeed(seed),pool=P.filter(p=>p[2]!=="M"),out=[];for(let i=0;i<DU_R;i++){const ans=pool[Math.floor(r()*pool.length)],o=[ans];while(o.length<4){const x=pool[Math.floor(r()*pool.length)];if(!o.includes(x))o.push(x)}for(let k=o.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[o[k],o[j]]=[o[j],o[k]]}out.push({a:ans[0],o:o.map(x=>x[0])})}return out}
function duInit(){if(DU.on||!window.FB||!window.FB.duInbox||!window.FB.uid||!window.FB.uid())return;DU.on=1;
  try{window.FB.duInbox(l=>{const now=Date.now();DU.inv=l.filter(d=>d.st==="inv"&&now-(d.at||0)<120e3);DU.inv.forEach(d=>{if(!DU.seen[d.id]){DU.seen[d.id]=1;duAsk(d)}});try{if(nxOpen("mgP"))mgUI()}catch(e){}})}catch(e){DU.on=0}}
setInterval(duInit,3000);
function duAsk(d){if(DU.cur){return}snd("open");const m=nxModal('<div class="hofb">⚔️</div><h3>¡'+esc(pvClean(d.an||"Un amigo"))+' te reta a un Duelo de siluetas!</h3><p class="mut">'+DU_R+' rondas de «¿Quién es ese Pokémon?» en directo. Gana quien acierte antes.</p><div class="mgbtns"><button class="red" id="duY">⚔️ Aceptar</button><button class="alt" id="duN">Ahora no</button></div>');
  $("duY").onclick=()=>{nxModalClose();duAccept(d)};$("duN").onclick=()=>{nxModalClose();window.FB.duUpd(d.id,{st:"no"}).catch(()=>{})}}
async function duChallenge(u,name){
  if(!window.FB||!window.FB.duCreate)return;if(DU.cur){toast("Ya estás en un duelo.");return}const me=window.FB.uid(),id=me+"_"+u+"_"+Date.now();
  const d={a:me,b:u,an:pvClean(pvNick()).slice(0,30),bn:String(name||"").slice(0,30),st:"inv",seed:Math.floor(Math.random()*2e9),at:Date.now(),ans:{}};
  try{await window.FB.duCreate(id,d)}catch(e){toast("No se ha podido enviar el reto.");return}
  toast("⚔️ Reto enviado a "+(name||"tu amigo")+". Esperando a que acepte…");duWatch(id,true);
}
async function duAccept(d){if(DU.cur)return;try{await window.FB.duUpd(d.id,{st:"go",go:Date.now()+5000,bn:pvClean(pvNick()).slice(0,30)})}catch(e){toast("No se ha podido aceptar el reto.");return}duWatch(d.id,false)}
function duWatch(id,mine){
  if(DU.unsub)try{DU.unsub()}catch(e){}DU.cur={id:id,mine:mine,d:null,started:false};
  const exp=setTimeout(()=>{if(DU.cur&&DU.cur.id===id&&!DU.cur.started){toast("⌛ Tu amigo no ha aceptado el reto a tiempo.");if(mine)window.FB.duDel(id).catch(()=>{});duQuit()}},90e3);
  DU.unsub=window.FB.duWatch(id,d=>{if(!DU.cur||DU.cur.id!==id||!d)return;DU.cur.d=d;
    if(d.st==="no"){toast("Tu amigo ha rechazado el duelo.");clearTimeout(exp);if(mine)window.FB.duDel(id).catch(()=>{});duQuit();return}
    if(d.st==="go"&&!DU.cur.started){DU.cur.started=true;clearTimeout(exp);duStart()}else if(DU.cur.started)duPaint()});
}
function duQuit(){if(DU.unsub)try{DU.unsub()}catch(e){}DU.unsub=null;DU.cur=null}
function duStart(){
  const c=DU.cur,d=c.d,me=window.FB.uid(),rounds=duRounds(d.seed),opp=me===d.a?d.bn:d.an;c.rounds=rounds;c.me=me;c.opp=me===d.a?d.b:d.a;
  mgStop();MG.g={id:"duel",n:"Duelo de siluetas",ic:"⚔️",c:"#c42a5e"};hubClose();
  let m=$("mgM");if(!m){m=document.createElement("div");m.id="mgM";m.setAttribute("role","dialog");document.body.appendChild(m)}m.style.setProperty("--mc","#c42a5e");
  m.innerHTML='<div class="mgw"><div class="mgh"><span class="mgic">⚔️</span><b>Duelo de siluetas</b><span class="mgsc" id="duSc">0 – 0</span><button class="mgx" aria-label="Abandonar">✕</button></div><div class="mgb" id="mgB"></div></div>';m.hidden=false;
  m.querySelector(".mgx").onclick=()=>{duQuit();mgClose()};
  c.names=[pvClean(pvNick()),pvClean(opp||"Rival")];c.r=-1;c.picked={};
  const loop=()=>{if(!DU.cur||DU.cur!==c)return;const t=Date.now()-d.go;
    if(t<0){$("mgB").innerHTML='<div class="mgintro"><div class="mgbig">⚔️</div><h3>'+esc(c.names[0])+' vs '+esc(c.names[1])+'</h3><div class="mgfinal">'+Math.ceil(-t/1000)+'<small>¡Preparados!</small></div></div>';MG.raf=requestAnimationFrame(loop);return}
    const r=Math.floor(t/DU_STEP);if(r>=DU_R){duEnd();return}
    if(r!==c.r){c.r=r;duRound()}
    const k=t-r*DU_STEP,bar=$("duT");if(bar)bar.style.width=Math.max(0,(1-k/DU_T)*100)+"%";
    if(k>=DU_T&&!c.rev){c.rev=1;duPaint()}
    MG.raf=requestAnimationFrame(loop)};
  MG.raf=requestAnimationFrame(loop);
}
function duRound(){const c=DU.cur,q=c.rounds[c.r],ans=PM[q.a];c.rev=0;
  $("mgB").innerHTML='<div class="whohd"><span>Ronda <b>'+(c.r+1)+'</b>/'+DU_R+'</span><span id="duSt"></span></div><div class="whobg"><div class="whosil">'+icoHD(ans,190,false,false)+'</div><div class="whoq">¿Quién es ese Pokémon?</div></div><div class="mgtime"><i id="duT"></i></div><div class="whoopt">'+q.o.map(o=>'<button data-du="'+esc(o)+'">'+esc(o)+'</button>').join("")+'</div>';
  $("mgB").querySelectorAll("[data-du]").forEach(b=>b.onclick=()=>{if(c.picked[c.r]!=null||c.rev)return;const t=Date.now()-c.d.go-c.r*DU_STEP;c.picked[c.r]=b.dataset.du;b.classList.add("sel");$("mgB").querySelectorAll("[data-du]").forEach(x=>x.disabled=true);snd("click");
    window.FB.duUpd(c.id,{["ans.r"+c.r+"_"+c.me]:{c:b.dataset.du,t:Math.round(t)}}).catch(()=>{})});
  duPaint()}
function duScore(){const c=DU.cur,A=(c.d&&c.d.ans)||{},s=[0,0],now=Date.now()-c.d.go;
  for(let r=0;r<DU_R;r++){if(r>c.r||(r===c.r&&now-r*DU_STEP<DU_T))break;const q=c.rounds[r],x=A["r"+r+"_"+c.me],y=A["r"+r+"_"+c.opp],xo=x&&x.c===q.a,yo=y&&y.c===q.a;if(xo&&(!yo||x.t<=y.t))s[0]++;else if(yo)s[1]++}return s}
function duPaint(){const c=DU.cur;if(!c||!c.rounds)return;const s=duScore(),sc=$("duSc");if(sc)sc.textContent=s[0]+" – "+s[1];
  const A=c.d.ans||{},y=A["r"+c.r+"_"+c.opp],st=$("duSt");if(st)st.textContent=y?"⚡ "+c.names[1]+" ya ha contestado":"";
  if(c.rev){const q=c.rounds[c.r],x=A["r"+c.r+"_"+c.me];$("mgB").querySelectorAll("[data-du]").forEach(b=>{b.disabled=true;if(b.dataset.du===q.a)b.classList.add("ok");else if(x&&b.dataset.du===x.c)b.classList.add("bad")});
    const sil=$("mgB").querySelector(".whosil");if(sil&&!sil.classList.contains("rev")){sil.classList.add("rev");const xo=x&&x.c===q.a,yo=y&&y.c===q.a,won=xo&&(!yo||x.t<=y.t);$("mgB").querySelector(".whoq").innerHTML=(won?"🟢 ¡Punto para ti! ":yo?"🔴 Punto para "+esc(c.names[1])+" · ":"Nadie acierta · ")+"Era <b>"+esc(q.a)+"</b>";snd(won?"lvl":"miss")}}}
function duEnd(){const c=DU.cur;if(!c)return;const s=duScore(),win=s[0]>s[1],tie=s[0]===s[1];cancelAnimationFrame(MG.raf);
  const st=mgState();st.n.duel=st.n.duel|0;let rw=null;if(st.n.duel<5){st.n.duel++;rw={t:win?250000:tie?100000:40000,it:win?{ub:1}:{}};grant(rw)}
  S.duW=(S.duW|0)+(win?1:0);qEv("mg");save();render();if(win){snd("win");mgConfetti()}else snd(tie?"ui":"lose");
  $("mgB").innerHTML='<div class="mgintro"><div class="mgbig">'+(win?"🏆":tie?"🤝":"😤")+'</div><h3>'+(win?"¡Has ganado el duelo!":tie?"¡Empate!":"Ha ganado "+esc(c.names[1]))+'</h3><div class="mgfinal">'+s[0]+' – '+s[1]+'<small>'+esc(c.names[0])+' vs '+esc(c.names[1])+'</small></div>'+(rw?'<p>Premio: <b>'+rwTxt(rw)+'</b></p>':'<p class="mut">Hoy ya has cobrado los 5 premios de duelos.</p>')+'<div class="mgbtns"><button class="red" id="duAg">⚔️ Revancha</button><button class="alt" id="duBk">Cerrar</button></div></div>';
  const opp=c.opp,on=c.names[1],did=c.id,mine=c.mine;duQuit();if(mine)setTimeout(()=>window.FB.duDel(did).catch(()=>{}),15000);$("duAg").onclick=()=>{mgClose();duChallenge(opp,on)};$("duBk").onclick=mgClose}
function duelHTML(){
  const ids=Object.keys(FR.l||{}),on={};try{pvOthers().forEach(p=>{on[p.peer]=1})}catch(e){}
  if(!window.FB)return '<div class="duelb"><b>⚔️ Duelo de siluetas en directo</b><small class="mut">Inicia sesión para retar a tus amigos.</small></div>';
  return '<div class="duelb"><div class="duelh"><span>⚔️</span><div><b>Duelo de siluetas en directo</b><small>Reta a un amigo: '+DU_R+' rondas de «¿Quién es ese Pokémon?» a la vez. ¡Gana quien acierte antes! (5 premios al día)</small></div></div>'+
    (DU.inv.length?'<div class="duinv">'+DU.inv.map(d=>'<div class="pvrow"><b>📨 '+esc(pvClean(d.an||"Amigo"))+' te ha retado</b><span style="flex:1"></span><button class="red mini" data-duy="'+esc(d.id)+'">Aceptar</button></div>').join("")+'</div>':'')+
    (ids.length?'<div class="dufl">'+ids.sort((a,b)=>(on[b]?1:0)-(on[a]?1:0)).map(u=>'<div class="pvrow"><span>'+(on[u]?'🟢':'⚫')+'</span><b>'+esc(frName(u))+'</b><span style="flex:1"></span><button class="mini" data-duc="'+esc(u)+'" data-dun="'+esc(frName(u))+'"'+(on[u]?'':' title="No está conectado: verá el reto si entra en menos de 2 minutos"')+'>⚔️ Retar</button></div>').join("")+'</div>':'<small class="mut">Añade amigos en Social → Amigos para poder retarles.</small>')+'</div>';
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-duc],[data-duy]");if(!b)return;
  if(b.dataset.duc)duChallenge(b.dataset.duc,b.dataset.dun);else{const d=DU.inv.find(x=>x.id===b.dataset.duy);if(d)duAccept(d)}});

// ---- panel de minijuegos con torneo y duelos ----
{const _u=mgUI;mgUI=function(){_u();const box=$("mgPB");if(!box)return;box.insertAdjacentHTML("afterbegin",tourHTML());box.insertAdjacentHTML("beforeend",duelHTML());
  if(window.FB&&(!TR_.top||TR_.w!==tourWeek()||Date.now()-TR_.at>60e3))tourLoad().then(()=>{if(nxOpen("mgP")){const t=box.querySelector(".tourb");if(t)t.outerHTML=tourHTML()}})}}

// ---- título del podio en el chat y en el perfil ----
{const _rd=window.rankData;if(_rd)window.rankData=function(){const d=_rd();if(!d)return d;const c=myCrown();if(c)d.cr=c;else delete d.cr;const t=S.trophies||[];if(t.length)d.tro=[1,2,3].map(k=>t.filter(x=>x.p===k).length).concat([t.filter(x=>x.p>3).length]);return d}}
