// =====================================================================================
// Cuentas de la economía del juego (las mismas fórmulas que usa el navegador), para que el servidor pueda
// comprobar por su cuenta lo que es posible: producción del pueblo, coste de mejoras, guantes y tiradas.
// =====================================================================================

// edificios: [coste base, tickets por segundo por nivel] y lo que sube el coste por nivel
const G = [[15, 0.1], [100, 0.6], [600, 3], [3500, 15], [20000, 80], [400000, 500], [6000000, 2500]];
const GGR = [1.15, 1.15, 1.15, 1.15, 1.15, 1.16, 1.2];
// hitos de nivel: desde el 25 cada edificio produce ×2, desde el 50 ×4 y desde el 100 ×8
const GMUL = (n) => (n >= 100 ? 8 : n >= 50 ? 4 : n >= 25 ? 2 : 1);

const num = (v) => (typeof v === "number" && isFinite(v) ? v : 0);
const prs = (S) => Math.max(0, Math.floor(num(S.prs)));
const PMUL = (S) => 1 + 0.5 * prs(S); // producción
const RMUL = (S) => 1 + 0.25 * prs(S); // premios
// Centro de Investigación: +10 % a la producción por nivel (máximo 30) y precio ×3 por nivel
const RSMAX = 30;
const rsLv = (S) => Math.min(RSMAX, Math.max(0, Math.floor(num(S.rs))));
const RSMUL = (S) => 1 + 0.1 * rsLv(S);
const PDISC = (S) => Math.max(0.5, 1 - 0.05 * prs(S)); // descuento en tiradas

// ---- especializaciones (9.8): S.ut = {"0": [a, b, c], …, "cl": [a, b, c]} = niveles (0-3) de las 3 ramas ----
// Cada estrella del edificio da 1 punto (los guantes: niveles 1, 5, 10, 20 y 30). Rama 0 de un edificio: +producción de
// ese edificio · rama 1: rebaja de sus mejoras · rama 2: premios (no cambian la economía del servidor).
// Guantes: rama 0 crítico (×3), rama 1 combo, rama 2 doble toque. Igual que src/p_v8o.js.
const UT_P = [0, 0.15, 0.3, 0.5], UT_C = [0, 0.04, 0.08, 0.12];
const UT_CRIT = [0, 0.05, 0.08, 0.12], UT_COMBO = [0, 0.1, 0.2, 0.3], UT_DBL = [0, 0.08, 0.12, 0.16];
const gTier = (n) => (n <= 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : n < 100 ? 4 : 5);
function utPts(S, k) {
  if (k === "cl") { const c = num(S.cl); return [1, 5, 10, 20, 30].filter((x) => c >= x).length; }
  return gTier(Math.max(0, num((Array.isArray(S.g) ? S.g : [])[k])));
}
// niveles válidos de las ramas (si el reparto no es posible con los puntos que tiene, no cuenta nada)
function utLv(S, k) {
  const u = S && S.ut && typeof S.ut === "object" && !Array.isArray(S.ut) ? S.ut[k] : null;
  if (!Array.isArray(u) || u.length !== 3 || !u.every((v) => Number.isInteger(v) && v >= 0 && v <= 3)) return [0, 0, 0];
  return u[0] + u[1] + u[2] <= utPts(S, k) ? u : [0, 0, 0];
}
// lo que como mucho multiplican los guantes los toques (crítico ×3, combo y doble toque)
function utTap(S) {
  const L = utLv(S, "cl");
  return (1 + 2 * UT_CRIT[L[0]]) * (1 + UT_COMBO[L[1]]) * (1 + UT_DBL[L[2]]);
}

// tickets por segundo del pueblo
function tps(S) {
  const g = Array.isArray(S.g) ? S.g : [];
  let a = 0;
  for (let i = 0; i < G.length; i++) { const n = Math.max(0, num(g[i])); a += G[i][1] * n * GMUL(n) * (1 + UT_P[utLv(S, i)[0]]); }
  return a * PMUL(S) * RSMUL(S);
}
// tickets por toque a la Poké Ball (guantes)
const cpc = (S) => 0.1 * Math.pow(2, Math.max(0, num(S.cl))) * PMUL(S) * utTap(S);

// lo que cuesta subir el edificio i del nivel a al b (con S, aplica la rebaja de su especialización)
function costeEdificio(i, a, b, S) {
  const cm = S ? 1 - UT_C[utLv(S, i)[1]] : 1;
  let t = 0;
  for (let l = Math.max(0, a); l < b && l < 5000; l++) t += Math.ceil(G[i][0] * Math.pow(GGR[i] || 1.15, l) * cm);
  return t;
}
// lo que cuesta el Centro de Investigación del nivel a al b
function costeInvest(a, b) {
  let t = 0;
  for (let l = Math.max(0, a); l < b && l < RSMAX; l++) t += Math.round(5e6 * Math.pow(3, l));
  return t;
}
// lo que cuestan los guantes del nivel a al b
function costeGuantes(a, b) {
  let t = 0;
  for (let l = Math.max(0, a); l < b && l < 200; l++) t += Math.round(25 * Math.pow(3, Math.min(l, 20)) * Math.pow(2.3, Math.max(0, l - 20))); // ×3 por nivel hasta el 20, ×2,3 desde ahí
  return t;
}
// lo que cuestan las tiradas desde el contador c1 al c2 (normales o súper)
function costeTiradas(c1, c2, sup, S) {
  const b = sup ? 100 : 1, st = sup ? 300 : 30, q = sup ? 30 : 3;
  let t = 0;
  for (let c = Math.max(0, c1); c < c2 && c < c1 + 200000; c++) {
    const s = Math.floor(c / 10);
    t += b + st * s + q * s * s;
  }
  return t * PDISC(S);
}

// regalo automático de la Poké Ball: cada 30 s da (ak+11) tickets y ak sube 10, así que crece con el tiempo jugado
const TICK = 30;
function regaloAuto(S, dtSeg) {
  const n = Math.ceil(Math.max(0, num(dtSeg)) / TICK) + 1, a = Math.max(0, num(S.ak));
  return (n * (a + 11) + 5 * n * (n - 1)) * PMUL(S);
}

module.exports = {G, GGR, TICK, num, prs, PMUL, RMUL, PDISC, tps, cpc, costeEdificio, costeInvest, RSMAX, RSMUL, utLv, utPts, utTap, costeGuantes, costeTiradas, regaloAuto};
