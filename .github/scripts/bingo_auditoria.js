// Auditoría del Bingo (solo lectura): ¿las rachas largas de victorias son suerte o hay algo raro?
// Para cada jugador con racha actual de RACHA_MIN o más, repasa sus partidas de los últimos DIAS días:
//  · Comprueba que sus victorias son válidas con los cartones guardados y el orden de las bolas (como el servidor).
//  · Calcula con los cartones reales de todos los jugadores la probabilidad que tenía de ganar cada partida
//    (simulando muchos órdenes de bolas al azar) y lo improbable que es su racha y su número de victorias.
//  · Mira con quién juega: si sus rivales son cuentas nuevas que casi solo juegan con él/ella (posibles cuentas suyas).
// No cambia nada. En el registro no salen apodos ni identificadores: solo etiquetas (Jugador A, rival 1…) y números.
const path = require("path");
const {createRequire} = require("module");
const SRV = path.join(__dirname, "..", "..", "_server");
const rq = createRequire(path.join(SRV, "index.js"));
const B = require(path.join(SRV, "bingo.js"));

let CLAVE = "";
const RACHA_MIN = Number(process.env.RACHA_MIN || 5), DIAS = Number(process.env.DIAS || 7), SIM = 6000;

// generador con semilla (para que el resultado sea siempre el mismo)
function rnd(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cartonOk = (c) => typeof c === "string" && c.length === 30 && new Set(B.leer(c)).size === 15 && B.leer(c).every((v) => v >= 0 && v < B.POOL);

// probabilidad de que los cartones de «mios» canten bingo antes que (o a la vez que) los de los demás
function probGanar(mios, otros, seed) {
  const R = rnd(seed), M = mios.map(B.leer), O = otros.map(B.leer), pos = new Array(B.POOL);
  let g = 0;
  for (let s = 0; s < SIM; s++) {
    const L = []; for (let i = 0; i < B.POOL; i++) L.push(i);
    for (let i = B.POOL - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    L.forEach((v, i) => { pos[v] = i; });
    const fin = (c) => Math.max(...c.map((v) => pos[v]));
    const a = Math.min(...M.map(fin)), b = O.length ? Math.min(...O.map(fin)) : 99;
    if (a <= b) g++;
  }
  return g / SIM;
}
// qué parte de los órdenes al azar habrían completado sus cartones más tarde que el orden real (0,5 = lo normal; cerca de 1 = muy buena suerte)
function percentil(mios, real, seed) {
  const R = rnd(seed), M = mios.map(B.leer), pos = new Array(B.POOL);
  let peor = 0;
  for (let s = 0; s < 3000; s++) {
    const L = []; for (let i = 0; i < B.POOL; i++) L.push(i);
    for (let i = B.POOL - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    L.forEach((v, i) => { pos[v] = i + 1; });
    const b = Math.min(...M.map((c) => Math.max(...c.map((v) => pos[v]))));
    peor += b > real ? 1 : b === real ? 0.5 : 0;
  }
  return peor / 3000;
}
// probabilidad de ganar k o más partidas (cada una con su probabilidad)
function probAlMenos(ps, k) {
  let d = [1];
  ps.forEach((p) => { const e = new Array(d.length + 1).fill(0); d.forEach((x, i) => { e[i] += x * (1 - p); e[i + 1] += x * p; }); d = e; });
  return d.slice(k).reduce((a, b) => a + b, 0);
}
const pct = (x) => (x * 100).toFixed(x < 0.01 ? 3 : 1) + " %";
const uno = (x) => (x >= 0.01 ? "1 de cada " + Math.round(1 / x) : "1 de cada " + Math.round(1 / x).toLocaleString("es-ES"));

async function auditar(db, auth) {
  const ahoraR = Math.floor(Date.now() / B.PER), rmin = ahoraR - DIAS * 240;
  const us = await db.collection("users").where("bgr.n", ">=", RACHA_MIN).get();
  console.log(`Jugadores con racha actual de ${RACHA_MIN} o más: ${us.size}`);
  if (!us.size) return;
  const gs = await db.collection("bingo").where("r", ">=", rmin).get();
  const ks = await db.doc("privado/bingo").get();
  CLAVE = ks.exists ? ks.data().k : "";
  console.log(`Partidas de Bingo de los últimos ${DIAS} días: ${gs.size}`);
  const partidas = gs.docs.map((d) => ({id: d.id, d: d.data()})).filter((x) => /^[a-z]_[0-9]+$/.test(x.id) && B.SALAS[x.id[0]]).sort((a, b) => a.d.r - b.d.r);
  const edad = {};
  const edadDe = async (uid) => {
    if (edad[uid] == null) { try { const u = await auth.getUser(uid); edad[uid] = (Date.now() - new Date(u.metadata.creationTime).getTime()) / 864e5; } catch (e) { edad[uid] = -1; } }
    return edad[uid];
  };
  let letra = 0;
  for (const u of us.docs) {
    const uid = u.id, bgr = u.data().bgr || {}, tag = "Jugador " + String.fromCharCode(65 + letra++);
    console.log(`\n===== ${tag}: racha actual ${bgr.n | 0}, mejor racha ${bgr.m | 0}, cuenta creada hace ${(await edadDe(uid)).toFixed(1)} días =====`);
    const mias = [];
    const fin = (x) => Date.now() >= (x.d.r + 1) * B.PER || !!(x.d.bn && B.bolaT(x.d.r, Date.now()) > x.d.bn.c + B.GR);
    for (const x of partidas) {
      if (!(x.d.np >= 2) || !fin(x)) continue;
      const ps = await db.doc("bingo/" + x.id + "/p/" + uid).get();
      if (ps.exists) mias.push(x);
    }
    console.log(`Partidas jugadas con 2 jugadores o más: ${mias.length}`);
    const filas = [], rivales = {}, invalidas = [];
    let seed = 1, falla = 0, cartM = 0, cartO = 0, nO = 0, conGanadorPerdido = 0;
    for (const x of mias) {
      const all = await db.collection("bingo/" + x.id + "/p").get();
      const orden = B.bolas(x.id[0], x.d.r, B.semilla(x.d, CLAVE, x.id)); // (9.46.1) orden revelado en las partidas nuevas
      let mios = [], otros = [], mejorOtro = 99, miAt = 0, otroAt = 0;
      all.docs.forEach((p) => {
        if (p.id === uid) miAt = +p.data().at || 0; else otroAt = Math.max(otroAt, +p.data().at || 0);
        const c = Array.isArray(p.data().c) ? p.data().c.map(String) : [];
        if (c.some((q) => !cartonOk(q)) || c.length > B.MAXC) falla++;
        if (p.id === uid) mios = c;
        else { otros = otros.concat(c); cartO += c.length; nO++; rivales[p.id] = (rivales[p.id] || 0) + 1; c.forEach((q) => { mejorOtro = Math.min(mejorOtro, B.completa(q, orden).b); }); }
      });
      cartM += mios.length;
      const miMejor = Math.min(...mios.map((q) => B.completa(q, orden).b));
      const bn = x.d.bn || null, gano = !!(bn && (bn.w || []).includes(uid));
      // ¿su victoria cuadra con sus cartones? (bola en la que se cerró el bingo ≥ la de su mejor cartón)
      if (gano && !(miMejor <= bn.c)) invalidas.push(x.id);
      // ¿ganó aunque otro completó antes y no cantó a tiempo?
      if (gano && mejorOtro < miMejor) conGanadorPerdido++;
      const p = probGanar(mios, otros, seed++);
      const cierre = x.d.r * B.PER + B.LOB, ultimo = miAt > otroAt, antes = (cierre - miAt) / 1000;
      // calidad de sus cartones con el orden real: qué parte de los órdenes al azar le habrían ido peor (0,5 = normal)
      const q = percentil(mios, miMejor, seed++);
      filas.push({id: x.id, r: x.d.r, np: x.d.np, mios: mios.length, total: mios.length + otros.length, gano, p, ultimo, antes, q});
    }
    if (!filas.length) continue;
    const gan = filas.filter((f) => f.gano).length, esp = filas.reduce((a, f) => a + f.p, 0);
    console.log(`Victorias de bingo: ${gan} (lo esperable por sus cartones: ${esp.toFixed(1)})`);
    console.log(`Probabilidad de ganar ${gan} o más de esas ${filas.length} partidas solo con suerte: ${pct(probAlMenos(filas.map((f) => f.p), gan))} (${uno(probAlMenos(filas.map((f) => f.p), gan))})`);
    // su racha actual: las últimas partidas ganadas seguidas
    let k = filas.length - 1, racha = [];
    while (k >= 0 && filas[k].gano) racha.unshift(filas[k--]);
    if (racha.length) {
      const pr = racha.reduce((a, f) => a * f.p, 1);
      console.log(`Racha de las últimas ${racha.length} partidas seguidas: probabilidad ${pct(pr)} (${uno(pr)}). Partida a partida:`);
      racha.forEach((f, i) => console.log(`  ${i + 1}. sala ${f.id[0]}, ${f.np} jugadores, sus cartones ${f.mios} de ${f.total}, probabilidad de ganarla ${pct(f.p)}`));
    }
    const ul = filas.filter((f) => f.ultimo), nu = filas.filter((f) => !f.ultimo), med = (L, k) => L.length ? (L.reduce((a, f) => a + f[k], 0) / L.length) : NaN;
    console.log(`Fue el último en comprar en ${ul.length} de ${filas.length} partidas; su última compra, de media ${med(filas, "antes").toFixed(0)} s antes de cerrarse la venta (${filas.filter((f) => f.antes <= 10).length} partidas en los 10 últimos segundos)`);
    console.log(`Calidad de sus cartones con el orden real de las bolas (0,50 = lo normal): ${med(filas, "q").toFixed(2)} de media · comprando el último ${med(ul, "q").toFixed(2)} (gana ${ul.filter((f) => f.gano).length} de ${ul.length}) · sin ser el último ${med(nu, "q").toFixed(2)} (gana ${nu.filter((f) => f.gano).length} de ${nu.length})`);
    console.log(`Cartones por partida: los suyos ${(cartM / filas.length).toFixed(1)}, cada rival ${(cartO / Math.max(1, nO)).toFixed(1)} de media`);
    console.log(`Victorias que no cuadran con sus cartones: ${invalidas.length} · cartones mal formados en sus partidas: ${falla}`);
    console.log(`Victorias en las que un rival completó antes pero no cantó a tiempo: ${conGanadorPerdido}`);
    // con quién juega
    const R = Object.keys(rivales).sort((a, b) => rivales[b] - rivales[a]).slice(0, 6);
    console.log(`Rivales distintos: ${Object.keys(rivales).length}. Los más habituales:`);
    let i = 0;
    for (const r of R) {
      i++;
      const suyas = partidas.filter((x) => x.d.np >= 2);
      let total = 0, ganadas = 0;
      for (const x of suyas) { const ps = await db.doc("bingo/" + x.id + "/p/" + r).get(); if (ps.exists) { total++; if (x.d.bn && (x.d.bn.w || []).includes(r)) ganadas++; } }
      console.log(`  rival ${i}: ${rivales[r]} partidas con ${tag} de ${total} que ha jugado (${pct(rivales[r] / Math.max(1, total))}), gana ${ganadas}, cuenta creada hace ${(await edadDe(r)).toFixed(1)} días`);
    }
  }
}

if (require.main === module) {
  const {initializeApp} = rq("firebase-admin/app");
  const {getFirestore} = rq("firebase-admin/firestore");
  const {getAuth} = rq("firebase-admin/auth");
  initializeApp({projectId: "pokegacha-fdef9"});
  auditar(getFirestore(), getAuth()).catch((e) => { console.error("Error:", e && e.message); process.exit(1); });
}
module.exports = {probGanar, probAlMenos};
