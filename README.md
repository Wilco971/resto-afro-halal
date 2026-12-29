# Revue : finitions de « Composer mon repas »

Corrections demandées le 29 décembre 2026 pour l’Édition Signature de Resto Afro Halal. Elles sont sur la branche [`claude/finitions-ui-ux`](https://github.com/Wilco971/resto-afro-halal/tree/claude/finitions-ui-ux) et **ne sont pas en ligne**.

- [Voir les modifications du code](https://github.com/Wilco971/resto-afro-halal/compare/main...claude/finitions-ui-ux)
- [Site en ligne, version précédente](https://wilco971.github.io/resto-afro-halal/signature.html)

## Avant / après

[![Avant et après : sauce versée, poulet riz alloco, confirmation, collection](avant-apres.jpg)](https://github.com/Wilco971/resto-afro-halal/raw/revue/avant-apres.jpg)

## Vidéos de la nouvelle version

- [Télécharger composer-mon-repas.mp4](https://github.com/Wilco971/resto-afro-halal/raw/revue/composer-mon-repas.mp4) (9 Mo), 1 min 14 sur téléphone : mafé et riz (0:06), alloco (0:14), sans persil (0:18), jus (0:22), boîte kraft (0:26), thiep (0:35), saka saka (0:50), poulet braisé (1:03), pastels (1:10)
- [Télécharger atelier-3d.mp4](https://github.com/Wilco971/resto-afro-halal/raw/revue/atelier-3d.mp4) (7 Mo), 32 secondes sur téléphone : mafé, thiep poisson (0:07), thiep poulet ou viande (0:12), saka saka (0:17), poulet braisé (0:21), pastels (0:26)

Si la vidéo ne peut pas être lue, les mêmes animations sont ici image par image, avec le temps écoulé depuis le toucher :

[![Riz blanc et sauce, alloco, jus frais, boîte kraft et confirmation, image par image](animations-image-par-image.jpg)](https://github.com/Wilco971/resto-afro-halal/raw/revue/animations-image-par-image.jpg)

## Corrections

| Priorité | Ce qui a changé |
| --- | --- |
| P1. Animations | Riz, sauce, morceaux, persil, boissons et vapeur s’arrêtent sous le titre et passent derrière les commandes |
| P2. Confirmation | Carte agrandie, total en grand, textes raccourcis, « Compléter ma demande » en bouton sombre juste sous le total |
| P3. Réalisme | Alloco, bobolo et chikwangue à l’échelle d’une assiette de 27 cm, posés le long du bord, sans dépasser ; ombre de contact nette et ombre large |
| P4. Navigation | Flèches de 48 px (44 px sur les petits écrans) et rang du plat « 1 / 6 » |
| P5. Carrousel | Miniatures, noms et prix plus lisibles ; fondu, flèche et léger glissement à la première ouverture |
| P6. Barre du bas | « + 1 à confirmer » sous le total, sans montant |
| P7. Collection | « Composer mon repas » juste après le nom et le prix ; les autres actions restent après la description |
| P8. Atelier 3D | Flèches de rotation et « Vue initiale » |
| P9. Boîte kraft | Barre de progression et « Passer » |
| P10. Finitions | Textes plus grands et plus contrastés, arrondis harmonisés, barre de défilement blanche supprimée sous le choix des plats |

## Tests

228 vérifications réussies sur 228, sur la dernière version de la branche, avec des navigateurs automatisés.

| Ce qui est vérifié | Réussi |
| --- | --- |
| Plats, accompagnements, quantités, total, suppléments, formulaire sans effacer les notes, français et anglais | 59 / 59 |
| Toucher, clavier, flèches, carrousel, boîte kraft, « Passer », rien devant le titre ni le prix | 49 / 49 |
| Animations réduites, sans WebGL, connexion lente | 28 / 28 |
| 27 tailles d’écran, dont 320, 390, 430 et 1440 px de large | 27 / 27 |
| Atelier 3D : rotation, vue initiale, photo et film | 22 / 22 |
| Reste du site inchangé : carte, formulaire, menu, textes | 30 / 30 |
| Page épurée, qui partage le même script | 2 / 2 |
| Parcours complet avec WebKit, le moteur de Safari | 11 / 11 |

## Fichiers modifiés

`signature.html`, `signature.css`, `signature.js`, `configurateur/configurateur.js`, `configurateur/configurateur.css`, `configurateur/cuisine.js`, `atelier3d/atelier.js`. Aucune image, aucun prix et aucune autre page n’ont changé.

## Ce qui reste ouvert

- La fluidité n’a pas été vérifiée sur un vrai téléphone.
- Les photos et les films de la collection montrent encore les anciens bols.
- Le restaurant doit donner le prix d’un accompagnement en plus.

Pour une nouvelle revue : 5 points au maximum, du plus important au moins important, avec l’écran concerné et ce qu’il faut faire.

## Captures sur téléphone

| 1. Le bouton dans la collection | 2. Le mafé, assiette pleine | 3. Le riz tombe |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-01-le-bouton-dans-la-collection.jpg"><img src="captures/telephone-01-le-bouton-dans-la-collection.jpg" width="230" alt="Le bouton dans la collection. « Composer mon repas » juste après le nom et le prix."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-02-le-mafe-assiette-pleine.jpg"><img src="captures/telephone-02-le-mafe-assiette-pleine.jpg" width="230" alt="Le mafé, assiette pleine. Flèches de 48 px et rang du plat « 1 / 6 »."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-03-le-riz-tombe.jpg"><img src="captures/telephone-03-le-riz-tombe.jpg" width="230" alt="Le riz tombe. Les grains apparaissent sous le titre."></a> |
| « Composer mon repas » juste après le nom et le prix. | Flèches de 48 px et rang du plat « 1 / 6 ». | Les grains apparaissent sous le titre. |

| 4. La sauce est versée | 5. Persil et vapeur | 6. L’alloco à côté |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-04-la-sauce-est-versee.jpg"><img src="captures/telephone-04-la-sauce-est-versee.jpg" width="230" alt="La sauce est versée. La louche reste dans la scène, le prix reste lisible."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-05-persil-et-vapeur.jpg"><img src="captures/telephone-05-persil-et-vapeur.jpg" width="230" alt="Persil et vapeur. La vapeur s’efface avant le titre."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-06-l-alloco-a-cote.jpg"><img src="captures/telephone-06-l-alloco-a-cote.jpg" width="230" alt="L’alloco à côté. À l’échelle de l’assiette, le long du bord. « + 1 à confirmer » dans la barre."></a> |
| La louche reste dans la scène, le prix reste lisible. | La vapeur s’efface avant le titre. | À l’échelle de l’assiette, le long du bord. « + 1 à confirmer » dans la barre. |

| 7. Sans persil | 8. Bissap et gingembre | 9. Thiep poisson |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-07-sans-persil.jpg"><img src="captures/telephone-07-sans-persil.jpg" width="230" alt="Sans persil. Le bouton retire le persil et l’indique dans la demande."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-08-bissap-et-gingembre.jpg"><img src="captures/telephone-08-bissap-et-gingembre.jpg" width="230" alt="Bissap et gingembre. Les bouteilles passent derrière les commandes et sous le titre."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-09-thiep-poisson.jpg"><img src="captures/telephone-09-thiep-poisson.jpg" width="230" alt="Thiep poisson. Riz rouge, poisson entier, carotte, chou et aubergine."></a> |
| Le bouton retire le persil et l’indique dans la demande. | Les bouteilles passent derrière les commandes et sous le titre. | Riz rouge, poisson entier, carotte, chou et aubergine. |

| 10. Thiep poulet | 11. Saka saka et riz | 12. Poulet, riz, alloco |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-10-thiep-poulet.jpg"><img src="captures/telephone-10-thiep-poulet.jpg" width="230" alt="Thiep poulet. Le client choisit entre poulet et viande."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-11-saka-saka-et-riz.jpg"><img src="captures/telephone-11-saka-saka-et-riz.jpg" width="230" alt="Saka saka et riz. Feuilles de manioc, poisson fumé et riz blanc."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-12-poulet-riz-alloco.jpg"><img src="captures/telephone-12-poulet-riz-alloco.jpg" width="230" alt="Poulet, riz, alloco. Chaque accompagnement a sa place, sans chevauchement."></a> |
| Le client choisit entre poulet et viande. | Feuilles de manioc, poisson fumé et riz blanc. | Chaque accompagnement a sa place, sans chevauchement. |

| 13. La boîte kraft | 14. Votre demande est prête | 15. Atelier 3D : mafé |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-13-la-boite-kraft.jpg"><img src="captures/telephone-13-la-boite-kraft.jpg" width="230" alt="La boîte kraft. Progression et « Passer » en bas de l’écran."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-14-votre-demande-est-prete.jpg"><img src="captures/telephone-14-votre-demande-est-prete.jpg" width="230" alt="Votre demande est prête. Total en grand, bouton sombre, supplément signalé sans montant."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-15-atelier-3d-mafe.jpg"><img src="captures/telephone-15-atelier-3d-mafe.jpg" width="230" alt="Atelier 3D : mafé. Flèches de rotation et « Vue initiale »."></a> |
| Progression et « Passer » en bas de l’écran. | Total en grand, bouton sombre, supplément signalé sans montant. | Flèches de rotation et « Vue initiale ». |

| 16. Atelier 3D : thiep | 17. Atelier 3D : poulet | 18. Atelier 3D : pastels |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-16-atelier-3d-thiep.jpg"><img src="captures/telephone-16-atelier-3d-thiep.jpg" width="230" alt="Atelier 3D : thiep. Rotation au doigt conservée."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-17-atelier-3d-poulet.jpg"><img src="captures/telephone-17-atelier-3d-poulet.jpg" width="230" alt="Atelier 3D : poulet. Poulet, riz rouge et alloco."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/telephone-18-atelier-3d-pastels.jpg"><img src="captures/telephone-18-atelier-3d-pastels.jpg" width="230" alt="Atelier 3D : pastels. Quatre pastels et leur sauce."></a> |
| Rotation au doigt conservée. | Poulet, riz rouge et alloco. | Quatre pastels et leur sauce. |

## Captures sur tablette

| 1. La collection | 2. La sauce sur le riz | 3. Le repas complet |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/tablette-01-la-collection.jpg"><img src="captures/tablette-01-la-collection.jpg" width="230" alt="La collection. Le bouton à côté du plat choisi."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/tablette-02-la-sauce-sur-le-riz.jpg"><img src="captures/tablette-02-la-sauce-sur-le-riz.jpg" width="230" alt="La sauce sur le riz. La louche reste sous le titre."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/tablette-03-le-repas-complet.jpg"><img src="captures/tablette-03-le-repas-complet.jpg" width="230" alt="Le repas complet. Mafé, riz, alloco, deux jus et un dessert."></a> |
| Le bouton à côté du plat choisi. | La louche reste sous le titre. | Mafé, riz, alloco, deux jus et un dessert. |

| 4. La boîte kraft | 5. Demande prête |  |
| --- | --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/tablette-04-la-boite-kraft.jpg"><img src="captures/tablette-04-la-boite-kraft.jpg" width="230" alt="La boîte kraft. Progression et « Passer »."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/tablette-05-demande-prete.jpg"><img src="captures/tablette-05-demande-prete.jpg" width="230" alt="Demande prête. Carte dorée agrandie."></a> |  |
| Progression et « Passer ». | Carte dorée agrandie. |  |

## Captures sur ordinateur

| 1. La collection | 2. La sauce sur le riz |
| --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-01-la-collection.jpg"><img src="captures/ordinateur-01-la-collection.jpg" width="400" alt="La collection. Le bouton à côté du plat choisi."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-02-la-sauce-sur-le-riz.jpg"><img src="captures/ordinateur-02-la-sauce-sur-le-riz.jpg" width="400" alt="La sauce sur le riz. La louche reste sous le titre."></a> |
| Le bouton à côté du plat choisi. | La louche reste sous le titre. |

| 3. Le repas complet | 4. La boîte kraft |
| --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-03-le-repas-complet.jpg"><img src="captures/ordinateur-03-le-repas-complet.jpg" width="400" alt="Le repas complet. Mafé, riz, alloco, deux jus et un dessert."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-04-la-boite-kraft.jpg"><img src="captures/ordinateur-04-la-boite-kraft.jpg" width="400" alt="La boîte kraft. Progression et « Passer »."></a> |
| Mafé, riz, alloco, deux jus et un dessert. | Progression et « Passer ». |

| 5. Demande prête | 6. Atelier 3D |
| --- | --- |
| <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-05-demande-prete.jpg"><img src="captures/ordinateur-05-demande-prete.jpg" width="400" alt="Demande prête. Carte dorée agrandie."></a> | <a href="https://github.com/Wilco971/resto-afro-halal/raw/revue/captures/ordinateur-06-atelier-3d.jpg"><img src="captures/ordinateur-06-atelier-3d.jpg" width="400" alt="Atelier 3D. Le thiep poisson en volume."></a> |
| Carte dorée agrandie. | Le thiep poisson en volume. |
