/*
 * Global Gaming Hub — carrousels du site (vanilla, sans dépendance).
 * Défilement natif (scroll-snap) : sans JavaScript, le visiteur peut déjà faire défiler les diapositives.
 * Ce script ajoute : boutons précédent/suivant, points (libellé accessible = nom de la diapositive via data-tab), flèches du clavier,
 * annonces polies, et — seulement pour [data-autoplay] — défilement automatique mis en pause au survol, au focus
 * et quand l'onglet est masqué. Aucun défilement automatique si l'utilisateur préfère réduire les animations.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAULT_DELAY = 5000;

  function setup(root) {
    var viewport = root.querySelector("[data-carousel-viewport]");
    var slides = Array.prototype.slice.call(root.querySelectorAll(".carousel-slide"));
    var dotsBox = root.querySelector("[data-carousel-dots]");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    var status = root.querySelector("[data-carousel-status]");
    if (!viewport || !dotsBox || !prev || !next || slides.length < 2) return;

    var auto = root.hasAttribute("data-autoplay") && !reduce;
    var labelOf = root.getAttribute("data-label-slide") || "of";
    var DELAY = parseInt(root.getAttribute("data-delay"), 10) || DEFAULT_DELAY;
    var labelSep = root.getAttribute("data-label-sep") || " ";
    var labelGoto = root.getAttribute("data-label-goto") || "Show";

    var index = 0;
    var hovering = false;
    var focusing = false;
    var timer = null;
    var scrollTimer = null;

    var dots = slides.map(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carousel-dot";
      var name = s.getAttribute("data-tab");
      b.setAttribute("aria-label", name ? labelGoto + " " + (i + 1) + labelSep + name : labelGoto + " " + (i + 1) + " " + labelOf + " " + slides.length);
      b.addEventListener("click", function () { goTo(i, true); });
      dotsBox.appendChild(b);
      return b;
    });

    function running() { return auto && !hovering && !focusing && !document.hidden; }

    function syncState() {
      slides.forEach(function (s, i) {
        // Les diapositives hors champ sont retirées de l'arbre d'accessibilité et de l'ordre de tabulation.
        if (i === index) { s.removeAttribute("aria-hidden"); s.removeAttribute("inert"); }
        else { s.setAttribute("aria-hidden", "true"); s.setAttribute("inert", ""); }
      });
      dots.forEach(function (d, i) {
        if (i === index) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
      // Annonces polies seulement quand le défilement est arrêté (jamais pendant le défilement automatique).
      viewport.setAttribute("aria-live", running() ? "off" : "polite");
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

    if (auto) {
      root.addEventListener("mouseenter", function () { hovering = true; syncState(); schedule(); });
      root.addEventListener("mouseleave", function () { hovering = false; syncState(); schedule(); });
      root.addEventListener("focusin", function () { focusing = true; syncState(); schedule(); });
      root.addEventListener("focusout", function (e) {
        if (!root.contains(e.relatedTarget)) { focusing = false; syncState(); schedule(); }
      });
      document.addEventListener("visibilitychange", function () { syncState(); schedule(); });
    }
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1, true); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1, true); }
    });
    window.addEventListener("resize", function () { viewport.scrollTo({ left: index * viewport.clientWidth, behavior: "auto" }); });

    // Pour la visionneuse : la diapositive affichée à l'agrandissement est suivie ici.
    root.addEventListener("carousel:goto", function (e) { if (typeof e.detail === "number") goTo(e.detail, false); });

    syncState();
    schedule();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), setup);
})();
