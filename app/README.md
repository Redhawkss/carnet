# Carnet de voyages — l'application

Le carnet vit sur claude.ai, comme une page Claude (artefact) avec sa base de données. On s'en sert à deux sur le même écran : pas de second compte, pas d'invitation. Ce dossier en garde les sources, l'assemblage et les tests. Vos voyages ne sont pas ici : ils restent dans la base du carnet, sur claude.ai.

## Organisation

| Dossier | Contenu |
|---|---|
| `src/page.html` | La page : styles, en-tête, navigation. Se termine par l'ouverture du script. |
| `src/0-geo.js` | Les côtes de l'Europe et de la Méditerranée (Natural Earth 1:50m, domaine public), simplifiées. |
| `src/0-core.js` | Outils, accès à la base, moteur de calcul du budget (boucle ou aller simple), navigation. |
| `src/1-voyage-rever.js` | Accueil, aperçu d'un voyage, fiche destination, ajout et modification d'une destination. |
| `src/2-choisir-preparer-partir.js` | Choisir (duel, dates), Préparer (itinéraire, liste), Partir (dépenses). |
| `src/3-reglages-sauvegarde.js` | Réglages du voyage, export et import d'une sauvegarde. |
| `src/4-reservations-jour-carte.js` | Réservations, page « Aujourd'hui », carte de l'itinéraire, souvenirs, agenda (.ics). |
| `src/5-rever-recherche-prix-pdf.js` | Rêver (ambiances, carte des envies, tri en glissant), recherche par Claude, suivi des prix, confirmations jointes, carnet de route et carnet souvenir en PDF, saisie gardée lors d'une mise à jour. |
| `src/9-boot.js` | Démarrage. |
| `vendor/jspdf.umd.min.js` | jsPDF 4.2.1 (licence MIT), chargé seulement au moment d'un export PDF. |
| `src/atlas.txt` | Le catalogue d'Explorer : une idée de voyage par ligne (durées, modes, buts, saison, itinéraire). Le format est décrit en tête du fichier. Repères écrits à la main, jamais des prix relevés. |
| `vendor/paysages/` | 71 paysages calculés par `tools/paysages/` (moteur en C, composition en Python). Aucune photo, aucun lieu réel. `couleurs.json` : teinte affichée pendant le chargement. |
| `src/pays.txt` | Coût moyen par pays : dépense par jour et par personne, et voiture par jour. Sources et date en tête du fichier. La dernière colonne dit si le coût a été recoupé avec une source récente. |
| `src/6-explorer.js` | L'espace Explorer : filtres, rayons, envies, idées trouvées par Claude. |
| `vendor/fonts/` | Hanken Grotesk et Jost (licence OFL), servies avec le carnet : aucune requête vers un tiers. |
| `dist/` | Ce qui est mis en ligne : `index.html`, `jspdf.umd.min.js` et `fonts/`. |
| `tests/` | `app.test.js` : parcours principaux. `explorer.test.js` : qualité du catalogue et parcours d'Explorer. `fiabilite.test.js` : un test par défaut trouvé à l'audit de décembre 2026. Données entièrement inventées (`tests/fixtures`) : n'y mettez jamais un vrai voyage, le dépôt est public. |
| `tasks/` | Consignes de la recherche de destinations et du relevé des prix, faits à la demande par Claude. |

## Assembler et tester

```
cd app
npm install
npm test        # assemble dist/ puis vérifie les parcours
```

`npm run build` assemble seulement. Les tests tournent aussi sur GitHub à chaque modification de `app/` (onglet Actions).

## Mettre à jour le carnet en ligne

Demandez-le à Claude dans la conversation du carnet : il met à jour le contenu de `dist/` dans l'artefact « Carnet de voyages ». Les données restent en place.

## Données

- Base du carnet : `trips/{voyage}` avec ses collections `dests`, `days`, `items`, `exp`, `bk` (réservations), `mem` (souvenirs), `px` (relevés de prix), `votes` (les choix faits ensemble, dans le document du compte connecté). Une fiche peut porter `photo` (fichier), `iata` et `iataB` (codes des aéroports, pour les liens).
- Une fiche existante est enregistrée champ par champ : seuls les champs modifiés sont écrits. `update()` fusionne les objets : pour retirer une clé, on écrit `null` (fonction `diff`).
- Une écriture répond vrai seulement quand la base l'a confirmée (`write`) ; un formulaire garde sa saisie tant que ce n'est pas le cas (`saving`).
- Une action faite avant la fin du chargement attend la réponse de la base (`whenReady`).
- Les liens vers Google Flights, Booking, Airbnb, DiscoverCars et Google Maps sont construits dans `0-core.js` ; rien n'est envoyé avant d'avoir touché un lien.
- L'onglet Partir n'apparaît que deux semaines avant le départ (`goOn`).
- Les voyageurs (`party` : solo, couple, amis, famille) passent tous par `normParty` et les fonctions `pXxx` de `0-core.js` : chambres, voitures, repas, places de vol. Le couple vaut toujours 1.
- Explorer estime un budget tout compris (`xCost`) ; un voyage ne compte que ce qui dépasse les dépenses habituelles. Les deux totaux ne se comparent pas directement.
- Carburant et péages d'un voyage : toujours affichés (`fuel`, € par jour de voiture), comptés dans le total seulement si `fuelIn` est coché dans Réglages.
- Saison : `SEA` dans `6-explorer.js` ajuste les nuits en Europe selon le mois choisi (extrêmes Kayak, mois intermédiaires interpolés).
- Prix d'Explorer révisés le 22 décembre 2026. À revoir au moins deux fois par an : `atlas.txt` (vols), `pays.txt` (vie sur place, voitures).
- Hors voyages, deux collections : `wish` (les envies gardées) et `atlas` (les idées ajoutées par Claude).
- `evalAll` calcule budget et match une seule fois pour tous les écrans. Un prix laissé vide est inconnu, pas gratuit : la fiche n'est pas classée.
- Supprimer un voyage efface aussi ses fichiers (photos, confirmations) ; la sauvegarde les contient.
- Ce qui vient de la base, de Claude ou des pages web est toujours échappé avant affichage.
