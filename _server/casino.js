// =====================================================================================
// CASINO POKÉMON (9.20)
// Una sala recreativa SIN APUESTAS: cada día el servidor regala fichas (FICHAS) y cada partida gasta una. Nunca se
// pierde nada de la partida: cada jugada da siempre un premio (tickets según la producción del pueblo, objetos y
// Puntos del Casino); cuanto mejor sale, mejor premio. Los puntos se canjean en el Mostrador de premios.
// Todo lo decide aquí el servidor (con azar criptográfico) y va en el mismo guardado que la partida.
// Estado en users/{uid}.cas (solo lo escribe el servidor):
//   {d: día (Madrid), u: fichas gratis usadas hoy, x: fichas compradas sin usar (no caducan), p: puntos, n: partidas jugadas,
//    at: última jugada (ms), bj: mano del Veintiuno}
// (9.21) Además de las gratis se pueden comprar fichas con tickets, sin límite: cada una cuesta 2 minutos de producción
// (PRECIO), más de lo que devuelve de media en tickets (1,2-1,6 min), para que no sea una fábrica de tickets; lo que falta
// vuelve en objetos y Puntos del Casino. Se gastan primero las gratis.
// Juegos (ac = {k:"casino", op, …}):
//   · "ver": estado (no gasta nada)
//   · "slots": tragaperras de 3 rodillos
//   · "ruleta", t: tipo elegido (0-17): ruleta de los 18 tipos + la casilla Poké Ball
//   · "carrera", i: corredor elegido (0-5): carrera de 6 Pokémon con más o menos opciones de ganar
//   · "bj", m: "dar" | "pedir" | "plantarse" | "doblar": Veintiuno contra la crupier
//   · "canjear", id: premio del Mostrador
//   · "comprar", n: fichas (1, 5, 10, 25 o 50) a cambio de tickets
// =====================================================================================
const E = require("./economia");
const bingo = require("./bingo");

const FICHAS = 15, RAPIDO = 600, PRECIO = 2, COMPRA = [1, 5, 10, 25, 50];
// premio: m = minutos de producción del pueblo (como mínimo 3.000 tickets por minuto) · p = puntos · it = objetos
const base = (S) => Math.max(3000, E.tps(S) * 60);

// ---- tragaperras: Baya, Poké Ball, Super Ball, Ultra Ball, Caramelo Raro, Master Ball ----
const SL_W = [6, 5, 4, 3, 2, 1];
const SL_3 = [
  {m: 3, p: 8, it: {}}, {m: 5, p: 12, it: {pb: 5}}, {m: 8, p: 20, it: {sb: 5}},
  {m: 14, p: 32, it: {ub: 5}}, {m: 25, p: 55, it: {cand: 3}}, {m: 60, p: 150, it: {mb: 1}},
];
const SL_2 = {m: 1.5, p: 5, it: {}}, SL_0 = {m: 0.7, p: 3, it: {}};
function slPremio(r) {
  if (r[0] === r[1] && r[1] === r[2]) return Object.assign({k: "3"}, SL_3[r[0]]);
  if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) return Object.assign({k: "2"}, SL_2);
  return Object.assign({k: "0"}, SL_0);
}
function slRodillo(rnd) {
  let x = rnd() * 21;
  for (let i = 0; i < SL_W.length; i++) { if (x < SL_W[i]) return i; x -= SL_W[i]; }
  return 0;
}

// ---- ruleta de tipos: 18 tipos (0-17) y la casilla 18 = Poké Ball (comodín para todos) ----
// tríos de tipos (Normal 0, Fuego 1, Agua 2, Planta 3, Eléctrico 4, Hielo 5, Lucha 6, Veneno 7, Tierra 8, Volador 9,
// Psíquico 10, Bicho 11, Roca 12, Fantasma 13, Dragón 14, Siniestro 15, Acero 16, Hada 17)
const TRIOS = [[3, 1, 2], [9, 4, 5], [8, 12, 16], [11, 7, 0], [10, 13, 15], [14, 17, 6]];
const trio = (t) => TRIOS.findIndex((x) => x.includes(t));
const RU = {ex: {m: 10, p: 35, it: {}}, tr: {m: 2.5, p: 10, it: {}}, pb: {m: 4, p: 15, it: {sb: 3}}, no: {m: 0.6, p: 2, it: {}}};

// ---- carrera: probabilidad de ganar de cada corredor y su premio si gana; 2.º puesto y resto ----
const CR_P = [0.32, 0.24, 0.18, 0.13, 0.08, 0.05];
const CR_W = [{m: 2.2, p: 6}, {m: 3, p: 8}, {m: 4, p: 11}, {m: 5.5, p: 15}, {m: 8.5, p: 24}, {m: 13, p: 38}];
const CR_2 = {m: 1.2, p: 4, it: {}}, CR_0 = {m: 0.6, p: 2, it: {}};
function crOrden(rnd) {
  const L = [0, 1, 2, 3, 4, 5], o = [];
  while (L.length) {
    const tot = L.reduce((a, i) => a + CR_P[i], 0);
    let x = rnd() * tot, k = L.length - 1;
    for (let j = 0; j < L.length; j++) { if (x < CR_P[L[j]]) { k = j; break; } x -= CR_P[L[j]]; }
    o.push(L.splice(k, 1)[0]);
  }
  return o;
}

// ---- veintiuno: baraja de 52 cartas (0-51): valor = c % 13 + 1 (1 = as; 11-13 = figuras, valen 10) ----
const BJ = {bj: {m: 5, p: 18, it: {}}, gana: {m: 2.5, p: 9, it: {}}, empate: {m: 1.2, p: 4, it: {}}, pierde: {m: 0.6, p: 2, it: {}}};
function bjValor(L) {
  let s = 0, as = 0;
  for (const c of L) { const v = (c % 13) + 1; s += Math.min(10, v); if (v === 1) as = 1; }
  return as && s + 10 <= 21 ? s + 10 : s;
}
const bjNatural = (L) => L.length === 2 && bjValor(L) === 21;
function bjBaraja(rnd) {
  const L = [];
  for (let i = 0; i < 52; i++) L.push(i);
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  return L;
}
// lo que ve el jugador de la mano (la carta tapada de la crupier no sale hasta el final)
const bjVer = (h, fin) => ({p: h.p.slice(), d: fin ? h.d.slice() : [h.d[0]], x: h.x | 0, fin: !!fin});

// ---- Mostrador de premios ----
const MOSTRADOR = {
  ub10: {c: 40, it: {ub: 10}},
  cand3: {c: 60, it: {cand: 3}},
  ppmax: {c: 70, it: {ppmax: 1}},
  tshard: {c: 90, it: {tshard: 1}},
  crys: {c: 250, it: {crys: 1}},
  mb: {c: 400, it: {mb: 1}},
  pk: {c: 300, pk: {C: 0.2, R: 0.45, E: 0.3, L: 0.05}, sh: 0.05},
  pkl: {c: 1500, pk: {L: 1}, sh: 0.1},
};
function sorteaMon(t, rnd) {
  let x = rnd(), r = "L";
  for (const k of ["C", "R", "E", "L"]) { const q = t.pk[k] || 0; if (x < q) { r = k; break; } x -= q; }
  const L = bingo.PKB[r];
  return {mon: L[Math.floor(rnd() * L.length) % L.length], sh: rnd() < t.sh, rar: r};
}

function estado(prev, hoy) {
  const c = prev && typeof prev === "object" ? prev : {};
  const o = {d: hoy, u: c.d === hoy ? Math.max(0, c.u | 0) : 0, x: Math.max(0, Math.floor(E.num(c.x))), p: Math.max(0, Math.floor(E.num(c.p))), n: Math.max(0, Math.floor(E.num(c.n))), at: E.num(c.at)};
  if (c.bj && Array.isArray(c.bj.p) && Array.isArray(c.bj.d) && Array.isArray(c.bj.k)) o.bj = c.bj;
  return o;
}
const fichas = (c) => Math.max(0, FICHAS - c.u) + c.x;
// gasta una ficha: primero las gratis de hoy y después las compradas
const gastar = (c) => { if (c.u < FICHAS) c.u++; else c.x--; };
// precio de una ficha comprada (con el mismo multiplicador de premios que los premios, para que la proporción no cambie)
const precio = (S) => Math.round(base(S) * PRECIO * E.RMUL(S));
function dar(S, c, pr, mul) {
  mul = mul || 1;
  const t = Math.round(base(S) * pr.m * mul * E.RMUL(S)), p = Math.round(pr.p * mul), it = {};
  for (const k in pr.it || {}) it[k] = pr.it[k] * mul;
  S.t = E.num(S.t) + t;
  S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
  for (const k in it) S.bag[k] = E.num(S.bag[k]) + it[k];
  c.p += p;
  return {t, p, it};
}
function darMon(S, m) {
  S.owned = S.owned && typeof S.owned === "object" ? S.owned : {};
  S.owned[m.mon] = E.num(S.owned[m.mon]) + 1;
  if (m.sh) { S.shiny = S.shiny && typeof S.shiny === "object" ? S.shiny : {}; S.shiny[m.mon] = E.num(S.shiny[m.mon]) + 1; }
}
const info = (c) => ({d: c.d, f: fichas(c), fx: c.x, fmax: FICHAS, p: c.p, n: c.n, bj: c.bj ? bjVer(c.bj, false) : null});

// S: la partida (se modifica) · ac: la jugada · prevCas: users/{uid}.cas · hoy: AAAA-MM-DD (Madrid)
function casino(S, ac, ahora, prevCas, hoy, rnd) {
  rnd = rnd || Math.random;
  const op = String((ac && ac.op) || "");
  const c = estado(prevCas, hoy);
  if (op === "ver") return {out: Object.assign({op, precio: precio(S)}, info(c)), cas: c};
  if (op === "comprar") {
    const n = Math.floor(Number(ac.n));
    if (!COMPRA.includes(n)) return {error: "casino-op"};
    const coste = precio(S) * n;
    if (!(E.num(S.t) + 1e-6 >= coste)) return {error: "saldo"};
    S.t = E.num(S.t) - coste;
    c.x += n;
    return {out: Object.assign({op, q: n, coste, precio: precio(S)}, info(c)), cas: c};
  }
  if (op === "canjear") {
    const id = String(ac.id || ""), m = MOSTRADOR[id];
    if (!m) return {error: "casino-premio"};
    if (c.p < m.c) return {error: "casino-puntos"};
    c.p -= m.c;
    const out = {op, id, c: m.c, it: {}};
    if (m.it) {
      S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
      for (const k in m.it) { S.bag[k] = E.num(S.bag[k]) + m.it[k]; out.it[k] = m.it[k]; }
    }
    if (m.pk) { const x = sorteaMon(m, rnd); darMon(S, x); Object.assign(out, x); }
    return {out: Object.assign(out, info(c)), cas: c};
  }
  if (!["slots", "ruleta", "carrera", "bj"].includes(op)) return {error: "casino-op"};
  const rapido = ahora - c.at < RAPIDO && ahora >= c.at;

  if (op === "bj") {
    const m = String(ac.m || "");
    if (m === "dar") {
      if (c.bj) return {out: Object.assign({op, m, ya: 1}, info(c)), cas: c};
      if (fichas(c) < 1) return {error: "casino-fichas"};
      if (rapido) return {error: "casino-rapido"};
      gastar(c); c.n++; c.at = ahora;
      const k = bjBaraja(rnd), h = {k: k.slice(4), p: [k[0], k[2]], d: [k[1], k[3]], x: 0};
      if (bjNatural(h.p) || bjNatural(h.d)) return bjFin(S, c, h, op, m);
      c.bj = h;
      return {out: Object.assign({op, m, mano: bjVer(h, false)}, info(c)), cas: c};
    }
    const h = c.bj;
    if (!h) return {error: "casino-sin-mano"};
    c.at = ahora;
    if (m === "pedir") {
      h.p.push(h.k.shift());
      if (bjValor(h.p) >= 21) return bjFin(S, c, h, op, m);
      return {out: Object.assign({op, m, mano: bjVer(h, false)}, info(c)), cas: c};
    }
    if (m === "doblar") {
      if (h.p.length !== 2 || h.x) return {error: "casino-doblar"};
      if (fichas(c) < 1) return {error: "casino-fichas"};
      gastar(c); h.x = 1; h.p.push(h.k.shift());
      return bjFin(S, c, h, op, m);
    }
    if (m === "plantarse") return bjFin(S, c, h, op, m);
    return {error: "casino-op"};
  }

  if (fichas(c) < 1) return {error: "casino-fichas"};
  if (rapido) return {error: "casino-rapido"};
  if (op === "ruleta" && !(Math.floor(Number(ac.t)) >= 0 && Math.floor(Number(ac.t)) <= 17)) return {error: "casino-op"};
  if (op === "carrera" && !(Math.floor(Number(ac.i)) >= 0 && Math.floor(Number(ac.i)) <= 5)) return {error: "casino-op"};
  gastar(c); c.n++; c.at = ahora;
  if (op === "slots") {
    const r = [slRodillo(rnd), slRodillo(rnd), slRodillo(rnd)], pr = slPremio(r);
    return {out: Object.assign({op, r, k: pr.k, premio: dar(S, c, pr)}, info(c)), cas: c};
  }
  if (op === "ruleta") {
    const t = Math.floor(Number(ac.t));
    const w = Math.floor(rnd() * 19) % 19;
    const k = w === t ? "ex" : w === 18 ? "pb" : trio(w) === trio(t) ? "tr" : "no";
    return {out: Object.assign({op, t, w, k, premio: dar(S, c, RU[k])}, info(c)), cas: c};
  }
  // carrera
  const i = Math.floor(Number(ac.i));
  const o = crOrden(rnd), pos = o.indexOf(i);
  const pr = pos === 0 ? Object.assign({it: {}}, CR_W[i]) : pos === 1 ? CR_2 : CR_0;
  return {out: Object.assign({op, i, o, pos, premio: dar(S, c, pr)}, info(c)), cas: c};
}

// fin de la mano del Veintiuno: juega la crupier (pide hasta 17) y paga
function bjFin(S, c, h, op, m) {
  const vp = bjValor(h.p), natP = bjNatural(h.p), natD = bjNatural(h.d);
  if (vp <= 21 && !natP && !natD) while (bjValor(h.d) < 17) h.d.push(h.k.shift());
  const vd = bjValor(h.d);
  let k;
  if (natP && !natD) k = "bj";
  else if (natP && natD) k = "empate";
  else if (natD) k = "pierde";
  else if (vp > 21) k = "pierde";
  else if (vd > 21 || vp > vd) k = "gana";
  else if (vp === vd) k = "empate";
  else k = "pierde";
  // doblando, la victoria vale el doble (la ficha extra ya está gastada)
  const premio = dar(S, c, BJ[k], h.x && k === "gana" ? 2 : 1);
  delete c.bj;
  return {out: Object.assign({op, m, k, mano: bjVer(h, true), vp, vd, premio}, info(c)), cas: c};
}

module.exports = {casino, estado, FICHAS, PRECIO, COMPRA, MOSTRADOR, SL_W, SL_3, SL_2, SL_0, slPremio, TRIOS, RU, CR_P, CR_W, CR_2, CR_0, crOrden, BJ, bjValor, bjNatural};
