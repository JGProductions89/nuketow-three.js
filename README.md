# Zone d'Essai 9 — environnement 3D explorable

![Vue d'ensemble de la Zone d'Essai 9](docs/capture-vue-ensemble.png)

Hommage 3D **original** à l'esthétique des villes-tests nucléaires des années 1950 : deux pavillons face à face, un bus scolaire, des mannequins et une tour horloge au milieu d'un site d'essai clôturé — reconstruit en environnement de qualité « jeu vidéo », avec matériaux PBR, éclairage cinématographique et exploration fluide à hauteur humaine.

> Création 100 % originale — géométrie procédurale, textures générées par code (canvas 2D), moteur et matériaux écrits de zéro, **sans aucun asset extrait d'un jeu**. Non affilié, non officiel.

## Lancer le projet

```bash
npm install
npm run dev        # serveur de développement Vite (http://localhost:5173)
```

Build de production :

```bash
npm run build      # vérification TypeScript + bundle Vite dans dist/
npm run preview    # sert dist/ en local
```

Prérequis : Node.js ≥ 18 et un navigateur de bureau avec WebGL2. Clavier + souris requis (pas de tactile).

## Commandes

| Action | Touche |
|---|---|
| Vue aérienne / menu | au chargement, boutons **Vue aérienne** ou **Explorer** |
| Se déplacer | `ZQSD` / `WASD` / flèches |
| Regarder | Souris (capture du pointeur) |
| Courir | `Maj` (élargissement du FOV) |
| Sauter | `Espace` |
| Vitesse de déplacement | molette ou `+` / `-` |
| Menu / pause | `Échap` |

Transitions fluides entre la caméra orbitale (menu / vue aérienne) et la vue première personne (1,1 s, easing ease-in-out). Déplacement borné au site (`BOUNDS`), collisions complètes avec bâtiments, véhicules, mobilier et clôtures.

## Ce que contient la scène

- **Deux pavillons à étage** entièrement meublés et visitables : salon, cuisine équipée, salle à manger, chambre à l'étage, escaliers praticables, porche, garage avec voiture (ampoule d'éclairage intérieure)
- **Architecture détaillée** : fondations en plinthe béton continue et saillante sur les quatre façades (maisons et garage) avec évents de vide sanitaire, encadrements et appuis de fenêtres, volets, gouttières et descentes pluviales, solins faîtiers, cheminée avec chapeau, numéros de maison
- **Véhicules** : bus scolaire visitable (passagers mannequins), camionnette, voiture de garage — vitrages, roues pneus + jantes, phares et feux, pare-chocs, rétroviseurs, poignées
- **Infrastructure** : chaussée avec marquage central, ligne d'arrêt et passages piétons, bordures de trottoir, entrées de propriétés bétonnées, lampadaires, poteaux électriques à traverses bois, isolateurs et câbles à courbure caténaire
- **Environnement naturel** : arbres au feuillage déformé non répété, buissons et rochers à géométrie irrégulière (instanciés), touffes d'herbe, terrain sableux à variations
- **Vie de la carte** : 13 mannequins (dans le bus, sur la balançoire animée, à l'arrêt de bus…), tour horloge à l'heure réelle, bunker d'observation avec sacs de sable, panneaux de rue, cibles de tir
- Enceinte béton à bandes hachurées, tours d'observation d'angle, désert, montagnes, poussière en suspension

![Façade détaillée](docs/capture-facade.png)

![Fondations et raccord clôture](docs/capture-fondations.png)

## Rendu et techniques

- **Stack** : React 19 + TypeScript strict + Vite 6 + Three.js 0.170 via React Three Fiber 9 et drei
- **Matériaux PBR** : textures albedo + normal maps (générées par filtre de Sobel depuis des cartes de hauteur) + roughness map, générées entièrement par canvas 2D — briques, bardages, bardeaux, boiseries, asphalte, trottoirs, béton, sable ; verre en `MeshPhysicalMaterial`
- **Éclairage** : soleil directionnel avec ombres 2048², lumière hémisphérique, environnement PMREM généré depuis un ciel shader (réflexions PBR cohérentes), ciel atmosphérique (drei `Sky`), brouillard léger, tone mapping ACES Filmic + sortie sRGB
- **Optimisation** : géométries en cache partagé (boîtes, sphères, cylindres), `InstancedMesh` pour les éléments répétitifs (piquets de clôture, touffes, buissons, rochers), frustum culling natif, chunks Vite séparés (three / react / app)
- **Moteur FPS maison** : accélération/amortissement, collisions AABB, rampe d'escalier interpolée, marches franchies automatiquement, balancement de marche, FOV dynamique
- **Pipeline 100 % procédural** : aucun modèle GLB/KTX2 externe — la compression d'assets ne s'applique pas ici ; tout est généré au chargement (aucune requête réseau de texture)

![Passage piéton et poteaux](docs/capture-intersection.png)

## Architecture du code

```
src/
  main.tsx               point d'entrée React
  App.tsx                état des modes (menu / aérien / fps) + HUD
  components/
    Scene.tsx            Canvas R3F, lumières, ciel, env PMREM, boucle caméra, poignée debug
    UI.tsx               menu de présentation et HUD
  game/
    state.ts             registres (colliders, plateformes, anims), caches de géométrie
    textures.ts          textures procédurales canvas + normal maps Sobel
    materials.ts         matériaux PBR partagés
    builders.ts          helpers géométrie (murs à ouvertures, cadres, volets…)
    world.ts             terrain, routes, enceinte, lampadaires, lignes électrique, clôtures
    houses.ts            pavillons + garage (détails architecturaux Phase 1)
    furniture.ts         mobilier intérieur des deux maisons
    props.ts             véhicules, tour, bunker, mannequins, petits props, panneaux, végétation
    player.ts            contrôleur FPS, collisions, transitions de caméra
    world0.ts            assemblage de toute la scène
```

## Vérifications effectuées (navigateur headless)

- `npm run build` : 0 erreur TypeScript
- 0 erreur console sur toutes les sessions de test
- Inspection sous 6 angles : aérien, rue, façades rapprochées, intersection, véhicules (bus, voiture de garage confirmée par test différentiel de rendu, camionnette), détails architecturaux
- Fondations validées en contre-plongée : plinthe continue saillante, évents de vide sanitaire, marche de porche, raccord clôture/mur sans intersection (défaut de piquets traversant la façade détecté puis corrigé)
- Poignée de debug `__nk.skipTransition()` ajoutée pour des captures caméra déterministes en navigateur headless (la transition de 1,1 s y est ralentie par le plafond de dt)
- Montée des deux escaliers validée chiffrablement (hauteur de rampe exacte, y compris en miroir)

![Voiture dans le garage](docs/capture-garage.png)

## Version autonome legacy

`nuketown-3d.html` à la racine est la version historique monofichier (Three.js r170 via CDN, aucun build nécessaire) : ouvrez-la directement dans un navigateur. Le projet React/Vite de ce dépôt en est l'évolution structurée ; elle restitue la même carte avec un rendu et un éclairage améliorés.

![Salon](docs/capture-salon.png)
