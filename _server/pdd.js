// =====================================================================================
// POKÉMON DEL DÍA (9.36): todo lo decide el servidor
// · El Pokémon de cada día lo elige el servidor al azar (azar criptográfico) y lo guarda donde solo puede leerlo el
//   servidor: el juego no puede calcularlo ni verlo hasta terminar.
// · (9.37) Desde el 11-12-2026 (INDIV) cada jugador tiene SU Pokémon del día (pddDia/{día}/u/{uid}), así quien lo
//   adivina no puede chivárselo a otro. Antes era el mismo para todos (pddDia/{día}).
// · Cada intento se comprueba aquí: el servidor da las pistas, lleva la cuenta de intentos, la racha y el premio.
// · Estado en users/{uid}.pdd (solo lo escribe el servidor):
//     {d: día (Madrid), n: número del reto, g: [nombres probados], ok, fin, k: intentos al acertar (0 si no),
//      q: cuadrícula (g/m/n, 5 por intento), st: racha, best, w: resueltos, last: último día resuelto, imp: 1 si
//      el día se jugó antes de la 9.36 (no se puede compartir)}
//   Las reglas de Firestore comparan con este estado la tarjeta que se comparte en el chat.
// Acciones (ac = {k:"pdd", op, …}):
//   · "ver": estado de hoy (no cambia nada)
//   · "probar", n: nombre del Pokémon
// pdd.json: [nombre, [tipo1, tipo2], generación, rareza, kg] de los Pokémon que pueden salir (los mismos que el juego
// ofrece para escribir). Se saca del juego con tools/pdd_pool.js si cambia la lista de Pokémon.
// =====================================================================================
const E = require("./economia");
const POOL = require("./pdd.json");
const PM = new Map(POOL.map((p) => [p[0], p]));
const N = 6, RAR = {C: 1, R: 2, E: 3, M: 4, L: 5}, D0 = Date.UTC(2026, 10, 25);
const INDIV = "2026-12-11"; // primer día con un Pokémon distinto para cada jugador

const utc = (day) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
const numDia = (day) => Math.round((utc(day) - D0) / 864e5) + 1;
const ayer = (day) => new Date(utc(day) - 864e5).toISOString().slice(0, 10);
const ent = (v, mx) => Math.max(0, Math.min(mx, Math.floor(Number(v) || 0)));

// pistas de un intento: [k, flecha] por casilla (tipo 1, tipo 2, generación, rareza, peso)
// k: g = igual · m = es su otro tipo · n = no; flecha: u = el de hoy es mayor · d = menor
function pista(g, a) {
  const c = [];
  for (const i of [0, 1]) {
    const x = g[1][i] || null, y = a[1][i] || null;
    c.push([(!x && !y) || x === y ? "g" : x && a[1].includes(x) ? "m" : "n", ""]);
  }
  const cmp = (u, v) => [u === v ? "g" : "n", u === v ? "" : u < v ? "u" : "d"];
  c.push(cmp(g[2] | 0, a[2] | 0));
  c.push(cmp(RAR[g[3]] || 1, RAR[a[3]] || 1));
  const wg = g[4], wa = a[4];
  if (wg == null || wa == null) c.push(["n", ""]);
  else { const ok = Math.abs(wg - wa) <= Math.max(1, wa * 0.1); c.push([ok ? "g" : "n", ok ? "" : wg < wa ? "u" : "d"]); }
  return c;
}

// rango de la especialidad Investigador (igual que en el juego): +20 % de premio por rango
function rangoR(S) {
  const sp = S && S.spec && typeof S.spec === "object" ? S.spec : null;
  if (!sp || sp.k !== "R") return 0;
  const x = Math.max(0, ent(S.v8c && S.v8c.new, 1e9) - ent(sp.b && sp.b.R, 1e9));
  return x >= 200 ? 3 : x >= 60 ? 2 : 1;
}

// premio por acertar en k intentos (como antes en el juego) + Master Ball cada 7 días de racha
function premio(S, k, st) {
  const h = k <= 2 ? 1 : k <= 4 ? 0.6 : 0.35, min = k <= 2 ? 600000 : 300000;
  const t = Math.round(Math.max(min, Math.round(E.tps(S) * 3600 * h)) * (1 + 0.2 * rangoR(S)));
  const it = k === 1 ? {cand: 1, ub: 3} : k <= 3 ? {ub: 2} : {sb: 3};
  if (st % 7 === 0) it.mb = (it.mb || 0) + 1;
  return {t, it};
}

// estado de hoy a partir del guardado del servidor (o, la primera vez, de lo que traía la partida)
function estado(prev, S, hoy) {
  const n = numDia(hoy);
  let s;
  if (prev && typeof prev === "object") {
    s = {st: ent(prev.st, n), best: ent(prev.best, n), w: ent(prev.w, n), last: typeof prev.last === "string" ? prev.last : ""};
    if (prev.d === hoy) Object.assign(s, {g: Array.isArray(prev.g) ? prev.g.slice(0, N) : [], ok: prev.ok ? 1 : 0, fin: prev.fin ? 1 : 0,
      k: ent(prev.k, N), q: typeof prev.q === "string" ? prev.q : "", imp: prev.imp ? 1 : 0});
  } else {
    // primera vez con el servidor: se conserva la racha que llevaba el juego (como mucho, los días que lleva el reto)
    const c = S && S.pdd && typeof S.pdd === "object" ? S.pdd : {};
    s = {st: ent(c.st, n), best: ent(c.best, n), w: ent(c.w, n), last: typeof c.last === "string" && c.last <= hoy ? c.last : ""};
    s.best = Math.max(s.best, s.st);
    // si hoy ya lo había terminado en el juego, hoy no se vuelve a jugar (ni se cobra otra vez)
    if (c.d === hoy && (c.ok || (Array.isArray(c.g) && c.g.length >= N))) Object.assign(s, {g: [], ok: c.ok ? 1 : 0, fin: 1, k: 0, q: "", imp: 1});
  }
  if (!s.g) Object.assign(s, {g: [], ok: 0, fin: 0, k: 0, q: "", imp: 0});
  s.d = hoy;
  s.n = n;
  // la racha se corta si ayer no lo resolviste
  if (s.last && s.last !== ayer(hoy) && s.last !== hoy) s.st = 0;
  return s;
}

function vista(s, a, op) {
  const out = {op, d: s.d, n: s.n, ok: s.ok, fin: s.fin, k: s.k, q: s.q, st: s.st, best: s.best, w: s.w, imp: s.imp,
    g: s.g.map((n) => ({n, c: PM.has(n) && a ? pista(PM.get(n), a) : []}))};
  if (s.fin && a) out.a = a[0];
  else if (s.g.length >= 4 && a) out.sil = a[0]; // pista: la silueta desde el 5.º intento
  return out;
}

// tx: transacción · S: partida recibida (se le suma el premio) · prev: users/{uid}.pdd · rnd: azar criptográfico
async function pdd(tx, db, uid, S, ac, ahora, hoy, rnd, prev) {
  const op = ac && ac.op;
  if (!["ver", "probar"].includes(op)) return {error: "pdd-op"};
  // el Pokémon de hoy: si todavía no existe, se elige ahora (desde INDIV, uno para cada jugador)
  const ref = db.doc(hoy >= INDIV ? "pddDia/" + hoy + "/u/" + uid : "pddDia/" + hoy);
  const ds = await tx.get(ref);
  let a = ds.exists && PM.get(ds.data().a);
  if (!a) {
    a = POOL[Math.floor(rnd() * POOL.length)];
    tx.set(ref, {a: a[0], at: ahora});
  }
  const s = estado(prev, S, hoy);
  if (op === "ver") return {out: vista(s, a, op), st: s};

  const nombre = String((ac && ac.n) || "").slice(0, 60);
  if (s.fin) return {error: "pdd-fin"};
  if (!PM.has(nombre)) return {error: "pdd-nombre"};
  if (s.g.includes(nombre)) return {error: "pdd-repetido"};
  s.g.push(nombre);
  let rw = null;
  if (nombre === a[0]) {
    s.ok = 1; s.fin = 1; s.k = s.g.length;
    s.st = s.st + 1; s.best = Math.max(s.best, s.st); s.w = s.w + 1; s.last = hoy;
    rw = premio(S, s.k, s.st);
    S.t = E.num(S.t) + rw.t;
    S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
    for (const i in rw.it) S.bag[i] = E.num(S.bag[i]) + rw.it[i];
  } else if (s.g.length >= N) {
    s.fin = 1; s.st = 0;
  }
  s.q = s.g.map((n) => pista(PM.get(n), a).map((x) => x[0]).join("")).join("");
  const out = vista(s, a, op);
  out.prueba = nombre;
  out.acierto = nombre === a[0] ? 1 : 0;
  if (rw) out.rw = rw;
  return {out, st: s};
}

module.exports = {pdd, pista, premio, estado, numDia, POOL, INDIV};
