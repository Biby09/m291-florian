// Focale — cartes de l'écran Résultats chargées depuis data.json
// Page : 2-resultats.html, data.json est dans le même dossier

const conteneur = document.getElementById("liste-cartes");
const zoneEtat = document.getElementById("etat");
const zoneCompte = document.getElementById("compte");
const modeleIllustration = document.getElementById("modele-illustration");

let tousLesLieux = [];

// Les id des appareils cochés. Ils restent cochés même quand une recherche redessine les cartes.
// Au retour de la comparaison, ils arrivent dans l'adresse (?ids=1,4,9).
const appareilsSelectionnes = new Set(lireIds(new URLSearchParams(window.location.search).get("ids")));
const zoneSelection = document.getElementById("compte-selection");
const boutonComparer = document.getElementById("bouton-comparer");

// Met à jour « N appareils sélectionnés » et « Comparer (N) »
function mettreAJourSelection() {
  const nombre = appareilsSelectionnes.size;
  if (nombre === 0) {
    zoneSelection.textContent = "Aucun appareil sélectionné";
  } else if (nombre === 1) {
    zoneSelection.textContent = "1 appareil sélectionné";
  } else {
    zoneSelection.textContent = nombre + " appareils sélectionnés";
  }
  boutonComparer.textContent = "Comparer (" + nombre + ")";

  // Les liens vers les autres pages gardent les filtres, la recherche et la sélection
  const ids = Array.from(appareilsSelectionnes).join(",");
  const recherche = champRecherche.value.trim();
  boutonComparer.href = adresseVers("3-comparaison.html", { ids: ids, q: recherche });
  const adresseFiltres = adresseVers("index.html", { ids: ids, q: null });
  document.querySelector(".back-link").href = adresseFiltres;
  document.querySelector(".section-head .btn-secondary").href = adresseFiltres;
  document.getElementById("lien-filtres").href = adresseFiltres;
  mettreAJourComparateur(Array.from(appareilsSelectionnes));
}

// Une carte par fiche de la liste reçue
function afficherLieux(liste) {
  conteneur.textContent = "";

  for (const lieu of liste) {
    const nom = lieu.marque + " " + lieu.modele;
    const idCase = "sel-" + lieu.id;
    const estCoche = appareilsSelectionnes.has(lieu.id);

    const element = document.createElement("li");

    const carte = document.createElement("article");
    carte.className = "product-card";
    if (estCoche) {
      carte.classList.add("is-selected");
    }

    // Illustration
    const illustration = document.createElement("div");
    illustration.className = "product-media";
    if (lieu.image) {
      // Photo de data.json (Wikimedia Commons, crédits dans credits.html)
      illustration.classList.add("avec-photo");
      const photo = document.createElement("img");
      photo.src = lieu.image;
      photo.alt = nom;
      photo.loading = "lazy";
      illustration.append(photo);
    } else {
      // Fiche sans photo : le dessin
      illustration.setAttribute("role", "img");
      illustration.setAttribute("aria-label", "Illustration du " + nom);
      illustration.append(modeleIllustration.content.cloneNode(true));
    }

    // Corps de la carte
    const corps = document.createElement("div");
    corps.className = "product-body";

    const selection = document.createElement("div");
    selection.className = "product-select check";

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.id = idCase;
    caseACocher.checked = estCoche;

    // Cocher ou décocher : le contour orange suit la case
    caseACocher.addEventListener("change", function () {
      if (caseACocher.checked) {
        appareilsSelectionnes.add(lieu.id);
      } else {
        appareilsSelectionnes.delete(lieu.id);
      }
      carte.classList.toggle("is-selected", caseACocher.checked);
      mettreAJourSelection();
    });

    const titre = document.createElement("h3");
    titre.className = "product-name";
    const etiquette = document.createElement("label");
    etiquette.htmlFor = idCase;
    etiquette.textContent = nom;
    titre.append(etiquette);

    selection.append(caseACocher, titre);

    const monture = document.createElement("p");
    monture.className = "product-mount";
    monture.textContent = lieu.formatCapteur + " · " + lieu.monture;

    const specsPhoto = document.createElement("p");
    specsPhoto.className = "product-specs";
    specsPhoto.textContent = formaterNombre(lieu.resolutionMpx) + " Mpx · " + formaterNombre(lieu.rafaleMaxIs) + " i/s";

    const texteStabilisation = lieu.stabilisationCapteur
      ? "IBIS " + formaterNombre(lieu.stabilisationIl) + " IL"
      : "Sans IBIS";
    const texteVideo = lieu.videoMax === "Aucune" ? "Pas de vidéo" : lieu.videoMax;

    const specsVideo = document.createElement("p");
    specsVideo.className = "product-specs";
    specsVideo.textContent = texteStabilisation + " · " + texteVideo;

    const prix = document.createElement("p");
    prix.className = "product-price";
    prix.textContent = formaterNombre(lieu.prixLancementUsd) + " USD";

    corps.append(selection, monture, specsPhoto, specsVideo, prix);
    carte.append(illustration, corps);

    // Toute la carte se clique pour la sélectionner : son survol ne promet pas un clic qui n'existe pas
    carte.addEventListener("click", function (event) {
      if (event.target.closest("input, label, a")) {
        return; // la case et son nom gèrent déjà le clic
      }
      caseACocher.click();
    });
    element.append(carte);
    conteneur.append(element);
  }

  zoneCompte.textContent = liste.length + (liste.length > 1 ? " appareils" : " appareil");
}

// ----- Votre code de la semaine 11 commence ici -----

zoneEtat.textContent = "Chargement des appareils…";

fetch("data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Fichier introuvable : code " + reponse.status);
    }
    return reponse.json();
  })
  .then(function (donnees) {
    zoneEtat.textContent = "";
    tousLesLieux = donnees;
    if (tousLesLieux.length === 0) {
      zoneEtat.textContent = "Aucun appareil pour le moment.";
      return;
    }
    appliquerFiltres();
  })
  .catch(function (erreur) {
    console.error(erreur);
    zoneEtat.textContent = "Impossible de charger les appareils. Rechargez la page dans un moment.";
  });

// ----- Semaine 12 : la recherche -----

// Le champ de recherche du header
const champRecherche = document.getElementById("recherche");
const formulaireRecherche = document.querySelector(".search");

// L'adresse de la page apporte la recherche (?q=…) et les filtres de l'accueil (?capteur=…)
const paramsAdresse = new URLSearchParams(window.location.search);
champRecherche.value = paramsAdresse.get("q") || "";
const filtresAccueil = lireFiltres(paramsAdresse); // règles dans js/filtres.js

// Filtres actifs : on le dit (les liens sont mis à jour par mettreAJourSelection)
document.getElementById("resume-filtres").hidden = !aDesFiltres(paramsAdresse);

// Garde les fiches qui passent les filtres de l'accueil
// et dont la marque, le modèle ou la monture contient le texte tapé
function appliquerFiltres() {
  const texte = champRecherche.value.trim().toLowerCase();

  const resultats = tousLesLieux.filter(function (lieu) {
    const texteOk = (lieu.marque + " " + lieu.modele).toLowerCase().includes(texte)
      || lieu.monture.toLowerCase().includes(texte);
    return texteOk && passeLesFiltres(lieu, filtresAccueil);
  });

  afficherLieux(resultats);
  document.getElementById("aucun-resultat").hidden = resultats.length > 0;
  mettreAJourSelection();
}

champRecherche.addEventListener("input", function () {
  appliquerFiltres();
});

// Sur cette page, Entrée dans le champ ne recharge pas : la liste est déjà filtrée
formulaireRecherche.addEventListener("submit", function (event) {
  event.preventDefault();
});
