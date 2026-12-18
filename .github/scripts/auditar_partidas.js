// Auditoría de partidas (solo lectura): busca cuentas con un progreso que no cuadra con el tiempo jugado
// (muchos Pokémon, legendarios o tiradas con muy pocas horas de juego) y mira por dónde pudo entrar:
//  · la partida guardada en el servidor (users/{uid}) frente al perfil público (ranks/{uid}), que escribe el navegador;
//  · los avisos del servidor al guardar (flags/), sobre todo la «primera subida rara».
// No cambia nada. En el registro no salen apodos ni identificadores: solo etiquetas (Cuenta A, B…) y números.
const path = require("path");
const {createRequire} = require("module");
const SRV = path.join(__dirname, "..", "..", "_server");
const rq = createRequire(path.join(SRV, "index.js"));
const D = require(path.join(SRV, "datos.json"));
const RAR = {};
D.P.forEach((p) => { RAR[p[0]] = p[2]; });

const num = (v) => (typeof v === "number" && isFinite(v) ? v : Number(v) || 0);
const h1 = (x) => Math.round(x * 10) / 10;
const leer = (t) => { try { const o = JSON.parse(t); return o && typeof o === "object" ? o : null; } catch (e) { return null; } };

function resumen(S) {
  const own = S.owned && typeof S.owned === "object" ? S.owned : {};
  const esp = Object.keys(own).filter((k) => num(own[k]) > 0);
  const sh = S.shiny && typeof S.shiny === "object" ? Object.keys(S.shiny).filter((k) => num(S.shiny[k]) > 0).length : 0;
  const lv = S.lv && typeof S.lv === "object" ? S.lv : {};
  const lvs = esp.map((k) => num(lv[k] && lv[k].l) || 1);
  return {
    horas: h1(num(S.ptime) / 3600),
    tiradas: num(S.np) + num(S.sp),
    especies: esp.length,
    total: esp.reduce((a, k) => a + num(own[k]), 0),
    legs: esp.filter((k) => RAR[k] === "L" || RAR[k] === "M").length,
    desconocidos: esp.filter((k) => !RAR[k]).length,
    shiny: sh,
    nivel1: lvs.filter((l) => l <= 1).length,
    victorias: num(S.st && S.st.win),
    capturas: num(S.st && S.st.cap),
    tickets: num(S.t),
    edificios: Array.isArray(S.g) ? S.g.map(num).join("/") : "",
  };
}

async function auditar(db, auth) {
  const ahora = Date.now();
  const [users, ranks, flags] = await Promise.all([db.collection("users").get(), db.collection("ranks").get(), db.collection("flags").get()]);
  const R = new Map(ranks.docs.map((d) => [d.id, d.data()]));
  const F = new Map();
  for (const d of flags.docs) { const f = d.data(); if (!F.has(f.uid)) F.set(f.uid, []); F.get(f.uid).push(f); }
  console.log("Partidas en el servidor:", users.size, "· perfiles públicos:", ranks.size, "· avisos del servidor:", flags.size);
  const porEstado = {};
  flags.docs.forEach((d) => { const e = d.data().estado || "?"; porEstado[e] = (porEstado[e] || 0) + 1; });
  console.log("Avisos por tipo:", JSON.stringify(porEstado));

  const raras = [];
  let perfilFalso = 0;
  for (const d of users.docs) {
    const u = d.data(), S = leer(u.data);
    if (!S) continue;
    const r = resumen(S), rk = R.get(d.id) || {};
    const motivos = [];
    if (r.especies >= 400 && r.horas < 3) motivos.push("muchas especies con pocas horas");
    if (r.legs >= 60 && r.horas < 5) motivos.push("muchos legendarios con pocas horas");
    if (r.tiradas >= 1500 && r.horas < 2) motivos.push("muchas tiradas con pocas horas");
    if (r.desconocidos > 0) motivos.push("Pokémon que no existen en el juego");
    const dexRk = num(rk.dex), pullsRk = num(rk.pulls);
    if (dexRk > r.especies + 60 || pullsRk > r.tiradas + 200) { motivos.push("perfil público con más de lo que tiene la partida"); perfilFalso++; }
    if (motivos.length) raras.push({uid: d.id, u, r, rk, motivos});
  }
  // reparto de los tickets de premios del último día con datos (eco.tk) frente a la producción de un día
  {const E = require(path.join(SRV, "economia.js")), L = [];
    for (const d of users.docs) { const u = d.data(), S = leer(u.data); if (!S || !u.eco || !(num(u.eco.tk) > 0)) continue;
      const prod = E.tps(S) * 86400 * E.RMUL(S); L.push({tk: num(u.eco.tk), prod, ex: num(u.eco.tk) - prod * 1.5, h: h1(num(S.ptime) / 3600), d: String(u.eco.d || "")}); }
    L.sort((a, b) => b.ex - a.ex);
    console.log("Tickets de premios en su último día con datos (" + L.length + " cuentas): premios M · producción de 1 día M · exceso sobre 1,5 días M · horas jugadas · día");
    L.slice(0, 45).forEach((x) => console.log("  ", Math.round(x.tk / 1e6), "·", Math.round(x.prod / 1e6), "·", Math.round(x.ex / 1e6), "·", x.h, "h ·", x.d));}
  console.log("Cuentas raras:", raras.length, "· perfiles públicos inflados:", perfilFalso);
  raras.sort((a, b) => b.r.especies - a.r.especies);
  let i = 0;
  for (const x of raras.filter((y) => y.r.especies >= 400).slice(0, 12)) {
    const et = "Cuenta " + (i < 26 ? String.fromCharCode(65 + i) : "#" + (i + 1)); i++;
    let edad = "?";
    try { const au = await auth.getUser(x.uid); edad = h1((ahora - new Date(au.metadata.creationTime).getTime()) / 36e5) + " h"; } catch (e) {}
    const upd = x.u.updated && x.u.updated.toMillis ? h1((ahora - x.u.updated.toMillis()) / 36e5) + " h" : "?";
    console.log("\n== " + et + " ==  (" + x.motivos.join("; ") + ")");
    console.log("  cuenta creada hace", edad, "· último guardado hace", upd, "· versión del juego", String(x.u.v || "?"));
    console.log("  partida:", JSON.stringify(x.r));
    {const S = leer(x.u.data) || {}, E = require(path.join(SRV, "economia.js"));
      const tir = E.costeTiradas(0, num(S.np), false, S) + E.costeTiradas(0, num(S.sp), true, S);
      let edi = 0; (Array.isArray(S.g) ? S.g : []).forEach((n, k) => { if (k < E.G.length) edi += E.costeEdificio(k, 0, num(n), S); });
      const gua = E.costeGuantes(0, num(S.cl)), inv = E.costeInvest(0, num(S.rs));
      console.log("  tickets gastados (aprox.): tiradas", Math.round(tir / 1e6), "M · edificios", Math.round(edi / 1e6), "M · guantes", Math.round(gua / 1e6), "M · investigación", Math.round(inv / 1e6), "M · producción actual", Math.round(E.tps(S)), "/s");
      console.log("  regalo automático (ak):", num(S.ak), "≈", h1(num(S.ak) / 10 * 30 / 3600), "h de juego · códigos canjeados:", S.codes && typeof S.codes === "object" ? Object.keys(S.codes).length : 0, "· prestigio", num(S.prs));
      console.log("  premios del día en el servidor (eco):", JSON.stringify(x.u.eco || null));}
    console.log("  perfil público: dex", num(x.rk.dex), "· tiradas", num(x.rk.pulls), "· horas", num(x.rk.pt), "· victorias", num(x.rk.win), "· variocolor", num(x.rk.sh));
    const fl = (F.get(x.uid) || []).sort((a, b) => (a.at && a.at.toMillis ? a.at.toMillis() : 0) - (b.at && b.at.toMillis ? b.at.toMillis() : 0));
    console.log("  avisos del servidor:", fl.length);
    for (const f of fl.slice(0, 8)) {
      const hace = f.at && f.at.toMillis ? h1((ahora - f.at.toMillis()) / 36e5) + " h" : "?";
      const dt = f.datos || {};
      console.log("   ·", f.estado, f.primera ? "(primera subida)" : "", "hace", hace, "· tiradas", num(dt.tiradas), "· Pokémon nuevos", num(dt.pokeNuevos), "· rato", Math.round(num(dt.dt) / 60), "min");
      (Array.isArray(f.motivos) ? f.motivos.slice(0, 4) : []).forEach((m) => console.log("       -", String(m).slice(0, 160)));
    }
  }
}

if (require.main === module) {
  const {initializeApp} = rq("firebase-admin/app");
  const {getFirestore} = rq("firebase-admin/firestore");
  const {getAuth} = rq("firebase-admin/auth");
  initializeApp({projectId: "pokegacha-fdef9"});
  auditar(getFirestore(), getAuth()).catch((e) => { console.error("Error:", e && e.message); process.exit(1); });
}
