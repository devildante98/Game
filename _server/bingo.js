// =====================================================================================
// BINGO POKÉMON (8.3)
// Hay tres salas, cada una con su precio de cartón. Cada 6 minutos empieza una partida en cada sala:
//   · 0–90 s: se venden cartones (hasta 4 por jugador y partida; desde la 9.20 no hay límite al día).
//   · desde los 90 s, el Entrenador virtual canta un Pokémon cada 3,5 s (60 Pokémon en el bombo).
// Cada cartón tiene 15 Pokémon en 3 filas de 5. Línea = una fila entera; Bingo = el cartón entero.
// Para ganar hay que «cantar» (como en el bingo de verdad) y hacerlo a tiempo: como mucho 3 bolas después de completar.
// Si varios completan con la misma bola, se reparten el premio. El bote son el 90 % de lo vendido (con 2 o más
// jugadores, como mínimo 3 cartones), un 30 % para la línea y un 70 % para el bingo, y objetos que mejoran si hay
// 3 jugadores o más.
// Los cartones los saca el servidor al azar al comprarlos. El orden de las bolas sale de «x», que cambia con cada
// cartón vendido: nadie lo puede saber hasta que se cierra la venta.
// (9.46.1) «x» se ve en la partida, así que justo después de comprar se podía calcular el orden con el «x» de ese
// momento y, comprando el último y de uno en uno, seguir comprando hasta que saliera un orden bueno para tus cartones.
// Ahora (partidas con h: 1) el orden sale de «xr» = x mezclado con una clave secreta que solo tiene el servidor
// (privado/bingo, que nadie más puede leer). El servidor escribe «xr» en la partida en cuanto se cierra la venta
// (en la primera jugada que le llega después: los jugadores piden «ver» al empezar las bolas). Antes nadie lo sabe.
// (9.40) Hacen falta 2 jugadores o más: si al cerrarse la venta solo hay uno, la partida no se juega y se le
// devuelven los cartones (op "devolver", o solo en su siguiente jugada del bingo). El ganador del bingo (no la línea)
// gana además Puntos del Casino ⭐ (SALAS[s].st, más cuanto más cara es la sala). Salas nuevas: Diamante y Galaxia.
// Firestore (solo escribe el servidor):
//   bingo/{sala_ronda}: {s, r, n: cartones, np: jugadores, x, nk: [apodos], ln: {c, w: [uid], wn}, bn: {…}}
//   bingo/{sala_ronda}/p/{uid}: {c: [cartones en texto], nk, pl: cobrada la línea, pb: cobrado el bingo}
// (9.48) SALAS PRIVADAS: misma sala y mismo horario, pero con un código de 6 letras (ac.c) que se pasa a los amigos.
//   La partida es bingo/{sala_ronda_CÓDIGO} (pv: 1) y solo la encuentra quien sabe el código (las reglas no dejan
//   listar la colección). Para que no se pueda sacar ventaja jugando entre amigos: el bote es solo el 90 % de lo
//   vendido (sin el mínimo de 3 cartones), sin los objetos extra de 3 jugadores, sin Puntos del Casino y sin racha.
// =====================================================================================
const E = require("./economia");
const crypto = require("crypto");
const D = require("./datos.json");

// Pokémon sorpresa del premio del bingo: especies normales (sin megas, gigamax ni formas) comunes, raras, épicas o
// legendarias (9.20: las legendarias solo en las salas Ciudad y Liga)
const NOMS = new Set(D.P.map((p) => p[0])), PKB = {C: [], R: [], E: [], L: []};
D.P.forEach((p) => {
  const n = p[0];
  if (!PKB[p[2]] || /Mega-|Gigamax|Dinamax|Primigenio|Eternamax|\(/.test(n)) return;
  if (n.includes(" ") && NOMS.has(n.split(" ")[0])) return;
  PKB[p[2]].push(n);
});

const PER = 360000, LOB = 90000, CALL = 3500, POOL = 60, MAXC = 4, DIA = 40, GR = 3;
// salas: precio del cartón, objetos de premio (línea / bingo / bingo con 3 jugadores o más) y el Pokémon sorpresa del
// bingo (probabilidad de cada rareza y de que salga variocolor) · st: Puntos del Casino para quien canta bingo (9.40)
// (9.40) Pokémon sorpresa mejores en las salas caras: desde la Leyenda siempre es legendario, y en la Galaxia, además, variocolor
const SALAS = {
  b: {p: 10000, l: {pb: 5}, b: {sb: 5}, b3: {cand: 1}, pk: {C: 0.4, R: 0.4, E: 0.2}, sh: 0.05, st: 15},
  c: {p: 1000000, l: {sb: 5}, b: {ub: 5}, b3: {cand: 3, ppmax: 1}, pk: {R: 0.45, E: 0.4, L: 0.15}, sh: 0.08, st: 30},
  l: {p: 100000000, l: {ub: 5}, b: {cand: 3, tshard: 2}, b3: {mb: 1, crys: 1}, pk: {E: 0.5, L: 0.5}, sh: 0.15, st: 60},
  // 9.32: salas Campeones (500 millones) y Leyenda (1.000 millones)
  m: {p: 500000000, l: {cand: 3}, b: {mb: 1, tshard: 3}, b3: {crys: 2, cand: 3}, pk: {E: 0.25, L: 0.75}, sh: 0.25, st: 100},
  x: {p: 1000000000, l: {cand: 5, tshard: 1}, b: {mb: 2, crys: 1}, b3: {tshard: 3, cand: 5}, pk: {L: 1}, sh: 0.4, st: 150},
  // 9.40: salas Diamante (5.000 millones) y Galaxia (10.000 millones)
  y: {p: 5000000000, l: {cand: 6, tshard: 2}, b: {mb: 3, crys: 2}, b3: {tshard: 5, cand: 8}, pk: {L: 1}, sh: 0.7, st: 250},
  z: {p: 10000000000, l: {cand: 8, tshard: 3}, b: {mb: 5, crys: 3}, b3: {tshard: 8, crys: 2, cand: 10}, pk: {L: 1}, sh: 1, st: 400},
};
// ¿se ha quedado la partida con un solo jugador al cerrarse la venta? (entonces no se juega y se devuelve)
const sola = (d, r, ahora) => ahora >= r * PER + LOB && (!d || (d.np | 0) < 2);
function sorpresa(s, rnd) {
  const S = SALAS[s];
  let x = rnd(), r = "E";
  for (const k of ["C", "R", "E", "L"]) { const q = S.pk[k] || 0; if (x < q) { r = k; break; } x -= q; }
  const L = PKB[r];
  return {mon: L[Math.floor(rnd() * L.length) % L.length], sh: rnd() < S.sh, rar: r};
}

function rng(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// (9.46.1) clave secreta del orden de las bolas (se crea sola la primera vez) y el «x» de verdad de una partida
let CLAVE = null;
async function clave(tx, db) {
  if (CLAVE) return {k: CLAVE};
  const ref = db.doc("privado/bingo"), sn = await tx.get(ref), v = sn.exists ? sn.data().k : null;
  if (typeof v === "string" && v.length >= 32) { CLAVE = v; return {k: v}; }
  return {k: crypto.randomBytes(32).toString("hex"), nueva: ref}; // se guarda en esta misma transacción
}
const revelar = (k, id, x) => (((x >>> 0) ^ crypto.createHmac("sha256", k).update(id + "|" + (x >>> 0)).digest().readUInt32BE(0)) >>> 0);
// semilla del orden: la revelada en las partidas nuevas, «x» en las de antes de la 9.46.1
const semilla = (d, k, id) => (d && d.h ? (d.xr != null ? d.xr >>> 0 : revelar(k, id, d.x)) : (d && d.x) >>> 0);
// orden de las 60 bolas
function bolas(s, r, x) {
  const R = rng("bingo|" + s + "|" + r + "|" + (x >>> 0)), L = [];
  for (let i = 0; i < POOL; i++) L.push(i);
  for (let i = POOL - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  return L;
}
// bolas cantadas en este momento
function cantadas(r, ahora) {
  const t = ahora - (r * PER + LOB);
  return t < 0 ? 0 : Math.min(POOL, Math.floor(t / CALL) + 1);
}
// bola «virtual» que tocaría ahora aunque ya no queden (para medir el margen para cantar también en las últimas bolas)
const bolaT = (r, ahora) => Math.floor((ahora - (r * PER + LOB)) / CALL) + 1;
// cartón: 15 números distintos (0–59), en texto de 30 letras (2 cifras en base 36 cada uno)
function carton(rnd) {
  const L = [];
  while (L.length < 15) { const v = Math.floor(rnd() * POOL); if (!L.includes(v)) L.push(v); }
  return [0, 1, 2].map((f) => L.slice(f * 5, f * 5 + 5).sort((a, b) => a - b)).flat().map((v) => v.toString(36).padStart(2, "0")).join("");
}
const leer = (c) => { const o = []; for (let i = 0; i < 30; i += 2) o.push(parseInt(c.slice(i, i + 2), 36)); return o; };
// en qué bola (1…60) se completa la primera línea y el cartón entero
function completa(c, orden) {
  const pos = {};
  orden.forEach((v, i) => { pos[v] = i + 1; });
  const v = leer(c), fila = (f) => Math.max(...v.slice(f * 5, f * 5 + 5).map((x) => pos[x]));
  return {l: Math.min(fila(0), fila(1), fila(2)), b: Math.max(...v.map((x) => pos[x]))};
}
// bote de una partida
function bote(s, d, pv) {
  const S = SALAS[s], n = Math.max(0, d.n | 0), np = Math.max(0, d.np | 0);
  const t = Math.max(Math.floor(0.9 * n * S.p), np >= 2 && !pv ? 3 * S.p : 0);
  return {l: Math.floor(t * 0.3), b: t - Math.floor(t * 0.3), il: S.l, ib: Object.assign({}, S.b, np >= 3 && !pv ? S.b3 : {})};
}
const sumar = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (o[k] | 0) + b[k]; return o; };
// código de una sala privada: 6 letras o cifras sin las que se confunden (I, O, 0, 1)
const CODIGO = /^[A-HJ-NP-Z2-9]{6}$/;
const idOk = (ac) => {
  const s = String((ac && ac.s) || ""), r = Math.floor(Number(ac && ac.r)), c = ac && ac.c != null && ac.c !== "" ? String(ac.c) : "";
  if (c && !CODIGO.test(c)) return null;
  return SALAS[s] && isFinite(r) && r > 0 ? {s, r, c, pv: c ? 1 : 0, id: s + "_" + r + (c ? "_" + c : "")} : null;
};
const privada = (id) => String(id).split("_").length > 2;
// clave de sala que entiende el juego: «b» o «b~CÓDIGO»
const salaK = (id) => { const q = String(id).split("_"); return q[0] + (q[2] ? "~" + q[2] : ""); };

// devuelve el precio de los cartones de esa partida (9.40)
function devuelve(S, s, p) {
  const t = SALAS[s].p * (Array.isArray(p.c) ? p.c.length : 0);
  S.t = E.num(S.t) + t;
  return t;
}
// ac: {k:"bingo", op:"comprar"|"cantar"|"cobrar"|"devolver", s: sala, r: ronda, n?: cartones, t?: "l"|"b"}
// prevDia: {d, n} cartones comprados hoy (del documento del usuario) · hoy: AAAA-MM-DD
async function bingoOp(tx, db, uid, S, ac, ahora, prevDia, hoy, rnd, R) {
  rnd = rnd || Math.random;
  const op = ac && ac.op, k = idOk(ac);
  if (!k) return {error: "bingo-sala"};
  const ref = db.doc("bingo/" + k.id), pref = db.doc("bingo/" + k.id + "/p/" + uid);
  const rs = await tx.get(ref), ps = await tx.get(pref), K = await clave(tx, db);
  const d = rs.exists ? rs.data() : Object.assign({s: k.s, r: k.r, n: 0, np: 0, x: 0, nk: [], h: 1}, k.pv ? {pv: 1, c: k.c} : {}), p = ps.exists ? ps.data() : null;
  const ahoraR = Math.floor(ahora / PER);
  // (9.46.1) las partidas nuevas solo se juegan con la versión que sabe leer el orden revelado
  if (d.h && !(Number(ac.bv) >= 2)) return {error: "version"};
  if (K.nueva) tx.set(K.nueva, {k: K.k});
  // venta cerrada: se publica el orden (una sola vez)
  let revela = false;
  if (rs.exists && d.h && d.xr == null && ahora >= k.r * PER + LOB) { d.xr = revelar(K.k, k.id, d.x); revela = true; }
  let escrito = false;
  const res = ((set) => {

  if (op === "ver") return {out: {op, s: k.s, r: k.r}};

  if (op === "comprar") {
    const n = Math.floor(Number(ac.n));
    if (!(n >= 1 && n <= MAXC)) return {error: "bingo-n"};
    if (k.r < ahoraR || k.r > ahoraR + 1 || ahora >= k.r * PER + LOB) return {error: "bingo-cerrado"};
    const ya = p && Array.isArray(p.c) ? p.c.length : 0;
    if (ya + n > MAXC) return {error: "bingo-max"};
    const dia = prevDia && prevDia.d === hoy ? Math.max(0, prevDia.n | 0) : 0;
    const coste = SALAS[k.s].p * n;
    if (!(E.num(S.t) + 1e-6 >= coste)) return {error: "saldo", coste};
    S.t = E.num(S.t) - coste;
    const nuevos = [];
    for (let i = 0; i < n; i++) nuevos.push(carton(rnd));
    const nk = String(S.nick || "Entrenador").replace(/[<>]/g, "").slice(0, 20) || "Entrenador";
    let x = d.x >>> 0;
    for (let i = 0; i < n; i++) x = (x ^ Math.floor(rnd() * 4294967296)) >>> 0;
    const out = {s: k.s, r: k.r, n: (d.n | 0) + n, np: (d.np | 0) + (p ? 0 : 1), x,
      nk: p ? (Array.isArray(d.nk) ? d.nk : []) : (Array.isArray(d.nk) ? d.nk : []).concat([nk]).slice(-40)};
    if (d.ln) out.ln = d.ln;
    if (d.bn) out.bn = d.bn;
    if (d.h) out.h = 1;
    if (k.pv) { out.pv = 1; out.c = k.c; }
    set(out);
    tx.set(pref, Object.assign({}, p || {}, {c: (p && Array.isArray(p.c) ? p.c : []).concat(nuevos), nk, at: ahora}));
    if (!R.p.includes(k.id)) R.p.push(k.id);
    return {out: {op, s: k.s, r: k.r, c: nuevos, coste}, dia: {d: hoy, n: dia + n}};
  }

  if (op === "cantar") {
    const t = ac.t === "b" ? "b" : ac.t === "l" ? "l" : "";
    if (!t) return {error: "bingo-op"};
    if (!p || !Array.isArray(p.c) || !p.c.length) return {error: "bingo-sin-carton"};
    if (sola(d, k.r, ahora)) return {error: "bingo-solo"};
    const cur = cantadas(k.r, ahora);
    if (!cur) return {error: "bingo-pronto"};
    if (ahora >= (k.r + 1) * PER) return {error: "bingo-tarde"};
    const orden = bolas(k.s, k.r, semilla(d, K.k, k.id));
    // la mejor jugada de sus cartones que ya se ha completado
    let ci = 99;
    for (const c of p.c) { const m = completa(String(c), orden); if (m[t] <= cur) ci = Math.min(ci, m[t]); }
    if (ci === 99) return {error: "bingo-falso"};
    // en el bingo, la línea tiene que estar cerrada antes (siempre lo está: una línea sale antes que el cartón entero)
    const key = t === "l" ? "ln" : "bn", prev = d[key];
    const bt = bolaT(k.r, ahora);
    if (prev && bt > prev.c + GR) return {error: "bingo-tarde"};
    if (bt > ci + GR) return {error: "bingo-tarde"};
    const nk = String((p && p.nk) || S.nick || "Entrenador").slice(0, 20);
    let nuevo;
    if (!prev || ci < prev.c) nuevo = {c: ci, w: [uid], wn: [nk]};
    else if (ci === prev.c) {
      if ((prev.w || []).includes(uid)) return {out: {op, s: k.s, r: k.r, t, c: ci, ya: 1}};
      nuevo = {c: ci, w: (prev.w || []).concat([uid]).slice(0, 50), wn: (prev.wn || []).concat([nk]).slice(0, 50)};
    } else return {error: "bingo-ya"};
    set(Object.assign({}, d, {[key]: nuevo}));
    return {out: {op, s: k.s, r: k.r, t, c: ci}};
  }

  if (op === "cobrar") {
    if (!p) return {error: "bingo-sin-carton"};
    const b = bote(k.s, d, k.pv);
    const cerrado = (x) => x && (bolaT(k.r, ahora) > x.c + GR || ahora >= (k.r + 1) * PER);
    let t = 0, it = {}, pl = !!p.pl, pb = !!p.pb, ok = 0, pk = null;
    if (!pl && cerrado(d.ln) && (d.ln.w || []).includes(uid)) { const w = d.ln.w.length; t += Math.floor(b.l / w); it = sumar(it, w === 1 ? b.il : {}); pl = true; ok |= 1; }
    if (!pb && cerrado(d.bn) && (d.bn.w || []).includes(uid)) { const w = d.bn.w.length; t += Math.floor(b.b / w); it = sumar(it, b.ib); pb = true; ok |= 2; pk = sorpresa(k.s, rnd); }
    if (!ok) return {error: "bingo-nada"};
    if ((d.np | 0) < 2) return {error: "bingo-solo"};
    // (9.40) Puntos del Casino para quien canta bingo (cada ganador los suyos); guardar.js los suma a users/{uid}.cas
    const pts = ok & 2 && !k.pv ? SALAS[k.s].st | 0 : 0;
    // (9.34) racha: esta partida cuenta como victoria (si había 2 jugadores o más) y el premio lleva el bonus.
    // (9.41.4) solo la gana quien canta el bingo ganador (o empata en él); la línea sola no la sube
    // (9.48) las salas privadas no cuentan para la racha
    if (!k.pv && (d.np | 0) >= 2 && cerrado(d.bn) && (d.bn.w || []).includes(uid)) rachaGana(R, k.id);
    const rn = k.pv ? 0 : R.g[k.id] | 0, mul = rachaMul(rn);
    let rb = null;
    if (rn) {
      const extra = Math.floor(t * mul) - t;
      t += extra;
      rb = {n: rn, mul, t: extra, it: {}};
      if (!R.b.includes(k.id)) { R.b.push(k.id); rb.it = rachaExtra(rn); it = sumar(it, rb.it); }
    }
    S.t = E.num(S.t) + t;
    S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
    for (const i in it) S.bag[i] = E.num(S.bag[i]) + it[i];
    if (pk) {
      S.owned = S.owned && typeof S.owned === "object" ? S.owned : {};
      S.owned[pk.mon] = E.num(S.owned[pk.mon]) + 1;
      if (pk.sh) { S.shiny = S.shiny && typeof S.shiny === "object" ? S.shiny : {}; S.shiny[pk.mon] = E.num(S.shiny[pk.mon]) + 1; }
    }
    tx.set(pref, Object.assign({}, p, {pl, pb}, pk ? {pk: pk.mon, psh: pk.sh} : {}));
    return {out: Object.assign({op, s: k.s, r: k.r, t, it, l: !!(ok & 1), b: !!(ok & 2)}, pk ? {mon: pk.mon, sh: pk.sh, rar: pk.rar} : {}, rb ? {rb} : {}, pts ? {pts} : {})};
  }

  // (9.40) devolución de los cartones de una partida que se quedó con un solo jugador
  if (op === "devolver") {
    if (!p || !Array.isArray(p.c) || !p.c.length) return {error: "bingo-sin-carton"};
    if (ahora < k.r * PER + LOB) return {error: "bingo-pronto"};
    if (!sola(d, k.r, ahora)) return {error: "bingo-op"};
    if (p.rf) return {out: {op, s: k.s, r: k.r, t: 0, ya: 1}};
    const t = devuelve(S, k.s, p);
    tx.set(pref, Object.assign({}, p, {rf: 1}));
    R.p = R.p.filter((x) => x !== k.id);
    return {out: {op, s: k.s, r: k.r, t, n: p.c.length}};
  }
  return {error: "bingo-op"};
  })((o) => { escrito = true; tx.set(ref, o); });
  if (revela && !escrito) tx.set(ref, d);
  return res;
}

// =====================================================================================
// (9.34) RACHA DE VICTORIAS: partidas seguidas en las que cantas el bingo ganador (tú solo/a o empatado/a con otros:
// desde la 9.41.4, cantar solo la línea no la sube y la corta). Solo cuentan las partidas
// con 2 jugadores o más (jugando solo siempre se gana). Si juegas una partida así y no ganas nada, la racha vuelve a 0.
// Con racha N, los tickets del premio suben un 20 % por cada victoria seguida anterior (hasta +200 % con 11 o más) y,
// una vez por partida ganada, hay objetos extra: 3+ → 2 Caramelos Raros, 5+ → y una Master Ball, 10+ → y un Cristal Supremo.
// Se guarda en users/{uid}.bgr (solo el servidor): {n: racha, m: mejor racha, p: partidas tuyas sin resolver,
//   g: {partida: racha con la que se ganó}, b: partidas cuyo regalo extra ya se dio}
// =====================================================================================
const RACHA_MAX = 10;
const rachaMul = (n) => (n > 0 ? 1 + 0.2 * Math.min(RACHA_MAX, n - 1) : 1);
function rachaExtra(n) {
  const it = {};
  if (n >= 3) it.cand = 2;
  if (n >= 5) it.mb = 1;
  if (n >= 10) it.crys = 1;
  return it;
}
const idTxt = (x) => typeof x === "string" && /^[a-z]_[0-9]+(_[A-HJ-NP-Z2-9]{6})?$/.test(x);
const ronda = (id) => Number(String(id).split("_")[1]) || 0;
function rachaLimpia(x) {
  x = x && typeof x === "object" ? x : {};
  const g = {};
  const gk = Object.keys(x.g && typeof x.g === "object" ? x.g : {}).filter(idTxt).sort((a, b) => ronda(a) - ronda(b)).slice(-12);
  gk.forEach((k) => { g[k] = Math.max(0, Math.floor(Number(x.g[k]) || 0)); });
  return {n: Math.max(0, Math.floor(Number(x.n) || 0)), m: Math.max(0, Math.floor(Number(x.m) || 0)),
    p: (Array.isArray(x.p) ? x.p : []).filter(idTxt).slice(-16), g, b: (Array.isArray(x.b) ? x.b : []).filter(idTxt).slice(-12)};
}
function rachaGana(R, id) {
  if (R.g[id]) return;
  R.n += 1; R.m = Math.max(R.m, R.n); R.g[id] = R.n;
  R.p = R.p.filter((x) => x !== id);
}
function rachaPierde(R, id) { if (!R.g[id]) R.n = 0; R.p = R.p.filter((x) => x !== id); }
// ¿ha terminado ya esa partida? (bingo cantado y cerrado, o se acabó su tiempo)
function terminada(d, id, ahora) {
  const r = ronda(id);
  if (ahora >= (r + 1) * PER) return true;
  return !!(d && d.bn && bolaT(r, ahora) > d.bn.c + GR);
}
// envoltura: resuelve las partidas tuyas ya terminadas (en orden) antes de la jugada, y devuelve la racha
async function bingo(tx, db, uid, S, ac, ahora, prevDia, hoy, rnd, prevRacha) {
  const R = rachaLimpia(prevRacha);
  const docs = {};
  for (const id of R.p) { const sn = await tx.get(db.doc("bingo/" + id)); docs[id] = sn.exists ? sn.data() : null; }
  // (9.40) partidas que se quedaron con un solo jugador: se devuelven los cartones (salvo la de esta jugada, si es
  // justo «devolver»: de esa se encarga bingoOp). Todas las lecturas van antes que cualquier escritura.
  const cur = idOk(ac), dev = [];
  for (const id of R.p) {
    if (!sola(docs[id], ronda(id), ahora) || (cur && cur.id === id && ac.op === "devolver")) continue;
    const ps = await tx.get(db.doc("bingo/" + id + "/p/" + uid));
    const p = ps.exists ? ps.data() : null;
    if (p && Array.isArray(p.c) && p.c.length && !p.rf && SALAS[id[0]]) dev.push({id, p});
  }
  R.p.slice().sort((a, b) => ronda(a) - ronda(b)).forEach((id) => {
    const d = docs[id];
    if (sola(d, ronda(id), ahora)) { if (!(cur && cur.id === id && ac.op === "devolver")) R.p = R.p.filter((x) => x !== id); return; } // partidas de 1 jugador: no se juegan
    if (!terminada(d, id, ahora)) return;
    if (privada(id)) { R.p = R.p.filter((x) => x !== id); return; } // (9.48) sin racha en las privadas
    const gano = (x) => x && (x.w || []).includes(uid);
    if (gano(d.bn)) rachaGana(R, id); else rachaPierde(R, id); // (9.41.4) solo el bingo ganador (o el empate en él)
  });
  const k = await bingoOp(tx, db, uid, S, ac, ahora, prevDia, hoy, rnd, R);
  if (k.error) return k;
  if (dev.length) {
    k.out.dev = dev.map(({id, p}) => {
      tx.set(db.doc("bingo/" + id + "/p/" + uid), Object.assign({}, p, {rf: 1}));
      return {s: salaK(id), r: ronda(id), t: devuelve(S, id[0], p), n: p.c.length};
    });
  }
  k.out.racha = {n: R.n, m: R.m};
  k.racha = R;
  return k;
}

// (9.31) borra el chat temporal de partidas ya terminadas de esa sala (se llama al comprar cartones para otra)
async function limpiarChat(db, s, r, c) {
  if (!SALAS[s] || !(r > 2)) return 0;
  c = c && CODIGO.test(String(c)) ? "_" + c : "";
  let n = 0;
  for (const rr of [r - 2, r - 3]) {
    const sn = await db.collection("bingo/" + s + "_" + rr + c + "/ch").limit(200).get();
    if (sn.empty) continue;
    const b = db.batch();
    sn.docs.forEach((d) => { b.delete(d.ref); n++; });
    await b.commit();
  }
  return n;
}

module.exports = {bingo, limpiarChat, idOk, privada, salaK, CODIGO, sola, revelar, semilla, rachaMul, rachaExtra, rachaLimpia, sorpresa, PKB, bolas, cantadas, bolaT, carton, completa, bote, leer, SALAS, PER, LOB, CALL, POOL, MAXC, DIA, GR};
