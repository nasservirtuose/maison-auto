document.querySelectorAll(".bq").forEach(function (b) {
  var g = b.querySelector(".bq-grille"), cartes = [].slice.call(g.children);
  function val(n) { var s = b.querySelector('[data-bq="' + n + '"]'); return s ? s.value : ""; }
  function filtrer() {
    var m = val("m"), bu = val("b").split("-"), t = val("t"), n = 0;
    cartes.sort(function (x, y) { return t === "up" ? x.dataset.p - y.dataset.p : t === "down" ? y.dataset.p - x.dataset.p : x.dataset.r - y.dataset.r; });
    cartes.forEach(function (c) {
      var ok = (!m || c.dataset.m === m) && (bu.length < 2 || (+c.dataset.p >= +bu[0] && +c.dataset.p < +bu[1]));
      c.hidden = !ok; if (ok) n++; g.appendChild(c);
    });
    b.querySelector(".bq-nb").textContent = n + (n > 1 ? " modèles" : " modèle");
  }
  b.querySelectorAll("select").forEach(function (s) { s.addEventListener("change", filtrer); });
});
