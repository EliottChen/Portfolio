# Direction artistique : portfolio d'Eliott Chen

Portfolio de gameplay programmer, construit avec Astro. Site entièrement en anglais.

## 1. L'idée

**Un carnet de game designer, propre et organisé.** Une page lignée sert de fond. Dessus sont posées de grandes feuilles quadrillées aux couleurs de stickers (jaune, rose, bleu, vert), une par section. Les jeux sont des polaroïds posés sur ces feuilles.

Un recruteur doit voir les jeux d'abord, le style ensuite. En cas de conflit entre décor et lisibilité, la lisibilité gagne.

## 2. Les trois couches

| Couche | Aspect | Rôle |
|---|---|---|
| 1. Fond | Page blanche, lignes bleu très pâle | Discret, relie les sections |
| 2. Feuille | Couleur de sticker, quadrillage de la même teinte en plus saturé | Délimite une section |
| 3. Polaroïd | Cadre blanc, ombre douce, vidéo, nom du jeu | Présente un projet |

Les feuilles ont des bords nets. Elles sont droites, avec de l'espace entre elles pour laisser voir le fond ligné.

## 3. Couleurs et réglages

Tout se règle dans un seul fichier. La couleur du quadrillage est **calculée** à partir de celle de la feuille : changer une couleur de papier suffit.

```css
:root {
  /* Text */
  --ink: #1e212b;

  /* Page background: ruled paper */
  --desk: #fcfcfa;
  --desk-line: #dbe6f0;
  --desk-step: 32px;

  /* Sticky-note paper colors */
  --paper-yellow: #fff0a3;
  --paper-pink: #ffd2df;
  --paper-blue: #c9e8fb;
  --paper-green: #cdeec6;

  /* Grid settings, shared by every sheet */
  --grid-size: 28px;
  --grid-width: 1px;
  --grid-darken: 0.07;   /* Higher = darker lines */
  --grid-saturate: 0.05; /* Higher = more vivid lines */

  /* Polaroid */
  --polaroid-frame: #fdfdfb;
  --shadow-sheet: 0 1px 2px rgb(30 33 43 / 0.1), 0 8px 24px rgb(30 33 43 / 0.1);
  --shadow-polaroid: 0 1px 2px rgb(30 33 43 / 0.18), 0 6px 14px rgb(30 33 43 / 0.16);
}

body {
  color: var(--ink);
  background:
    repeating-linear-gradient(
      to bottom,
      transparent 0 calc(var(--desk-step) - 1px),
      var(--desk-line) calc(var(--desk-step) - 1px) var(--desk-step)
    )
    var(--desk);
}

/* One paper color per section */
.sheet[data-section="projects"]   { --paper: var(--paper-yellow); }
.sheet[data-section="jams"]       { --paper: var(--paper-pink); }
.sheet[data-section="prototypes"] { --paper: var(--paper-blue); }

.sheet {
  /* Same hue as the paper, slightly darker and more saturated */
  --grid: oklch(
    from var(--paper)
    calc(l - var(--grid-darken))
    calc(c + var(--grid-saturate))
    h
  );
  background-color: var(--paper);
  background-image:
    linear-gradient(var(--grid) var(--grid-width), transparent var(--grid-width)),
    linear-gradient(90deg, var(--grid) var(--grid-width), transparent var(--grid-width));
  background-size: var(--grid-size) var(--grid-size);
  box-shadow: var(--shadow-sheet);
}
```

Le vert est disponible pour une section supplémentaire (Tools ou About, par exemple).

Pas d'autre couleur d'accent : liens et boutons utilisent l'encre, et la couleur de la section au survol. La couleur d'une section se retrouve aussi dans le menu.

Les motifs sont faits en CSS, jamais avec des images de papier.

## 4. Typographie

| Usage | Police | Note |
|---|---|---|
| Titres | Courier Prime Bold | Machine à écrire, version propre |
| Texte, menu, légendes | Atkinson Hyperlegible | Très lisible |

- Texte courant : 18px, interligne 1.6, 65 caractères par ligne au maximum.
- Titres francs, mais pas géants.
- Polices hébergées avec le site, et réglables par deux variables CSS (`--font-title`, `--font-body`).
- Un titre court peut être posé sur les carreaux. **Un paragraphe est toujours sur une zone unie.**

## 5. Page d'accueil

1. **Menu** : simple, une entrée par section.
2. **Introduction** : nom, métier, une phrase, liens (CV, GitHub, contact). Directement sur le fond ligné, sans portrait détouré.
3. **Projects** : feuille jaune, avec le titre « Pick a Project ».
4. **Game Jams** : feuille rose.
5. **Prototypes** : feuille bleue.
6. **Contact** : court, sur le fond ligné.

## 6. Les polaroïds

- Cadre blanc plus épais en bas, coins nets, ombre douce. Simplement **posés** : rien ne les fixe.
- La « photo » est une courte boucle mp4 muette, sans watermark, avec une image fixe en attendant.
- La vidéo ne joue que lorsque le polaroïd est visible à l'écran.
- Légende : nom du jeu. Tout le polaroïd est cliquable.
- Survol et focus clavier : il se soulève légèrement (ombre plus large, 4px vers le haut).

### Animation de rangement

1. Avant l'entrée de la section à l'écran, les polaroïds sont en vrac : décalés, tournés de 10 à 25°, superposés.
2. Quand la section arrive à hauteur de vue, ils glissent vers leur place dans la grille en 700ms environ, avec un léger décalage entre chacun et un ralentissement en fin de course.
3. Une fois rangés, ils sont droits, ou inclinés de 1° au maximum. L'animation ne joue qu'une fois.

Contraintes :
- La grille est la vraie mise en page. Le vrac n'est qu'un `transform` par-dessus, pour que rien d'autre ne bouge.
- Les positions en vrac sont fixes, pas aléatoires à chaque chargement.
- Sans JavaScript ou avec `prefers-reduced-motion`, la grille s'affiche directement rangée. Avec `prefers-reduced-motion`, les vidéos restent sur leur image fixe.
- Sur mobile : une colonne, décalages réduits, aucun débordement horizontal.

## 7. Pages projet : sobres

- Une seule feuille, de la couleur de la section du projet.
- Vidéo en tête (lecteur YouTube possible ici).
- Bloc d'informations court : rôle, moteur, durée, taille d'équipe, liens.
- Texte en markdown, sur une zone unie de la même couleur que la feuille, sans carreaux derrière.
- Aucune animation de vrac, aucun décor.
- Images, code, listes et citations du markdown doivent être stylés, car les pages seront remplies à la main.

## 8. Interdits

**Objets**
- Scotch, sous toutes ses formes
- Trombones, punaises, tampons, taches de café, bords brûlés ou déchirés
- Annotations manuscrites, flèches et croquis (Eliott en ajoutera peut-être plus tard, au cas par cas)

**Clichés de portfolio**
- Titres géants condensés, portrait détouré sur un aplat de couleur
- Gribouillis, astérisques, étoiles, stickers et emojis décoratifs
- Barres de compétences en pourcentage, chiffres du type « 10+ years », témoignages, rangées d'icônes
- Contours noirs épais avec ombres dures (néo-brutalisme)
- Fonds noirs avec orange ou vert fluo
- Dégradés, effets de verre, bandeaux défilants

**Règle générale :** un élément visuel doit porter une information ou séparer deux zones. Sinon, il est retiré.

## 9. Consignes pour Claude Code

- Lire le projet Astro existant avant de modifier quoi que ce soit, et respecter sa structure.
- Construire l'esthétique et les gabarits uniquement. **Ne pas rédiger le contenu** : utiliser des textes provisoires clairement marqués `TODO`.
- Ajouter un projet doit revenir à créer un fichier markdown, sans toucher au code. Sa section, sa vidéo et son image viennent de l'en-tête du fichier.
- CSS et JavaScript simples, sans framework d'interface ni bibliothèque d'animation. Eliott veut comprendre et maintenir le code.
- Composants attendus : `Sheet` (feuille de section), `Polaroid`, `PolaroidGrid` (grille et animation), gabarit de page projet.
- Commentaires de code en anglais.
- Le projet doit fonctionner sous Windows, macOS et Linux. 
- Le site doit être aussi lisible sur mobile, si il y a des rubriques qui sont à la même hauteur alors sur la version mobile ils sont juste ordonnés l'un après l'autre à la verticale.
- Avancer par étapes, en montrant le résultat à chaque fois : 1) couleurs, fond et feuilles, 2) polaroïds rangés, 3) animation, 4) page projet, 5) mobile et accessibilité.

## 10. C'est réussi si

- On comprend en 5 secondes qui est Eliott et où sont ses jeux.
- On reconnaît chaque section à sa couleur.
- Tout le texte se lit sans effort, sur mobile aussi.
- Changer une couleur de papier dans le fichier de réglages met à jour la feuille et son quadrillage.
- En retirant les polaroïds, il ne reste presque que du papier.
