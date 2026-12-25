# Cozy Training

Site d'entraînement des profs de Cozy Pilates : https://training.cozypilates.net

Le site tourne sur GitHub Pages, sans serveur ni base de données.

- La branche `main` contient le code. La branche `gh-pages` contient le site construit.
- Le contenu (cartes, plan, exercices) est chiffré dans `public/content.bin`. On ne peut pas le lire depuis ce dépôt.
- Le suivi est enregistré, chiffré lui aussi, dans le dépôt `cozy-training-data`.
- L'identifiant et le mot de passe ne sont écrits nulle part. Ils servent à ouvrir un coffre chiffré, `vault.json`, dans le dépôt des données.

## Changer l'identifiant ou le mot de passe

Sur le site : appuyer sur son prénom, puis « Changer l'identifiant ou le mot de passe ». Mot de passe perdu : ouvrir le lien de configuration.

## Changer le contenu

1. Mettre la clé (la partie après `#setup=` du lien de configuration) dans un fichier `.key`.
2. `npm install`, puis `node tools/content.mjs open` : crée `content/content.json`.
3. Modifier ce fichier, puis `node tools/content.mjs seal`.
4. `python3 tools/fonts.py` si de nouveaux caractères chinois apparaissent, puis `npm run build`.
5. Publier le dossier `dist` sur la branche `gh-pages`.

Dans `content.json` : `cards` (cartes), `moves` (exercices), `figs` (poses des dessins, une par exercice), `mus` (muscles), `gear` (appareils et pièces), `sess` (séances).

`.key` et `content/` ne doivent jamais être publiés.

## Les dessins

Tout est dessiné par le code, sans image : le personnage et les exercices (`src/fig/body.ts`, `gear.ts`, `scene.ts`), les muscles (`src/fig/anatomy.ts`), les appareils pièce par pièce (`src/fig/parts.ts`).

Police des titres : Huninn, licence SIL Open Font (`assets/OFL.txt`).
