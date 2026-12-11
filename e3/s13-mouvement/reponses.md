# Exercice 1 — Le mouvement utile : réponses

## Étape 2 : le test « enlevez le mouvement »

- **Cartes qui pivotent et grossissent au survol** (`.carte:hover`) — N'apprend rien : la carte ne se clique pas. En bougeant au survol, elle promet un clic qui n'existe pas. Supprimée.
- **Titre qui clignote** (`header h1` + `@keyframes clignote`) — N'apprend rien : il clignote sans rien dire, sans fin et plus de cinq secondes, sans moyen de l'arrêter (WCAG 2.2.2, niveau A). Supprimé.

## Ce qui reste, et ce que chaque mouvement dit

- **Bouton « Ouvert maintenant »** : la couleur glisse au clic (« je vous ai entendu ») et un halo apparaît au survol (« ceci se clique »).
- **Cartes** : elles apparaissent en fondu au chargement et à chaque lettre tapée (« la liste a changé »).
- **`prefers-reduced-motion: reduce`** : plus de transition ni d'animation. Le bloc est à la fin du fichier, car à force égale la dernière règle gagne.

## Pour les rapides — opacity et transform plutôt que margin-top

`opacity` et `transform` sont calculés par la carte graphique, sans recalculer la mise en page : l'animation reste fluide. Animer `margin-top` déplacerait aussi tous les éléments en dessous, et le navigateur devrait recalculer la page à chaque image.
