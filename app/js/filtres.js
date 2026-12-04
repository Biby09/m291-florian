// Focale — les filtres, partagés par l'accueil (compteur en direct)
// et par la page Résultats (cartes filtrées).
// Les filtres arrivent toujours sous forme de paramètres « nom=valeur » :
// ceux du formulaire de l'accueil, ou ceux de l'adresse (?capteur=APS-C&af=oeil…).

// Un nombre lu dans les paramètres : « 51 200 » devient 51200. null si absent.
function lireNombre(params, nom) {
  const texte = params.get(nom);
  if (texte === null || texte.trim() === "") {
    return null;
  }
  return Number(texte.replace(/\D/g, ""));
}

// Rassemble tous les filtres choisis dans un seul objet
function lireFiltres(params) {
  return {
    capteurs: params.getAll("capteur"),
    resoMin: lireNombre(params, "resoMin"),
    resoMax: lireNombre(params, "resoMax"),
    isoMin: lireNombre(params, "isoMin"), // bornes de l'ISO max natif
    isoMax: lireNombre(params, "isoMax"),
    prixMin: lireNombre(params, "prixMin"),
    prixMax: lireNombre(params, "prixMax"),
    criteres: params.getAll("af").concat(params.getAll("stab"), params.getAll("video"))
  };
}

// Vrai si au moins un filtre est présent dans les paramètres
function aDesFiltres(params) {
  const noms = ["capteur", "resoMin", "resoMax", "isoMin", "isoMax", "prixMin", "prixMax", "af", "stab", "video"];
  return noms.some(function (nom) {
    return params.has(nom);
  });
}

function dansIntervalle(valeur, min, max) {
  return (min === null || valeur >= min) && (max === null || valeur <= max);
}

// Chaque case à cocher et l'étiquette de data.json qu'elle vérifie
const criteresCases = {
  oeil: function (appareil) { return appareil.afDetectionOeil; },
  sujets: function (appareil) { return appareil.afDetectionSujets; },
  ibis: function (appareil) { return appareil.stabilisationCapteur; },
  "5il": function (appareil) { return appareil.stabilisationIl >= 5; },
  "4k60p": function (appareil) { return appareil.video4k60p; },
  "10bits": function (appareil) { return appareil.video10Bits; },
  log: function (appareil) { return appareil.videoLog; }
};

// Vrai si l'appareil passe tous les filtres
function passeLesFiltres(appareil, filtres) {
  // Capteur : un des formats cochés (aucun coché = tous les formats)
  if (filtres.capteurs.length > 0 && !filtres.capteurs.includes(appareil.formatCapteur)) {
    return false;
  }

  if (!dansIntervalle(appareil.resolutionMpx, filtres.resoMin, filtres.resoMax)) {
    return false;
  }
  if (!dansIntervalle(appareil.isoMax, filtres.isoMin, filtres.isoMax)) {
    return false;
  }
  if (!dansIntervalle(appareil.prixLancementUsd, filtres.prixMin, filtres.prixMax)) {
    return false;
  }

  // Autofocus, stabilisation, vidéo : chaque case cochée doit être respectée
  // (une valeur inconnue dans l'adresse est ignorée)
  return filtres.criteres.every(function (critere) {
    const test = criteresCases[critere];
    return test ? test(appareil) : true;
  });
}
