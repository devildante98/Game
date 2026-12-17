// =====================================================================================
// SUPERVIVENCIA DE 50 ENTRENADORES (9.52): un «battle royale» en directo, por rondas, decidido por el servidor.
// · Hay partidas a horas fijas (hora de Madrid). Media hora antes se abre la inscripción, que cuesta tickets.
//   Los huecos que no ocupan jugadores los llenan bots (🤖), así siempre sois 50.
// · Todos empiezan con 1 Pokémon al azar a nivel 50 en un mapa de 11×11 zonas. Cada ronda (25 s) eliges qué hacer:
//   moverte a una zona vecina, explorar (Pokémon salvajes para tu equipo, pociones…), curarte o esconderte.
//   Si acabas en la misma zona que otro entrenador, os toca combatir (por turnos, con tiempo para elegir; si no
//   eliges, se elige solo). Quien pierde queda eliminado.
// · La tormenta va cerrando el mapa hacia el centro: estar fuera hace daño cada ronda.
// · Gana el último en pie. Premios para los 10 primeros, por cada eliminación, y corona en el chat para el ganador.
// Documentos:
//   br/{g}            público: estado de la partida (ronda, tormenta, radar de cuántos hay en cada zona, sucesos)
//   brx/{g}           solo el servidor: todos los entrenadores (también los bots) con su equipo y su posición
//   br/{g}/p/{uid}    lo tuyo (lo lee solo su dueño) · br/{g}/a/{uid} tu acción de la ronda (la escribe el juego)
//   br/{g}/j/{uid}    tu inscripción · bru/{uid} tu última partida (para cobrar el premio)
//   br/{g}/b/{bid}    lo que ven los dos de un combate · brb/{g}~{bid} el combate entero (solo el servidor)
// =====================================================================================
const crypto = require("crypto");
const M = require("./motor");
const E = require("./economia");

const HORAS = [13, 17, 20, 22];
const LOBBY = 30 * 60000, NMAX = 50, W = 11, RD = 25000, TD = 15000, TMAX = 14, RMAX = 30, HIDE = 2;
const BIO = [["grass", "🌿"], ["water", "💧"], ["fire", "🔥"], ["ice", "❄️"], ["ground", "🏜️"], ["ghost", "👻"], ["electric", "⚡"], ["psychic", "🔮"], ["dragon", "🐉"]];
const D8 = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const BOTS = ["Lucía", "Mateo", "Sofía", "Hugo", "Martina", "Leo", "Valeria", "Daniel", "Paula", "Álvaro", "Carla", "Pablo", "Irene", "Marcos", "Noa",
  "Adrián", "Elena", "Iker", "Julia", "Bruno", "Alba", "Diego", "Sara", "Mario", "Vega", "Nico", "Lola", "Unai", "Aitana", "Gael", "Nerea", "Izan",
  "Candela", "Rubén", "Olivia", "Thiago", "Claudia", "Óscar", "Ainhoa", "Jorge", "Mía", "Raúl", "Abril", "Sergio", "Emma", "Iván", "Celia", "Marta",
  "Héctor", "Lara", "Telmo", "Jimena", "Rocío", "Saúl"];

// ---------- horas de Madrid ----------
const FMT = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
function pared(t) { const o = {}; for (const p of FMT.formatToParts(new Date(t))) o[p.type] = p.value; return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute); }
function madrid(y, m, d, h) { const u = Date.UTC(y, m - 1, d, h); let g = u; for (let i = 0; i < 3; i++) g = u - (pared(g) - g); return g; }
const dos = (n) => String(n).padStart(2, "0");
// partidas de hoy y de mañana: [{g, t0}]
function partidas(ahora) {
  const out = [];
  for (const dd of [0, 1]) {
    const w = new Date(pared(ahora) + dd * 864e5), y = w.getUTCFullYear(), m = w.getUTCMonth() + 1, d = w.getUTCDate();
    for (const h of HORAS) out.push({g: y + "-" + dos(m) + "-" + dos(d) + "-" + dos(h), t0: madrid(y, m, d, h)});
  }
  return out;
}
function inicio(g) { const m = /^(\d{4})-(\d{2})-(\d{2})-(\d{2})$/.exec(String(g || "")); if (!m || !HORAS.includes(+m[4])) return 0; return madrid(+m[1], +m[2], +m[3], +m[4]); }

// ---------- Pokémon ----------
const rar = (n) => (M.D.P[n] ? M.D.P[n][1] : "C");
const ataca = (n) => !!M.D.P[n] && M.D.P[n][4].some((id) => M.D.M[id] && M.D.M[id][6]);
let POOL = null;
function pools() {
  if (POOL) return POOL;
  const F = M.D.F.filter((n) => M.D.P[n] && ataca(n));
  POOL = {ini: F.filter((n) => ["R", "E"].includes(rar(n))), bio: {}};
  for (const [ty] of BIO) { const L = F.filter((n) => M.D.P[n][0].includes(ty)), o = {}; for (const r of ["C", "R", "E", "L"]) o[r] = L.filter((n) => rar(n) === r || (r === "L" && rar(n) === "M")); POOL.bio[ty] = o; }
  return POOL;
}
const elige = (L, r) => L[Math.floor(r() * L.length)];
function salvaje(ty, r) {
  const P = pools().bio[ty], x = r(), R = x < 0.35 ? "C" : x < 0.75 ? "R" : x < 0.96 ? "E" : "L";
  const L = P[R].length ? P[R] : P.R.length ? P.R : pools().ini;
  return elige(L, r);
}
const pc = (p) => { const v = p.tm.filter((x) => x.hp > 0); return v.length ? v.reduce((a, x) => a + x.hp / x.mx, 0) / p.tm.length : 0; };
const vivo = (p) => p.tm.some((x) => x.hp > 0);
const cura = (p, f, sts) => { for (const x of p.tm) if (x.hp > 0) { x.hp = Math.min(x.mx, x.hp + Math.round(x.mx * f)); if (sts) { x.sts = ""; x.slp = 0; x.tox = 0; } } };

// ---------- tormenta ----------
const KMAX = (W - 1) / 2; // con este anillo solo queda segura la zona del centro; uno más y no queda ninguna
const anillo = (r) => (r >= RMAX ? KMAX + 1 : r < 5 ? 0 : Math.min(KMAX, Math.floor((r - 5) / 4) + 1));
const fuera = (x, y, k) => k > KMAX || x < k || y < k || x > W - 1 - k || y > W - 1 - k;
const proxCierre = (r) => { for (let q = r + 1; q <= RMAX; q++) if (anillo(q) !== anillo(r)) return q; return 0; };

// mapa de biomas: 9 semillas y cada zona va con la más cercana
function biomas(r) {
  const S = BIO.map((b, i) => ({i, x: r() * W, y: r() * W}));
  let s = "";
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let b = 0, bd = 1e9; for (const q of S) { const d = (q.x - x - 0.5) ** 2 + (q.y - y - 0.5) ** 2; if (d < bd) { bd = d; b = q.i; } } s += b; }
  return s;
}

// ---------- precios y premios ----------
const coste = (S) => Math.round(Math.max(20000, E.tps(S || {}) * 900));
function premio(pl, k, S, c) {
  const tps = E.tps(S || {}), h = [0, 4, 2, 1.5][pl] || (pl <= 10 ? 0.6 : 0), base = [0, 400000, 200000, 150000][pl] || 60000;
  let t = pl >= 1 && pl <= 10 ? Math.max(base, tps * 3600 * h) : 0;
  t += Math.max(0, k) * Math.max(5000, tps * 120);
  t = Math.round(t * E.RMUL(S || {}));
  if (pl >= 11 && pl <= 25) t += Math.round(c || 0); // del 11.º al 25.º se devuelve la entrada
  const it = pl === 1 ? {mb: 1, cand: 5} : pl === 2 ? {cand: 3} : pl === 3 ? {cand: 2} : pl >= 4 && pl <= 10 ? {cand: 1} : {};
  return {t, it};
}

// ---------- combates ----------
const rnd32 = () => crypto.randomBytes(4).readUInt32LE(0);
const limpio = (x) => { const o = JSON.parse(JSON.stringify(x)); delete o.fd; return o; };
function nuevoCombate(X, a, b, ahora) {
  const A = X.P[a], B = X.P[b], ia = [], ib = [];
  const tA = A.tm.map((x, k) => (x.hp > 0 ? (ia.push(k), limpio(x)) : null)).filter(Boolean);
  const tB = B.tm.map((x, k) => (x.hp > 0 ? (ib.push(k), limpio(x)) : null)).filter(Boolean);
  return {id: [a, b], n: [A.n, B.n], bo: [A.b ? 1 : 0, B.b ? 1 : 0], ix: [ia, ib], E: M.nuevo(tA, tB), c: {}, ev: [], seed: rnd32(), dl: ahora + TD + 4000, at: ahora};
}
// quién tiene que elegir en este turno (si alguien tiene que sacar otro Pokémon, solo ese)
const tocan = (Eb) => (Eb.s.some((s) => s.need) ? [0, 1].filter((i) => Eb.s[i].need) : [0, 1]);
// resuelve un turno: lo que hayan elegido los jugadores y, para los bots o quien no ha elegido a tiempo, se elige solo
function resolverTurno(B, ahora) {
  const Eb = B.E;
  if (Eb.over >= 0) return;
  const r = M.rngS(M.hashS(B.seed + ":" + Eb.turn + ":" + (Eb.s[0].need ? 1 : 0) + (Eb.s[1].need ? 1 : 0)));
  const acts = {}, auto = [];
  for (const i of [0, 1]) {
    const c = B.c[i];
    if (c && M.valida(Eb, i, c)) acts[i] = c;
    else { acts[i] = M.ia(Eb, i, r, B.bo[i] ? 0.75 : 0.6); if (!B.bo[i] && tocan(Eb).includes(i)) auto.push(i); }
  }
  const ev = auto.map((i) => ({k: "timeout", s: i})).concat(M.turno(Eb, acts, r));
  // si después solo un bot tiene que sacar otro Pokémon, lo saca ya
  if (Eb.over < 0) { const t = tocan(Eb); if (t.length === 1 && B.bo[t[0]]) ev.push(...M.turno(Eb, {[t[0]]: M.ia(Eb, t[0], r, 0.75), [1 - t[0]]: "x"}, r)); }
  if (Eb.over < 0 && Eb.turn > TMAX) { M.desempate(Eb); ev.push({k: "over", w: Eb.over, des: 1}); }
  if (Eb.over === 2) Eb.over = r() < 0.5 ? 0 : 1; // los dos debilitados a la vez: aquí alguien tiene que seguir
  B.ev = ev; B.c = {}; B.dl = ahora + TD;
}
// avanza lo que toque: turnos ya listos (todos han elegido) o con el tiempo acabado
function avanzaCombate(B, ahora) {
  let n = 0;
  while (B.E.over < 0 && n < 40) {
    const t = tocan(B.E), listos = t.every((i) => B.bo[i] || B.c[i]);
    if (!listos && ahora < B.dl) break;
    resolverTurno(B, Math.max(ahora, B.dl)); n++;
    if (ahora < B.dl && !tocan(B.E).every((i) => B.bo[i])) break;
  }
  return n;
}
const giro = (e, i) => { if (i !== 1) return e; const o = Object.assign({}, e); if (o.s != null) o.s = 1 - o.s; if (o.tg != null) o.tg = 1 - o.tg; if (o.w != null && o.w < 2) o.w = 1 - o.w; return o; };
function vistaB(B, i) {
  const Eb = B.E, j = 1 - i;
  const sd = (q) => ({a: Eb.s[q].a, need: Eb.s[q].need, t: Eb.s[q].t.map((x) => ({n: x.n, l: x.l, hp: x.hp, mx: x.mx, sts: x.sts, m: x.m.map((id, k) => [id, M.D.M[id][0], M.D.M[id][1], x.pp[k], M.D.M[id][4], M.D.M[id][2], M.D.M[id][6]])})), st: Eb.s[q].v.st});
  const over = Eb.over < 0 ? -1 : Eb.over === i ? 0 : 1, t = tocan(Eb);
  return {s: [sd(i), sd(j)], turn: Eb.turn, over, ev: (B.ev || []).map((e) => giro(e, i)), op: t.includes(i) ? M.opciones(Eb, i) : [],
    esp: over < 0 && (!t.includes(i) || !!B.c[i]) ? 1 : 0, dfn: B.n[j], bot: B.bo[j], dl: B.dl};
}

// ---------- lo público y lo de cada uno ----------
function publico(G, X) {
  const heat = new Array(W * W).fill(0), vivos = [];
  for (const id of X.ord) { const p = X.P[id]; if (!p.al) continue; vivos.push(p); if (!p.h) heat[p.y * W + p.x]++; }
  G.N = vivos.length; G.heat = heat;
  G.top = X.ord.map((id) => X.P[id]).filter((p) => p.k > 0).sort((a, b) => b.k - a.k || b.al - a.al).slice(0, 5).map((p) => ({n: p.n, b: p.b ? 1 : 0, k: p.k, al: p.al ? 1 : 0}));
  G.k = anillo(G.r); G.nx = proxCierre(G.r);
}
function mio(X, id, G) {
  const p = X.P[id];
  return {x: p.x, y: p.y, tm: p.tm.map((x) => ({n: x.n, hp: x.hp, mx: x.mx, sts: x.sts || ""})), po: p.po, rv: p.rv, et: p.et, hd: p.hd, h: p.h ? 1 : 0,
    al: p.al ? 1 : 0, pl: p.pl || 0, k: p.k, bt: p.bt || "", bs: p.bs || 0, msg: p.msg || [], r: G.r, st: G.st};
}
const apunta = (G, t) => { G.log = (G.log || []).concat([{r: G.r, t}]).slice(-14); };
const nom = (p) => (p.b ? "🤖 " : "") + p.n;

// elimina a un entrenador (su puesto es el número de los que quedaban vivos)
function elimina(X, id) { const p = X.P[id]; if (!p.al) return; const vivos = X.ord.filter((q) => X.P[q].al).length; p.al = 0; p.pl = vivos; p.bt = ""; }

// acción de un bot
function accionBot(X, G, p, r) {
  const k = anillo(G.r + 1), pcs = pc(p);
  const haciaCentro = () => { const c = (W - 1) / 2; let best = -1, bd = 1e9; D8.forEach(([dx, dy], i) => { const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= W || y >= W) return; const d = Math.abs(x - c) + Math.abs(y - c) + r() * 0.5; if (d < bd) { bd = d; best = i; } }); return best >= 0 ? "m" + best : "qu"; };
  if (fuera(p.x, p.y, k)) return haciaCentro();
  if (pcs < 0.35 && p.hd > 0 && r() < 0.3) return "es";
  if (pcs < 0.5 && (p.po > 0 || r() < 0.5)) return "cu";
  if (p.tm.some((x) => x.hp <= 0) && p.rv > 0) return "cu";
  if (p.tm.length < 3 && r() < 0.65) return "ex";
  const x = r();
  if (x < 0.4) return "ex";
  if (x < 0.75) return haciaCentro();
  const i = Math.floor(r() * 8), [dx, dy] = D8[i], nx = p.x + dx, ny = p.y + dy;
  return nx >= 0 && ny >= 0 && nx < W && ny < W && !fuera(nx, ny, k) ? "m" + i : "qu";
}

// ---------- crear la partida ----------
function crear(g, t0, ahora, ins) {
  const seed = rnd32(), r = M.rngS(seed), X = {P: {}, ord: [], B: [], seed}, bio = biomas(r);
  const humanos = ins.slice(0, NMAX), nb = NMAX - humanos.length, usados = new Set(), libres = new Set();
  const pon = (id, n, b) => {
    let c; do { c = Math.floor(r() * W * W); } while (libres.has(c) && libres.size < W * W); libres.add(c);
    const p = {n, b: b ? 1 : 0, x: c % W, y: Math.floor(c / W), tm: [M.mon(elige(pools().ini, r), 50)], po: 1, rv: 0, et: 0, hd: HIDE, al: 1, pl: 0, k: 0, bt: "", h: 0, msg: []};
    p.msg = ["¡Empieza la partida! Te ha tocado " + p.tm[0].n + "."];
    X.P[id] = p; X.ord.push(id);
  };
  for (const h of humanos) pon(h.u, String(h.n || "Entrenador").slice(0, 20), 0);
  for (let i = 0; i < nb; i++) { let n; do { n = elige(BOTS, r); } while (usados.has(n) && usados.size < BOTS.length); usados.add(n); pon("bot" + dos(i), n, 1); }
  const G = {st: "run", t0, r: 1, dl: Math.max(t0, ahora) + RD + 5000, bio, H: humanos.length, log: [], nj: humanos.length};
  apunta(G, "¡Empieza la Supervivencia! " + humanos.length + " entrenador" + (humanos.length === 1 ? "" : "es") + " y " + nb + " bots.");
  publico(G, X);
  return {G, X};
}

// ---------- una ronda ----------
function ronda(G, X, acts, combates, ahora, nuevos) {
  const r = M.rngS(M.hashS(X.seed + ":ronda:" + G.r));
  for (const id of X.ord) { X.P[id].msg = []; X.P[id].h = 0; }
  // 1) combates terminados: el que pierde queda fuera y el que gana vuelve con cómo hayan quedado sus Pokémon
  X.B = X.B.filter((bid) => {
    const B = combates[bid]; if (!B) return false;
    avanzaCombate(B, ahora);
    if (B.E.over < 0) return true;
    const w = B.E.over, l = 1 - w;
    for (const s of [0, 1]) { const p = X.P[B.id[s]]; B.ix[s].forEach((k, q) => { const y = limpio(B.E.s[s].t[q]); p.tm[k] = Object.assign(p.tm[k], {hp: y.hp, pp: y.pp, sts: y.sts, slp: y.slp || 0, tox: y.tox || 0}); }); p.bt = ""; }
    const W_ = X.P[B.id[w]], L_ = X.P[B.id[l]];
    if (!vivo(W_)) W_.tm[0].hp = 1;
    W_.k++; elimina(X, B.id[l]);
    W_.msg.push("¡Has ganado el combate contra " + nom(L_) + "!"); L_.msg.push("Has caído contra " + nom(W_) + ". Has quedado " + L_.pl + ".º.");
    apunta(G, "⚔️ " + nom(W_) + " ha eliminado a " + nom(L_) + ".");
    return false;
  });
  // 2) lo que hace cada uno
  const k = anillo(G.r);
  for (const id of X.ord) {
    const p = X.P[id]; if (!p.al || p.bt) continue;
    let a = p.b ? accionBot(X, G, p, r) : acts[id] || "qu";
    if (a === "es" && p.hd <= 0) a = "qu";
    if (/^m[0-7]$/.test(a)) {
      const [dx, dy] = D8[+a[1]], x = p.x + dx, y = p.y + dy;
      if (x >= 0 && y >= 0 && x < W && y < W) { p.x = x; p.y = y; } else a = "qu";
    }
    if (a === "ex") {
      const x = r(), ty = BIO[+G.bio[p.y * W + p.x]][0];
      if (x < 0.4 && p.tm.length < 3) { const n = salvaje(ty, r), m = M.mon(n, 50); p.tm.push(m); p.msg.push("¡Un " + n + " salvaje se une a tu equipo!"); }
      else if (x < 0.7) { p.po++; p.msg.push("Has encontrado una Poción."); }
      else if (x < 0.8) { p.rv++; p.msg.push("Has encontrado un Revivir."); }
      else if (x < 0.9) { p.tm.forEach((m) => { m.pp = m.m.map((id) => M.D.M[id][4]); }); p.msg.push("Has encontrado un Éter: tus Pokémon recuperan los PP."); }
      else p.msg.push("No has encontrado nada.");
    } else if (a === "cu") {
      const ko = p.tm.find((x) => x.hp <= 0);
      if (ko && p.rv > 0) { p.rv--; ko.hp = Math.round(ko.mx / 2); ko.sts = ""; p.msg.push("Usas un Revivir: " + ko.n + " vuelve con la mitad de sus PS."); }
      else if (p.po > 0) { p.po--; cura(p, 0.6, true); p.msg.push("Usas una Poción: tu equipo recupera PS."); }
      else { cura(p, 0.25, true); p.msg.push("Descansas y tu equipo recupera algo de PS."); }
    } else if (a === "es") { p.hd--; p.h = 1; p.msg.push("Te escondes: esta ronda nadie te encuentra."); }
    else if (a === "qu") { cura(p, 0.1, false); }
  }
  // 3) la tormenta
  const daño = 0.15 + 0.05 * Math.min(k, KMAX + 1), victimas = [];
  for (const id of X.ord) {
    const p = X.P[id]; if (!p.al || p.bt || !fuera(p.x, p.y, k)) continue;
    const antes = pc(p);
    for (const x of p.tm) if (x.hp > 0) x.hp = Math.max(0, x.hp - Math.round(x.mx * daño));
    p.msg.push("🌪️ La tormenta te hace daño. ¡Ve hacia el centro!");
    if (!vivo(p)) victimas.push([id, antes]);
  }
  if (victimas.length) {
    const vivos = X.ord.filter((id) => X.P[id].al).length;
    // si la tormenta se llevara a todos los que quedan, aguanta el que estaba más entero
    if (vivos === victimas.length && !X.B.length) { victimas.sort((a, b) => b[1] - a[1]); const s = X.P[victimas.shift()[0]]; const m = s.tm.find((x) => x.mx); m.hp = 1; }
    victimas.sort((a, b) => a[1] - b[1]);
    for (const [id] of victimas) { const p = X.P[id]; elimina(X, id); p.msg.push("La tormenta te ha dejado sin Pokémon. Has quedado " + p.pl + ".º."); apunta(G, "🌪️ " + nom(p) + " ha caído en la tormenta."); }
  }
  // 4) encuentros: los que coinciden en una zona combaten (los escondidos no)
  const zonas = {};
  for (const id of X.ord) { const p = X.P[id]; if (!p.al || p.bt || p.h) continue; (zonas[p.y * W + p.x] = zonas[p.y * W + p.x] || []).push(id); }
  for (const z in zonas) {
    const L = zonas[z]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    for (let i = 0; i + 1 < L.length; i += 2) {
      const a = L[i], b = L[i + 1], A = X.P[a], B_ = X.P[b], C = nuevoCombate(X, a, b, ahora);
      if (A.b && B_.b) {
        // bot contra bot: se resuelve al momento
        const rb = M.rngS(C.seed); M.auto(C.E, rb, TMAX, 0.75); if (C.E.over === 2) C.E.over = rb() < 0.5 ? 0 : 1;
        const w = C.E.over, l = 1 - w;
        for (const s of [0, 1]) { const p = X.P[C.id[s]]; C.ix[s].forEach((kk, q) => { const y = limpio(C.E.s[s].t[q]); p.tm[kk] = Object.assign(p.tm[kk], {hp: y.hp, pp: y.pp, sts: y.sts}); }); }
        const Wn = X.P[C.id[w]]; if (!vivo(Wn)) Wn.tm[0].hp = 1;
        Wn.k++; elimina(X, C.id[l]); apunta(G, "⚔️ " + nom(Wn) + " ha eliminado a " + nom(X.P[C.id[l]]) + ".");
        continue;
      }
      const bid = G.r + "-" + a.slice(0, 8) + "-" + b.slice(0, 8);
      A.bt = bid; B_.bt = bid; A.bs = 0; B_.bs = 1;
      A.msg.push("¡Te has encontrado con " + nom(B_) + "! ¡A combatir!"); B_.msg.push("¡Te has encontrado con " + nom(A) + "! ¡A combatir!");
      X.B.push(bid); combates[bid] = C; nuevos.push(bid);
    }
  }
  // 5) ¿queda solo uno?
  const vivos = X.ord.filter((id) => X.P[id].al);
  if (vivos.length <= 1 && !X.B.length) {
    G.st = "fin"; G.fin = ahora;
    if (vivos.length) { const p = X.P[vivos[0]]; p.pl = 1; p.msg.push("👑 ¡Eres el último en pie! ¡Has ganado la Supervivencia!"); G.win = {n: p.n, b: p.b ? 1 : 0, k: p.k}; apunta(G, "👑 ¡" + nom(p) + " gana la Supervivencia!"); }
    G.pod = X.ord.map((id) => X.P[id]).filter((p) => p.pl > 0 && p.pl <= 10).sort((a, b) => a.pl - b.pl).map((p) => ({n: p.n, b: p.b ? 1 : 0, k: p.k, pl: p.pl}));
  } else {
    const k2 = anillo(G.r + 1); if (k2 !== k) apunta(G, k2 > KMAX ? "🌪️ ¡La tormenta lo cubre todo! Aguanta lo que puedas." : "🌪️ ¡La tormenta se cierra! Zona segura: " + (W - 2 * k2) + "×" + (W - 2 * k2) + ".");
    G.r++; G.dl += RD;
  }
  publico(G, X);
}

// ---------- operaciones (las llama juego) ----------
// avanzar: empieza la partida cuando toca y resuelve las rondas cuyo tiempo ya ha pasado
async function avanzar(db, g, ahora) {
  const t0 = inicio(g); if (!t0) return {ok: false, why: "br-partida"};
  if (ahora < t0) return {ok: true, st: "lobby"};
  return db.runTransaction(async (tx) => {
    const gref = db.doc("br/" + g), xref = db.doc("brx/" + g);
    const gs = await tx.get(gref); let G = gs.exists ? gs.data() : null;
    if (!G) return {ok: true, st: "vacia"};
    if (G.st === "fin") return {ok: true, st: "fin"};
    const nuevos = [], combates = {};
    let X;
    const humanos = [];
    if (G.st === "lobby") {
      const q = await tx.get(db.collection("br/" + g + "/j"));
      q.docs.forEach((d) => humanos.push(Object.assign({u: d.id}, d.data())));
      humanos.sort((a, b) => (a.at || 0) - (b.at || 0));
      if (!humanos.length) { tx.set(gref, {st: "vacia"}, {merge: true}); return {ok: true, st: "vacia"}; }
      const c = crear(g, t0, ahora, humanos); G = Object.assign({}, G, c.G); X = c.X;
    } else {
      if (ahora < G.dl) return {ok: true, st: G.st, r: G.r};
      const xs = await tx.get(xref); X = xs.data();
      const refs = X.B.map((bid) => db.doc("brb/" + g + "~" + bid));
      const [as, ...bs] = await Promise.all([tx.get(db.collection("br/" + g + "/a")), ...refs.map((rf) => tx.get(rf))]);
      const acts = {}; as.docs.forEach((d) => { const v = d.data(); if (v && v.r === G.r && typeof v.a === "string") acts[d.id] = v.a.slice(0, 4); });
      X.B.forEach((bid, i) => { if (bs[i].exists) combates[bid] = bs[i].data(); });
      const antes = new Set(X.B);
      let n = 0;
      while (G.st === "run" && ahora >= G.dl && n < RMAX + 10) { ronda(G, X, n === 0 ? acts : {}, combates, ahora, nuevos); n++; }
      // combates que siguen o han terminado: se guardan
      for (const bid of antes) if (!nuevos.includes(bid) && combates[bid]) nuevos.push(bid);
    }
    // escribir
    tx.set(gref, G); tx.set(xref, X);
    for (const bid of nuevos) { const B = combates[bid]; if (!B) continue; tx.set(db.doc("brb/" + g + "~" + bid), B); tx.set(db.doc("br/" + g + "/b/" + bid), {u: B.id.filter((_, i) => !B.bo[i]), id: B.id, V: [vistaB(B, 0), vistaB(B, 1)], over: B.E.over, dl: B.dl}); }
    for (const id of X.ord) if (!X.P[id].b) tx.set(db.doc("br/" + g + "/p/" + id), mio(X, id, G));
    return {ok: true, st: G.st, r: G.r};
  });
}

// turno de combate: tu elección (o «ff» para rendirte); si ya han elegido todos, se resuelve
async function turno(db, uid, g, bid, a, ahora) {
  const bref = db.doc("brb/" + g + "~" + String(bid || "").slice(0, 60)), vref = db.doc("br/" + g + "/b/" + String(bid || "").slice(0, 60));
  return db.runTransaction(async (tx) => {
    const bs = await tx.get(bref); if (!bs.exists) return {ok: false, why: "br-sin-combate"};
    const B = bs.data(), i = B.id.indexOf(uid); if (i < 0 || B.bo[i]) return {ok: false, why: "br-sin-combate"};
    if (B.E.over < 0) {
      a = String(a || "");
      if (a === "ff") { B.E.over = 1 - i; B.ev = [{k: "ff", s: i}, {k: "over", w: 1 - i}]; }
      else if (a) { if (!tocan(B.E).includes(i) || !M.valida(B.E, i, a)) return {ok: false, why: "br-accion", b: vistaB(B, i)}; B.c[i] = a; }
      avanzaCombate(B, ahora);
      tx.set(bref, B); tx.set(vref, {u: B.id.filter((_, k) => !B.bo[k]), id: B.id, V: [vistaB(B, 0), vistaB(B, 1)], over: B.E.over, dl: B.dl});
    }
    return {ok: true, b: vistaB(B, i)};
  });
}

// lo que ve el panel: próximas partidas, lo que cuesta entrar y tu última partida
async function ver(db, uid, ahora) {
  const L = partidas(ahora).filter((p) => p.t0 + 40 * 60000 > ahora).slice(0, 4);
  const [us, ss, ...gs] = await Promise.all([db.doc("bru/" + uid).get(), db.doc("users/" + uid).get(), ...L.map((p) => db.doc("br/" + p.g).get())]);
  let S = null; try { S = ss.exists ? JSON.parse(ss.data().data) : null; } catch (e) { S = null; }
  return {ok: true, now: ahora, coste: coste(S), lobby: LOBBY, rd: RD, td: TD, n: NMAX,
    L: L.map((p, i) => { const G = gs[i].exists ? gs[i].data() : null; return {g: p.g, t0: p.t0, st: G ? G.st : "", nj: G ? G.nj || 0 : 0}; }),
    u: us.exists ? us.data() : null};
}

async function op(db, uid, a, ahora) {
  const o = String(a.op || ""), g = String(a.g || "").slice(0, 20);
  if (o === "ver") return ver(db, uid, ahora);
  if (o === "tick") return avanzar(db, g, ahora);
  if (o === "turno") return turno(db, uid, g, a.b, a.a, ahora);
  return {ok: false, why: "accion"};
}

// ---------- en el guardado (con la partida): apuntarse y cobrar ----------
async function entrar(tx, db, uid, S, ac, ahora) {
  const g = String(ac.g || "").slice(0, 20), t0 = inicio(g);
  if (!t0) return {error: "br-partida"};
  if (ahora < t0 - LOBBY) return {error: "br-pronto"};
  if (ahora >= t0) return {error: "br-tarde"};
  const gref = db.doc("br/" + g), jref = db.doc("br/" + g + "/j/" + uid), uref = db.doc("bru/" + uid);
  const [gs, js, us] = await Promise.all([tx.get(gref), tx.get(jref), tx.get(uref)]);
  if (js.exists) return {error: "br-ya"};
  const u = us.exists ? us.data() : null;
  if (u && u.g && u.g !== g && !u.cl) return {error: "br-cobra"};
  const G = gs.exists ? gs.data() : {st: "lobby", t0, nj: 0, js: []};
  if (G.st !== "lobby") return {error: "br-tarde"};
  if ((G.nj || 0) >= NMAX) return {error: "br-lleno"};
  const c = coste(S);
  if (!(E.num(S.t) + 1e-6 >= c)) return {error: "saldo", coste: c};
  S.t = E.num(S.t) - c;
  const n = String(S.nick || "Entrenador").replace(/[<>]/g, "").slice(0, 20);
  G.nj = (G.nj || 0) + 1; G.js = (G.js || []).concat([n]).slice(-NMAX); G.t0 = t0; G.st = "lobby";
  tx.set(gref, G); tx.set(jref, {n, at: ahora, c}); tx.set(uref, {g, c, cl: 0, at: ahora});
  return {out: {op: "entrar", g, coste: c, nj: G.nj}};
}
async function cobrar(tx, db, uid, S, ahora) {
  const uref = db.doc("bru/" + uid), us = await tx.get(uref);
  if (!us.exists || us.data().cl) return {error: "br-nada"};
  const u = us.data(), [gs, ps] = await Promise.all([tx.get(db.doc("br/" + u.g)), tx.get(db.doc("br/" + u.g + "/p/" + uid))]);
  const G = gs.exists ? gs.data() : null;
  if (!G || G.st !== "fin") {
    // la partida no llegó a jugarse (o se quedó colgada mucho tiempo): se devuelve la entrada
    const t0 = inicio(u.g), noJugada = !G || G.st === "vacia" || (G.st === "lobby" && ahora > t0 + 3600000);
    if (!noJugada && ahora < t0 + 3 * 3600000) return {error: "br-sin-acabar"};
    S.t = E.num(S.t) + E.num(u.c); u.cl = 1; tx.set(uref, u);
    return {out: {op: "cobrar", g: u.g, dev: E.num(u.c), t: E.num(u.c), it: {}}};
  }
  const p = ps.exists ? ps.data() : {pl: 0, k: 0}, pl = Math.floor(E.num(p.pl)), k = Math.floor(E.num(p.k));
  const rw = premio(pl, k, S, u.c);
  S.t = E.num(S.t) + rw.t; S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
  for (const q in rw.it) S.bag[q] = E.num(S.bag[q]) + rw.it[q];
  if (pl === 1) S.svW = ahora + 7 * 864e5; // corona 👑 en el chat durante una semana
  u.cl = 1; tx.set(uref, u);
  return {out: {op: "cobrar", g: u.g, pl, k, t: rw.t, it: rw.it, N: NMAX}};
}
async function br(tx, db, uid, S, ac, ahora) {
  if (ac.op === "entrar") return entrar(tx, db, uid, S, ac, ahora);
  if (ac.op === "cobrar") return cobrar(tx, db, uid, S, ahora);
  return {error: "accion"};
}

module.exports = {op, br, avanzar, turno, ver, partidas, inicio, coste, premio, crear, ronda, anillo, fuera, nuevoCombate, avanzaCombate, vistaB, W, RD, TD, HORAS, LOBBY, NMAX, RMAX, BIO, D8};
