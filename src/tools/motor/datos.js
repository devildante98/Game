// =====================================================================================
// Genera _server/motor.json: los datos de combate del juego (estadísticas, tipos, movimientos de nivel 50 y tabla de
// tipos) sacados del propio juego, para que el motor del servidor (_server/motor.js) use exactamente los mismos números.
// Uso: servir la carpeta del juego (python3 -m http.server 8791) y ejecutar  node src/tools/motor/datos.js
// Hay que volver a ejecutarlo si cambian las estadísticas o los movimientos del juego.
// =====================================================================================
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.route(/pokeapi|jsdelivr|gstatic|open-meteo|showdown|googleapis/, (r) => r.abort());
  await p.goto("http://localhost:8791/index.html");
  await p.addStyleTag({content: ".langpick{display:none}"}); await p.click("#alocal");
  for (let i = 0; i < 60; i++) { if (await p.evaluate(() => { try { return P.length > 0 && typeof defMoves === "function"; } catch (e) { return false; } }).catch(() => false)) break; await p.waitForTimeout(500); }
  const D = await p.evaluate(() => {
    const r1 = (x) => Math.round(x * 10) / 10, out = {P: {}, M: {}, T: TCH, F: []};
    const usados = new Set();
    for (const q of P) {
      const ms = defMoves(q[0], 50).filter((id) => MVD[id]);
      ms.forEach((id) => usados.add(id));
      // [tipos, rareza, estadísticas de combate (bsE), velocidad oficial / 6, movimientos a nivel 50, normal (sin megas ni formas raras)]
      out.P[q[0]] = [tys(q), q[2], bsE(q).map(r1), r1(bsSpe(q)), ms];
    }
    // especies «normales» para sortear Pokémon (las del Pokémon del día: sin megas, gigamax ni formas)
    try { out.F = pddPool().map((x) => x[0]); } catch (e) { out.F = []; }
    for (const id of usados) {
      const m = MVD[id];
      // [nombre, tipo, potencia, precisión, PP, prioridad, clase, efectos]
      const fx = {};
      ["prot", "rest", "heal", "drain", "rec", "hits", "ail", "ailc", "sc", "self", "fl", "crit", "kami", "rech", "fixed", "flv", "half", "tself"].forEach((k) => { if (m[k]) fx[k] = m[k]; });
      if (m.ch && m.ch.length) fx.ch = m.ch;
      out.M[id] = [m.n, m.t, m.pw || 0, m.ac || 0, m.pp || 10, m.pr || 0, m.cl, fx];
    }
    return out;
  });
  fs.writeFileSync(path.join(__dirname, "../../../_server/motor.json"), JSON.stringify(D));
  console.log("Pokémon:", Object.keys(D.P).length, "· movimientos:", Object.keys(D.M).length, "· sorteables:", D.F.length);
  await b.close();
})();
