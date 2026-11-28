/**
 * shell.js : habillage commun de toutes les pages de Xofa.
 * Injecte l'en-tête (ticker + navigation), le pied de page, l'écran de
 * chargement (une fois par session) et le rideau de transition entre pages.
 * À inclure juste après <body> : l'en-tête est écrit de façon synchrone,
 * donc sans clignotement.
 */
(function () {
  "use strict";
  var D = document, root = D.documentElement;
  root.classList.add("js");
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html?$/, "") || "index";
  if (page === "") page = "index";

  var MARK = function (id) {
    return '<svg class="mark" viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs><linearGradient id="xg' + id + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ffb27a"/></linearGradient>' +
      '<linearGradient id="xi' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a59cff"/><stop offset="1" stop-color="#5a4bf0"/></linearGradient></defs>' +
      '<rect x="3" y="3" width="94" height="94" rx="26" fill="#10131f" stroke="rgba(236,232,255,.16)" stroke-width="2"/>' +
      '<path class="sb" d="M30 28 L70 72" stroke="url(#xi' + id + ')" stroke-width="11" stroke-linecap="round" fill="none"/>' +
      '<path class="sa" d="M28 72 L66 30" stroke="url(#xg' + id + ')" stroke-width="11" stroke-linecap="round" fill="none"/>' +
      '<path d="M56 28 H70 V42" stroke="#ffb27a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<circle class="dot" cx="50" cy="50" r="6.5" fill="#f3efe6"/></svg>';
  };
  window.XOFA_MARK = MARK;

  var chev = '<svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 1.5l5 5 5-5"/></svg>';
  var groups = [
    { label: "Marchés", items: [
      ["actions", "Actions", "Les cours des sociétés cotées"],
      ["obligations", "Obligations", "Emprunts d'État, institutions, titrisations"],
      ["indices", "Indices", "Composite, BRVM 30, Prestige, secteurs"],
      ["societes", "Sociétés cotées", "Qui fait quoi, secteur et pays"]
    ]},
    { label: "Outils", items: [
      ["bons-plans", "Bons plans", "Le classement du jour, méthode ouverte"],
      ["simulateur", "Simulateur", "Rétro-calcul, épargne, obligations"],
      ["portefeuille", "Mon portefeuille", "Votre liste, dans votre Google Drive"]
    ]},
    { label: "Apprendre", items: [
      ["histoire", "Histoire de la BRVM", "De la BVA de 1976 à aujourd'hui"],
      ["sgi", "SGI et SGO", "Les intermédiaires pour investir"],
      ["bourses-africaines", "Bourses africaines", "Les autres places du continent"],
      ["lexique", "Lexique", "Tous les termes, expliqués simplement"]
    ]}
  ];
  var detailFrom = { action: "actions", obligation: "obligations", indice: "indices" };
  var current = page === "detail" ? (detailFrom[new URLSearchParams(location.search).get("type")] || "actions") : page;

  var nav = '<a href="index.html" data-page="index.html"' + (current === "index" ? ' class="active"' : '') + '>Tableau de bord</a>';
  groups.forEach(function (g) {
    var active = g.items.some(function (i) { return i[0] === current; });
    nav += '<div class="nav-group' + (active ? ' active' : '') + '"><button type="button" aria-haspopup="true">' + g.label + chev + '</button><div class="nav-drop">' +
      g.items.map(function (i) { return '<a href="' + i[0] + '.html" data-page="' + i[0] + '.html"' + (i[0] === current ? ' class="active"' : '') + '>' + i[1] + '<span>' + i[2] + '</span></a>'; }).join("") +
      '</div></div>';
  });
  nav += '<a class="btn btn-primary btn-sm nav-cta" href="bons-plans.html">Bons plans du jour <span class="arr">→</span></a>';

  var header = '<header class="site-header">' +
    '<div class="ticker" id="ticker" aria-label="Défilement des cours"><div class="ticker-track"><span class="ticker-item">Chargement du marché…</span></div></div>' +
    '<div class="wrap topbar"><a href="index.html" class="brand" aria-label="Xofa, accueil">' + MARK("h") + '<div>Xofa<small>Bourse régionale · UEMOA</small></div></a>' +
    '<button class="nav-toggle" type="button" aria-label="Ouvrir le menu" aria-expanded="false"><span></span></button>' +
    '<nav class="nav" aria-label="Navigation principale">' + nav + '</nav></div></header>';

  var me = D.currentScript;
  if (me) me.insertAdjacentHTML("afterend", header);

  /* ------------------------------ Pied de page ------------------------------ */
  var footer = '<footer class="site-footer"><div class="wrap"><div class="foot-grid">' +
    '<div><a href="index.html" class="brand" style="margin-bottom:14px">' + MARK("f") + '<div>Xofa</div></a>' +
    '<p>Tableau de bord indépendant de la Bourse Régionale des Valeurs Mobilières, construit à partir des données publiques de <a href="https://www.brvm.org" target="_blank" rel="noopener" style="color:var(--indigo-2)">brvm.org</a>. Il ne remplace ni les publications officielles de la BRVM, ni le Bulletin Officiel de la Cote.</p></div>' +
    groups.map(function (g) {
      return '<div><h4>' + g.label + '</h4>' + g.items.map(function (i) { return '<a href="' + i[0] + '.html">' + i[1] + '</a>'; }).join("") + '</div>';
    }).join("") +
    '</div><div class="disclaimer">Cours différés, issus des pages publiques de brvm.org et historisés automatiquement. Xofa fournit des informations générales et des calculs indicatifs : rien sur ce site n\'est un conseil en investissement personnalisé. Les performances passées ne préjugent pas des performances futures. Avant toute décision, adressez-vous à une SGI agréée par l\'AMF-UMOA.' +
    '<br><br><a href="politique-confidentialite.html">Politique de confidentialité</a> · <a href="conditions-utilisation.html">Conditions d\'utilisation</a> · Xofa n\'est pas affilié à la BRVM.</div></div></footer>';

  function onReady(fn) { if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", fn); else fn(); }

  onReady(function () {
    var main = D.querySelector("main");
    if (main) main.insertAdjacentHTML("afterend", footer);
    else D.body.insertAdjacentHTML("beforeend", footer);
    initCurtain();
  });

  /* ------------------------------ Écran de chargement ------------------------------ */
  var seen = false;
  try { seen = sessionStorage.getItem("xofa_intro") === "1"; } catch (e) {}
  if (!seen && !REDUCED) {
    var ld = D.createElement("div");
    ld.className = "xo-loader";
    ld.setAttribute("aria-hidden", "true");
    ld.innerHTML = '<div class="inner">' + MARK("l") + '<div class="word">Xofa</div><div class="ticks">BRVM · XOF · UEMOA</div></div>';
    if (me) me.insertAdjacentElement("afterend", ld);
    try { sessionStorage.setItem("xofa_intro", "1"); } catch (e) {}
    var t0 = Date.now();
    var hide = function () {
      setTimeout(function () { ld.classList.add("done"); setTimeout(function () { ld.remove(); }, 700); }, Math.max(0, 1500 - (Date.now() - t0)));
    };
    if (D.readyState === "complete") hide(); else window.addEventListener("load", hide);
    setTimeout(hide, 3200);
  }

  /* ------------------------------ Rideau entre les pages ------------------------------ */
  function initCurtain() {
    if (REDUCED) return;
    var c = D.createElement("div");
    c.className = "page-curtain";
    c.setAttribute("aria-hidden", "true");
    var arrived = false;
    try { arrived = sessionStorage.getItem("xofa_nav") === "1"; sessionStorage.removeItem("xofa_nav"); } catch (e) {}
    if (arrived) { c.classList.add("cover", "instant"); }
    D.body.appendChild(c);
    if (arrived) {
      void c.offsetWidth;
      requestAnimationFrame(function () { c.classList.remove("instant"); c.classList.add("reveal"); c.classList.remove("cover"); });
      setTimeout(function () { c.classList.remove("reveal"); }, 600);
    }
    window.addEventListener("pageshow", function (e) { if (e.persisted) c.classList.remove("cover", "reveal"); });
    D.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      try { sessionStorage.setItem("xofa_nav", "1"); } catch (err) {}
      c.classList.remove("reveal");
      c.classList.add("cover");
      setTimeout(function () { location.href = url.href; }, 380);
    });
  }
})();
