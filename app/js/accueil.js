// Focale — page d'accueil (Filtres) : le nombre d'appareils qui correspondent, en direct.
// Les règles des filtres sont dans js/filtres.js, partagé avec la page Résultats.

const formulaireFiltres = document.getElementById("form-filtres");
const zoneCompteur = document.getElementById("compteur");
const boutonReinitialiser = document.getElementById("reinitialiser");
const curseurs = formulaireFiltres.querySelectorAll(".range-input");

let tousLesAppareils = [];

// Compte les appareils qui passent les filtres choisis dans le formulaire
function mettreAJourCompteur() {
  if (tousLesAppareils.length === 0) {
    return;
  }

  const filtres = lireFiltres(new URLSearchParams(new FormData(formulaireFiltres)));
  const correspondants = tousLesAppareils.filter(function (appareil) {
    return passeLesFiltres(appareil, filtres);
  });

  const nombre = correspondants.length;
  if (nombre === 0) {
    zoneCompteur.textContent = "Aucun appareil ne correspond";
  } else if (nombre === 1) {
    zoneCompteur.textContent = "1 appareil correspond";
  } else {
    zoneCompteur.textContent = nombre + " appareils correspondent";
  }
}

// Retour depuis la page Résultats : on recoche les filtres lus dans l'adresse
function remplirDepuisAdresse() {
  const params = new URLSearchParams(window.location.search);
  // Les appareils cochés pour la comparaison (?ids=1,4,9) : on les garde pour la page Résultats
  document.getElementById("champ-ids").value = params.get("ids") || "";

  if (!aDesFiltres(params)) {
    return;
  }

  for (const champ of formulaireFiltres.elements) {
    if (!champ.name) {
      continue;
    }
    if (champ.type === "checkbox") {
      champ.checked = params.getAll(champ.name).includes(champ.value);
    } else if (params.has(champ.name)) {
      champ.value = params.get(champ.name);
      // js/curseurs.js écoute « change » sur les champs Min / Max et déplace le curseur
      champ.dispatchEvent(new Event("change"));
    }
  }
}

// Chaque case cochée, chaque curseur déplacé, chaque chiffre tapé
formulaireFiltres.addEventListener("input", mettreAJourCompteur);
formulaireFiltres.addEventListener("change", mettreAJourCompteur);

boutonReinitialiser.addEventListener("click", function () {
  formulaireFiltres.reset();
  // Les curseurs reviennent à leur valeur de départ : on remet à jour leur affichage
  for (const curseur of curseurs) {
    curseur.dispatchEvent(new Event("input", { bubbles: true }));
  }
  mettreAJourCompteur();
});

// Pas de preventDefault sur le submit : on veut justement aller sur la page Résultats,
// avec les filtres dans l'adresse (?capteur=APS-C&af=oeil…).

remplirDepuisAdresse();

fetch("data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Fichier introuvable : code " + reponse.status);
    }
    return reponse.json();
  })
  .then(function (donnees) {
    tousLesAppareils = donnees;
    mettreAJourCompteur();
  })
  .catch(function (erreur) {
    console.error(erreur);
    zoneCompteur.textContent = "Nombre d'appareils indisponible pour le moment";
  });
