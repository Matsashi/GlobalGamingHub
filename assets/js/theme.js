/* Thème clair/sombre : appliqué avant le rendu pour éviter tout flash.
   Préférence locale (localStorage, clé « ggh-theme »), sans cookie ni envoi réseau ;
   sans choix mémorisé, le thème suit le réglage du système (prefers-color-scheme). */
(function () {
  try {
    var t = localStorage.getItem("ggh-theme");
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  } catch (e) { /* stockage indisponible : on garde le thème système */ }
})();
