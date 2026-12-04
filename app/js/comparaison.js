// Focale — page Comparaison : les appareils cochés sur la page Résultats.
// Ils arrivent dans l'adresse : 3-comparaison.html?ids=1,4,9 (avec les filtres et la recherche).

const zoneEtat = document.getElementById("etat");
const zoneTableau = document.getElementById("zone-tableau");
const teteTableau = document.getElementById("tete-comparaison");
const corpsTableau = document.getElementById("corps-comparaison");
const legende = document.getElementById("legende-comparaison");

const idsChoisis = lireIds(new URLSearchParams(window.location.search).get("ids"));

// Retour et « + » : la page Résultats, avec les mêmes filtres et les mêmes cases cochées
const adresseResultats = adresseVers("2-resultats.html", { id: null });
document.querySelector(".back-link").href = adresseResultats;
document.getElementById("ajouter-appareil").href = adresseResultats;

function ouiNon(valeur) {
  return valeur ? "Oui" : "Non";
}

// Une ligne du tableau par critère, dans le vocabulaire commun à toutes les marques
const lignes = [
  { critere: "Monture", valeur: function (a) { return a.monture; } },
  { critere: "Capteur", valeur: function (a) { return a.formatCapteur; } },
  { critere: "Résolution", valeur: function (a) { return formaterNombre(a.resolutionMpx) + " Mpx"; } },
  { critere: "Plage ISO native", valeur: function (a) { return formaterNombre(a.isoMin) + " – " + formaterNombre(a.isoMax); } },
  { critere: "Détection de l'œil", valeur: function (a) { return ouiNon(a.afDetectionOeil); } },
  { critere: "Détection de sujets", valeur: function (a) { return ouiNon(a.afDetectionSujets); } },
  {
    critere: "Stabilisation capteur (IBIS, norme CIPA)",
    valeur: function (a) { return a.stabilisationCapteur ? formaterNombre(a.stabilisationIl) + " IL" : "Non"; }
  },
  { critere: "Rafale max. (RAW, pleine définition)", valeur: function (a) { return formaterNombre(a.rafaleMaxIs) + " i/s"; } },
  { critere: "Vidéo max.", valeur: function (a) { return a.videoMax === "Aucune" ? "Pas de vidéo" : a.videoMax; } },
  { critere: "4K 60p", valeur: function (a) { return ouiNon(a.video4k60p); } },
  { critere: "Vidéo 10 bits", valeur: function (a) { return ouiNon(a.video10Bits); } },
  { critere: "Profil Log", valeur: function (a) { return ouiNon(a.videoLog); } },
  { critere: "Année de sortie", valeur: function (a) { return String(a.anneeSortie); } },
  { critere: "Prix de lancement", valeur: function (a) { return formaterNombre(a.prixLancementUsd) + " USD"; } }
];

// L'en-tête : photo, nom (vers la fiche), monture, et un lien pour retirer l'appareil
function afficherEnTete(appareils) {
  const ligne = document.createElement("tr");

  const coin = document.createElement("th");
  coin.scope = "col";
  coin.className = "crit-head";
  coin.textContent = "Critère";
  ligne.append(coin);

  for (const appareil of appareils) {
    const cellule = document.createElement("th");
    cellule.scope = "col";

    const bloc = document.createElement("div");
    bloc.className = "compare-device";

    const media = document.createElement("div");
    media.className = "product-media small avec-photo";
    const photo = document.createElement("img");
    photo.src = appareil.image;
    photo.alt = nomAppareil(appareil);
    media.append(photo);

    const lienFiche = document.createElement("a");
    lienFiche.className = "device-name";
    lienFiche.href = adresseVers("4-fiche-appareil.html", { id: appareil.id });
    lienFiche.textContent = nomAppareil(appareil) + " ";
    const indice = document.createElement("span");
    indice.className = "device-link-hint";
    indice.textContent = "Voir la fiche →";
    lienFiche.append(indice);

    const monture = document.createElement("span");
    monture.className = "device-mount";
    monture.textContent = appareil.monture;

    const autresIds = idsChoisis.filter(function (id) {
      return id !== appareil.id;
    });
    const lienRetirer = document.createElement("a");
    lienRetirer.className = "device-remove";
    lienRetirer.href = adresseVers("3-comparaison.html", { ids: autresIds.join(",") });
    lienRetirer.textContent = "Retirer";
    lienRetirer.setAttribute("aria-label", "Retirer le " + nomAppareil(appareil) + " de la comparaison");

    bloc.append(media, lienFiche, monture, lienRetirer);
    cellule.append(bloc);
    ligne.append(cellule);
  }

  teteTableau.textContent = "";
  teteTableau.append(ligne);
}

// Le corps : une ligne par critère, une colonne par appareil
function afficherLignes(appareils) {
  corpsTableau.textContent = "";

  for (const ligneCritere of lignes) {
    const ligne = document.createElement("tr");

    const titre = document.createElement("th");
    titre.scope = "row";
    titre.textContent = ligneCritere.critere;
    ligne.append(titre);

    for (const appareil of appareils) {
      const cellule = document.createElement("td");
      cellule.textContent = ligneCritere.valeur(appareil);
      ligne.append(cellule);
    }

    corpsTableau.append(ligne);
  }
}

if (idsChoisis.length === 0) {
  zoneEtat.textContent = "Aucun appareil à comparer pour l'instant. Cochez des appareils dans les résultats, puis cliquez sur « Comparer ».";
} else {
  zoneEtat.textContent = "Chargement de la comparaison…";

  fetch("data.json")
    .then(function (reponse) {
      if (!reponse.ok) {
        throw new Error("Fichier introuvable : code " + reponse.status);
      }
      return reponse.json();
    })
    .then(function (donnees) {
      // Les appareils choisis, dans l'ordre où ils ont été cochés
      const appareils = [];
      for (const id of idsChoisis) {
        const appareil = donnees.find(function (a) {
          return a.id === id;
        });
        if (appareil) {
          appareils.push(appareil);
        }
      }

      if (appareils.length === 0) {
        zoneEtat.textContent = "Les appareils demandés n'existent pas. Retournez aux résultats pour en choisir.";
        return;
      }

      zoneEtat.textContent = "";
      legende.textContent = "Comparaison technique : " + appareils.map(nomAppareil).join(", ");
      afficherEnTete(appareils);
      afficherLignes(appareils);
      zoneTableau.hidden = false;
    })
    .catch(function (erreur) {
      console.error(erreur);
      zoneEtat.textContent = "Impossible de charger la comparaison. Rechargez la page dans un moment.";
    });
}
