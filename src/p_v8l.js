// =====================================================================================
// GIMNASIOS (9.5.1): los combates contra los entrenadores del gimnasio son obligatorios antes del Líder, pero ya no
// tapan el camino. El Líder no acepta el reto hasta que hayas vencido a todos (te dice a quién te falta) y un
// entrenador ya vencido se aparta: puedes pasar por su casilla. Si ya tienes la medalla, todo sigue como antes.
// =====================================================================================
const gymTrs=()=>EX&&EX.npcs?EX.npcs.filter(n=>Array.isArray(n.t)&&n.t.length&&n.sid!=="gl"&&!/^Líder /.test(n.n||"")):[];
if(typeof STX!=="undefined"&&STX.gymL){const _g=STX.gymL;STX.gymL=function(i){
  try{if(!xbHas(i)&&typeof gymOn==="function"&&gymOn()){const L=gymTrs(),falta=L.filter(n=>!n.beat);
    if(falta.length){const g=XGYM[i],nm=g.n.replace(/^Líder /,""),hechos=L.length-falta.length;
      return stRun(()=>sSay(S_(nm,"¡Alto ahí! Antes de enfrentarte a mí tienes que vencer a los entrenadores de mi gimnasio.",
        "Llevas "+hechos+" de "+L.length+". Te "+(falta.length===1?"falta":"faltan")+": "+falta.map(n=>n.n).join(", ")+".","¡Vuelve cuando les hayas ganado a todos!")))}}}catch(e){}
  return _g.apply(this,arguments)}}
{const _b=exBlocked;exBlocked=function(x,y){const r=_b.apply(this,arguments);
  try{if(r&&typeof gymOn==="function"&&gymOn()&&!EXBLK.includes(exAt(x,y))&&!(x===EX.x&&y===EX.y)){const n=EX.npcs.find(q=>q.px===x&&q.py===y);if(n&&n.beat&&gymTrs().includes(n))return false}}catch(e){}
  return r}}
