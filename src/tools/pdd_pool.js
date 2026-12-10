// Saca del juego la lista de Pokémon que pueden ser el Pokémon del día (con tipos, generación, rareza y peso) y la
// guarda en _server/pdd.json, que usa el servidor (_server/pdd.js). Hay que volver a ejecutarlo si cambia la lista de
// Pokémon del juego. Uso (con el juego servido en local, p. ej. «python3 -m http.server 8791» en la raíz):
//   node src/tools/pdd_pool.js http://localhost:8791/index.html
const {chromium} = require("playwright");
const path = require("path");
(async () => {
  const url = process.argv[2] || "http://localhost:8791/index.html";
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.route(/pokeapi|jsdelivr|gstatic|open-meteo|showdown|googleapis/, (r) => r.abort());
  await p.goto(url);
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById("alocal").click());
  await p.waitForTimeout(8000);
  const L = await p.evaluate(() => pddPool().map((x) => [x[0], tys(x).slice(0, 2).map((t) => t || null), x[3] | 0, x[2], pddKg(x)]));
  require("fs").writeFileSync(path.join(__dirname, "..", "..", "_server", "pdd.json"), JSON.stringify(L));
  console.log(L.length + " Pokémon guardados en _server/pdd.json");
  await b.close();
})();
