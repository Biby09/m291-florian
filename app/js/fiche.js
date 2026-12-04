// Focale — page Fiche appareil : l'appareil demandé dans l'adresse (4-fiche-appareil.html?id=4).

const params = new URLSearchParams(window.location.search);
const idFiche = Number(params.get("id"));
const idsComparaison = lireIds(params.get("ids"));

const zoneEtat = document.getElementById("etat");
const contenu = document.getElementById("contenu-fiche");
const lienRetour = document.getElementById("lien-retour");

// Retour : vers la comparaison si on en vient, sinon vers les résultats
if (idsComparaison.length > 0) {
  lienRetour.href = adresseVers("3-comparaison.html", { id: null });
  lienRetour.textContent = "← Retour à la comparaison";
} else {
  lienRetour.href = adresseVers("2-resultats.html", { id: null });
}

function ouiNon(valeur) {
  return valeur ? "Oui" : "Non";
}

// Remplit une liste <dl> avec des paires libellé / valeur
function remplirListe(liste, paires) {
  liste.textContent = "";
  for (const paire of paires) {
    const ligne = document.createElement("div");
    const libelle = document.createElement("dt");
    libelle.textContent = paire[0];
    const valeur = document.createElement("dd");
    valeur.textContent = paire[1];
    ligne.append(libelle, valeur);
    liste.append(ligne);
  }
}

function afficherFiche(appareil) {
  const nom = nomAppareil(appareil);
  document.title = nom + " · Focale";
  document.getElementById("t-fiche").textContent = nom;
  document.getElementById("fiche-monture").textContent = appareil.formatCapteur + " · Monture " + appareil.monture;

  // La photo est créée ici : le HTML n'a pas d'<img> vide (un src vide n'est pas valide)
  const photo = document.createElement("img");
  photo.src = appareil.image;
  photo.alt = nom;
  document.getElementById("fiche-media").append(photo);
  document.getElementById("fiche-credit").textContent = appareil.imageCredit;

  // Les 3 étiquettes de specs clés, comme sur la maquette
  const tags = document.getElementById("fiche-tags");
  tags.textContent = "";
  const textesTags = [
    formaterNombre(appareil.resolutionMpx) + " Mpx",
    appareil.stabilisationCapteur ? "IBIS " + formaterNombre(appareil.stabilisationIl) + " IL" : "Sans IBIS",
    appareil.videoMax === "Aucune" ? "Pas de vidéo" : appareil.videoMax
  ];
  for (const texte of textesTags) {
    const tag = document.createElement("li");
    tag.textContent = texte;
    tags.append(tag);
  }

  document.getElementById("fiche-prix").textContent = formaterNombre(appareil.prixLancementUsd) + " USD";

  // Bouton : ajouter à la comparaison, ou y aller s'il y est déjà
  const boutonComparer = document.getElementById("fiche-comparer");
  if (idsComparaison.includes(appareil.id)) {
    boutonComparer.textContent = "Voir la comparaison";
    boutonComparer.href = adresseVers("3-comparaison.html", { id: null });
  } else {
    boutonComparer.textContent = "+ Ajouter à la comparaison";
    boutonComparer.href = adresseVers("3-comparaison.html", {
      ids: idsComparaison.concat(appareil.id).join(","),
      id: null
    });
  }

  remplirListe(document.getElementById("fiche-specs"), [
    ["Monture", appareil.monture],
    ["Capteur", appareil.formatCapteur],
    ["Résolution", formaterNombre(appareil.resolutionMpx) + " Mpx"],
    ["Plage ISO native", formaterNombre(appareil.isoMin) + " – " + formaterNombre(appareil.isoMax)],
    ["Stabilisation (IBIS)", appareil.stabilisationCapteur ? formaterNombre(appareil.stabilisationIl) + " IL (norme CIPA)" : "Non"],
    ["Rafale max. (RAW)", formaterNombre(appareil.rafaleMaxIs) + " i/s"],
    ["Vidéo max.", appareil.videoMax === "Aucune" ? "Pas de vidéo" : appareil.videoMax],
    ["Année de sortie", String(appareil.anneeSortie)]
  ]);

  remplirListe(document.getElementById("fiche-fonctions"), [
    ["Détection de l'œil", ouiNon(appareil.afDetectionOeil)],
    ["Détection de sujets", ouiNon(appareil.afDetectionSujets)],
    ["Stabilisation capteur", ouiNon(appareil.stabilisationCapteur)],
    ["4K 60p", ouiNon(appareil.video4k60p)],
    ["Vidéo 10 bits", ouiNon(appareil.video10Bits)],
    ["Profil Log", ouiNon(appareil.videoLog)]
  ]);

  contenu.hidden = false;
}

if (!idFiche) {
  zoneEtat.textContent = "Aucun appareil choisi. Ouvrez une fiche depuis la comparaison.";
} else {
  zoneEtat.textContent = "Chargement de la fiche…";

  fetch("data.json")
    .then(function (reponse) {
      if (!reponse.ok) {
        throw new Error("Fichier introuvable : code " + reponse.status);
      }
      return reponse.json();
    })
    .then(function (donnees) {
      const appareil = donnees.find(function (a) {
        return a.id === idFiche;
      });
      if (!appareil) {
        zoneEtat.textContent = "Cet appareil n'existe pas. Retournez aux résultats pour en choisir un.";
        return;
      }
      zoneEtat.textContent = "";
      afficherFiche(appareil);
    })
    .catch(function (erreur) {
      console.error(erreur);
      zoneEtat.textContent = "Impossible de charger la fiche. Rechargez la page dans un moment.";
    });
}
