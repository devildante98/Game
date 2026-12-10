// Corrección, una sola vez (9.41.4), de la racha de victorias del Bingo (users/{uid}.bgr).
// Hasta la 9.41.2 la racha subía al cantar la línea o el bingo, y en la 9.41.3 solo con la línea. Ahora solo sube
// con el bingo ganador (o el empate en él). Este script repasa las victorias guardadas de cada jugador (bgr.g, las 12
// últimas) y quita las que no fueron un bingo ganador: la racha actual queda en las victorias de bingo seguidas que
// hay desde la última partida que no lo fue, y la mejor racha se recalcula con las victorias que se pueden comprobar.
// Repetirlo no cambia nada. En el registro solo salen recuentos.
const path = require("path");
const {createRequire} = require("module");
const SRV = path.join(__dirname, "..", "..", "_server");
const rq = createRequire(path.join(SRV, "index.js"));

const ronda = (id) => Number(String(id).split("_")[1]) || 0;
// x: bgr del jugador · bn: {id: lista de ganadores del bingo de esa partida, o null si no se sabe}
function corrige(x, uid, bn) {
  const n0 = Math.max(0, Math.floor(Number(x.n) || 0)), m0 = Math.max(0, Math.floor(Number(x.m) || 0));
  const g0 = x.g && typeof x.g === "object" ? x.g : {};
  const ids = Object.keys(g0).sort((a, b) => ronda(a) - ronda(b));
  const g = {};
  let cur = 0, prev = null, best = 0, maxV = 0, quitadas = 0;
  ids.forEach((id, i) => {
    const v = Math.max(0, Math.floor(Number(g0[id]) || 0));
    maxV = Math.max(maxV, v);
    const w = bn[id], bueno = Array.isArray(w) ? w.includes(uid) : true; // si no se encuentra la partida, se deja
    const sigue = prev !== null && v === prev + 1;
    if (!bueno) { cur = 0; quitadas++; }
    else {
      // la primera victoria visible de una racha que empezó antes de las 12 guardadas cuenta las anteriores
      cur = sigue ? cur + 1 : (i === 0 ? Math.max(1, v) : 1);
      g[id] = cur;
      best = Math.max(best, cur);
    }
    prev = v;
  });
  const n = n0 > 0 && ids.length ? cur : n0;
  // si la mejor racha es de antes de las victorias guardadas, no se puede comprobar y se deja
  const m = m0 > maxV ? m0 : Math.max(best, n);
  return {bgr: Object.assign({}, x, {n, m, g}), cambia: n !== n0 || m !== m0 || quitadas > 0, bajaN: n0 - n, quitadas};
}

async function corregir(db) {
  const sn = await db.collection("users").where("bgr.m", ">", 0).get();
  let vistos = 0, cambiados = 0, rachasBajadas = 0, victoriasQuitadas = 0;
  for (const d of sn.docs) {
    vistos++;
    const uid = d.id;
    const r = await db.runTransaction(async (tx) => {
      const u = await tx.get(db.doc("users/" + uid));
      const x = u.exists && u.data().bgr && typeof u.data().bgr === "object" ? u.data().bgr : null;
      if (!x) return null;
      const bn = {};
      for (const id of Object.keys(x.g && typeof x.g === "object" ? x.g : {})) {
        if (!/^[a-z]_[0-9]+$/.test(id)) continue;
        const b = await tx.get(db.doc("bingo/" + id));
        bn[id] = b.exists ? ((b.data().bn && b.data().bn.w) || []) : null;
      }
      const k = corrige(x, uid, bn);
      if (k.cambia) tx.update(db.doc("users/" + uid), {bgr: k.bgr});
      return k;
    });
    if (r && r.cambia) { cambiados++; if (r.bajaN > 0) rachasBajadas++; victoriasQuitadas += r.quitadas; }
  }
  return {vistos, cambiados, rachasBajadas, victoriasQuitadas};
}

if (require.main === module) {
  const {initializeApp} = rq("firebase-admin/app");
  const {getFirestore} = rq("firebase-admin/firestore");
  initializeApp({projectId: "pokegacha-fdef9"});
  corregir(getFirestore())
    .then((r) => console.log("Corrección de rachas del Bingo:", JSON.stringify(r)))
    .catch((e) => { console.error("Error:", e && e.message); process.exit(1); });
}
module.exports = {corrige, corregir};
