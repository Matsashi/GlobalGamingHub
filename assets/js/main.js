/*
 * Global Gaming Hub — script du site (vanilla, sans dépendance).
 * - remplit les champs [data-cfg] à partir de config.js ;
 * - construit les liens de téléchargement directs pour la version de config.js ;
 * - adapte le bouton principal au système du visiteur (détection locale, rien n'est envoyé) ;
 * - gère l'interrupteur de langue de l'en-tête (le site n'a qu'un thème sombre et n'écrit rien dans le stockage local).
 * Sans JavaScript, le site reste utilisable : les liens pointent vers la page des releases.
 */
(function () {
  "use strict";

  var cfg = window.GGH_CONFIG || {};
  var TODO = "[À COMPLÉTER";

  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, cfg);
  }

  function isTodo(v) { return typeof v === "string" && v.indexOf(TODO) === 0; }

  /* 1. Champs de configuration ------------------------------------------------------------- */
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var v = get(el.getAttribute("data-cfg"));
    if (v == null) return;
    el.textContent = v;
    el.classList.toggle("todo", isTodo(v));
    var kind = el.getAttribute("data-cfg-link");
    if (kind && !isTodo(v)) {
      if (kind === "mailto") el.setAttribute("href", "mailto:" + v);
      else if (kind === "tel") el.setAttribute("href", "tel:" + v.replace(/[^+\d]/g, ""));
      else el.setAttribute("href", v);
    }
  });

  /* 2. Liens de téléchargement --------------------------------------------------------------- */
  var version = cfg.version;
  var repo = cfg.repo || "Matsashi/UniversalGamingTracker";
  // Préfixe des fichiers de la release (config.js › filePrefix). Les archives UGT et GGH n'ont pas les mêmes suffixes
  // (voir docs/Renommage-UGT-GGH.md) : les archives GGH ne doivent pas être prises par les anciennes versions.
  var prefix = cfg.filePrefix === "GGH" ? "GGH" : "UGT";
  var legacy = prefix === "UGT";
  var files = version ? {
    setup: prefix + "-Setup-" + version + ".exe",
    portable: prefix + "-" + version + (legacy ? "-portable.zip" : "-portable-win-x64.zip"),
    linux: prefix + "-" + version + (legacy ? "-linux-x64.tar.gz" : "-linux-x64.tgz"),
    android: prefix + "-" + version + "-android.apk",
    ios: prefix + "-" + version + "-ios.ipa"
  } : {};
  var base = "https://github.com/" + repo + "/releases/download/v" + version + "/";

  // Noms qui dépendent du préfixe : exécutable portable, commande Linux, extension de l'archive Linux.
  var names = { exe: prefix + ".exe", cmd: prefix.toLowerCase(), linuxExt: legacy ? ".tar.gz" : ".tgz" };
  document.querySelectorAll("[data-name]").forEach(function (el) {
    var v = names[el.getAttribute("data-name")];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-file]").forEach(function (el) {
    var v = files[el.getAttribute("data-file")];
    if (v) el.textContent = v;
  });

  document.querySelectorAll("[data-dl]").forEach(function (a) {
    var name = files[a.getAttribute("data-dl")];
    if (!name) return;
    a.setAttribute("href", base + name);
    var label = a.querySelector("[data-dl-file]");
    if (label) label.textContent = name;
  });
  document.querySelectorAll("[data-sig]").forEach(function (a) {
    var name = files[a.getAttribute("data-sig")];
    if (name) a.setAttribute("href", base + name + ".sig");
  });
  document.querySelectorAll("[data-version]").forEach(function (el) {
    if (version) el.textContent = version;
  });
  document.querySelectorAll("[data-release-page]").forEach(function (a) {
    if (version) a.setAttribute("href", "https://github.com/" + repo + "/releases/tag/v" + version);
  });

  /* 3. Détection du système (dans le navigateur uniquement) ------------------------------------ */
  function detectOs() {
    var ua = navigator.userAgent || "";
    var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    if (/android/i.test(ua)) return "android";
    if (/iphone|ipad|ipod/i.test(ua) || (/mac/i.test(platform) && navigator.maxTouchPoints > 1)) return "ios";
    if (/win/i.test(platform) || /windows/i.test(ua)) return "windows";
    if (/linux|x11/i.test(platform) || /linux/i.test(ua)) return "linux";
    if (/mac/i.test(platform)) return "mac";
    return null;
  }

  var os = detectOs();
  var isEn = (document.documentElement.lang || "").indexOf("en") === 0;
  var labels = isEn
    ? { windows: "Download for Windows", linux: "Download for Linux", android: "Download for Android", ios: "Get the iOS app (sideload)" }
    : { windows: "Télécharger pour Windows", linux: "Télécharger pour Linux", android: "Télécharger pour Android", ios: "Obtenir l'app iOS (sideload)" };
  var primaryTarget = { windows: "setup", linux: "linux", android: "android", ios: "ios" };

  var primary = document.getElementById("dl-primary");
  if (primary && os && labels[os]) {
    var key = primaryTarget[os];
    // iOS : le fichier seul ne suffit pas, on renvoie vers les explications.
    if (os === "ios") {
      var iosHelp = document.querySelector("[data-ios-help]");
      primary.setAttribute("href", iosHelp ? iosHelp.getAttribute("data-ios-help") : primary.getAttribute("href"));
    } else if (files[key]) {
      primary.setAttribute("href", base + files[key]);
    }
    var text = primary.querySelector("[data-primary-label]");
    if (text) text.textContent = labels[os];
  }
  if (os === "mac") {
    document.querySelectorAll("[data-mac-note]").forEach(function (el) { el.hidden = false; });
  }

  /* 4. Interrupteur de langue de l'en-tête ------------------------------------------------------------ */
  document.querySelectorAll("[data-lang-switch]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.location.href = btn.getAttribute("data-lang-url"); });
  });

  /* 4b. En-tête : grand en haut de page, rétréci dès que l'on défile ---------------------------- */
  var scrollTicking = false;
  function updateHeaderState() {
    scrollTicking = false;
    document.documentElement.classList.toggle("is-scrolled", (window.scrollY || document.documentElement.scrollTop) > 10);
  }
  window.addEventListener("scroll", function () {
    if (!scrollTicking) { scrollTicking = true; window.requestAnimationFrame(updateHeaderState); }
  }, { passive: true });
  window.addEventListener("pageshow", updateHeaderState);
  updateHeaderState();

  /* 5. Année du pied de page -------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
