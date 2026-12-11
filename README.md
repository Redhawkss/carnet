# Carnet

Petite appli à installer sur le téléphone : une icône « Carnet » qui ouvre le carnet de voyages hébergé sur claude.ai.

Le carnet lui-même (voyages, réservations, itinéraire, dépenses, souvenirs) reste sur claude.ai : cette appli ne stocke aucune donnée.

## Mise en ligne avec GitHub Pages

1. Sur github.com, créez un dépôt (bouton **New**), par exemple `carnet`. Laissez-le **Public** : GitHub Pages gratuit l'exige.
2. Dans le dépôt, **Add file → Upload files**, glissez tous les fichiers de ce dossier, puis **Commit changes**.
3. **Settings → Pages** : sous *Build and deployment*, choisissez **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
4. Attendez une à deux minutes : l'adresse s'affiche en haut de la page Pages, de la forme `https://VOTRE-NOM.github.io/carnet/`.

## Installation sur le téléphone

**iPhone** : ouvrez l'adresse dans Safari → bouton Partager → **Sur l'écran d'accueil** → Ajouter.

**Android** : ouvrez l'adresse dans Chrome → menu ⋮ → **Installer l'application** (ou « Ajouter à l'écran d'accueil »).

À la première ouverture, connectez-vous à claude.ai avec votre compte.

## Changer de carnet

L'adresse du carnet est au début du script, dans `index.html` (`const CARNET = …`).
