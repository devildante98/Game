// =====================================================================================
// Motor de combate del SERVIDOR (9.51): lo usan la Guerra de Gremios y la Supervivencia, donde el combate lo decide el
// servidor para que nadie pueda inventarse una victoria desde su móvil.
// · Los números son los del juego: estadísticas, tipos, movimientos y fórmula de daño salen de motor.json, que se
//   genera desde el propio juego (src/tools/motor/datos.js).
// · Todos luchan a nivel 50 con sus movimientos de nivel 50 y sin habilidades ni objetos equipados: igualdad total.
// · Determinista: con la misma semilla y las mismas elecciones, el mismo resultado (se puede repetir para comprobarlo).
// Combate individual con equipos de hasta 3 Pokémon: lado 0 contra lado 1.
// Acciones: "m0".."m3" (movimiento), "s0".."s2" (cambiar de Pokémon), "x" (nada). Si el Pokémon en el campo se ha
// debilitado, ese lado tiene que elegir un cambio (need) antes de seguir.
// =====================================================================================
const D = require("./motor.json");

const STG = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s)), STG3 = (s) => (s >= 0 ? (3 + s) / 3 : 3 / (3 - s));
const bsK = (l) => 0.174 + 0.0138 * (l - 1);
const typeEff = (a, d) => { const r = D.T[a]; return r && r[d] != null ? r[d] : 1; };
const effTy = (a, tys) => tys.reduce((m, t) => m * typeEff(a, t), 1);
const STRUG = ["Forcejeo", "normal", 50, 0, 1, 0, 1, {rec: 25, typeless: 1}];
const existe = (n) => !!D.P[n];
const mv = (id) => (id === "forc" ? STRUG : D.M[id] || null);

// rng con semilla (el mismo que usa el juego para todo lo determinista)
function rngS(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// semilla a partir de un texto
function hashS(txt) { let h = 2166136261; for (const c of String(txt)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// un Pokémon listo para combatir
function mon(n, l) {
  const p = D.P[n]; if (!p) return null; l = Math.max(1, Math.min(100, Math.floor(l || 50)));
  const b = p[2], hpB = Math.max(20, b[0]), mx = Math.round(1.75 * hpB + 4 + (l - 1) * 8 * (hpB + 80) / 155);
  const m = p[4].filter((id) => D.M[id]).slice(0, 4);
  return {n, l, mx, hp: mx, m, pp: m.map((id) => D.M[id][4]), sts: "", slp: 0, tox: 0};
}
const ty = (x) => D.P[x.n][0], bs = (x) => D.P[x.n][2];
const vol = () => ({st: {atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0}, cnf: 0, prot: 0, pc: 0, fl: 0, rech: 0});

// combate nuevo: dos equipos (listas de Pokémon de mon()); se puede pasar el estado de PS que traen
function nuevo(tA, tB) {
  const side = (t) => { const a = Math.max(0, t.findIndex((x) => x.hp > 0)); return {t, a, v: vol(), need: 0}; };
  return {s: [side(tA), side(tB)], turn: 1, over: -1};
}
const act = (sd) => sd.t[sd.a];
const esCambio = (a) => /^s\d$/.test(String(a));
const vivos = (sd) => sd.t.filter((x) => x.hp > 0).length;

// acciones posibles de un lado
function opciones(E, i) {
  const sd = E.s[i], m = act(sd), o = [];
  if (E.over >= 0) return o;
  const sw = sd.t.map((x, k) => (k !== sd.a && x.hp > 0 ? "s" + k : null)).filter(Boolean);
  if (sd.need || m.hp <= 0) return sw;
  if (sd.v.rech) return ["x"];
  const usa = m.m.map((id, k) => (m.pp[k] > 0 ? "m" + k : null)).filter(Boolean);
  return (usa.length ? usa : ["st"]).concat(sw);
}
const valida = (E, i, a) => opciones(E, i).includes(a);

// daño esperado (para la IA y el combate automático)
function danoEsp(atk, def, id, sv, tv) {
  const M = mv(id); if (!M || !M[6] || !M[2]) return 0;
  const phy = M[6] !== 2, e = M[7].typeless ? 1 : effTy(M[1], ty(def)), stab = !M[7].typeless && ty(atk).includes(M[1]) ? 1.5 : 1;
  const b = bs(atk), tb = bs(def);
  const ma = (b[1] + 30) * bsK(atk.l) * (phy ? 1 : (b[3] + 30) / (b[1] + 30));
  const am = STG(sv ? (phy ? sv.st.atk : sv.st.spa) : 0), dm = STG(tv ? (phy ? tv.st.def : tv.st.spd) : 0);
  const hits = M[7].hits ? (M[7].hits[0] + M[7].hits[1]) / 2 : 1;
  return ma * 100 / (tb[phy ? 2 : 4] + 30) * M[2] / 45 * e * stab * 0.925 * am / dm * (M[3] ? M[3] / 100 : 1) * hits;
}

// IA: elige la acción de un lado (rng para un poco de variedad; dif 0..1 = lo lista que es)
function ia(E, i, rng, dif) {
  dif = dif == null ? 0.85 : dif;
  const sd = E.s[i], fo = E.s[1 - i], me = act(sd), op = act(fo), ops = opciones(E, i);
  if (!ops.length) return "x";
  const swaps = ops.filter(esCambio);
  const valor = (x) => { // lo bien que le va a x contra el rival
    const best = Math.max(0, ...x.m.map((id) => danoEsp(x, op, id))), riesgo = Math.max(0, ...op.m.map((id) => danoEsp(op, x, id)));
    return best / Math.max(1, op.hp) - riesgo / Math.max(1, x.hp) * 0.8 + x.hp / x.mx * 0.3;
  };
  if (sd.need || me.hp <= 0) {
    if (rng() > dif) return swaps[Math.floor(rng() * swaps.length)];
    return swaps.slice().sort((a, b) => valor(sd.t[+b[1]]) - valor(sd.t[+a[1]]))[0];
  }
  if (ops[0] === "x" || ops[0] === "st") return ops[0];
  let best = null, bv = -1;
  for (const a of ops) {
    let v;
    if (esCambio(a)) { v = (valor(sd.t[+a[1]]) - valor(me)) * 120 - 25; }
    else {
      const id = me.m[+a[1]], M = mv(id), fx = M[7];
      if (M[6]) { v = danoEsp(me, op, id, sd.v, fo.v); if (v >= op.hp) v *= 1.6; if (M[5] > 0 && v >= op.hp) v *= 1.4; if (fx.kami) v *= me.hp < me.mx * 0.3 ? 1 : 0.3; if (fx.rech) v *= 0.7; }
      else {
        v = 0;
        if (fx.heal || fx.rest) v = me.hp < me.mx * 0.45 ? op.hp * 0.9 : 0;
        else if (fx.prot) v = sd.v.pc ? 0 : op.hp * 0.08;
        else if (fx.ail) v = !op.sts && effTy(M[1], ty(op)) > 0 ? op.hp * 0.35 : 0;
        else if (fx.ch) { const up = fx.ch.some((c) => c[1] > 0); v = (fx.self ? up : !up) && me.hp > me.mx * 0.6 && E.turn < 5 ? op.hp * 0.3 : op.hp * 0.03; }
      }
    }
    v = v * (dif + (1 - dif) * rng() * 2) + rng() * 0.01;
    if (v > bv) { bv = v; best = a; }
  }
  return best || ops[0];
}

// cambios de estado (veneno, quemadura…); devuelve si ha funcionado
function ail(E, j, a, push, rng, estado) {
  const sd = E.s[j], m = act(sd), t = ty(m);
  if (a === "cnf") { if (sd.v.cnf) { if (estado) push({k: "ailfail", s: j}); return false; } sd.v.cnf = 2 + Math.floor(rng() * 4); push({k: "ail", s: j, a}); return true; }
  if (m.sts || (a === "par" && t.includes("electric")) || ((a === "psn" || a === "tox") && (t.includes("poison") || t.includes("steel"))) || (a === "brn" && t.includes("fire")) || (a === "frz" && t.includes("ice"))) { if (estado) push({k: "ailfail", s: j}); return false; }
  if (!["par", "psn", "tox", "brn", "frz", "slp"].includes(a)) return false;
  m.sts = a; if (a === "slp") m.slp = 1 + Math.floor(rng() * 3); if (a === "tox") m.tox = 0;
  push({k: "ail", s: j, a}); return true;
}
function stat(E, j, ch, push) {
  const sd = E.s[j]; let any = false;
  for (const q of ch) { const s = q[0]; if (sd.v.st[s] == null) continue; const o = sd.v.st[s], nv = Math.max(-6, Math.min(6, o + q[1])); if (nv === o) push({k: "statmax", s: j, st: s, up: q[1] > 0 ? 1 : 0}); else { sd.v.st[s] = nv; any = true; push({k: "stat", s: j, st: s, c: nv - o}); } }
  return any;
}

// usar un movimiento
function usar(E, i, a, rng, push, acted, faint) {
  const sd = E.s[i], me = act(sd), v = sd.v, fo = E.s[1 - i], tm = act(fo), tg = 1 - i;
  if (v.rech) { v.rech = 0; push({k: "rech", s: i}); return; }
  if (me.sts === "slp") { if (me.slp > 0) { me.slp--; push({k: "slp", s: i}); return; } me.sts = ""; push({k: "wake", s: i}); }
  if (me.sts === "frz") { if (rng() < 0.2) { me.sts = ""; push({k: "thaw", s: i}); } else { push({k: "frz", s: i}); return; } }
  if (v.fl) { v.fl = 0; push({k: "flinch", s: i}); return; }
  if (v.cnf > 0) {
    v.cnf--; if (!v.cnf) push({k: "cnfend", s: i});
    else { push({k: "cnf", s: i}); if (rng() < 1 / 3) { const b = bs(me), d = Math.max(1, Math.round((b[1] + 30) * bsK(me.l) * 100 / (b[2] + 30) * 40 / 45 * STG(v.st.atk) / STG(v.st.def) * (0.85 + rng() * 0.15))); me.hp = Math.max(0, me.hp - d); push({k: "cnfhit", s: i, d, hp: me.hp}); faint(i); return; } }
  }
  if (me.sts === "par" && rng() < 0.25) { push({k: "par", s: i}); return; }
  let k = -1, id;
  const allOut = me.pp.every((x) => x <= 0);
  if (a === "st" || allOut) id = "forc";
  else { k = +String(a).slice(1); id = me.m[k]; if (!id || me.pp[k] <= 0) return; me.pp[k]--; }
  const M = mv(id), fx = M[7], cl = M[6];
  if (!fx.prot) v.pc = 0;
  push({k: "use", s: i, mv: id, n: M[0]});
  const self = cl === 0 && fx.tself;
  if (!self && tm.hp <= 0) { push({k: "none", s: i}); return; }
  if (!self && fo.v.prot) { push({k: "blocked", s: tg}); return; }
  const hitOk = () => !M[3] || rng() * 100 < M[3] * STG3(v.st.acc) / STG3(fo.v.st.eva);
  if (cl === 0) {
    if (fx.prot) { if (v.pc && rng() >= 1 / Math.pow(3, v.pc)) { v.pc = 0; push({k: "fail", s: i}); return; } v.prot = 1; v.pc++; push({k: "prot", s: i}); return; }
    if (fx.rest) { if (me.hp >= me.mx || me.sts === "slp") { push({k: "fail", s: i}); return; } me.hp = me.mx; me.sts = "slp"; me.slp = 2; push({k: "rest", s: i, hp: me.hp}); return; }
    if (!self && !hitOk()) { push({k: "miss", s: i}); return; }
    let did = false;
    if (fx.heal) { const b = me.hp; me.hp = Math.min(me.mx, me.hp + Math.round(me.mx * fx.heal / 100)); push({k: "heal", s: i, h: me.hp - b, hp: me.hp}); did = true; }
    if (fx.ail) { if (!self && effTy(M[1], ty(tm)) === 0 && M[1] === "electric") { push({k: "noaff", s: tg}); return; } did = ail(E, tg, fx.ail, push, rng, true) || did; }
    if (fx.ch && rng() * 100 < (fx.sc || 100)) did = stat(E, fx.self ? i : tg, fx.ch, push) || did;
    if (!did && !fx.heal) push({k: "noeff", s: i});
    return;
  }
  if (!hitOk()) { push({k: "miss", s: i}); return; }
  let hits = 1;
  if (fx.hits) { const x = fx.hits[0], y = fx.hits[1]; if (x === y) hits = x; else if (y === 5) { const r = rng(); hits = r < 0.35 ? 2 : r < 0.7 ? 3 : r < 0.85 ? 4 : 5; } else hits = x + Math.floor(rng() * (y - x + 1)); }
  const tipo = M[1], special = fx.fixed || fx.flv || fx.half;
  const e = fx.typeless ? 1 : effTy(tipo, ty(tm));
  if (!fx.typeless && e === 0) { push({k: "noaff", s: tg}); return; }
  const stab = !fx.typeless && ty(me).includes(tipo) ? 1.5 : 1;
  let tot = 0, nh = 0, crit = 0;
  for (let h = 0; h < hits && tm.hp > 0; h++) {
    let d; const cr = !special && rng() < (fx.crit ? 1 / 8 : 1 / 24);
    if (fx.fixed) d = fx.fixed; else if (fx.flv) d = me.l; else if (fx.half) d = Math.max(1, Math.floor(tm.hp / 2));
    else {
      const phy = cl !== 2, b = bs(me), tb = bs(tm);
      let am = STG(phy ? v.st.atk : v.st.spa), dm = STG(phy ? fo.v.st.def : fo.v.st.spd); if (cr) { am = Math.max(1, am); dm = Math.min(1, dm); }
      const ma = (b[1] + 30) * bsK(me.l);
      d = Math.max(1, Math.round(ma * (phy ? 1 : (b[3] + 30) / (b[1] + 30)) * 100 / (tb[phy ? 2 : 4] + 30) * M[2] / 45 * e * stab * (0.85 + rng() * 0.15) * (cr ? 1.5 : 1) * am / dm * (me.sts === "brn" && phy ? 0.5 : 1)));
    }
    if (cr) crit++;
    tot += Math.max(0, Math.min(d, tm.hp)); tm.hp = Math.max(0, tm.hp - d); nh++;
    push({k: "hit", s: i, tg, d, e: special ? 1 : e, cr: cr ? 1 : 0, hp: tm.hp});
  }
  if (hits > 1 || nh > 1) push({k: "hits", s: i, n: nh});
  if (fx.drain && tot && me.hp > 0) { const b = me.hp; me.hp = Math.min(me.mx, me.hp + Math.max(1, Math.round(tot * fx.drain / 100))); push({k: "drain", s: i, h: me.hp - b, hp: me.hp}); }
  if (fx.rec && tot) { const d = Math.max(1, Math.round((id === "forc" ? me.mx : tot) * fx.rec / 100)); me.hp = Math.max(0, me.hp - d); push({k: "recoil", s: i, d, hp: me.hp}); }
  faint(tg);
  if (tm.hp > 0) {
    if (fx.ail && rng() * 100 < (fx.ailc || 0)) ail(E, tg, fx.ail, push, rng, false);
    if (fx.fl && !acted[tg] && rng() * 100 < fx.fl) fo.v.fl = 1;
    if (fx.ch && !fx.self && rng() * 100 < (fx.sc || 0)) stat(E, tg, fx.ch, push);
  }
  if (fx.ch && fx.self && me.hp > 0 && rng() * 100 < (fx.sc || 100)) stat(E, i, fx.ch, push);
  if (fx.kami) { me.hp = 0; push({k: "kami", s: i, hp: 0}); }
  if (fx.rech && me.hp > 0) v.rech = 1;
  faint(i);
}

// un turno con las acciones de los dos lados ({0: "m1", 1: "s2"}); devuelve la lista de sucesos para enseñarlos
function turno(E, acts, rng) {
  const ev = [], push = (o) => ev.push(o);
  if (E.over >= 0) return ev;
  const A = [0, 1].map((i) => (valida(E, i, acts[i]) ? acts[i] : ia(E, i, rng, 1)));
  // fase de cambio: si alguno tiene que sacar otro Pokémon, solo se hacen esos cambios
  if (E.s.some((sd) => sd.need)) {
    E.s.forEach((sd, i) => { if (!sd.need) return; const k = +String(A[i]).slice(1); sd.a = k; sd.v = vol(); sd.need = 0; push({k: "send", s: i, i: k, n: act(sd).n, hp: act(sd).hp}); });
    return ev;
  }
  const acted = {};
  const faint = (i) => { const m = act(E.s[i]); if (m.hp <= 0 && !m.fd) { m.hp = 0; m.fd = 1; push({k: "faint", s: i}); } };
  const pri = (i) => { const a = A[i]; if (esCambio(a)) return 8; if (a === "x") return 7; if (a === "st") return 0; const M = mv(act(E.s[i]).m[+a.slice(1)]); return M ? M[5] : 0; };
  const spd = (i) => { const sd = E.s[i], m = act(sd); return (m.l + D.P[m.n][3]) * STG(sd.v.st.spe) * (m.sts === "par" ? 0.5 : 1) + rng() * 3; };
  const sp = [spd(0), spd(1)], pr = [pri(0), pri(1)];
  const order = [0, 1].sort((a, b) => pr[b] - pr[a] || sp[b] - sp[a] || a - b);
  for (const i of order) {
    const sd = E.s[i], a = A[i];
    if (esCambio(a)) { const k = +a.slice(1); const old = act(sd); if (old.sts === "tox") old.tox = 0; sd.a = k; sd.v = vol(); push({k: "send", s: i, i: k, n: act(sd).n, old: old.n, hp: act(sd).hp}); acted[i] = 1; continue; }
    if (a === "x" && !sd.v.rech) { acted[i] = 1; continue; }
    if (act(sd).hp <= 0) { acted[i] = 1; continue; }
    usar(E, i, a, rng, push, acted, faint); acted[i] = 1;
  }
  // final del turno: veneno y quemaduras
  for (let i = 0; i < 2; i++) {
    const sd = E.s[i], m = act(sd); sd.v.prot = 0; sd.v.fl = 0; if (m.hp <= 0) continue;
    let d = 0; if (m.sts === "psn") d = m.mx / 8; else if (m.sts === "tox") { m.tox = Math.min(15, (m.tox || 0) + 1); d = m.mx * m.tox / 16; } else if (m.sts === "brn") d = m.mx / 16;
    if (d) { m.hp = Math.max(0, m.hp - Math.max(1, Math.floor(d))); push({k: "res", s: i, a: m.sts, hp: m.hp}); faint(i); }
  }
  for (let i = 0; i < 2; i++) { const sd = E.s[i]; if (act(sd).hp <= 0 && vivos(sd) > 0) sd.need = 1; }
  const dead = [0, 1].map((i) => vivos(E.s[i]) === 0);
  if (dead[0] || dead[1]) { E.over = dead[0] && dead[1] ? 2 : dead[0] ? 1 : 0; push({k: "over", w: E.over}); }
  E.turn++;
  return ev;
}

// combate entero sin nadie que elija (bots contra bots); como mucho «lim» turnos: si no acaba, gana quien conserva más PS
function auto(E, rng, lim, dif) {
  const ev = [];
  for (let n = 0; n < (lim || 60) && E.over < 0; n++) { const r = turno(E, {0: ia(E, 0, rng, dif), 1: ia(E, 1, rng, dif)}, rng); ev.push(...r); }
  if (E.over < 0) desempate(E);
  return ev;
}
// si se alarga demasiado: gana quien conserva más porcentaje de PS en todo el equipo
function desempate(E) {
  const pc = (sd) => sd.t.reduce((a, x) => a + x.hp / x.mx, 0) / sd.t.length;
  const a = pc(E.s[0]), b = pc(E.s[1]);
  E.over = a >= b ? 0 : 1; E.des = 1; return E.over;
}

// equipo compacto para guardarlo: [[nombre, nivel, PS], ...] y al revés
const pack = (t) => t.map((x) => [x.n, x.l, x.hp]);
function unpack(L) { return (L || []).map((q) => { const m = mon(q[0], q[1]); if (!m) return null; m.hp = Math.max(0, Math.min(m.mx, Math.round(q[2] == null ? m.mx : q[2]))); return m; }).filter(Boolean); }

module.exports = {D, mon, nuevo, opciones, valida, turno, ia, auto, desempate, rngS, hashS, pack, unpack, existe, effTy, danoEsp, act, vivos};
