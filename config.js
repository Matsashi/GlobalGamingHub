/*
 * Configuration du site de Global Gaming Hub (GGH).
 *
 * C'est le SEUL fichier à modifier pour :
 *   - les informations légales de l'éditeur et de l'hébergeur (mentions légales, confidentialité, contact) ;
 *   - la version proposée au téléchargement (à mettre à jour à chaque release publique).
 *
 * Toute valeur commençant par « [À COMPLÉTER » est affichée en surbrillance sur le site tant qu'elle n'est pas
 * remplacée. Ne publiez pas le site avant d'avoir complété ces champs.
 *
 * Aucune donnée n'est envoyée nulle part : ce fichier est simplement lu par assets/js/main.js dans le navigateur.
 */
window.GGH_CONFIG = {
  /* Dernière version publiée sur https://github.com/Matsashi/UniversalGamingTracker/releases
     (sans le « v »). Sert à construire les liens directs vers les fichiers. */
  version: "1.0.0.10",

  /* Préfixe des fichiers de la release ci-dessus : "UGT" jusqu'à 1.0.0.10, "GGH" à partir de la release de
     transition (la première publiée sous le nom GGH). Il change aussi les suffixes des archives :
       UGT → UGT-<v>-portable.zip, UGT-<v>-linux-x64.tar.gz, exécutable UGT.exe, commande ugt ;
       GGH → GGH-<v>-portable-win-x64.zip, GGH-<v>-linux-x64.tgz, exécutable GGH.exe, commande ggh.
     À passer à "GGH" en même temps que la version de la release de transition. */
  filePrefix: "UGT",

  /* Dépôt PUBLIC des releases (le dépôt de code est privé et ne doit jamais être lié). */
  repo: "Matsashi/UniversalGamingTracker",

  /* Adresse publique du site. Si elle change (domaine personnalisé…), la reporter aussi dans sitemap.xml,
     robots.txt et les balises <link rel="canonical"> / Open Graph des pages HTML (rechercher « matsashi.github.io »). */
  siteUrl: "https://matsashi.github.io/GlobalGamingHub/",

  /* Date de dernière mise à jour des pages légales. */
  legalUpdated: "18 décembre 2026",

  /* Éditeur du site et du logiciel (LCEN, art. 6-III). */
  editor: {
    name: "Matsashi",
    status: "Particulier",
    address: "Not found",
    phone: "Not found",
    email: "matsashi28@gmail.com",
    publicationDirector: "Matsashi",
    pseudo: "Matsashi"
  },

  /* Hébergeur du site. Valeurs par défaut pour GitHub Pages : à confirmer si un autre hébergement est choisi. */
  host: {
    name: "GitHub, Inc.",
    address: "88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis",
    phone: "not found",
    website: "https://github.com"
  }
};
