// =====================================================================================
// Mejoras de la tienda en el servidor: edificios del pueblo (los que producen tickets) y guantes de entrenador.
// El precio lo calcula el servidor con las mismas fórmulas que el juego y lo cobra de la partida.
// =====================================================================================
const E = require("./economia");
const GLMAX = 30;

// i: edificio (0..6), -1 para los guantes o -2 para el Centro de Investigación · n: niveles a subir. Modifica S. Devuelve {coste, nivel} o {error}.
function mejorar(S, i, n) {
  i = Number(i);
  n = Math.floor(Number(n));
  if (!Number.isInteger(i) || i < -2 || i >= E.G.length) return {error: "mejora"};
  if (!(n >= 1 && n <= 100000)) return {error: "cantidad"};
  S.g = Array.isArray(S.g) ? S.g : [];
  while (S.g.length < E.G.length) S.g.push(0);
  const a = i === -2 ? (S.rs | 0) : i < 0 ? (S.cl | 0) : (S.g[i] | 0);
  const max = i === -2 ? E.RSMAX : i < 0 ? GLMAX : Infinity;
  if (a + n > max) n = max - a;
  if (n <= 0) return {error: "maximo"};
  const c = i === -2 ? E.costeInvest(a, a + n) : i < 0 ? E.costeGuantes(a, a + n) : E.costeEdificio(i, a, a + n, S);
  if (!(E.num(S.t) + 1e-6 >= c)) return {error: "saldo", coste: c};
  S.t = E.num(S.t) - c;
  if (i === -2) S.rs = a + n; else if (i < 0) S.cl = a + n; else S.g[i] = a + n;
  return {coste: c, nivel: a + n, n};
}

module.exports = {mejorar, GLMAX};
