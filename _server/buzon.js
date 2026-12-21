// =====================================================================================
// (9.57) Buzón: los jugadores se envían objetos (solo objetos de la Mochila: ni Pokémon ni tickets).
// Todo pasa aquí, dentro de la transacción del guardado, para que nadie pueda duplicar ni inventar objetos:
//   · enviar ("env"): quita los objetos de tu partida y crea el paquete en buzon/{id}
//       {de, dn, para, pn, it: {objeto: cantidad}, at, exp}  (exp = at + 7 días)
//   · recoger ("rec"): el destinatario mete en su Mochila los paquetes que le han llegado (si no han caducado)
//   · devolver ("vol"): el remitente recupera sus paquetes caducados (o cancela uno que aún no se ha recogido)
// Al recogerse o devolverse, el paquete se borra. Los paquetes solo los escribe el servidor (firestore.rules) y cada
// jugador solo puede leer los suyos (enviados o recibidos).
// =====================================================================================
const E = require("./economia");

const DIAS = 7, EXP = DIAS * 864e5;
const ENVIOS_DIA = 10; // paquetes que puedes enviar al día
const TIPOS = 8; // objetos distintos por paquete
const MAXC = 999; // cantidad máxima de cada objeto por paquete
const LOTE = 20; // paquetes que se recogen o devuelven de una vez
const EDAD = 86400; // la cuenta que envía tiene que tener al menos 1 día (s)

const nkey = (n) => "n_" + encodeURIComponent(String(n).trim().replace(/\s+/g, " ").toLowerCase());
const okId = (k) => typeof k === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(k);
const bolsa = (S) => (S && S.bag && typeof S.bag === "object" && !Array.isArray(S.bag) ? S.bag : {});
const limpiaNick = (s) => String(s || "").replace(/[<>]/g, "").slice(0, 30);

function sumar(S, it) {
  S.bag = S.bag && typeof S.bag === "object" && !Array.isArray(S.bag) ? S.bag : {};
  for (const k in it) S.bag[k] = Math.floor(E.num(S.bag[k])) + it[k];
}

// tx: transacción del guardado (todavía sin escrituras) · S: partida que se va a guardar (se modifica) ·
// prev: última partida aceptada · bzd: {d, n} envíos de hoy · cuentaSeg: antigüedad de la cuenta (s)
async function buzon(tx, db, uid, S, prev, ac, ahora, bzd, hoy, cuentaSeg) {
  const op = ac && ac.op;
  if (op === "env") {
    const dia = bzd && bzd.d === hoy ? {d: hoy, n: Math.floor(E.num(bzd.n))} : {d: hoy, n: 0};
    if (dia.n >= ENVIOS_DIA) return {error: "bz-limite"};
    if (E.num(cuentaSeg) < EDAD) return {error: "bz-nuevo"};
    const nick = String((ac && ac.nick) || "").trim().slice(0, 30);
    if (!nick) return {error: "bz-nick"};
    // objetos: solo de la Mochila, que tengas ahora y que ya tuvieras en tu última partida guardada
    const src = ac.it && typeof ac.it === "object" && !Array.isArray(ac.it) ? ac.it : {};
    const it = {}, b1 = bolsa(S), b0 = bolsa(prev);
    const ks = Object.keys(src);
    if (!ks.length || ks.length > TIPOS) return {error: "bz-objetos"};
    for (const k of ks) {
      const v = Math.floor(E.num(src[k]));
      if (!okId(k) || v < 1 || v > MAXC) return {error: "bz-objetos"};
      if (Math.min(Math.floor(E.num(b1[k])), Math.floor(E.num(b0[k]))) < v) return {error: "bz-faltan"};
      it[k] = v;
    }
    const ns = await tx.get(db.doc("nicks/" + nkey(nick)));
    const para = ns.exists ? String((ns.data() || {}).uid || "") : "";
    if (!para) return {error: "bz-no-existe"};
    if (para === uid) return {error: "bz-tu-mismo"};
    const ref = db.collection("buzon").doc();
    for (const k in it) S.bag[k] = Math.floor(E.num(S.bag[k])) - it[k];
    const pn = limpiaNick((ns.data() || {}).nick || nick), dn = limpiaNick(S.nick) || "Entrenador";
    tx.set(ref, {de: uid, dn, para, pn, it, at: ahora, exp: ahora + EXP});
    dia.n++;
    return {out: {op, id: ref.id, it, pn, exp: ahora + EXP, n: dia.n, max: ENVIOS_DIA}, dia};
  }
  if (op === "rec" || op === "vol") {
    const ids = (Array.isArray(ac.ids) ? ac.ids : []).filter(okId).slice(0, LOTE);
    if (!ids.length) return {error: "bz-ids"};
    const refs = [...new Set(ids)].map((id) => db.doc("buzon/" + id));
    const snaps = [];
    for (const r of refs) snaps.push(await tx.get(r));
    const tot = {}, hechos = [];
    let caducados = 0;
    snaps.forEach((s, i) => {
      if (!s.exists) return;
      const d = s.data() || {};
      const exp = E.num(d.exp);
      if (op === "rec") {
        if (d.para !== uid) return;
        if (ahora > exp) { caducados++; return; } // se devuelve a quien lo envió
      } else {
        if (d.de !== uid) return;
        // antes de caducar solo si lo pides tú (cancelar)
        if (ahora <= exp && !ac.c) return;
      }
      const it = {};
      const src = d.it && typeof d.it === "object" ? d.it : {};
      for (const k of Object.keys(src).slice(0, TIPOS)) {
        const v = Math.floor(E.num(src[k]));
        if (okId(k) && v > 0) { it[k] = Math.min(v, MAXC); tot[k] = (tot[k] || 0) + it[k]; }
      }
      tx.delete(refs[i]);
      hechos.push({id: refs[i].id, dn: limpiaNick(d.dn), pn: limpiaNick(d.pn), it});
    });
    if (!hechos.length) return {error: caducados ? "bz-caducado" : "bz-nada"};
    sumar(S, tot);
    return {out: {op, it: tot, l: hechos, cad: caducados}};
  }
  return {error: "bz-op"};
}

module.exports = {buzon, nkey, DIAS, ENVIOS_DIA, TIPOS, MAXC};
