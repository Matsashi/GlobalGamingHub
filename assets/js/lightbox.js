/*
 * Global Gaming Hub — visionneuse d'images (vanilla, sans dépendance).
 * Tout bouton [data-zoom] contenant une <img> ouvre l'image en grand dans un <dialog> natif (modal : focus piégé,
 * Échap pour fermer, focus rendu au déclencheur). Les images d'un même carrousel (ou d'un conteneur
 * [data-zoom-group]) forment une galerie : précédent/suivant, flèches du clavier. Clic sur le fond = fermer.
 * Les libellés viennent de <html lang> (fr / en).
 */
(function () {
  "use strict";

  if (typeof HTMLDialogElement === "undefined") return;   // repli : les images restent visibles, sans agrandissement
  var fr = (document.documentElement.lang || "").toLowerCase().indexOf("fr") === 0;
  var L = fr
    ? { close: "Fermer", prev: "Image précédente", next: "Image suivante", label: "Image agrandie", of: "sur" }
    : { close: "Close", prev: "Previous image", next: "Next image", label: "Enlarged image", of: "of" };

  var dialog, img, caption, btnPrev, btnNext, btnClose;
  var items = [], pos = 0, opener = null, group = null;

  function icon(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>';
  }

  function button(cls, label, path) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "carousel-btn " + cls;
    b.setAttribute("aria-label", label);
    b.innerHTML = icon(path);
    return b;
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", L.label);
    img = document.createElement("img");
    img.alt = "";
    caption = document.createElement("p");
    caption.className = "lightbox-caption";
    btnClose = button("lightbox-close", L.close, "M6 6l12 12M18 6L6 18");
    btnPrev = button("lightbox-prev", L.prev, "M15 5l-7 7 7 7");
    btnNext = button("lightbox-next", L.next, "M9 5l7 7-7 7");
    dialog.appendChild(img);
    dialog.appendChild(caption);
    dialog.appendChild(btnClose);
    dialog.appendChild(btnPrev);
    dialog.appendChild(btnNext);
    document.body.appendChild(dialog);

    btnClose.addEventListener("click", function () { dialog.close(); });
    btnPrev.addEventListener("click", function () { show(pos - 1); });
    btnNext.addEventListener("click", function () { show(pos + 1); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (items.length < 2) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); show(pos - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(pos + 1); }
    });
    dialog.addEventListener("close", function () {
      img.removeAttribute("src");
      // Le carrousel d'origine se cale sur la dernière image vue.
      var slide = items[pos] && items[pos].closest(".carousel-slide");
      var car = group && group.matches("[data-carousel]") ? group : null;
      if (car && slide) {
        var all = Array.prototype.slice.call(car.querySelectorAll(".carousel-slide"));
        var i = all.indexOf(slide);
        if (i >= 0) car.dispatchEvent(new CustomEvent("carousel:goto", { detail: i }));
      }
      if (opener && document.contains(opener) && !opener.closest("[inert]")) opener.focus({ preventScroll: true });
    });
  }

  function show(i) {
    pos = (i + items.length) % items.length;
    var src = items[pos];
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    caption.textContent = src.alt + (items.length > 1 ? "  (" + (pos + 1) + " " + L.of + " " + items.length + ")" : "");
    btnPrev.hidden = btnNext.hidden = items.length < 2;
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest && e.target.closest("[data-zoom]");
    var thumb = trigger && trigger.querySelector("img");
    if (!thumb) return;
    e.preventDefault();
    if (!dialog) build();
    opener = trigger;
    group = trigger.closest("[data-carousel], [data-zoom-group]") || trigger.parentNode;
    items = Array.prototype.slice.call(group.querySelectorAll("[data-zoom] img"));
    show(Math.max(0, items.indexOf(thumb)));
    dialog.showModal();
    btnClose.focus();
  });
})();
