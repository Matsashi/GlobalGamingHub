/*
 * Global Gaming Hub — carrousel de la page d'accueil (vanilla, sans dépendance).
 * Défilement natif (scroll-snap) : sans JavaScript, le visiteur peut déjà faire défiler les images au doigt ou à la souris.
 * Ce script ajoute : boutons précédent/suivant, points, défilement automatique avec pause (bouton, survol, focus,
 * onglet masqué), flèches du clavier, et annonces polies uniquement quand le défilement automatique est arrêté.
 * Aucun défilement automatique si l'utilisateur préfère réduire les animations.
 */
(function () {
  "use strict";

  var root = document.querySelector("[data-carousel]");
  if (!root) return;
  var viewport = root.querySelector("[data-carousel-viewport]");
  var slides = Array.prototype.slice.call(root.querySelectorAll(".carousel-slide"));
  var dotsBox = root.querySelector("[data-carousel-dots]");
  var prev = root.querySelector("[data-carousel-prev]");
  var next = root.querySelector("[data-carousel-next]");
  var toggle = root.querySelector("[data-carousel-toggle]");
  var status = root.querySelector("[data-carousel-status]");
  if (!viewport || slides.length < 2) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DELAY = 5000;
  var labelOf = root.getAttribute("data-label-slide") || "of";
  var labelPause = root.getAttribute("data-label-pause") || "Pause";
  var labelPlay = root.getAttribute("data-label-play") || "Play";
  var labelGoto = root.getAttribute("data-label-goto") || "Show image";

  var index = 0;
  var userPaused = reduce;   // pause demandée (bouton) ou imposée (préférence de réduction des animations)
  var hovering = false;
  var focusing = false;
  var timer = null;
  var scrollTimer = null;

  var dots = slides.map(function (_, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "carousel-dot";
    b.setAttribute("aria-label", labelGoto + " " + (i + 1) + " " + labelOf + " " + slides.length);
    b.addEventListener("click", function () { goTo(i, true); });
    dotsBox.appendChild(b);
    return b;
  });

  function running() { return !userPaused && !hovering && !focusing && !document.hidden; }

  function syncState() {
    slides.forEach(function (s, i) {
      if (i === index) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
    });
    dots.forEach(function (d, i) {
      if (i === index) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
    // Annonces polies seulement quand le défilement est arrêté (jamais pendant le défilement automatique).
    viewport.setAttribute("aria-live", running() ? "off" : "polite");
    if (toggle) {
      toggle.setAttribute("aria-label", userPaused ? labelPlay : labelPause);
      var pause = toggle.querySelector(".ico-pause"), play = toggle.querySelector(".ico-play");
      if (pause) pause.hidden = userPaused;
      if (play) play.hidden = !userPaused;
    }
  }

  function announce() {
    if (status && !running()) status.textContent = (index + 1) + " " + labelOf + " " + slides.length;
  }

  function goTo(i, user) {
    index = (i + slides.length) % slides.length;
    viewport.scrollTo({ left: index * viewport.clientWidth, behavior: reduce ? "auto" : "smooth" });
    syncState();
    if (user) announce();
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (running()) timer = setTimeout(function () { goTo(index + 1, false); }, DELAY);
  }

  // Le visiteur fait défiler à la main (doigt, molette, barre) : on suit la position.
  viewport.addEventListener("scroll", function () {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      var i = Math.round(viewport.scrollLeft / viewport.clientWidth);
      if (i !== index && i >= 0 && i < slides.length) { index = i; syncState(); announce(); schedule(); }
    }, 120);
  }, { passive: true });

  prev.addEventListener("click", function () { goTo(index - 1, true); });
  next.addEventListener("click", function () { goTo(index + 1, true); });
  if (toggle) {
    if (!reduce) toggle.hidden = false;
    toggle.addEventListener("click", function () { userPaused = !userPaused; syncState(); schedule(); });
  }

  root.addEventListener("mouseenter", function () { hovering = true; syncState(); schedule(); });
  root.addEventListener("mouseleave", function () { hovering = false; syncState(); schedule(); });
  root.addEventListener("focusin", function () { focusing = true; syncState(); schedule(); });
  root.addEventListener("focusout", function (e) {
    if (!root.contains(e.relatedTarget)) { focusing = false; syncState(); schedule(); }
  });
  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1, true); }
    else if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1, true); }
  });
  document.addEventListener("visibilitychange", function () { syncState(); schedule(); });
  window.addEventListener("resize", function () { viewport.scrollTo({ left: index * viewport.clientWidth, behavior: "auto" }); });

  syncState();
  schedule();
})();
