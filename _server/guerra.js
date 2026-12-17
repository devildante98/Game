// =====================================================================================
// GUERRA DE GREMIOS (9.51): un mapa con 12 territorios que los gremios se disputan cada semana a base de combates.
// · Cada semana (de lunes a domingo, hora de Madrid) el mapa empieza neutral: cada territorio lo vigilan unos
//   Guardianes de su tipo. Ganarles le quita puntos de control; cuando llegan a 0, el territorio es de tu gremio.
// · Los miembros del gremio dueño dejan un equipo defensor de 3 Pokémon en el territorio (cada uno suma control).
//   Quien ataca lucha contra uno de esos equipos, aunque su dueño no esté conectado (lo maneja el servidor).
// · 5 ataques al día por jugador. Equipos de 3 Pokémon tuyos, como mucho 1 legendario o singular, todos a nivel 50
//   con sus movimientos de nivel 50, sin habilidades ni objetos: el combate lo decide este servidor (motor.js).
// · Al acabar la semana, cada jugador que haya participado cobra un premio por cada territorio que tenga su gremio.
// Documentos: gg/{semana} (mapa), ggd/{semana}/d/{uid} (defensas), ggb/{uid} (combate en curso), ggu/{uid} (lo tuyo).
// =====================================================================================
const {FieldValue} = require("firebase-admin/firestore");
const M = require("./motor");
const E = require("./economia");
const {semanaISO, semanaAnterior} = require("./semana");

const TERR = [
  ["Bosque Verdel", ["grass", "bug"]], ["Lago Espejo", ["water"]], ["Volcán Ceniza", ["fire"]], ["Cumbre Helada", ["ice"]],
  ["Desierto Ámbar", ["ground", "rock"]], ["Ciénaga Bruma", ["poison", "ghost"]], ["Central Voltio", ["electric", "steel"]], ["Templo Lunar", ["psychic", "fairy"]],
  ["Picos del Dragón", ["dragon", "flying"]], ["Ruinas Sombra", ["dark", "fighting"]], ["Pradera Brisa", ["normal", "flying"]], ["Isla Eclipse", ["dragon", "psychic", "dark"]],
];
const NT = TERR.length, ISLA = 11;
const PC_NEUTRAL = 6, PC_ISLA = 10, PC_CONQ = 8, PC_MAX = 20, ATQ_DIA = 5, LIM_MS = 15 * 60000, ANTIG_MS = 12 * 3600000;
const DMF = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit"});
const dia = (t) => DMF.format(new Date(t));
const rar = (n) => (M.D.P[n] ? M.D.P[n][1] : "C");
const ataca = (n) => !!M.D.P[n] && M.D.P[n][4].some((id) => M.D.M[id] && M.D.M[id][6]);

// Guardianes de un territorio: 3 Pokémon de su tipo, distintos en cada ataque (la Isla Eclipse, los más fuertes)
function guardianes(w, t, k) {
  const r = M.rngS(M.hashS("gg|" + w + "|" + t + "|" + k)), tys = TERR[t][1];
  const pool = (R) => M.D.F.filter((n) => M.D.P[n] && R.includes(rar(n)) && ataca(n) && M.D.P[n][0].some((x) => tys.includes(x)));
  const rr = t === ISLA ? [["E", "M"], ["E", "M"], ["L", "M"]] : [["R", "E"], ["E"], ["E", "M"]], out = [];
  for (const R of rr) { let L = pool(R).filter((n) => !out.includes(n)); if (!L.length) L = M.D.F.filter((n) => R.includes(rar(n)) && ataca(n) && !out.includes(n)); out.push(L[Math.floor(r() * L.length)]); }
  return out;
}

// equipo de un jugador: 3 Pokémon suyos, distintos, que existan, con algún ataque y como mucho 1 legendario o singular
function equipoOk(tm, S) {
  if (!Array.isArray(tm) || tm.length !== 3) return "equipo-3";
  const L = tm.map((x) => String(x || "").slice(0, 40));
  if (new Set(L).size !== 3) return "equipo-repe";
  for (const n of L) { if (!M.existe(n)) return "equipo-no"; if (!(S && S.owned && E.num(S.owned[n]) > 0)) return "equipo-tuyo"; if (!ataca(n)) return "equipo-ataque"; }
  if (L.filter((n) => ["L", "M"].includes(rar(n))).length > 1) return "equipo-leg";
  return null;
}

const leerS = async (db, uid) => { const s = await db.doc("users/" + uid).get(); try { return s.exists ? JSON.parse(s.data().data) : null; } catch (e) { return null; } };
async function miembro(db, uid, g, ahora) {
  if (!g || typeof g !== "string" || g.length > 80) return {error: "sin-gremio"};
  const s = await db.doc("guilds/" + g).get();
  if (!s.exists) return {error: "sin-gremio"};
  const d = s.data(), m = d.members && d.members[uid];
  if (!m) return {error: "sin-gremio"};
  return {d, nueva: ahora - E.num(m.at) < ANTIG_MS};
}
const info = (gid, d) => ({g: gid, gn: String(d.name || "").slice(0, 30), tag: String(d.tag || "").slice(0, 4), ic: String(d.icon || "").slice(0, 8)});
const terr = (W, t) => (W && W.t && W.t[t]) || {g: "", pc: t === ISLA ? PC_ISLA : PC_NEUTRAL, mx: t === ISLA ? PC_ISLA : PC_NEUTRAL};

// lo tuyo de esta semana; si venía de otra, se guarda como «semana anterior» para poder cobrarla
function uNueva(u, w) {
  u = u && typeof u === "object" ? u : {};
  if (u.w === w) return u;
  const o = {w, d: "", n: 0, g: "", a: 0, df: 0, x: 0};
  if (u.w && u.x && !u.cl) o.p = {w: u.w, g: u.g, a: E.num(u.a), df: E.num(u.df)}; else if (u.p) o.p = u.p;
  return o;
}

// lo que ve el juego de un combate
function vista(B) {
  const Eb = B.E, sd = (i) => ({a: Eb.s[i].a, need: Eb.s[i].need, t: Eb.s[i].t.map((x) => ({n: x.n, l: x.l, hp: x.hp, mx: x.mx, sts: x.sts, m: x.m.map((id, k) => [id, M.D.M[id][0], M.D.M[id][1], x.pp[k], M.D.M[id][4], M.D.M[id][2], M.D.M[id][6]])})), st: Eb.s[i].v.st});
  return {t: B.t, tn: TERR[B.t][0], dfn: B.dfn, s: [sd(0), sd(1)], turn: Eb.turn, over: Eb.over, ev: B.ev || [], op: M.opciones(Eb, 0), exp: B.exp, res: B.res || null};
}

async function op(db, uid, a, ahora) {
  const w = semanaISO(ahora), o = String(a.op || "");
  const uref = db.doc("ggu/" + uid), bref = db.doc("ggb/" + uid);

  if (o === "defender") {
    const t = Math.floor(E.num(a.t)); if (!(t >= 0 && t < NT)) return {ok: false, why: "gg-terr"};
    const mm = await miembro(db, uid, a.g, ahora); if (mm.error) return {ok: false, why: mm.error};
    const S = await leerS(db, uid), bad = equipoOk(a.tm, S); if (bad) return {ok: false, why: bad};
    const tm = a.tm.map(String), nick = String((S && S.nick) || "Entrenador").slice(0, 30);
    return db.runTransaction(async (tx) => {
      const wref = db.doc("gg/" + w), dref = db.doc("ggd/" + w + "/d/" + uid);
      const [ws, ds, us] = await Promise.all([tx.get(wref), tx.get(dref), tx.get(uref)]);
      const W = ws.exists ? ws.data() : {t: {}}, T = terr(W, t);
      if (T.g !== a.g) return {ok: false, why: "gg-no-tuyo"};
      const prev = ds.exists ? ds.data() : null, u = uNueva(us.exists ? us.data() : null, w);
      // un defensor nuevo en ese territorio suma 1 de control (como mucho 20); cada jugador, una vez por territorio
      const cnt = prev && prev.g === a.g && Array.isArray(prev.cnt) ? prev.cnt.slice(0, NT) : [];
      if (!cnt.includes(t)) { cnt.push(t); T.pc = Math.min(PC_MAX, E.num(T.pc) + 1); T.mx = Math.min(PC_MAX, Math.max(E.num(T.mx), T.pc)); W.t = W.t || {}; W.t[t] = T; tx.set(wref, {t: W.t}, {merge: true}); }
      tx.set(dref, {g: a.g, t, n: nick, tm, at: ahora, cnt, v: prev && prev.t === t && prev.g === a.g ? E.num(prev.v) : 0});
      u.g = a.g; u.x = 1; tx.set(uref, u);
      return {ok: true, t, pc: T.pc};
    });
  }

  if (o === "atacar") {
    const t = Math.floor(E.num(a.t)); if (!(t >= 0 && t < NT)) return {ok: false, why: "gg-terr"};
    const mm = await miembro(db, uid, a.g, ahora); if (mm.error) return {ok: false, why: mm.error};
    if (mm.nueva) return {ok: false, why: "gg-nuevo"};
    const S = await leerS(db, uid), bad = equipoOk(a.tm, S); if (bad) return {ok: false, why: bad};
    const tm = a.tm.map(String), gi = info(a.g, mm.d);
    // defensores del gremio dueño (se eligen fuera de la transacción: es solo una lectura)
    const W0 = (await db.doc("gg/" + w).get()).data() || {t: {}}, T0 = terr(W0, t);
    if (T0.g === a.g) return {ok: false, why: "gg-ya-tuyo"};
    let dfs = [];
    if (T0.g) { const q = await db.collection("ggd/" + w + "/d").where("t", "==", t).where("g", "==", T0.g).limit(40).get(); dfs = q.docs.filter((d) => d.id !== uid).map((d) => Object.assign({u: d.id}, d.data())); }
    return db.runTransaction(async (tx) => {
      const [bs, us] = await Promise.all([tx.get(bref), tx.get(uref)]);
      const u = uNueva(us.exists ? us.data() : null, w), hoy = dia(ahora);
      if (bs.exists) { const B0 = bs.data(); if (B0.E && B0.E.over < 0 && E.num(B0.exp) > ahora) return {ok: false, why: "gg-en-combate", b: vista(B0)}; }
      if (u.d !== hoy) { u.d = hoy; u.n = 0; }
      if (u.n >= ATQ_DIA) return {ok: false, why: "gg-sin-ataques"};
      u.n++; u.g = a.g; u.x = 1;
      const seed = M.hashS(uid + "|" + ahora + "|" + t), r = M.rngS(seed);
      let dfu = "", dfn = "Guardianes de " + TERR[t][0], dtm;
      if (dfs.length) { const d = dfs[Math.floor(r() * dfs.length)]; dfu = d.u; dfn = String(d.n || "Defensor"); dtm = d.tm; }
      else dtm = guardianes(w, t, (u.n + ahora) % 997);
      const Eb = M.nuevo(tm.map((n) => M.mon(n, 50)), dtm.map((n) => M.mon(n, 50)));
      const B = {w, t, g: a.g, gi, og: T0.g || "", dfu, dfn, E: Eb, seed, exp: ahora + LIM_MS, ev: [], at: ahora};
      tx.set(bref, B); tx.set(uref, u);
      return {ok: true, b: vista(B), quedan: ATQ_DIA - u.n};
    });
  }

  if (o === "turno" || o === "rendirse" || o === "ver") {
    const bs = await bref.get(); if (!bs.exists) return {ok: false, why: "gg-sin-combate"};
    const B = bs.data();
    if (o === "ver") return {ok: true, b: vista(B)};
    if (B.E.over >= 0) return {ok: true, b: vista(B)};
    const Eb = B.E; let ev;
    if (o === "rendirse" || ahora > E.num(B.exp)) { Eb.over = 1; ev = [{k: "ff", s: 0}, {k: "over", w: 1}]; }
    else {
      const ac = String(a.a || ""); if (!M.valida(Eb, 0, ac)) return {ok: false, why: "gg-accion", b: vista(B)};
      const r = M.rngS(M.hashS(B.seed + ":" + Eb.turn + ":" + (Eb.s[0].need ? 1 : 0) + (Eb.s[1].need ? 1 : 0)));
      const ai = Eb.s[0].need && !Eb.s[1].need ? "x" : M.ia(Eb, 1, r, 0.9);
      ev = M.turno(Eb, {0: ac, 1: ai}, r);
      // si solo el rival tiene que sacar otro Pokémon, lo saca ya (no te hace pulsar otra vez para nada)
      if (Eb.over < 0 && Eb.s[1].need && !Eb.s[0].need) ev.push(...M.turno(Eb, {0: "x", 1: M.ia(Eb, 1, r, 0.9)}, r));
      if (Eb.over < 0 && Eb.turn > 80) { M.desempate(Eb); ev.push({k: "over", w: Eb.over, des: 1}); }
    }
    B.ev = ev;
    if (Eb.over < 0) { await bref.set(B); return {ok: true, b: vista(B)}; }
    // fin del combate: control del territorio, victorias y defensas
    const gano = Eb.over === 0;
    const res = await db.runTransaction(async (tx) => {
      const wref = db.doc("gg/" + B.w), dref = B.dfu ? db.doc("ggd/" + B.w + "/d/" + B.dfu) : null, duref = B.dfu ? db.doc("ggu/" + B.dfu) : null;
      const [ws, us, ds, dus] = await Promise.all([tx.get(wref), tx.get(uref), dref ? tx.get(dref) : null, duref ? tx.get(duref) : null]);
      const W = ws.exists ? ws.data() : {t: {}}, T = terr(W, B.t), u = uNueva(us.exists ? us.data() : null, B.w);
      const out = {gano, conq: false};
      if (gano) {
        u.a = E.num(u.a) + 1;
        if (T.g !== B.g) {
          T.pc = Math.max(0, E.num(T.pc) - 1);
          if (T.pc <= 0) {
            out.conq = true; out.prev = T.gn || "";
            Object.assign(T, B.gi, {pc: PC_CONQ, mx: PC_CONQ, at: ahora});
            const log = Array.isArray(W.log) ? W.log : [];
            log.unshift({t: B.t, g: B.g, gn: B.gi.gn, tag: B.gi.tag, ic: B.gi.ic, at: ahora}); W.log = log.slice(0, 20);
          }
          W.t = W.t || {}; W.t[B.t] = T;
          tx.set(wref, {t: W.t, log: W.log || []}, {merge: true});
        }
      } else if (B.dfu && ds && ds.exists && dus) {
        tx.set(dref, {v: FieldValue.increment(1)}, {merge: true});
        const du = uNueva(dus.exists ? dus.data() : null, B.w); du.df = E.num(du.df) + 1; du.x = 1; if (!du.g) du.g = ds.data().g; tx.set(duref, du);
      }
      tx.set(uref, u);
      out.pc = T.pc; out.g = T.g;
      return out;
    });
    B.res = res; await bref.set(B);
    return {ok: true, b: vista(B)};
  }
  return {ok: false, why: "accion"};
}

// premio de la semana pasada (va en el guardado, con la partida): por cada territorio que tenía tu gremio al acabar
const premioTerr = (n, S) => ({t: Math.max(50000 * n, Math.round(E.tps(S) * 3600 * 1.5 * n)), it: n ? {cand: Math.min(6, n), ...(n >= 3 ? {mb: 1} : {})} : {}});
async function cobrar(tx, db, uid, S, ahora) {
  const pw = semanaAnterior(ahora), us = await tx.get(db.doc("ggu/" + uid));
  if (!us.exists) return {error: "gg-nada"};
  const u = us.data(); let rec = null;
  if (u.w === pw && u.x && !u.cl) rec = {w: u.w, g: u.g};
  else if (u.p && u.p.w === pw && !u.p.cl) rec = u.p;
  if (!rec || !rec.g) return {error: "gg-nada"};
  const ws = await tx.get(db.doc("gg/" + pw)), W = ws.exists ? ws.data() : {t: {}};
  const cnt = {}; for (let t = 0; t < NT; t++) { const g = terr(W, t).g; if (g) cnt[g] = (cnt[g] || 0) + 1; }
  const n = cnt[rec.g] || 0, top = Math.max(0, ...Object.values(cnt)), campeon = n > 0 && n === top;
  const rw = premioTerr(n, S); if (campeon) { rw.t += Math.round(Math.max(100000, E.tps(S) * 3600 * 2)); rw.it.mb = (rw.it.mb || 0) + 1; }
  rw.t = Math.round(rw.t * E.RMUL(S));
  S.t = E.num(S.t) + rw.t; S.bag = S.bag && typeof S.bag === "object" ? S.bag : {};
  for (const k in rw.it) S.bag[k] = E.num(S.bag[k]) + rw.it[k];
  if (u.w === pw) u.cl = 1; else u.p.cl = 1;
  tx.set(db.doc("ggu/" + uid), u);
  return {out: {w: pw, n, campeon, t: rw.t, it: rw.it}};
}

module.exports = {op, cobrar, TERR, guardianes, equipoOk, vista, uNueva, PC_NEUTRAL, PC_CONQ, ATQ_DIA};
