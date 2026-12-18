# Carnet

Deux choses dans ce dépôt :

- **`app/`** : le carnet de voyages lui-même (sources, assemblage, tests, consignes des tâches programmées). Voir `app/README.md`.
- **la racine** : la petite page qui pose l'icône « Carnet » sur l'écran d'accueil et ouvre le carnet dans le navigateur (détails ci-dessous).

---

Une icône « Carnet » sur l'écran d'accueil, qui ouvre votre carnet de voyages dans le navigateur, connecté à votre compte claude.ai.

## Mise en ligne (une fois, depuis l'ordinateur)

1. github.com → **New** → nom `carnet` → **Public** (les pages GitHub gratuites l'exigent) → **Create repository**.
2. **uploading an existing file** → glissez tous les fichiers de ce dossier (et le dossier `fonts`) → **Commit changes**.
3. **Settings → Pages** → *Deploy from a branch* → **main** / **(root)** → **Save**.
4. Une à deux minutes plus tard, l'adresse s'affiche : `https://VOTRE-NOM.github.io/carnet/`.

## Poser l'icône (sur chaque téléphone)

Ouvrez l'adresse dans **Chrome** (Android) ou **Safari** (iPhone), touchez **Créer l'icône** et suivez les deux ou trois gestes affichés.

## Sécurité et vie privée

- Ce site ne contient aucune donnée personnelle : seulement l'adresse du carnet, qui ne s'ouvre qu'avec un compte claude.ai autorisé.
- Aucun cookie, aucune mesure d'audience, aucun service tiers, aucune police téléchargée ailleurs.
- Politique de sécurité stricte (CSP) : la page ne peut charger que ses propres fichiers.
- L'adresse de destination est fixée dans `app.js` et n'est jamais lue depuis l'URL : impossible de détourner ce site vers une autre adresse.
- Aucune information de provenance n'est transmise à claude.ai (`no-referrer`).
- GitHub, qui héberge ces pages, conserve comme tout hébergeur l'adresse IP des visites pour sa sécurité.

## Changer de carnet

Modifiez `CARNET` en haut de `app.js`.
