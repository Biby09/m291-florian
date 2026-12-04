// Focale — petites fonctions communes à toutes les pages.
// D'une page à l'autre, tout passe par l'adresse :
// les filtres (?capteur=…), la recherche (?q=…), les appareils à comparer (?ids=1,4,9)
// et l'appareil de la fiche (?id=4).

// Nombres à la française : 24,2 et 2 499
function formaterNombre(nombre) {
  return nombre.toLocaleString("fr-CH", { maximumFractionDigits: 1 }).replace(/[’']/g, " ");
}

function nomAppareil(appareil) {
  return appareil.marque + " " + appareil.modele;
}

// Les id à comparer, écrits « 1,4,9 » dans l'adresse
function lireIds(texte) {
  if (!texte) {
    return [];
  }
  return texte.split(",").map(Number).filter(function (id) {
    return id > 0;
  });
}

// L'adresse d'une page, en gardant les paramètres de la page actuelle.
// changements : { nom: valeur } pour remplacer, { nom: null } pour retirer.
function adresseVers(page, changements) {
  const params = new URLSearchParams(window.location.search);
  for (const nom in changements) {
    const valeur = changements[nom];
    if (valeur === null || valeur === "") {
      params.delete(nom);
    } else {
      params.set(nom, valeur);
    }
  }
  const texte = params.toString();
  return texte ? page + "?" + texte : page;
}

// Les liens « Comparateur » (header et barre du bas sur mobile) et leur badge,
// puis les liens « Filtres » et « Résultats » de la barre du bas :
// tous gardent les filtres et les appareils cochés
function mettreAJourComparateur(ids) {
  const texteIds = ids.join(",");

  for (const lien of document.querySelectorAll(".compare-link")) {
    const badge = lien.querySelector(".badge");
    lien.href = adresseVers("3-comparaison.html", { ids: texteIds, id: null });
    badge.hidden = ids.length === 0;
    badge.textContent = ids.length;

    // Le nombre est annoncé sur le lien (aria-label n'est pas permis sur un simple <span>)
    const libelle = lien.id === "nav-comparer" ? "Comparer" : "Comparateur";
    if (ids.length === 0) {
      lien.removeAttribute("aria-label");
    } else {
      const appareils = ids.length > 1 ? " appareils sélectionnés" : " appareil sélectionné";
      lien.setAttribute("aria-label", libelle + ", " + ids.length + appareils);
    }
  }

  document.getElementById("nav-filtres").href = adresseVers("index.html", { ids: texteIds, id: null, q: null });
  document.getElementById("nav-resultats").href = adresseVers("2-resultats.html", { ids: texteIds, id: null });
}

mettreAJourComparateur(lireIds(new URLSearchParams(window.location.search).get("ids")));
