# Zone d'Essai 9 — carte 3D explorable

![Vue d'ensemble de la Zone d'Essai 9](docs/capture-vue-ensemble.png)

Hommage 3D **original** à l'esthétique des villes-tests nucléaires des années 1950 : deux pavillons face à face, un bus scolaire, des mannequins et une tour horloge au milieu d'un site d'essai clôturé.

> Création 100 % originale — géométrie, textures procédurales (canvas) et moteur écrits de zéro, **sans aucun asset extrait d'un jeu**. Non affilié, non officiel.

## Lancer la carte

Ouvrez `nuketown-3d.html` dans un navigateur de bureau (une connexion est requise au premier chargement pour la bibliothèque Three.js r170 servie par CDN, via importmap ES modules). Le tout tient dans un seul fichier HTML.

## Commandes

| Action | Touche |
|---|---|
| Se déplacer | `ZQSD` / `WASD` / flèches |
| Regarder | Souris (capture du pointeur) |
| Courir | `Maj` (élargissement du FOV) |
| Sauter | `Espace` |
| Menu / pause | `Échap` |
| Visite automatique | ajouter `?tour` à l'URL |

Clavier + souris requis (pas de tactile).

## Ce que contient la carte

- **Deux pavillons à étage** entièrement meublés et visitables : salon (canapé, TV, bibliothèque), cuisine équipée, salle à manger, chambre à l'étage, escaliers praticables, porche, garage avec voiture
- **Bus scolaire** visitable avec passagers mannequins, **camionnette**, **tour horloge** dont les aiguilles affichent l'heure réelle, **bunker d'observation** avec antenne et balise rouge, sacs de sable
- 13 **mannequins** (dans le bus, sur la balançoire animée, à l'arrêt de bus…), balançoire, bac à sable, étendoir, arbres, haies, clôtures à piquets, lampadaires, poteaux électriques avec fils, panneaux et cibles de tir
- Enceinte béton à bandes hachurées, tours d'observation d'angle, désert, montagnes, poussière en suspension, ombres dynamiques

![Vue subjective dans la rue](docs/capture-rue.png)

## Déplacement

Moteur FPS maison : accélération/amortissement, collisions AABB complètes (murs, meubles, clôtures), montée d'escaliers par rampes de collision, marches franchies automatiquement, léger balancement de marche.

## Technique

- Three.js r170 en module ES (importmap, CDN jsdelivr), un seul fichier, aucune dépendance de build
- Toutes les textures sont générées au chargement par canvas 2D (aucune image externe)
- Poignée de debug : `window.__nk` (accès joueur, touches, caméra, renderer) pour tester facilement
- Vérifié en navigateur headless : 0 erreur console, captures d'écran contrôlées (vue d'ensemble, rue, salon)

![Intérieur du salon](docs/capture-salon.png)
