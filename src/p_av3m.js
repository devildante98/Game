// =====================================================================================
// ENTRENADOR 3D CON PIEZAS MODELADAS EN BLENDER
// El cuerpo (con manos y dedos), la ropa de arriba, la de abajo y el calzado son mallas hechas en Blender
// (models/*.glb, generadas por src/tools/blender/build_trainer.py). Cada pieza se descarga la primera vez que hace
// falta; hasta que llegan (o si no se pueden cargar) se dibuja el modelo de siempre. La cara —ojos, cejas, boca— se
// pinta pegada al relieve de la cabeza, y el pelo, los gorros y los complementos se acoplan encima.
// Las figuras pequeñas del mapa siguen saliendo del modelo de siempre: a ese tamaño no se nota y no descarga nada.
// =====================================================================================
const LONGSL3=[1,2,5,8,9,11,12,15,16,17,18,19,20,25,27,28];
const AV3M={meta:null,st:{},pc:{},q:[],busy:0,base:"models/",ver:"9",t:0};
// versión ligera (models/lo: las mismas piezas con menos polígonos) en móviles, tabletas, equipos con poca memoria y en modo ligero.
// El editor del entrenador (donde se puede acercar mucho) usa siempre la versión completa.
const av3mLo=()=>{try{return !!((typeof O!=="undefined"&&O.lite)||(typeof GM!=="undefined"&&GM&&GM.liteAuto)||matchMedia("(pointer:coarse)").matches||(navigator.deviceMemory&&navigator.deviceMemory<=4))}catch(e){return false}};   // «ver» cambia cuando se regeneran las piezas, para que no se use una copia vieja
function av3mParse(buf){const dv=new DataView(buf);let off=12,json=null,bin=null;
  while(off<dv.byteLength){const len=dv.getUint32(off,true),type=dv.getUint32(off+4,true),ch=buf.slice(off+8,off+8+len);if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(ch));else bin=ch;off+=8+len}
  const acc=i=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],o=(bv.byteOffset||0)+(a.byteOffset||0),n=a.count*{SCALAR:1,VEC3:3}[a.type];
    return a.componentType===5126?new Float32Array(bin.slice(o,o+n*4)):a.componentType===5125?new Uint32Array(bin.slice(o,o+n*4)):a.componentType===5123?new Uint16Array(bin.slice(o,o+n*2)):new Uint8Array(bin.slice(o,o+n))};
  const parts=[];let fz=-9,bz=9,fs=-9;
  json.nodes.forEach(nd=>{if(nd.mesh==null)return;const q=nd.name.split(".");json.meshes[nd.mesh].primitives.forEach(pr=>{const P=acc(pr.attributes.POSITION),I=acc(pr.indices),N=new Float32Array(P.length);
      // normales suaves: suma de las normales de las caras que tocan cada vértice
      for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const j of[a,b,c]){N[j]+=nx;N[j+1]+=ny;N[j+2]+=nz}}
      for(let k=0;k<N.length;k+=3){const l=Math.hypot(N[k],N[k+1],N[k+2])||1;N[k]/=l;N[k+1]/=l;N[k+2]/=l}
      if(q[0]==="body")for(let k=0;k<P.length;k+=3)if(Math.abs(P[k])<.04&&P[k+1]>1.12&&P[k+1]<1.28){if(P[k+2]>fz)fz=P[k+2];if(P[k+2]<bz)bz=P[k+2]}
      if(q[0]==="body")for(let k=0;k<P.length;k+=3){const ax=Math.abs(P[k]);if(ax>.08&&ax<.13&&P[k+1]>1.1&&P[k+1]<1.3&&P[k+2]>fs)fs=P[k+2]}
      let ymin=9;for(let k=1;k<P.length;k+=3)if(P[k]<ymin)ymin=P[k];parts.push({seg:q[0],slot:q[1],name:q[2],tag:q[3]||"",P,N,I,ymin})})});
  parts.fz=fz>-9?fz:.11;parts.fs=fs>-9?fs:.1;parts.bz=bz<9?bz:-.125;return parts}
function av3mPump(){while(AV3M.busy<3&&AV3M.q.length){const n=AV3M.q.shift();AV3M.busy++;
    fetch(AV3M.base+n+(n==="tr_meta"?".json":".glb")+"?v="+AV3M.ver).then(r=>{if(!r.ok)throw 0;return n==="tr_meta"?r.json():r.arrayBuffer()}).then(d=>{if(n==="tr_meta")AV3M.meta=d;else AV3M.pc[n]=av3mParse(d);AV3M.st[n]=2;av3mFresh()})
      .catch(()=>{AV3M.st[n]=3}).then(()=>{AV3M.busy--;av3mPump()})}}
// cuando llega una pieza, lo que se dibujó con el modelo de siempre se vuelve a dibujar
function av3mFresh(){clearTimeout(AV3M.t);AV3M.t=setTimeout(()=>{try{AV3S.url={};AV3S.n=0;for(const k in AV3V)if(AV3V[k])AV3V[k].sig=null;if(typeof GM!=="undefined"&&GM){GM.look=null;GM.town="";dispatchEvent(new Event("resize"))}if(document.getElementById("trPrev")&&typeof trUI==="function"&&!document.getElementById("av3Big"))trUI()}catch(e){}},150)}
// ¿hay alguna pieza de este aspecto todavía descargándose?
function av3mWait(L,lo){if(av3mReady(L,lo))return false;return av3mNeed(L,lo).every(n=>AV3M.st[n]===1||AV3M.st[n]===2)}
function av3mGet(n){const s=AV3M.st[n];if(s===2)return true;if(!s){AV3M.st[n]=1;AV3M.q.push(n);av3mPump()}return false}
// piezas que necesita un aspecto: datos, cabeza (según la forma de la cara), cuerpo, parte de arriba, calzado y parte de abajo
// peinados sin pieza: rapado y calvo (van pintados sobre la cabeza)
const AV3M_NOHAIR=[5,22];
// gorros con pieza (las gafas de sol y de aviador se dibujan como gafas)
const av3mHat=L=>L.hat>0&&L.hat!==7&&L.hat!==13;
function av3mNeed(L,lo){L=trBase(L);return["tr_meta","head"+(L.fs===1||L.fs===2?L.fs:0)].concat(AV3M_NOHAIR.includes(L.hs)?[]:["hair"+L.hs]).concat(av3mHat(L)?["hat"+L.hat]:[]).concat([L.b===1?"base_f":"base_m","top"+L.top,"shoe"+L.shs]).concat([4,23,26].includes(L.top)?[]:["bot"+L.bot]).map(n=>lo&&n!=="tr_meta"?"lo/"+n:n)}
function av3mReady(L,lo){if(typeof fetch!=="function")return false;let ok=true;for(const n of av3mNeed(L,lo))if(!av3mGet(n))ok=false;return ok}
// ¿están ya todas las piezas descargadas? (sin pedir ninguna)
const av3mHas=(L,lo)=>av3mNeed(L,lo).every(n=>AV3M.st[n]===2);
// ---------- formas de la mano: puño, mano abierta, señalar con el índice y «V» ----------
// Los dedos se doblan sobre el nudillo hacia la palma (como un dedo de verdad) y el pulgar gira sobre la muñeca.
// Se calcula una vez por pieza y forma, y se guarda.
const AV3HF={fist:[1.35,1.35,1.35,1.35,1.3],open:[-1,-1,-1,-1,-1],point:[-1,1.35,1.35,1.35,1.3],v:[-1,-1,1.35,1.35,1.3],grip:[.6,.6,.6,.6,.6]};
function av3mHand(p,mode,girl){const key="_h"+mode+(girl?"f":"m");if(p[key])return p[key];const F=AV3HF[mode];if(!F)return p;
  const sx=/R$/.test(p.name)?-1:1,hk=girl?.9:1,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nz=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},
    cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],G=v=>[v[0]*sx,v[2],-v[1]];// de Blender (z arriba) al visor
  const WRb=[.288,-.022,.815],ELb=[.258,.012,1.045];let hd=nz([WRb[0]-ELb[0],WRb[1]-ELb[1],WRb[2]-ELb[2]]),pn=nz([-1+hd[0]*hd[0],hd[0]*hd[1],hd[0]*hd[2]]),wd=nz(cr(hd,pn));if(wd[1]>0)wd=wd.map(a=>-a);
  const WR=G(WRb);hd=G(hd);pn=G(pn);wd=G(wd);
  // giro de un punto/vector alrededor de un eje (fórmula de Rodrigues)
  const rotV=(v,a,t)=>{const c=Math.cos(t),s=Math.sin(t),k=cr(a,v),d=dot(a,v)*(1-c);return[v[0]*c+k[0]*s+a[0]*d,v[1]*c+k[1]*s+a[1]*d,v[2]*c+k[2]*s+a[2]*d]};
  const P=p.P,N=p.N,P2=new Float32Array(P.length),N2=new Float32Array(N.length),thumb=/^thumb/.test(p.name);
  let k=0;if(!thumb){let w=0;for(let i=0;i<P.length;i+=3)w+=dot([P[i]-WR[0],P[i+1]-WR[1],P[i+2]-WR[2]],wd);w/=P.length/3;k=w>.022*hk?0:w>0?1:w>-.022*hk?2:3}
  const amt=F[thumb?4:k];
  if(thumb){// pulgar: en el puño se cruza por delante de los dedos; abierto, se separa
    const tb=[WR[0]+hd[0]*.022*hk+wd[0]*.034*hk,WR[1]+hd[1]*.022*hk+wd[1]*.034*hk,WR[2]+hd[2]*.022*hk+wd[2]*.034*hk],a1=amt>0?1.05*amt:.45*amt,a2=amt>0?-.75*amt:0;
    for(let i=0;i<P.length;i+=3){let v=[P[i]-tb[0],P[i+1]-tb[1],P[i+2]-tb[2]],n=[N[i],N[i+1],N[i+2]];v=rotV(rotV(v,hd,a1*sx),pn,a2*sx);n=rotV(rotV(n,hd,a1*sx),pn,a2*sx);
      P2[i]=tb[0]+v[0];P2[i+1]=tb[1]+v[1];P2[i+2]=tb[2]+v[2];N2[i]=n[0];N2[i+1]=n[1];N2[i+2]=n[2]}}
  else{// dedos: curvatura progresiva desde el nudillo (amt 1 = cerrado del todo; -1 = estirado)
    const off=[.034,.0115,-.0115,-.033][k]*hk,K=[WR[0]+hd[0]*(.074-Math.abs(off)*.12)*hk,WR[1]+hd[1]*(.074-Math.abs(off)*.12)*hk,WR[2]+hd[2]*(.074-Math.abs(off)*.12)*hk],kc=amt>0?34*amt:9.5*amt||.0001,R=1/kc,spr=amt<0?off*-3.2*amt:0;
    for(let i=0;i<P.length;i+=3){const d=[P[i]-K[0],P[i+1]-K[1],P[i+2]-K[2]],s=dot(d,hd),h=dot(d,pn),w=dot(d,wd),nh=dot([N[i],N[i+1],N[i+2]],hd),np=dot([N[i],N[i+1],N[i+2]],pn),nw=dot([N[i],N[i+1],N[i+2]],wd);
      let q,n;if(s<=0){q=[d[0],d[1],d[2]];n=[N[i],N[i+1],N[i+2]]}
      else{const t=kc*s,c=Math.cos(t),sn=Math.sin(t),a=(R-h)*sn,b=R-(R-h)*c;q=[wd[0]*w+hd[0]*a+pn[0]*b,wd[1]*w+hd[1]*a+pn[1]*b,wd[2]*w+hd[2]*a+pn[2]*b];
        const A=nh*c-np*sn,B2=nh*sn+np*c;n=[wd[0]*nw+hd[0]*A+pn[0]*B2,wd[1]*nw+hd[1]*A+pn[1]*B2,wd[2]*nw+hd[2]*A+pn[2]*B2]}
      if(spr){q=rotV(q,pn,spr*-sx);n=rotV(n,pn,spr*-sx)}
      P2[i]=K[0]+q[0];P2[i+1]=K[1]+q[1];P2[i+2]=K[2]+q[2];N2[i]=n[0];N2[i+1]=n[1];N2[i+2]=n[2]}}
  return p[key]={P:P2,N:N2}}
// muñeca: dobla la mano (palma y dedos) hacia la palma o hacia atrás, y la ladea; ejes del lado derecho (el izquierdo, en espejo)
const AV3WR=(()=>{const nz=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},G=v=>[-v[0],v[2],-v[1]];let hd=nz([.03,-.034,-.23]),pn=nz([-1+hd[0]*hd[0],hd[0]*hd[1],hd[0]*hd[2]]);hd=G(hd);pn=G(pn);
  const wd=nz([hd[1]*pn[2]-hd[2]*pn[1],hd[2]*pn[0]-hd[0]*pn[2],hd[0]*pn[1]-hd[1]*pn[0]]);return{W:[-.288,.815,.022],wd,pn}})();
const av3mAx=(a,t)=>{const c=Math.cos(t),s=Math.sin(t),C=1-c,x=a[0],y=a[1],z=a[2];return new Float32Array([c+x*x*C,y*x*C+z*s,z*x*C-y*s,0,x*y*C-z*s,c+y*y*C,z*y*C+x*s,0,x*z*C+y*s,y*z*C-x*s,c+z*z*C,0,0,0,0,1])};
function av3mWrist(B,left,flex,dev){const A=AV3WR,m=v=>left?[-v[0],v[1],v[2]]:v,k=left?-1:1,W=m(A.W);
  return m4T(m4Mul(m4Mul(m4T(B,W[0],W[1],W[2]),av3mAx(m(A.wd),k*(flex||0))),av3mAx(m(A.pn),k*(dev||0))),-W[0],-W[1],-W[2])}
// ---------- el modelo ----------
function av3mModel(E,L,o){L=trBase(L);const PC=n=>AV3M.pc[(o&&o.lo?"lo/":"")+n],P=(k,i)=>av3Hex(TRP[k][i]!=null?TRP[k][i]:TRP[k][0]),W=[1,1,1],K=[.1,.09,.12],dk=(c,k)=>av3Mix(c,[0,0,0],k==null?.25:k),lt=(c,k)=>av3Mix(c,W,k==null?.25:k),I=m4I();
  const sk=P("skin",L.sk),hc=P("hair",L.hc),ec=P("eye",L.ec),tc=P("cl",L.tc),ac=P("cl",L.ac),bc=P("cl",L.bc),shc=P("cl",L.sh),hac=P("cl",L.hac),bpc=P("cl",L.bpc),nkc=P("cl",L.nkc),glc=P("cl",L.glc),pcc=P("cl",L.pc),sckc=P("cl",L.sckc),wrc=P("cl",L.wrc);
  const meta=AV3M.meta,t=o.t||0,pose=o.pose||"i",girl=L.b===1,top=L.top,dress=[4,23,26].includes(top),mt=meta.pieces["top"+top],mb=dress?{hide:[]}:meta.pieces["bot"+L.bot],ms=meta.pieces["shoe"+L.shs],TP=PC("top"+top);
  const hide={};mt.hide.concat(mb.hide).forEach(k=>hide[k]=1);const showTorso=(mt.show||[]).includes("torso"),open=[1,3,8,11,12,15,19,20,25,27,18,16].includes(top);
  const COL={skin:sk,top:tc,topd:dk(tc,.2),topl:lt(tc,.86),inner:top===12||top===8?lt(ac,.1):ac,bot:bc,botd:dk(bc,.25),botl:lt(bc,.22),shoe:shc,shoed:dk(shc,.5),sole:[.96,.96,.98],white:[.97,.97,.99]};
  // ----- articulaciones: cada segmento gira alrededor de la suya -----
  const G=girl?new Float32Array([.93,0,0,0,0,1,0,0,0,0,.95,0,0,0,0,1]):I,pv=meta.piv,J=k=>{const a=pv[k];return[a[0],a[2],-a[1]]},mir=p=>[-p[0],p[1],p[2]];
  const rot=(B,p,rx,rz)=>m4T(m4RX(m4RZ(m4T(B,p[0],p[1],p[2]),rz||0),rx||0),-p[0],-p[1],-p[2]);
  const AP={t:[1.0,-1.6,.3],m:[-2.6,-.3,.2],u:[-1.5,-.15,.1],f:[-.7,-.4,.05],w:[-2.6,-.5,.25]}[pose],sway=Math.sin(t*1.6)*.02,MS={body:G,legL:G,legR:G};
  const PZ=typeof av3Pose==="function"?av3Pose(pose,t):null;
  // (el 4.º valor gira el brazo sobre sí mismo: así el codo se dobla hacia el cuerpo, p. ej. mano en la cintura)
  const rotT=(B,p,rx,rz,ry)=>m4T(m4RY(m4RX(m4RZ(m4T(B,p[0],p[1],p[2]),rz||0),rx||0),ry||0),-p[0],-p[1],-p[2]);
  // (el 5.º gira el antebrazo sobre sí mismo, para orientar la palma: hacia abajo, hacia la cabeza…)
  const elb=(B,p,a,tw)=>tw?m4T(m4RY(m4RX(m4T(B,p[0],p[1],p[2]),a),tw),-p[0],-p[1],-p[2]):rot(B,p,a,0);
  if(PZ){MS.armL1=rotT(G,J("shL"),PZ.L[0],PZ.L[1],PZ.L[3]);MS.armL2=elb(MS.armL1,J("elL"),PZ.L[2],PZ.L[4]||0);MS.armR1=rotT(G,mir(J("shL")),PZ.R[0],-PZ.R[1],-(PZ.R[3]||0));MS.armR2=elb(MS.armR1,mir(J("elL")),PZ.R[2],-(PZ.R[4]||0));
    if(PZ.L[5]||PZ.L[6])MS.handL=av3mWrist(MS.armL2,true,PZ.L[5],PZ.L[6]);if(PZ.R[5]||PZ.R[6])MS.handR=av3mWrist(MS.armR2,false,PZ.R[5],PZ.R[6])}
  else{MS.armL1=rot(G,J("shL"),sway,pose==="w"?.35:0);MS.armL2=rot(MS.armL1,J("elL"),pose==="w"?-.5:0,0);
  MS.armR1=rot(G,mir(J("shL")),AP?AP[0]:-sway,AP?-AP[2]:0);MS.armR2=rot(MS.armR1,mir(J("elL")),AP?AP[1]:0,0)}
  const hcy=pv.head[2],hr=pv.hr,MH=PZ?rot(I,[0,1.42,0],PZ.hx+Math.sin(t*.9)*.012,PZ.hz):rot(I,[0,1.42,0],Math.sin(t*.9)*.012+(pose==="l"?.34:0),0);
  // ----- piezas -----
  const stripes=top===14||L.pat===1,sc2=top===14?ac:pcc,tights=L.sck===3?av3Mix(sk,sckc,.8):null;
  // pelo rapado y barba van pintados sobre la propia cabeza (siguen su forma exacta)
  const thinH=[5,10,27].includes(L.hs)?av3Mix(sk,hc,.6):null,beardC=L.brd===1?av3Mix(sk,hc,.3):L.brd===4||L.brd===6?hc:null;
  const headCf=thinH||beardC?(y,x,z)=>{const v=(y-hcy)/hr[2],u=Math.abs(x/hr[0]),w=z/hr[1];if(beardC&&v<-.44&&w>-.02&&!(u<.27&&v>-.8))return beardC;if(thinH&&v>(w>0?-.36+w:-.36+w*.55))return thinH;return sk}:null;
  const FX3=L._fx?trFx3(L,{tc,ac,TP,PB:dress?null:PC("bot"+L.bot),PS:PC("shoe"+L.shs)}):null;
  const put=(parts,isBase)=>{for(const p of parts){let c=COL[p.slot]||[1,0,1],cf=null;if(p.name==="head"&&headCf)cf=headCf;
      if(isBase&&p.tag){if(p.tag==="torso"&&!showTorso)continue;if(hide[p.tag])continue;if(p.tag==="foot"&&!ms.foot)continue;
        if(p.tag==="palm"&&[1,2,4].includes(L.glv))c=glc;else if(p.tag==="finger"&&[2,4].includes(L.glv))c=glc;else if(p.tag==="farm"&&L.glv===4)c=glc;else if(tights&&(p.tag==="thigh"||p.tag==="shin"||p.tag==="foot"))c=tights}
      if(stripes&&p.slot==="top"&&(p.seg==="body"||p.name.indexOf("sleeve")===0))cf=y=>Math.floor((y-.9)/.055)%2?sc2:tc;
      let PP=p.P,NN=p.N;let II=p.I;if(FX3){const g=FX3.geo(p);if(g){PP=g.P;NN=g.N;II=g.I}const f=FX3.cf(p,c,cf);if(f){cf=f;const q=trFxSub(PP,NN,II,f,p,FX3.key+"|"+c.join(),(o&&o.lo?1:2)+(FX3.w(p)==="bot"&&!(L._fx.top&&L._fx.top.motif)?1:0));PP=q.P;NN=q.N;II=q.I}}if(p.tag==="finger"&&PZ){const hm=p.seg==="armL2"?PZ.hL:p.seg==="armR2"?PZ.hR:null;if(hm){const q=av3mHand(p,hm,girl);PP=q.P;NN=q.N}}
      const hM=(p.tag==="finger"||p.tag==="palm")&&(p.seg==="armL2"?MS.handL:p.seg==="armR2"?MS.handR:null);
      E.mesh(p.seg==="head"?MH:hM||MS[p.seg]||G,PP,NN,II,c,cf)}};
  const fsn=L.fs===1||L.fs===2?L.fs:0;put(PC("head"+fsn));put(PC(girl?"base_f":"base_m"),true);put(TP);if(!dress)put(PC("bot"+L.bot));put(PC("shoe"+L.shs));if(FX3&&FX3.cape)FX3.cape(E,G);
  // ----- cara -----
  const fg=meta.faces[fsn],zAt=(x,y)=>{const gx=(x-fg.x0)/fg.d,gy=(y-fg.y0)/fg.d,ix=Math.max(0,Math.min(fg.g[0].length-2,Math.floor(gx))),iy=Math.max(0,Math.min(fg.g.length-2,Math.floor(gy))),fx=Math.max(0,Math.min(1,gx-ix)),fy=Math.max(0,Math.min(1,gy-iy)),v=(a,b)=>fg.g[b][a]==null?.02:fg.g[b][a];
      return(v(ix,iy)*(1-fx)+v(ix+1,iy)*fx)*(1-fy)+(v(ix,iy+1)*(1-fx)+v(ix+1,iy+1)*fx)*fy};
  av3mFace(E,L,{MH,zAt,hcy,hr,sk,hc,ec,t,P,dk,lt,K,W});
  // ----- pelo y gorro (formas de siempre, acopladas a la cabeza nueva) -----
  const k0=hr[0]/.114,HM=m4S(m4T(MH,0,hcy,0),k0),hk=typeof chHatKind==="function"?chHatKind(L.hat):"",hatP=av3mHat(L)?PC("hat"+L.hat):null,hatOn=hatP?!!(meta.pieces["hat"+L.hat]||{}).cover:["cap","beanie","wide","top","hard"].includes(hk),hx=.114,hy=.128,hz=.118;
  // pelo modelado: con gorro se ocultan las partes de arriba («top») y salen las versiones bajas («hat»)
  const HP=AV3M_NOHAIR.includes(L.hs)?null:PC("hair"+L.hs);
  const wxF=({1:.95,2:.99})[fsn]||1,MHh=m4T(m4Mul(m4T(MH,0,hcy,0),new Float32Array([wxF,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])),0,-hcy,0);
  if(HP){const mcc=P("hair",L.mcc),mch=L.mch|0;
    const HCOL={hair:hc,haird:dk(hc,.24),hairl:lt(hc,.16),tie:hac};
    for(const p of HP){if(p.tag==="top"&&hatOn)continue;if(hatOn&&/^s[ab]\d/.test(p.name))continue;if(p.tag==="hat"&&!hatOn)continue;let c=HCOL[p.slot]||hc,cf=null;
      if(mch===2&&p.tag==="streak")c=mcc;
      else if(mch===1&&p.slot!=="tie"){const base=c,y0=p.ymin;cf=(y,x,z)=>{const q=Math.hypot(x/hr[0],(y-hcy)/hr[2],z/hr[1]);return q>1.36||y<y0+.035?mcc:base}}
      else if(mch===3&&p.slot!=="tie"){const base=c,hl=av3Mix(hc,mcc,.62);cf=(y,x,z)=>Math.floor((Math.atan2(x,-z)+Math.PI)/Math.PI*7)%2?hl:base}
      E.mesh(MHh,p.P,p.N,p.I,c,cf)}}
  else if(!AV3M_NOHAIR.includes(L.hs))av3Hair(E,L,{HM,hrx:hx,hry:hy,hrz:hz,hc,sk,hac,hatOn,noThin:1,zs:(x,y)=>zAt(x*k0,hcy+y*k0)/k0});
  // adorno del pelo (horquilla, flor, estrella, lazos, cinta, pasadores), en el lado izquierdo sobre el pelo
  if(L.ha>0){const ha=L.ha,c=ha===3?[1,.85,.3]:hac,S=(x,y,z)=>m4T(MH,x,hcy+y,z),R=hr[0]*1.14;
    if(ha===1)E.box(m4RZ(S(R*.93,.07,.06),-.5),.012,.04,.008,c);
    else if(ha===2){for(let k=0;k<5;k++){const a=k/5*Math.PI*2;E.ell(S(R*.95,.08+Math.sin(a)*.024,.05+Math.cos(a)*.024),.012,.018,.018,c,null,1)}E.ell(S(R*.97,.08,.05),.011,.014,.014,[1,.85,.3],null,1)}
    else if(ha===3)E.disc(m4RY(S(R*.97,.08,.05),Math.PI/2),.03,.03,c,5);
    else if(ha===4||ha===6){const k=ha===6?1.9:1,B=ha===6?S(0,hr[2]*1.12,-.08):S(R*.92,.09,.04);for(const s of[-1,1])E.ell(m4RZ(m4T(B,s*.034*k,0,0),s*.5),.036*k,.022*k,.014*k,c,null,1);E.ell(B,.013*k,.013*k,.013*k,dk(c,.2),null,1)}
    else if(ha===5)E.lathe(m4RX(S(0,.035,-.004),-.18),[[.016,hr[0]*1.13,hr[1]*1.13,c],[-.016,hr[0]*1.13,hr[1]*1.13,c]],24);
    else if(ha===7)for(let k=0;k<3;k++)E.box(m4RZ(S(R*.93,.04+k*.035,.04+k*.012),-.3),.01,.024,.006,k%2?c:lt(c,.4))}
  // gorro modelado (si no ha llegado, el de siempre algo más grande para que asiente sobre el pelo)
  if(hatP){const HT={hat:hac,hatd:dk(hac,.25),hatl:lt(hac,.42),white:[.97,.97,.99],black:[.13,.13,.16],gold:[.93,.76,.26],red:[.86,.17,.2],pink:[.98,.62,.76],yellow:[1,.86,.3],orange:[.96,.55,.15],green:[.32,.64,.3],brown:[.46,.31,.19],lens:[.62,.86,.96]};
    for(const p of hatP)E.mesh(MHh,p.P,p.N,p.I,HT[p.slot]||hac)}
  else{const hk2=HP&&hatOn?1.13:HP?1.08:1,MHh2=m4S(m4T(MH,0,hcy+(HP&&hatOn?.012:0),0),k0*hk2);av3Hat(E,L,{HM:MHh2,hrx:hx,hry:hy,hrz:hz,hac,hc,ac,hk})}
  // barba
  if(L.brd===2||L.brd===6)E.ell(m4T(MH,0,hcy-.93*hr[2],zAt(0,hcy-.9*hr[2])-.004),.03,.03,.018,hc,null,1);
  if(L.brd===3||L.brd===4||L.brd===6)for(const s of[-1,1])E.ell(m4T(MH,s*.026,hcy-.6*hr[2],zAt(s*.026,hcy-.6*hr[2])+.002),.03,.011,.008,hc,null,1);
  if(L.brd===6)E.ell(m4T(MH,0,hcy-1.04*hr[2],zAt(0,hcy-.92*hr[2])-.035),.06,.075,.05,hc);
  if(L.brd===5)for(const s of[-1,1])E.ell(m4T(HM,s*hx*.96,-.05,.03),.012,.05,.03,hc,null,1);
  // gafas
  const shades=L.gl===3||L.hat===7||L.hat===13;
  if(L.gl>0||shades){const gc=L.gl===6?[.9,.75,.25]:L.gl===7?[.9,.3,.5]:[.12,.12,.15],one=L.gl===5||L.gl===6,EY=hcy-.2*hr[2],gz=zAt(.078,EY)+.03;
    for(const s of[-1,1]){if(one&&s>0)continue;const M=m4RY(m4T(MH,s*.08,EY,gz),s*.22);
      if(L.gl===5){E.disc(M,.056,.05,K,16);E.box(m4RZ(m4T(MH,0,EY+.07,gz),-.35),.17,.006,.003,K);continue}
      if(shades)E.disc(m4T(M,0,0,-.003),.06,.05,[.1,.1,.14],L.gl===2||L.gl===8?4:16);
      if(L.gl===9)E.disc(m4T(M,0,0,-.003),.06,.05,[.98,.82,.2],5);
      if(L.gl===2||L.gl===8){const t=L.gl===8?.011:.005;for(const[a,b,w,h]of[[0,.05,.064,t],[0,-.05,.064,t],[-.06,0,t,.05],[.06,0,t,.05]])E.box(m4T(M,a,b,0),w,h,t,gc)}
      else for(let k=0;k<14;k++){const a=k/14*Math.PI*2;if(L.gl===4&&Math.sin(a)<-.05)continue;E.box(m4RZ(m4T(M,Math.cos(a)*.058,Math.sin(a)*.05,0),a+Math.PI/2),.0135,L.gl===4?.008:.005,.005,L.gl===9?[.95,.75,.1]:gc)}
      E.box(m4T(MH,s*hr[0]*.985,EY+.008,.07),.005,.006,.1,gc)}
    if(!one)E.box(m4T(MH,0,EY+.006,gz+.004),.024,.006,.005,gc)}
  // pendientes (9.6.4): aros, bolitas, estrellas, perlas o un solo aro
  if(L.ear>0){const eg={1:[.92,.76,.26],2:[.92,.76,.26],3:[.98,.84,.12],4:[.97,.97,.99],5:[.86,.86,.9]}[L.ear]||[.92,.76,.26],EY2=hcy-.5*hr[2];
    for(const s of[-1,1]){if(L.ear===5&&s<0)continue;const x=s*hr[0]*1.01,z=-.01;
      if(L.ear===1||L.ear===5){for(let k=0;k<12;k++){const a=k/12*Math.PI*2;E.box(m4T(MH,x,EY2-.03+Math.sin(a)*.026,z+Math.cos(a)*.026),.005,.008,.008,eg)}}
      else if(L.ear===3){E.box(m4RZ(m4T(MH,x,EY2-.025,z),.0),.006,.03,.012,eg);E.box(m4T(MH,x,EY2-.025,z),.006,.012,.03,eg)}
      else E.ell(m4T(MH,x,EY2-.022,z),.015,.015,.015,eg)}}
  // ----- complementos sobre el cuerpo -----
  const fz=TP.fz,bz=TP.bz,T=(x,y,z)=>m4T(G,x,y,z);
  if([1,4,6].includes(L.bp)){E.ell(T(0,1.15,bz-.062),.135,.17,.085,bpc);E.ell(T(0,1.08,bz-.132),.095,.082,.034,dk(bpc,.12));
    for(const s of[-1,1]){E.box(T(s*.105,1.2,TP.fs+.004),.016,.15,.005,dk(bpc,.25));E.box(m4RX(T(s*.105,1.365,.0),1.4),.016,.13,.005,dk(bpc,.25))}
    if(L.bp===6){const M=m4RY(T(0,1.19,bz-.149),Math.PI);E.disc(M,.042,.042,W,16);E.disc(m4T(M,0,.014,.001),.042,.028,[.9,.2,.25],16);E.disc(m4T(M,0,0,.002),.042,.005,K);E.disc(m4T(M,0,0,.003),.012,.012,W,10)}}
  else if([2,5,7].includes(L.bp)){E.ell(T(-.25,.93,.0),.055,.095,.11,bpc);E.box(m4RZ(T(-.03,1.17,fz+.008),.62),.009,.3,.004,dk(bpc,.2));E.box(m4RZ(T(-.03,1.17,bz-.008),.62),.009,.3,.004,dk(bpc,.2))}
  else if(L.bp===3)E.ell(T(.04,.985,.11),.08,.04,.04,bpc,null,1);
  if([1,3].includes(L.nk)){E.ell(T(0,1.392,.004),.124,.048,.114,nkc);E.box(T(.055,1.28,fz+.014),.028,.1,.012,dk(nkc,.1))}
  else if(L.nk===4){E.box(T(0,1.25,fz+.008),.02,.115,.005,nkc);E.box(T(0,1.372,fz-.012),.026,.02,.01,nkc)}
  else if(L.nk===5||L.nk===11||L.nk===8){for(const s of[-1,1])E.ell(T(s*.038,1.37,.088),.038,.024,.012,nkc,null,1);E.ell(T(0,1.37,.094),.015,.015,.015,dk(nkc),null,1)}
  else if(L.nk>0)E.lathe(T(0,0,-.008),[[1.395,.088,.088,nkc],[1.368,.094,.092,nkc]],16);
  if(L.blt>0){E.lathe(T(0,0,-.008),[[1.018,.157,.105,dk(bc,.55)],[.98,.163,.11,dk(bc,.55)]],22);E.box(T(0,.999,.104),.022,.017,.004,[.9,.75,.25]);
    if(L.blt===2)for(const s of[-1,1]){const B=T(s*.08,.995,.1);E.ell(B,.023,.023,.023,[.9,.2,.25],(x,y)=>y>=0,1);E.ell(B,.023,.023,.023,[.97,.97,.99],(x,y)=>y<0,1)}}
  // prenda atada a la cintura: banda, nudo con las mangas por delante y la prenda cayendo por detrás
  if(L.wst>0){const wc=P("cl",L.wsc),w2=dk(wc,.14),Q=T(0,0,-.008);E.lathe(Q,[[1.035,.2,.136,wc],[.95,.206,.142,wc]],24);E.lathe(Q,[[.97,.208,.144,wc],[.76,.245,.185,wc],[.745,.235,.178,w2]],18,null,Math.PI+.25,Math.PI*2-.25);
    E.ell(T(0,.99,.136),.044,.034,.026,w2,null,1);for(const s of[-1,1])E.lathe(m4RZ(T(s*.032,.975,.142),s*.3),[[0,.032,.022,wc],[-.15,.036,.024,wc],[-.16,.03,.02,L.wst===2?w2:lt(wc,.4)]],10,true)}
  if(L.pat>1)E.disc(T(0,1.2,fz+(open?.012:.006)),open?.034:.046,open?.034:.046,pcc,L.pat===2?5:L.pat===4?3:12);
  const wl=J("wrL");if(L.wr>0){const lg=LONGSL3.includes(top);E.lathe(m4T(MS.armL2,wl[0],wl[1]+(lg?.012:.03),wl[2]),[[.016,lg?.05:.04,lg?.053:.043,wrc],[-.014,lg?.049:.039,lg?.052:.042,wrc]],12);E.box(m4T(MS.armL2,wl[0],wl[1]+(lg?.012:.03),wl[2]+(lg?.05:.042)),.018,.016,.006,[.85,.9,.95])}
  if(L.glv===3)for(const s of[-1,1])E.lathe(m4T(s>0?MS.armL2:MS.armR2,s*wl[0],wl[1]+.04,wl[2]),[[.03,.04,.044,glc],[-.03,.036,.04,glc]],12);
  // calcetines (si la pierna se ve por abajo y no se va con sandalias)
  if(!hide.shin&&!ms.foot&&L.sck!==3){const top2=L.sck===1?.44:L.sck===2?.36:.21,lg=meta.leg,at=y=>{for(let i=1;i<lg.length;i++)if(y>=lg[i][0]){const a=lg[i-1],b=lg[i],k=(a[0]-y)/(a[0]-b[0]);return a.map((v,j)=>v+(b[j]-v)*k)}return lg[lg.length-1]};
    for(const s of[-1,1]){const R=[];for(let y=top2;y>.1;y-=.04){const q=at(y),c=L.sck===2&&Math.floor(y/.04)%2?lt(sckc,.45):sckc;R.push([y,q[3]+.007,q[4]+.007,c])}const q=at(.1);R.push([.1,q[3]+.007,q[4]+.007,sckc]);const c=at((top2+.1)/2);E.lathe(m4T(s>0?MS.legL:MS.legR,s*c[1],0,-c[2]),R,14)}}
  // Poké Ball en la mano al lanzar
  if((AP&&(pose==="t"||pose==="m"))||(PZ&&PZ.ball)){const w=mir(wl),B=m4T(MS.armR2,w[0]-.02,w[1]-.1,w[2]+.03);E.ell(B,.05,.05,.05,[.93,.2,.25],(x,y)=>y>=0,1);E.ell(B,.05,.05,.05,[.97,.97,.99],(x,y)=>y<0,1);E.ell(B,.052,.009,.052,K,null,1)}}
// ---------- cara: ojos grandes de varias capas con degradado, cejas, nariz, boca y mejillas ----------
function av3mFace(E,L,C){const{MH,zAt,hcy,hr,sk,hc,ec,t,P,dk,lt,K,W}=C,B0=.0036,DZ=.0011,PI=Math.PI,mix=av3Mix;
  const ey=L.ey,big=ey===1?1.12:ey===4?1.06:1,EY=hcy-.2*hr[2],ex=.4*hr[0],ew=.037*big,eh=(ey===6?.046:.058)*big,slant=ey===6?.24:ey===2?.02:.1,blink=(t%3.7)>3.58||ey===5;
  const lashK=[2,3,4,6].includes(L.mk)?1.45:1,mkc=P("cl",L.mkc);
  for(const s of[-1,1]){
    const pt=(u,v,l)=>{const x=s*(ex+u),y=EY+v;return[x,y,zAt(x,y)+B0+l*DZ]};
    // contorno del ojo: arriba más recto, abajo más redondo, y la esquina de fuera algo más alta
    const ol=(a,k,dv)=>{const c=Math.cos(a),sn=Math.sin(a),pw=sn>0?2.8:2.1,u=Math.sign(c)*Math.pow(Math.abs(c),2/pw)*ew*(k||1),v=Math.sign(sn)*Math.pow(Math.abs(sn),2/pw)*eh*(sn>0?1:.94)*(k||1);return[u,v+u*slant+(dv||0)]};
    const N=22,ring=(f,l)=>{const R=[];for(let i=0;i<N;i++)R.push(f(i/N*PI*2));return R.map(q=>pt(q[0],q[1],l))},ell=(cu,cv,ru,rv,l,n)=>{const R=[pt(cu,cv,l)];n=n||18;for(let i=0;i<n;i++){const a=i/n*PI*2;R.push(pt(cu+Math.cos(a)*ru,cv+Math.sin(a)*rv,l))}return R};
    const band=(a0,a1,fo,fi,l,c,n)=>{const A=[],Bq=[];n=n||14;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,p=fo(a),q=fi(a);A.push(pt(p[0],p[1],l));Bq.push(pt(q[0],q[1],l))}E.strip(MH,A,Bq,c)};
    const flick=(a0,a1,tu,tv,l)=>{const p=ol(a0,1.04),q=ol(a1,1.06,eh*.08);E.fan(MH,[pt(tu,tv,l),pt(p[0],p[1],l),pt(q[0],q[1],l)],K)};
    if(blink){band(PI*1.08,PI*1.92,a=>{const q=ol(a,1.02);return[q[0],q[1]*.42+.006]},a=>{const q=ol(a,1.02);return[q[0],q[1]*.42-.006]},2,K);flick(-.5,-.2,ew*1.34,-eh*.2+ew*slant,2)}
    else{
      // sombra de ojos (maquillaje), borde suave y blanco del ojo con la sombra del párpado arriba
      if(L.mk===2||L.mk===4)band(.25,PI-.25,a=>ol(a,1.2,eh*.34),a=>ol(a,1.04,eh*.06),0,mix(sk,mkc,.62));
      E.fan(MH,[pt(0,0,0)].concat(ring(a=>ol(a,1.07),0)),dk(sk,.42));
      {const R=ring(a=>ol(a),1),sh=[.8,.83,.9],Cc=[[.99,.99,1]];for(let i=0;i<N;i++){const v=Math.sin(i/N*PI*2);Cc.push(v>0?mix([.99,.99,1],sh,Math.min(1,v*1.15)):[.99,.99,1])}E.fan(MH,[pt(0,-eh*.1,1)].concat(R),Cc)}
      // iris: aro oscuro, degradado de oscuro (arriba) a claro (abajo), brillo inferior, pupila y dos reflejos
      const ui=-ew*.07,vi=-eh*.04+ui*slant,ru=ew*.78,rv=eh*.86,dark=dk(ec,.55),hi=lt(mix(ec,[.6,.8,1],.12),ey===4?.5:.34);
      E.fan(MH,ell(ui,vi,ru,rv,2,22),dk(ec,.62));
      {const R=ell(ui,vi-rv*.03,ru*.86,rv*.86,3,22),Cc=[mix(dark,hi,.42)];for(let i=0;i<22;i++){const v=Math.sin(i/22*PI*2);Cc.push(mix(dark,hi,Math.max(0,Math.min(1,.5-v*.62))))}E.fan(MH,R,Cc)}
      {const R=ell(ui,vi-rv*.5,ru*.56,rv*.24,4,14),top=mix(dark,hi,.8),Cc=[lt(hi,.25)];for(let i=0;i<14;i++)Cc.push(Math.sin(i/14*PI*2)>0?top:lt(hi,.3));E.fan(MH,R,Cc)}
      E.fan(MH,ell(ui,vi+rv*.1,ru*.4,rv*.44,5,16),mix([.05,.04,.08],ec,.12));
      const hx=s*-ru*.36;E.fan(MH,ell(ui+hx,vi+rv*.44,ru*.3,rv*.21,6,14),W);E.fan(MH,ell(ui-hx*.95,vi-rv*.36,ru*.13,rv*.09,6,10),W);
      if(ey===4){E.fan(MH,ell(ui-hx*.5,vi+rv*.5,ru*.1,rv*.07,6,8),W);E.fan(MH,ell(ui+hx*1.1,vi-rv*.1,ru*.08,rv*.06,6,8),W)}
      // párpados caídos (ojos serios) o risueños (ojos alegres): piel que tapa parte del ojo
      if(ey===2){const ch=u=>eh*.36-u*.2,A=[],Bq=[];for(let i=0;i<=10;i++){const u=-ew*1.12+ew*2.3*i/10;A.push(pt(u,eh*1.16+u*slant,7));Bq.push(pt(u,ch(u),7))}E.strip(MH,A,Bq,dk(sk,.04));
        const A2=[],B2=[];for(let i=0;i<=10;i++){const u=-ew*1.1+ew*2.28*i/10;A2.push(pt(u,ch(u)+.006,8));B2.push(pt(u,ch(u)-.0075*lashK,8))}E.strip(MH,A2,B2,K);flick(.05,.3,ew*1.4,ch(ew*1.4)+.012,8)}
      else{// línea gruesa del párpado de arriba (por encima del iris) y pico hacia fuera
        band(.1,PI-.1,a=>ol(a,1.1,eh*.105*lashK*Math.pow(Math.max(0,Math.sin(a)),.6)),a=>ol(a,.985,-eh*.075*Math.sin(a)),7,K,16);flick(.12,.62,ew*1.42,eh*.56+ew*slant*1.3,7);
        band(.6,PI-.6,a=>ol(a,.92,eh*.36),a=>ol(a,.92,eh*.36-.004),0,dk(sk,.2),8)}
      if(ey===3){const ed=u=>-eh*.6+eh*.34*(1-(u/ew)*(u/ew)),A=[],Bq=[],A2=[],B2=[];for(let i=0;i<=10;i++){const u=-ew*1.1+ew*2.2*i/10;A.push(pt(u,ed(u)+u*slant,7));Bq.push(pt(u,-eh*1.12+u*slant,7));A2.push(pt(u,ed(u)+u*slant+.004,8));B2.push(pt(u,ed(u)+u*slant-.002,8))}E.strip(MH,A,Bq,sk);E.strip(MH,A2,B2,dk(sk,.45))}
      if(ey===7||L.mk===3||L.mk===4)for(let k=0;k<3;k++)flick(.05+k*.24,.3+k*.24,ew*(1.36-k*.16),eh*(.34+k*.34)+ew*slant,7);
      else if(L.b===1)flick(.3,.75,ew*1.3,eh*.86+ew*slant,7)}
    // ceja: más gruesa por dentro y afilada hacia fuera
    {const bt={0:.1,1:.1,2:.04,3:.42,4:-.3}[L.brw]||0,th=L.brw===1?.0092:L.brw===2?.0032:.0058,bw=.04,by=eh+.03+(ey===2?-.006:0),A=[],Bq=[],bc2=mix(dk(hc,.35),sk,.1);
      for(let i=0;i<=8;i++){const f=i/8,u=-bw+f*bw*2.05,arch=(1-(f*2-1)*(f*2-1))*.008,v=by+arch+bt*u,h=th*(1.12-.82*f*f);A.push(pt(u,v+h,1));Bq.push(pt(u,v-h,1))}E.strip(MH,A,Bq,bc2)}
    // mejillas
    if(L.bl===1||[4,5].includes(L.mk)){const cx=ex*1.42,cy=-eh*1.3,R=[pt(cx-ex,cy,0)];for(let i=0;i<14;i++){const a=i/14*PI*2;R.push(pt(cx-ex+Math.cos(a)*.03,cy+Math.sin(a)*.015,0))}E.fan(MH,R,mix(sk,[1,.5,.55],.32))}
    if(L.bl===2)for(let k=0;k<4;k++)E.fan(MH,ell(ex*.3+k*.014,-eh*1.25-(k%2)*.012,.0042,.0042,0,8),dk(sk,.3))}
  const wp=(x,y,l)=>[x,y,zAt(x,y)+B0+l*DZ],wel=(cx,cy,rx,ry,l,n)=>{const R=[wp(cx,cy,l)];n=n||14;for(let i=0;i<n;i++){const a=i/n*PI*2;R.push(wp(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,l))}return R};
  if(L.bl===3){const y=EY-.085;E.strip(MH,[wp(.075,y+.014,1),wp(.125,y+.004,1)],[wp(.077,y-.006,1),wp(.127,y-.016,1)],[.95,.85,.7])}
  if(L.bl===4)E.fan(MH,wel(.07,EY-.115,.0055,.0055,1,8),dk(sk,.62));
  // boca
  {const my=hcy-.7*hr[2],lip=[1,4].includes(L.mk),mc=lip?mkc:dk(sk,.52),mo=L.mo,th=lip?.0048:.0034,line=(w,f)=>{const A=[],Bq=[];for(let i=0;i<=12;i++){const u=-w+2*w*i/12,v=my+f(u/w);A.push(wp(u,v+th,1));Bq.push(wp(u,v-th,1))}E.strip(MH,A,Bq,mc)};
    if(mo===2||mo===4&&false){}
    if(mo===2){const R=[wp(0,my-.006,1)];for(let i=0;i<=12;i++){const a=PI+PI*i/12;R.push(wp(Math.cos(a)*.027,my+.006+Math.sin(a)*.03,1))}R.push(wp(.027,my+.008,1),wp(-.027,my+.008,1));E.fan(MH,R,[.4,.1,.14]);E.fan(MH,wel(0,my-.016,.015,.009,2,10),[.92,.45,.5]);line(.029,u=>.008)}
    else if(mo===5)E.fan(MH,wel(0,my-.002,.012,.016,1,12),[.4,.1,.14]);
    else if(mo===1)line(.02,u=>0);
    else if(mo===3)line(.03,u=>(u+.35)*(u+.35)*.0095-.004);
    else{line(.031,u=>u*u*.012-.004);if(mo===4)E.fan(MH,wel(.004,my-.014,.012,.012,2,10),[.94,.46,.52]);if(mo===6)E.fan(MH,[wp(.013,my-.014,2),wp(.007,my-.002,2),wp(.019,my+.001,2)],W)}}}
// ---------- enlace con el visor: si las piezas del aspecto están cargadas se usa el modelo de mallas ----------
{const _m=av3Model;av3Model=function(E,L,o){o=o||{};
    // si se pide la versión ligera pero aún no ha llegado y la completa ya está, se usa la completa mientras tanto
    if(o.lo&&!o.chibi&&!o.old&&!av3mReady(L,true)&&av3mHas(L,false))o=Object.assign({},o,{lo:false});
    if(o.chibi||o.old||!av3mReady(L,o.lo))return _m.call(this,E,L,o);try{av3mModel(E,L,o)}catch(e){console.error(e);AV3M.st[(o.lo?"lo/":"")+"top"+L.top]=3;av3mFresh()}};
  av3Model.nowarp=(L,o)=>!(o&&(o.chibi||o.old))&&(av3mReady(L,o&&o.lo)||!!(o&&o.lo&&av3mHas(L,false)))}
// las piezas de tu aspecto se piden nada más entrar
setTimeout(()=>{try{av3mReady(myLook(),av3mLo())}catch(e){}},1200);

// (9.71) detalles de la ropa de evento en el muñeco 3D: se pintan en los vértices de las piezas (ribetes, cinturón,
// estampados) y la capa es una pieza más. Las coordenadas son las del modelo en reposo (de pie, brazos abajo, z = frente).
function trFx3(L,o){const FX=L._fx||{},T=FX.top||{},B=FX.bot||{},SH=FX.shs||{},H=c=>av3Hex(c),of=new Map();
  (o.TP||[]).forEach(p=>of.set(p,"top"));(o.PB||[]).forEach(p=>of.set(p,"bot"));(o.PS||[]).forEach(p=>of.set(p,"shoe"));
  const ext=(parts,f)=>{let a=9,b=-9;for(const p of parts||[])if(f(p))for(let i=1;i<p.P.length;i+=3){const y=p.P[i];if(y<a)a=y;if(y>b)b=y}return[a,b]};
  const [ty0,ty1]=ext(o.TP,p=>p.seg==="body"),[,sy1]=ext(o.PS,p=>/^shoe/.test(p.slot)),pmin=new Map();
  (o.TP||[]).forEach(p=>{if(p.seg==="armL2"||p.seg==="armR2")pmin.set(p,ext([p],()=>1)[0])});
  const SHP={heart:(a,b)=>{a*=1.2;b=b*1.2+.3;const q=a*a+b*b-1;return q*q*q-a*a*b*b*b<=0?1:0},flower:(a,b)=>{const r=Math.hypot(a,b),t=Math.atan2(b,a);return r<.34?2:r<.66+.34*Math.cos(5*t)?1:0},
    star:(a,b)=>{const r=Math.hypot(a,b),t=Math.atan2(a,b);return r<.38+.6*Math.pow(Math.max(0,Math.cos(5*t)),3)?1:0},snow:(a,b)=>{const r=Math.hypot(a,b),A=Math.abs(a),Bb=Math.abs(b);return r<.95&&(A<.17||Bb<.17||Math.abs(A-Bb)<.2)?1:0},dots:(a,b)=>Math.hypot(a,b)<.6?1:0};
  const CT=new Map(),ctr=p=>{if(!CT.has(p)){let x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<p.P.length;i+=3){x0=Math.min(x0,p.P[i]);x1=Math.max(x1,p.P[i]);z0=Math.min(z0,p.P[i+2]);z1=Math.max(z1,p.P[i+2])}CT.set(p,[p.seg==="body"?0:(x0+x1)/2,(z0+z1)/2,Math.max(.02,(x1-x0)/2),Math.max(.02,(z1-z0)/2)])}return CT.get(p)};
  const pat=(m,y,x,z,cel,q)=>{const f=SHP[m.s]||SHP.dots,dx=x-(q?q[0]:0),dz=z-(q?q[1]:0),fb=!q||Math.abs(dz)/q[3]>=Math.abs(dx)/q[2],s=fb?dx+(dz<0?.5:0):dz+(dx<0?1.5:1),C=(cel||.072)*(m.s==="dots"?1.1:1.3),ix=Math.round(s/C),off=(ix&1)?.5:0,iy=Math.round(y/C-off),a=(s-ix*C)/(C*.36),b=(y-(iy+off)*C)/(C*.36);return f(a,b)};
  const by0=Math.max(.962,ty0+(T.hem?.075:.03)),fur=H(T.fur||"#fbfaff"),cuffC=H(T.cuffc||T.fur||"#fbfaff"),blk=H("#1c1424"),gold=H("#f2c84a"),mc=m=>[H(m.c),H(m.c2||"#ffd23f")];
  // botas altas: el pantalón se mete por dentro (se quitan sus trozos bajo la caña) y la caña se ensancha lo justo para taparlo, con un borde de pelo mullido arriba
  const tall=!!SH.bootfur,sh=[],sc=new Map();let cut=-9;
  if(tall){(o.PS||[]).forEach(p=>{if(/^shaft/.test(p.name))sh.push(p)});cut=ext(sh,()=>1)[1];
    for(const p of sh){let x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<p.P.length;i+=3){x0=Math.min(x0,p.P[i]);x1=Math.max(x1,p.P[i]);z0=Math.min(z0,p.P[i+2]);z1=Math.max(z1,p.P[i+2])}
      const cx=(x0+x1)/2,cz=(z0+z1)/2;let rs=0,rp=0;for(let i=0;i<p.P.length;i+=3)if(p.P[i+1]>cut-.06)rs=Math.max(rs,Math.hypot(p.P[i]-cx,p.P[i+2]-cz));
      for(const b of o.PB||[])if(b.seg===p.seg)for(let i=0;i<b.P.length;i+=3){const y=b.P[i+1];if(y>cut-.08&&y<cut+.03)rp=Math.max(rp,Math.hypot(b.P[i]-cx,b.P[i+2]-cz))}
      sc.set(p,{cx,cz,k:Math.max(1.12,(rp+.012)/(rs||.08))})}}
  const gk=p=>p._geo||(p._geo=new Map());
  const geo=p=>{if(!tall)return null;const w=of.get(p);
    if(w==="shoe"&&sc.has(p)){const S=sc.get(p),key=S.k.toFixed(3),G=gk(p);if(G.has(key))return G.get(key);const P2=new Float32Array(p.P);
      for(let i=0;i<P2.length;i+=3){const y=P2[i+1],t=Math.min(1,Math.max(0,(y-(cut-.06))/.03)),k=S.k*(1+.16*t);P2[i]=S.cx+(P2[i]-S.cx)*k;P2[i+2]=S.cz+(P2[i+2]-S.cz)*k}
      const R={P:P2,N:p.N,I:p.I};G.set(key,R);return R}
    if(w==="bot"&&(p.seg==="legL"||p.seg==="legR")){const key="c"+cut.toFixed(3),G=gk(p);if(G.has(key))return G.get(key);const I2=[];
      for(let k=0;k+2<p.I.length;k+=3){const a=p.P[p.I[k]*3+1],b=p.P[p.I[k+1]*3+1],c=p.P[p.I[k+2]*3+1];if(Math.max(a,b,c)>cut-.04)I2.push(p.I[k],p.I[k+1],p.I[k+2])}
      const R={P:p.P,N:p.N,I:new Uint32Array(I2)};G.set(key,R);return R}
    return null};
  const out={key:JSON.stringify(FX),geo,w:p=>of.get(p),cf(p,c,cf0){const w=of.get(p);if(!w)return null;
    if(w==="shoe"){if(!SH.bootfur||!/^shoe/.test(p.slot))return null;const fc=H(SH.bootfur),top=sc.has(p)?cut:sy1;return(y,x,z)=>y>top-.062?fc:cf0?cf0(y,x,z):c}
    if(w==="bot"){if(!(B.motif||B.hem||B.stripes)||!/^bot/.test(p.slot))return null;const M=B.motif?mc(B.motif):null,q=ctr(p),HM=B.hem?H(B.hem):null,SB=B.stripes?H(B.stripes):null;
      const bm=[...of.keys()].filter(b=>of.get(b)==="bot"&&b.seg===p.seg),y0=ext(bm,()=>1)[0];
      const legs=[...of.keys()].some(b=>of.get(b)==="bot"&&b.seg!=="body");
      return(y,x,z)=>{if(HM&&(p.seg!=="body"||!legs)&&y<y0+(p.seg==="body"?.04:.05))return HM;if(SB&&Math.floor(y/.05)%2)return SB;const k=M?pat(B.motif,y,x,z,.072,q):0;return k?M[k-1]:cf0?cf0(y,x,z):c}}
    if(T.peto){const PN0=T.pin?mc(T.pin):null;if(p.slot==="bot")return p.name==="bib"&&PN0?(y,x,z)=>{const k=SHP[T.pin.s](x/.05,(y-1.15)/.05);return k?PN0[k-1]:o.tc}:()=>o.tc;
      if(p.slot==="top")return p.seg==="body"?((y,x,z)=>{const ax=Math.abs(x);return y<1.03||(z>0&&ax<.088&&y<1.255)||(ax>.062&&ax<.112&&y<1.37)?o.tc:o.ac}):()=>o.ac;if(p.slot==="topd")return()=>av3Mix(o.ac,[0,0,0],.2);return null}
    if(!/^top/.test(p.slot))return null;const body=p.seg==="body",fore=pmin.has(p),pm=pmin.get(p),q=ctr(p);
    const M=T.motif?mc(T.motif):null,BG=T.big?mc(T.big):null,PN=T.pin?mc(T.pin):null,ST=T.stripes?H(T.stripes):null,ZG=T.zig?H(T.zig):null,BN=T.bones?H(T.bones):null,PK=T.pumpkin?H(T.pumpkin):null;
    return(y,x,z)=>{
      if(body){if(T.hem&&y<ty0+.055)return fur;if(ZG){const u=Math.atan2(x,z)*Math.hypot(x,z)/.05,w=Math.abs(u-Math.floor(u)-.5)*2;if(y<ty0+.018+.04*w)return ZG}if(T.collar&&y>ty1-.035)return fur;
        if(T.belt&&y>by0&&y<by0+.044){if(z>0&&Math.abs(x)<.034)return Math.abs(x)<.021&&y>by0+.009&&y<by0+.035?blk:gold;return blk}
        if(T.front&&z>0&&Math.abs(x)<.022)return fur;
        if(z>0&&BG){const a=x/.075,b=(y-1.19)/.075;if(SHP[T.big.s](a,b))return BG[0]}
        if(z>0&&PN){const a=(x+.075)/.028,b=(y-1.25)/.028,k=SHP[T.pin.s](a,b);if(k)return PN[k-1]}
        if(BN){const a=x/.1,b=(y-1.15)/.1;if(Math.abs(a)<.14&&b>-1.2&&b<1.15)return BN;if(z>0){for(let k=0;k<3;k++){const r=.85-k*.6;if(Math.abs(b-r)<.17&&Math.abs(a)<1.05-.14*k)return BN}if(b<-.95&&b>-1.3&&Math.abs(a)<.7)return BN}}
        if(PK&&z>0){const a=x/.16,b=(y-1.15)/.16;for(const ex of[-.42,.42])if(b>.12&&b<.5&&Math.abs(a-ex)<(.5-b)*.75)return PK;if(b>-.12&&b<.08&&Math.abs(a)<(.08-b)*.6)return PK;if(b>-.6&&b<-.28&&Math.abs(a)<.62&&!(b>-.4&&(Math.floor((a+.62)*5)%2)))return PK}}
      if(fore&&T.cuff&&y<pm+.035)return cuffC;
      if(ST&&Math.floor((y-.9)/.045)%2)return ST;
      if(M){const k=pat(T.motif,y,x,z,0,q);if(k)return M[k-1]}
      return cf0?cf0(y,x,z):c}}};
  if(T.cape){const co=H(T.cape.o),ci=H(T.cape.i);out.cape=(E,G)=>{E.lathe(G,[[1.42,.12,.09,co],[1.33,.215,.15,co],[1.0,.25,.19,co],[.6,.31,.23,co],[.585,.3,.22,av3Mix(co,[0,0,0],.3)]],22,null,Math.PI+.12,Math.PI*2-.12);
    E.lathe(G,[[1.4,.115,.085,ci],[1.33,.205,.142,ci],[1.0,.24,.18,ci],[.6,.3,.22,ci]],22,null,Math.PI+.16,Math.PI*2-.16);
    for(const s of[-1,1])E.box(m4RZ(m4T(G,s*.1,1.47,-.03),s*.3),.05,.07,.006,ci)}}
  return out}
function trFxSub(P,N,I,cf,p,key,lv){key+="|"+lv;const C=p._sdc||(p._sdc=new Map());if(C.has(key))return C.get(key);if(C.size>8)C.clear();
  const pp=[],nn=[],q=(A,i)=>[A[i*3],A[i*3+1],A[i*3+2]],m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],u=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
  const ck=v=>{const c=cf(v[1],v[0],v[2]);return c?((c[0]*255|0)<<16)+((c[1]*255|0)<<8)+(c[2]*255|0):-1};
  const tri=(a,b,c,na,nb,nc,lv)=>{const ab=m(a,b),bc=m(b,c),ca=m(c,a);
    if(lv>0){const k=ck(a);if(ck(b)!==k||ck(c)!==k||ck(ab)!==k||ck(bc)!==k||ck(ca)!==k||ck([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3])!==k){
      const nab=u(m(na,nb)),nbc=u(m(nb,nc)),nca=u(m(nc,na));tri(a,ab,ca,na,nab,nca,lv-1);tri(ab,b,bc,nab,nb,nbc,lv-1);tri(ca,bc,c,nca,nbc,nc,lv-1);tri(ab,bc,ca,nab,nbc,nca,lv-1);return}}
    pp.push(...a,...b,...c);nn.push(...na,...nb,...nc)};
  for(let k=0;k+2<I.length;k+=3)tri(q(P,I[k]),q(P,I[k+1]),q(P,I[k+2]),q(N,I[k]),q(N,I[k+1]),q(N,I[k+2]),lv);
  const P2=new Float32Array(pp),N2=new Float32Array(nn),I2=new Uint32Array(P2.length/3);for(let i=0;i<I2.length;i++)I2[i]=i;const R={P:P2,N:N2,I:I2};C.set(key,R);return R}
