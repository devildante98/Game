// Relleno, una sola vez, de la clasificación semanal del Casino (9.22.1) con los Puntos del Casino
// que los jugadores ya tenían antes de que existiera la clasificación (el Casino abrió el 4-12-2026, semana 2026-W49).
// Para cada jugador: puntuación = máx(puntuación ya apuntada, Puntos del Casino que tiene ahora).
// Los puntos ya canjeados en el Mostrador no se guardaron en ningún sitio, así que no se pueden sumar.
// Solo actúa en la semana 2026-W49: si se ejecuta otra semana no hace nada. Repetirlo no cambia nada.
const path = require("path");
const {createRequire} = require("module");
const SRV = path.join(__dirname, "..", "..", "_server");
const rq = createRequire(path.join(SRV, "index.js"));
const SEMANA = "2026-W49";

async function relleno(db, FieldValue, Timestamp, leer, semanaISO, ahora) {
  if (semanaISO(ahora) !== SEMANA) return {saltado: semanaISO(ahora)};
  const sn = await db.collection("users").where("cas.p", ">", 0).get();
  let vistos = 0, cambiados = 0, suma = 0;
  for (const d of sn.docs) {
    vistos++;
    const uid = d.id;
    const r = await db.runTransaction(async (tx) => {
      const u = await tx.get(db.doc("users/" + uid)), k = db.doc("casrank/" + SEMANA + "/u/" + uid), rk = await tx.get(k);
      const v = u.exists ? u.data() : {}, c = v.cas || {};
      const p = Math.max(0, Math.floor(Number(c.p) || 0)), sc = rk.exists ? Math.max(0, Math.floor(Number(rk.data().sc) || 0)) : 0;
      if (!(p > sc)) return 0;
      let nk = "";
      try { nk = String((leer(v.data) || {}).nick || ""); } catch (e) {}
      nk = nk.replace(/[<>]/g, "").slice(0, 20);
      const o = {sc: p};
      if (nk || !rk.exists) o.nk = nk || "Entrenador";
      if (!rk.exists) o.at = Number(c.at) > 0 ? Timestamp.fromMillis(Number(c.at)) : FieldValue.serverTimestamp();
      tx.set(k, o, {merge: true});
      return p - sc;
    });
    if (r > 0) { cambiados++; suma += r; }
  }
  return {vistos, cambiados, suma};
}

if (require.main === module) {
  const {initializeApp} = rq("firebase-admin/app");
  const {getFirestore, FieldValue, Timestamp} = rq("firebase-admin/firestore");
  initializeApp({projectId: "pokegacha-fdef9"});
  const {leer} = rq("./guardar"), {semanaISO} = rq("./semana");
  relleno(getFirestore(), FieldValue, Timestamp, leer, semanaISO, Date.now())
    .then((r) => console.log("Relleno de la clasificación del Casino:", JSON.stringify(r)))
    .catch((e) => { console.error("Error:", e && e.message); process.exit(1); });
}
module.exports = {relleno, SEMANA};
