// =====================================================================================
// Revisión de cada guardado: compara la partida nueva con la última aceptada y el tiempo real que ha pasado.
//  · "ok": todo cuadra.
//  · "sospechoso": se sale de lo normal pero podría ser legítimo → se guarda y se apunta para moderación.
//  · "imposible": no se puede conseguir jugando → no se guarda y el jugador vuelve a su última partida buena.
// Los márgenes son generosos a propósito: es mejor dejar pasar algo raro (queda apuntado) que quitarle progreso
// a alguien que juega limpio.
// =====================================================================================
const E = require("./economia");

// rareza de cada Pokémon (L legendario, M singular…), de los datos del juego
const D = require("./datos.json");
const RAR = {};
D.P.forEach((p) => { RAR[p[0]] = p[2]; });
const LOGROS0 = new Map(D.logros0.map(([id, ds]) => [id, ds]));

// Premios de los logros reclamados en este rato (pueden ser de hasta 500 millones cada uno, así que se descuentan aparte
// del presupuesto diario). Sin prestigio, con la tabla exacta del juego; con prestigio los logros se generan al azar,
// así que se cuenta el premio más alto posible de cada nivel (12 logros como mucho, de hasta 5 niveles).
// (9.53.1) reg: niveles que el servidor ya ha pagado (cred.ach): bajar un logro y volver a subirlo ya no lo paga otra vez
// horas de producción de cada dificultad de logro (las mismas que el juego, AR_H)
const AR_H = [0.1, 0.25, 0.5, 1, 2, 4];
// (9.58) niveles de logro mínimos para subir de prestigio (el juego pide el 60 % de los de tu prestigio, y nunca menos de 20)
const PRS_MIN = 20;
function creditoLogros(prev, next, reg) {
  const p0 = prev.ach && typeof prev.ach === "object" ? prev.ach : {}, p1 = next.ach && typeof next.ach === "object" ? next.ach : {};
  const r0 = reg && typeof reg === "object" ? reg : {};
  const prs = E.prs(next), extra = prs >= 3 ? 1 : 0;
  // (9.55) cada nivel da lo fijo o unas horas de producción del pueblo (sin el ×2 del Estadio), lo que sea mayor
  const prod = Math.max(E.tps(prev), E.tps(next));
  let t = 0, mb = 0, cand = 0, niveles = 0, ids = 0;
  for (const id in p1) {
    const a = Math.max(0, Math.floor(n(p0[id])), Math.floor(n(r0[id]))), b = Math.min(prs ? 5 : 10, Math.floor(n(p1[id])));
    if (b <= a) continue;
    if (prs && ++ids > 12) break;
    for (let k = a; k < b; k++) {
      let d;
      if (!prs) { const ds = LOGROS0.get(id); if (!ds || k >= ds.length) continue; d = ds[k]; } else d = k === 0 ? Math.min(5, extra) : Math.min(5, 4 + extra);
      const r = D.AR[d] || {t: 0, it: {}};
      t += Math.max(n(r.t), prod * 3600 * (AR_H[d] || 0)); mb += n((r.it || {}).mb); cand += n((r.it || {}).cand); niveles++;
    }
  }
  return {t: Math.round(t * E.RMUL(prev)), mb, cand, niveles};
}

// límites del día: «sos» = se apunta para moderación (una vez al día) · «imp» = no se guarda
function limites(S, hoy) {
  const prod = E.tps(S), R = E.RMUL(S);
  // el 1 de enero (hora de Madrid) llega el regalo de Año Nuevo: hasta 48 horas de producción de una vez
  const anyo = /-01-01$/.test(String(hoy || "")) ? R * (prod * DIA * 2 + 2e8) : 0;
  return {
    // (9.53.1) antes: 1,5 días de producción + 200 M (aviso) y 3 días + 1.500 M (rechazo). Con eso una cuenta recién creada
    // podía meterse 1.500 millones de tickets al día. Quien juega limpio no pasa de medio día de producción en premios
    // (los premios grandes fijos — logros, Adviento, jefe del gremio — se cuentan aparte, exactos).
    tk: {sos: R * (prod * DIA * 0.6 + 2e7) + anyo, imp: R * (prod * DIA * 1.5 + 1e8) + anyo, txt: "tickets de premios"},
    ach: {sos: 40, imp: 150, txt: "niveles de logros reclamados"},
    pk: {sos: 400, imp: 3000, txt: "Pokémon nuevos (sin contar tiradas)"},
    leg: {sos: 8, imp: 30, txt: "legendarios y singulares nuevos"},
    sh: {sos: 25, imp: 150, txt: "variocolores nuevos"},
    mb: {sos: 12, imp: 60, txt: "Master Ball nuevas"},
    cand: {sos: 400, imp: 4000, txt: "Caramelos Raros nuevos"},
    crys: {sos: 25, imp: 200, txt: "Cristales Supremos nuevos"},
  };
}

// Calendario de Adviento (igual que src/p_advent.js): tickets mínimos y horas de producción de cada casilla
const ADV_T = [300000, 400000, 500000, 650000, 800000, 1000000, 1200000, 1400000, 1600000, 1800000, 2000000, 2500000, 2800000, 3000000, 3500000, 4000000, 4500000, 5000000, 6000000, 7000000, 8000000, 9000000, 10000000, 15000000];
const ADV_H = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 7.5, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24];
// lunes (AAAA-MM-DD) de la semana de «hoy», como weekKey() del juego
const lunes = (hoy) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(hoy || "")); if (!m) return ""; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
// Premios grandes que el servidor paga exactos y una sola vez (registro «cred» en users/{uid}, que el navegador no puede tocar):
// casillas del Adviento (solo la de hoy; del 25 al 31 de diciembre, las que faltan) y el jefe del gremio (una vez por semana).
function creditoFijos(prev, next, reg, hoy) {
  const R = E.RMUL(prev), prod = E.tps(prev), out = {t: 0, mb: 0, cand: 0, crys: 0, leg: 0, sh: 0, pk: 0, adv: [], gbc: "", bdy: 0};
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(hoy || ""));
  const a1 = next.adv && typeof next.adv === "object" ? next.adv : null, a0 = prev.adv && typeof prev.adv === "object" ? prev.adv : {};
  if (m && +m[2] === 12 && a1 && +a1.y === +m[1] && a1.o && typeof a1.o === "object") {
    const ya = new Set((reg.adv && +reg.adv.y === +m[1] && Array.isArray(reg.adv.o) ? reg.adv.o : []).concat(+a0.y === +m[1] && a0.o ? Object.keys(a0.o).map(Number) : []));
    for (const k of Object.keys(a1.o)) {
      const d = Math.floor(Number(k));
      if (!(d >= 1 && d <= 24) || ya.has(d) || !a1.o[k]) continue;
      if (!(+m[3] === d || (+m[3] >= 25 && +m[3] <= 31))) continue;
      out.t += Math.max(ADV_T[d - 1], prod * 3600 * ADV_H[d - 1]) * R; out.cand += 3; out.mb += d === 24 ? 3 : 0; out.adv.push(d);
    }
  }
  // (9.70) regalo de cumpleaños (src/p_bday.js): una vez al año, el día del cumpleaños o en los 6 siguientes, y solo si la
  // fecha ya estaba puesta al menos 7 días antes. Da 24 h de producción del juego (con sus extras, por eso aquí hasta ×3),
  // 5 Master Ball, 3 Cristales, 30 Caramelos y un legendario variocolor. El registro (cred.bdz) guarda cuándo vio el
  // servidor la fecha por primera vez (para las fechas puestas antes de esto se usa la que trae la partida anterior).
  const by = Math.floor(n(next.bdy)), b1 = next.bday, b0 = prev.bday;
  if (m && by && by !== Math.floor(n(prev.bdy)) && Math.floor(n(reg.bdy)) !== by && (by === +m[1] || by === +m[1] - 1) &&
      b1 && typeof b1 === "object" && b0 && typeof b0 === "object" && +b1.d === +b0.d && +b1.m === +b0.m && +b1.m >= 1 && +b1.m <= 12 && +b1.d >= 1 && +b1.d <= 31) {
    const bis = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    const bd = Date.UTC(by, +b1.m - 1, +b1.m === 2 && +b1.d === 29 && !bis(by) ? 28 : +b1.d), hoyT = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const visto = reg.bdz && +reg.bdz.d === +b1.d && +reg.bdz.m === +b1.m ? n(reg.bdz.at) : n(b0.at);
    if (hoyT >= bd - DIA * 1000 && hoyT <= bd + 8 * DIA * 1000 && visto && visto <= bd - 6 * DIA * 1000) {
      out.t += R * Math.max(1e8, prod * DIA * 3); out.mb += 5; out.cand += 30; out.crys += 3; out.leg += 1; out.sh += 1; out.pk += 1; out.bdy = by;
    }
  }
  const lu = lunes(hoy);
  if (lu && next.gbc === lu && prev.gbc !== lu && reg.gbc !== lu) { out.t += 2 * 25e6 * R; out.mb += 3; out.cand += 10; out.gbc = lu; }
  return out;
}

const NUEVA = {t: 3, g: [0, 0, 0, 0, 0, 0, 0], cl: 0, owned: {}, shiny: {}, bag: {}, np: 0, sp: 0, prs: 0, lv: {}};
const DIA = 86400;

const n = E.num;
const f = (x) => Math.round(Number(x) || 0).toLocaleString("es-ES"); // números legibles en los avisos
const total = (o) => {
  let s = 0;
  if (o && typeof o === "object") for (const k in o) s += Math.max(0, n(o[k]));
  return s;
};
const esEntero = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;

// extra: tickets que el servidor sabe con certeza que ha recibido en este rato (ventas del mercadillo cobradas y
// tickets devueltos por un administrador)
// op.eco / op.hoy: lo que lleva ganado hoy por premios (lo guarda el servidor) y la fecha de hoy en Madrid.
// op.estricto: la partida anterior ya venía de un juego 7.2 o posterior, en el que las tiradas, los edificios y los
// guantes solo cambian en el servidor (acción «tirar» o «mejorar»); un guardado normal no puede subirlos.
function revisar(prevIn, next, dtSeg, extra, op) {
  const prev = prevIn || NUEVA;
  const motivos = [];
  let peor = "ok";
  const marca = (estado, txt) => {
    motivos.push(txt);
    if (estado === "imposible" || (estado === "sospechoso" && peor === "ok")) peor = estado;
  };
  if (!next || typeof next !== "object" || Array.isArray(next)) return {estado: "imposible", motivos: ["la partida no tiene un formato válido"], datos: {}};

  // ---- 1. valores que no pueden existir ----
  if (!esEntero(n(next.t), 0, 1e18) || typeof next.t !== "number") marca("imposible", "tickets no válidos (" + next.t + ")");
  const g = Array.isArray(next.g) ? next.g : [];
  g.forEach((v, i) => { if (!esEntero(v, 0, 5000)) marca("imposible", "edificio " + i + " con nivel no válido (" + v + ")"); });
  if (next.cl != null && !esEntero(next.cl, 0, 30)) marca("imposible", "guantes con nivel no válido (" + next.cl + ")");
  if (next.rs != null && !esEntero(next.rs, 0, E.RSMAX)) marca("imposible", "investigación con nivel no válido (" + next.rs + ")");
  if (next.prs != null && !esEntero(next.prs, 0, 500)) marca("imposible", "prestigio no válido (" + next.prs + ")");
  if (next.lv && typeof next.lv === "object") {
    for (const k in next.lv) {
      const l = next.lv[k] && next.lv[k].l;
      if (l != null && !esEntero(l, 1, 100)) { marca("imposible", "Pokémon " + k + " con nivel no válido (" + l + ")"); break; }
    }
  }
  for (const [k, mx] of [["owned", 1e6], ["shiny", 1e6], ["bag", 1e8]]) {
    const o = next[k];
    if (o && typeof o === "object") for (const x in o) if (!esEntero(o[x], 0, mx)) { marca("imposible", k + "." + x + " con cantidad no válida (" + o[x] + ")"); break; }
  }
  if (E.prs(next) > E.prs(prev) + 1) marca("imposible", "el prestigio sube más de 1 de golpe (" + E.prs(prev) + " → " + E.prs(next) + ")");
  // (9.58) subir de prestigio pide niveles de logro ya pagados por el servidor (registro cred), no solo lo que diga la partida,
  // y la partida nueva empieza con los tickets del prestigio (no se pueden traer tickets de antes)
  if (E.prs(next) > E.prs(prev)) {
    const p0 = E.prs(prev), rg = op && op.cred && typeof op.cred === "object" && op.cred.p === p0 && op.cred.ach ? op.cred.ach : (prev.ach && typeof prev.ach === "object" ? prev.ach : {});
    let nv = 0, ids = 0;
    for (const id in rg) {
      const v = Math.max(0, Math.floor(n(rg[id])));
      if (!v) continue;
      if (!p0) { const ds = LOGROS0.get(id); if (ds) nv += Math.min(v, ds.length); } else if (++ids <= 12) nv += Math.min(v, 5);
    }
    if (nv < PRS_MIN) marca("imposible", "prestigio sin los logros necesarios (" + nv + " niveles de " + PRS_MIN + ")");
    if (n(next.t) > 3 + 2e6 * E.prs(next) + 5e7) marca("imposible", "tickets al subir de prestigio: " + f(n(next.t)));
  }

  // ---- modo estricto: tiradas, edificios, guantes y garantía de raro solo cambian en el servidor ----
  if (op && op.estricto) {
    const g0 = Array.isArray(prev.g) ? prev.g : [], g1 = Array.isArray(next.g) ? next.g : [];
    // empezar de cero (o prestigio): todo a cero y casi sin Pokémon
    const reinicio = g1.every((v) => !n(v)) && !n(next.cl) && total(next.owned) <= Math.max(10, total(prev.owned) * 0.2) && n(next.pulls) < n(prev.pulls) + 1;
    for (let i = 0; i < Math.max(g0.length, g1.length); i++) if (n(g1[i]) > n(g0[i])) { marca("imposible", "edificio " + i + " mejorado fuera del servidor (" + n(g0[i]) + " → " + n(g1[i]) + ")"); break; }
    if (n(next.cl) > n(prev.cl)) marca("imposible", "guantes mejorados fuera del servidor (" + n(prev.cl) + " → " + n(next.cl) + ")");
    if (n(next.rs) > n(prev.rs)) marca("imposible", "investigación mejorada fuera del servidor (" + n(prev.rs) + " → " + n(next.rs) + ")");
    if (n(next.np) > n(prev.np) || n(next.sp) > n(prev.sp)) marca("imposible", "tiradas hechas fuera del servidor");
    if (!reinicio) {
      if (n(next.np) < n(prev.np) || n(next.sp) < n(prev.sp)) marca("imposible", "tiradas deshechas (" + n(prev.np) + "+" + n(prev.sp) + " → " + n(next.np) + "+" + n(next.sp) + ")");
      if (n(next.pity) !== n(prev.pity)) marca("imposible", "garantía de raro cambiada fuera del servidor (" + n(prev.pity) + " → " + n(next.pity) + ")");
      if (E.prs(next) > E.prs(prev)) marca("imposible", "prestigio sin reiniciar la partida");
    }
  }

  const dt = Math.max(0, Math.min(n(dtSeg), 14 * DIA));
  const venta = Math.max(0, n(extra));
  const datos = {dt: Math.round(dt), t0: n(prev.t), t1: n(next.t)};
  if (venta) datos.mercado = Math.round(venta);

  // el contador del regalo automático sube 10 cada 30 s de juego: si sube más, alguien lo ha cambiado
  const dak = n(next.ak) - n(prev.ak), maxAk = 10 * (dt / E.TICK + 2);
  if (next.ak != null && !esEntero(next.ak, 0, 1e12)) marca("imposible", "regalo automático no válido (" + next.ak + ")");
  else if (dak > maxAk * 5 + 1000) marca("imposible", "el regalo automático sube de golpe: +" + f(dak));
  else if (dak > maxAk + 20) marca("sospechoso", "el regalo automático sube más de lo normal: +" + f(dak));

  const g0 = Array.isArray(prev.g) ? prev.g : [];
  const tiradas = Math.max(0, n(next.np) - n(prev.np)) + Math.max(0, n(next.sp) - n(prev.sp));
  const nuevos = total(next.owned) - total(prev.owned);
  const shinies = total(next.shiny) - total(prev.shiny);
  const bag = next.bag && typeof next.bag === "object" ? next.bag : {};
  const prevBag = prev.bag && typeof prev.bag === "object" ? prev.bag : {};
  const mismoPrs = E.prs(next) === E.prs(prev); // (con prestigio la partida se reinicia y no se compara)
  // registro del servidor (cred): si es nuevo o ha cambiado el prestigio, parte de lo que ya tenía la partida anterior
  const reg0 = op && op.cred && typeof op.cred === "object" && op.cred.p === E.prs(prev) ? op.cred : {p: E.prs(prev), ach: Object.assign({}, prev.ach && typeof prev.ach === "object" ? prev.ach : {})};
  const logros = mismoPrs ? creditoLogros(prev, next, reg0.ach) : {t: 0, mb: 0, cand: 0, niveles: 0};
  if (logros.niveles) datos.logros = logros;
  const fijos = mismoPrs && prevIn ? creditoFijos(prev, next, reg0, op && op.hoy) : {t: 0, mb: 0, cand: 0, crys: 0, leg: 0, sh: 0, pk: 0, adv: [], gbc: "", bdy: 0};
  if (fijos.t) datos.fijos = Math.round(fijos.t);
  // registro nuevo: niveles de logros pagados, casillas del Adviento y semana del jefe del gremio
  const cred = {p: E.prs(next), ach: {}};
  if (mismoPrs) {
    const na = next.ach && typeof next.ach === "object" ? next.ach : {};
    for (const id of new Set(Object.keys(reg0.ach || {}).concat(Object.keys(na)))) { const v = Math.max(Math.floor(n((reg0.ach || {})[id])), Math.min(10, Math.floor(n(na[id])))); if (v > 0 && Object.keys(cred.ach).length < 400) cred.ach[String(id).slice(0, 40)] = v; }
    const hy = /^(\d{4})/.exec(String(op && op.hoy || "")), y = hy ? +hy[1] : 0;
    const prevAdv = reg0.adv && +reg0.adv.y === y && Array.isArray(reg0.adv.o) ? reg0.adv.o : [];
    if (y) cred.adv = {y, o: [...new Set(prevAdv.concat(fijos.adv))].slice(0, 24)};
    const gb = fijos.gbc || reg0.gbc;
    if (gb) cred.gbc = gb;
    // cumpleaños: año ya pagado y cuándo vio el servidor la fecha por primera vez
    const bdy = fijos.bdy || Math.floor(n(reg0.bdy));
    if (bdy) cred.bdy = bdy;
    const nb = next.bday;
    if (reg0.bdz && typeof reg0.bdz === "object") cred.bdz = {d: +reg0.bdz.d || 0, m: +reg0.bdz.m || 0, at: n(reg0.bdz.at)};
    else if (nb && typeof nb === "object" && +nb.d && +nb.m) { const pb = prev.bday && typeof prev.bday === "object" && +prev.bday.d === +nb.d && +prev.bday.m === +nb.m ? n(prev.bday.at) : 0; cred.bdz = {d: +nb.d, m: +nb.m, at: pb && pb < Date.now() ? pb : Date.now()}; }
  }
  // ---- 2. tickets: lo que tienes + lo que has gastado frente a lo que tenías + lo ganado jugando ----
  let gasto = 0, prodGanado = 0, usado = 0, base = 0;
  if (mismoPrs) {
    for (let i = 0; i < E.G.length; i++) { const a = n(g0[i]), b = n(g[i]); if (b > a) gasto += E.costeEdificio(i, a, b, next); }
    if (n(next.cl) > n(prev.cl)) gasto += E.costeGuantes(n(prev.cl), n(next.cl));
    if (n(next.rs) > n(prev.rs)) gasto += E.costeInvest(n(prev.rs), n(next.rs));
    if (n(next.np) > n(prev.np)) gasto += E.costeTiradas(n(prev.np), n(next.np), false, prev);
    if (n(next.sp) > n(prev.sp)) gasto += E.costeTiradas(n(prev.sp), n(next.sp), true, prev);
    // lo ganado sin premios, según el tiempo: producción (×3 por eventos), toques a 40 por segundo y el regalo automático
    const prod = E.tps(prev);
    prodGanado = E.RMUL(prev) * (prod * dt * 3 + E.cpc(prev) * 40 * dt + E.regaloAuto(prev, dt) * 2);
    base = n(prev.t) + venta + (prevIn ? logros.t + fijos.t : 0);
    usado = n(next.t) + gasto;
    Object.assign(datos, {gasto: Math.round(gasto), prodGanado: Math.round(prodGanado), prod: Math.round(prod)});
  }

  if (!prevIn) {
    // primera subida a la nube (puede venir de jugar sin cuenta, que el servidor no ha visto). (9.53.1) Antes se aceptaba
    // siempre, aunque fuera imposible: bastaba con editar la partida sin cuenta y pasarla a una cuenta nueva. Ahora, si se
    // sale de lo que da una partida sin cuenta normal (unas horas de juego), no se sube y la cuenta empieza de cero
    // (la partida sin cuenta sigue en el navegador).
    const lim = (sos, imp, v, txt) => { if (v > imp) marca("imposible", txt + ": " + f(v) + " (máximo " + f(imp) + ")"); else if (v > sos) marca("sospechoso", txt + ": " + f(v)); };
    Object.assign(datos, {tiradas, pokeNuevos: nuevos});
    if (mismoPrs) lim(prodGanado + 3e7, prodGanado + 1.5e8, usado - base, "tickets ganados y gastados sin cuenta");
    lim(400, 1200, tiradas, "tiradas sin cuenta");
    lim(tiradas + 60, tiradas + 200 + dt / 60, nuevos, "Pokémon sin cuenta");
    let legs = 0;
    if (next.owned && typeof next.owned === "object") for (const k in next.owned) if ((RAR[k] === "L" || RAR[k] === "M") && n(next.owned[k]) > 0) legs++;
    lim(tiradas * 0.06 + 3, tiradas * 0.08 + 10, legs, "legendarios y singulares sin cuenta");
    lim(tiradas * 0.008 + 3, tiradas * 0.02 + 10 + dt / 3600, shinies, "variocolores sin cuenta");
    for (const [k, sos, imp] of [["mb", 8, 25], ["cand", 120, 400], ["crys", 6, 25]]) lim(sos, imp, n(bag[k]) - n(prevBag[k]), k + " sin cuenta");
    return {estado: peor, motivos, datos, eco: null, cred: {p: E.prs(next), ach: Object.assign({}, next.ach && typeof next.ach === "object" ? next.ach : {})}};
  }

  // ---- 3. presupuesto del día (hora de Madrid) ----
  // Todo lo que entra por premios (minijuegos, misiones, logros, combates, clasificaciones, huevos, capturas…) se va
  // sumando en el día. Los límites son muy altos para quien juega mucho, pero ya no se acumulan con cada guardado.
  const eco = Object.assign({}, op && op.eco && op.eco.d === (op && op.hoy) ? op.eco : {d: op && op.hoy || ""});
  eco.f = Object.assign({}, eco.f || {});
  let leg = 0;
  if (next.owned && typeof next.owned === "object") for (const k in next.owned) if (RAR[k] === "L" || RAR[k] === "M") leg += Math.max(0, n(next.owned[k]) - n((prev.owned || {})[k]));
  // (9.53.1) Pokémon «registrados» en la Pokédex sin tenerlos ahora (cuentan para el perfil): solo pueden ser de los que
  // ya tenía o tiene; los demás cuentan como Pokémon nuevos de premios
  let regNuevos = 0;
  {const r0 = prev.reg && typeof prev.reg === "object" ? prev.reg : {}, r1 = next.reg && typeof next.reg === "object" ? next.reg : {}, o0 = prev.owned || {}, o1 = next.owned || {};
    for (const k in r1) if (r1[k] && !r0[k] && !(n(o0[k]) > 0) && !(n(o1[k]) > 0)) regNuevos++;}
  const suma = {
    tk: mismoPrs ? Math.max(0, usado - (base + prodGanado)) : 0,
    pk: Math.max(0, nuevos - tiradas - fijos.pk) + regNuevos,
    leg: Math.max(0, leg - tiradas * 0.1 - fijos.leg),
    sh: Math.max(0, shinies - tiradas * 0.01 - fijos.sh),
    mb: Math.max(0, n(bag.mb) - n(prevBag.mb) - logros.mb - fijos.mb),
    cand: Math.max(0, n(bag.cand) - n(prevBag.cand) - logros.cand - fijos.cand),
    ach: logros.niveles,
    crys: Math.max(0, n(bag.crys) - n(prevBag.crys) - fijos.crys),
  };
  const L = limites(prev, op && op.hoy);
  for (const k in L) {
    eco[k] = n(eco[k]) + suma[k];
    if (eco[k] > L[k].imp) marca("imposible", "hoy, demasiados " + L[k].txt + ": " + f(eco[k]) + " (máximo " + f(L[k].imp) + ")");
    else if (eco[k] > L[k].sos && !eco.f[k]) { eco.f[k] = 1; marca("sospechoso", "hoy, más " + L[k].txt + " de lo normal: " + f(eco[k])); }
  }
  datos.hoy = Object.fromEntries(Object.keys(L).map((k) => [k, Math.round(eco[k])]));
  datos.tiradas = tiradas;
  return {estado: peor, motivos, datos, eco, cred};
}

module.exports = {revisar, NUEVA, limites, lunes, creditoFijos};
