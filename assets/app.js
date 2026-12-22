/* Maison Auto - interactions publiques (galerie photo, selection, simulateur) */
(function () {
  "use strict";

  var esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var fmt = function (x) {
    return x == null ? "Non indiqué" : Number(x).toLocaleString("fr-FR", { maximumFractionDigits: 3 });
  };
  var dateFr = function (d) { return String(d || "").split("-").reverse().join("/"); };
  var euro = function (n) { return "—"; }; // aucun prix publie

  /* 1. Galerie photo des fiches produit et categories */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-photo]") : null;
    if (!b) return;
    var group = b.closest(".photoSet");
    if (!group) return;
    var big = group.querySelector(".bigScene");
    if (!big) return;
    var src = b.getAttribute("data-src");
    var alt = b.getAttribute("data-alt") || "";
    if (src) {
      big.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(alt) + '" decoding="async" fetchpriority="high">';
    }
    var cap = group.querySelector("figcaption");
    if (cap && b.getAttribute("data-caption")) cap.innerHTML = b.getAttribute("data-caption");
    group.querySelectorAll("button[data-photo]").forEach(function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
  });

  /* 2. Comparatif de la selection (pages categorie) */
  var catData = document.getElementById("cat-data");
  if (catData) {
    var data = JSON.parse(catData.textContent);
    var panel = document.getElementById("sel-panel");
    var count = document.getElementById("sel-count");
    var reset = document.getElementById("sel-reset");
    var boxes = Array.prototype.slice.call(document.querySelectorAll("input[data-keep]"));
    var render = function () {
      var chosen = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute("data-keep"); });
      if (count) count.textContent = String(chosen.length);
      if (!panel) return;
      if (chosen.length < 2) { panel.innerHTML = ""; panel.hidden = true; return; }
      var rows = data.criteres.map(function (c) {
        var cells = chosen.map(function (id) {
          var p = data.produits.find(function (x) { return x.id === id; });
          return "<td>" + esc(p ? fmt(p.mesures[c]) : "") + "</td>";
        }).join("");
        return "<tr><th scope=\"row\">" + esc(c) + "</th>" + cells + "</tr>";
      }).join("");
      var head = chosen.map(function (id) {
        var p = data.produits.find(function (x) { return x.id === id; });
        return "<th scope=\"col\">" + esc(p ? p.marque + " " + p.modele : "") + "</th>";
      }).join("");
      panel.innerHTML = '<h2>Votre comparatif</h2><div class="table"><table><thead><tr><th scope="col">Critère</th>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div><p class=\"sm\">Données fabricants. Les valeurs maximales dépendent des conditions de mesure annoncées.</p>";
      panel.hidden = false;
    };
    boxes.forEach(function (b) { b.addEventListener("change", render); });
    if (reset) reset.addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      render();
    });
    render();
  }

  /* 3. Simulateur */
  var simEl = document.getElementById("sim");
  if (simEl) {
    var sim = JSON.parse(document.getElementById("sim-data").textContent);
    var state = { famille: null, produit: null };
    var find = function (list, id) { return list.find(function (x) { return x.id === id; }); };
    var measures = function (p, fam) {
      return '<dl class="data">' + fam.criteres.map(function (k) {
        return "<div><dt>" + esc(k) + "</dt><dd>" + esc(fmt(p.mesures[k])) + "</dd></div>";
      }).join("") + "</dl>";
    };
    var draw = function () {
      var fam = state.famille ? find(sim.familles, state.famille) : null;
      var html = "";
      if (!fam) {
        html = '<section class="choose"><div class="row"><span class="eyebrow">Étape 1 sur 2</span><div class="progress"><span style="width:50%"></span></div></div>' +
          "<h1>Que voulez-vous déléguer ?</h1><p>Choisissez la tâche à laquelle vous consacrez le plus de temps.</p><div class=\"choices\">" +
          sim.familles.map(function (f) {
            return '<button class="choice" data-sim-family="' + esc(f.id) + '"><span>' + esc(f.besoin) + "<small>" + esc(f.nom) + '</small></span><span class="go">→</span></button>';
          }).join("") + "</div></section>";
      } else if (!state.produit) {
        var list = sim.produits.filter(function (p) { return p.famille_id === fam.id; });
        html = '<div class="row"><button class="ghost" data-sim-back>← Retour</button><span class="eyebrow">Étape 2 sur 2</span><div class="progress"><span style="width:100%"></span></div></div>' +
          "<h1>Votre priorité pour ce choix ?</h1><p>" + esc(fam.conseil) + '</p><div class="choices">' +
          list.map(function (p) {
            return '<button class="choice" data-sim-produit="' + esc(p.id) + '"><span>' + esc(p.priorite) + "<small>" + esc(p.marque + " " + p.modele) + '</small></span><span class="go">→</span></button>';
          }).join("") + "</div>";
      } else {
        var p2 = find(sim.produits, state.produit);
        html = '<div class="row"><button class="ghost" data-sim-back>← Changer de priorité</button><button class="ghost" data-sim-restart>Recommencer</button></div>' +
          '<div class="eyebrow">Votre priorité · ' + esc(p2.priorite) + "</div><h1>" + esc(p2.marque + " " + p2.modele) + '</h1><p class="lead">' + esc(p2.usage) + "</p>" +
          '<div class="inline"><a class="cta" href="/produits/' + esc(p2.slug) + '/">Voir la fiche</a><a class="ghost" href="/categories/' + esc(fam.slug) + '/">Comparer les 4 modèles</a></div>' +
          '<div class="cols" style="margin-top:18px"><article class="box"><h2>Les chiffres</h2>' + measures(p2, fam) +
          '<small>Fiche du fabricant consultée le ' + esc(dateFr(p2.verifie_le)) + "</small> " +
          '<a href="' + esc(p2.source_url) + '" target="_blank" rel="noopener noreferrer">Vérifier sur le site de ' + esc(p2.marque) + " ↗</a></article>" +
          '<article class="box soft"><h2>Ce qu’il faut vérifier</h2><p>' + esc(p2.limite) + "</p><p>" + esc(fam.conseil) + "</p></article></div>" +
          '<div class="hint">Sélection par usage dans le catalogue. Aucun prix, aucun stock et aucune commission ne déterminent le résultat.</div>';
      }
      simEl.innerHTML = html;
    };
    simEl.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("button") : null;
      if (!t) return;
      if (t.hasAttribute("data-sim-family")) { state.famille = t.getAttribute("data-sim-family"); state.produit = null; draw(); }
      else if (t.hasAttribute("data-sim-produit")) { state.produit = t.getAttribute("data-sim-produit"); draw(); }
      else if (t.hasAttribute("data-sim-back")) { state.produit = null; draw(); }
      else if (t.hasAttribute("data-sim-restart")) { state.famille = null; state.produit = null; draw(); }
    });
    draw();
  }
})();
