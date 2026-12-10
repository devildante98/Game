/* Poke Gacha Online · novedades de la web
   Lee novedades.json (el juego lo genera solo en cada versión) y rellena:
   - la insignia de la versión actual en la portada,
   - la tabla «Últimas versiones»,
   - las tarjetas «Lo último, al detalle» (las 4 más recientes) y la lista «Ver las demás novedades» (el resto).
   Si no se puede leer, se queda lo que ya trae la página. */
(function () {
  "use strict";

  // "2026-12-10T09:14" -> "10/12/2026"
  function fecha(at) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(at || "");
    return m ? (+m[3]) + "/" + (+m[2]) + "/" + m[1] : "";
  }
  function iso(at) { return (at || "").slice(0, 10); }

  // crea un elemento con texto (nunca HTML: el texto se escribe tal cual)
  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function tiempo(at) {
    var t = el("time", "", fecha(at));
    t.dateTime = iso(at);
    return t;
  }

  // cuántas novedades se ven a la vista (las demás van en «Ver las demás novedades»)
  var VER = 4;

  function pintar(datos) {
    var L = (datos && datos.n) || [];
    if (!L.length) return;
    var ult = L[0];

    // insignia de la portada
    var va = document.getElementById("verAct");
    if (va) {
      va.textContent = "🆕 Versión " + datos.ver + " · " + fecha(ult.at) + " · " + ult.t;
      va.hidden = false;
    }

    // tabla de últimas versiones
    var tb = document.getElementById("novTabla");
    if (tb) {
      var filas = L.slice(0, VER);
      if (filas.length) {
        tb.textContent = "";
        filas.forEach(function (n) {
          var tr = el("tr");
          var td1 = el("td"); td1.appendChild(el("span", "version", n.ver)); tr.appendChild(td1);
          var td2 = el("td"); td2.appendChild(tiempo(n.at)); tr.appendChild(td2);
          tr.appendChild(el("td", "", (n.t || "") + (n.tt ? " — " + n.tt : "")));
          tb.appendChild(tr);
        });
      }
    }

    // tarjetas con el detalle de las 4 novedades más recientes
    var cont = document.getElementById("novTarjetas");
    if (cont) {
      cont.textContent = "";
      L.slice(0, VER).forEach(function (n, i) {
        var a = el("article", "nov-tarjeta" + (i === 0 ? " nov-nueva" : ""));
        var cab = el("p", "nov-cab");
        cab.appendChild(el("span", "version", n.ver));
        cab.appendChild(document.createTextNode(" "));
        cab.appendChild(tiempo(n.at));
        if (i === 0) cab.appendChild(el("span", "nuevo", "¡Nuevo!"));
        a.appendChild(cab);
        a.appendChild(el("h4", "", n.t || ""));
        if (n.tt) a.appendChild(el("p", "nov-sub", n.tt));
        if (n.l && n.l.length) {
          var ul = el("ul");
          n.l.forEach(function (x) { ul.appendChild(el("li", "", x)); });
          a.appendChild(ul);
        }
        cont.appendChild(a);
      });
    }

    // el resto de novedades, de la 5.ª hacia atrás
    var ol = document.getElementById("novTodas"), resto = L.slice(VER);
    if (ol) {
      ol.textContent = "";
      resto.forEach(function (n) {
        var li = el("li");
        var d = el("details");
        var s = el("summary");
        s.appendChild(el("span", "version", n.ver));
        s.appendChild(document.createTextNode(" " + (n.t || "") + (n.tt ? " — " + n.tt : "") + " "));
        s.appendChild(el("small", "", fecha(n.at)));
        d.appendChild(s);
        if (n.l && n.l.length) {
          var ul = el("ul");
          n.l.forEach(function (x) { ul.appendChild(el("li", "", x)); });
          d.appendChild(ul);
        }
        li.appendChild(d);
        ol.appendChild(li);
      });
      var sum = document.querySelector(".nov-todas > summary");
      if (sum) sum.textContent = "Ver las demás novedades (" + resto.length + ")";
      var tod = document.querySelector(".nov-todas");
      if (tod) tod.hidden = !resto.length;
    }

    var det = document.getElementById("novDetalle");
    if (det) det.hidden = false;
  }

  if (!window.fetch) return;
  fetch("novedades.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(pintar)
    .catch(function () { /* sin conexión o sin archivo: se queda la tabla escrita en la página */ });
})();
