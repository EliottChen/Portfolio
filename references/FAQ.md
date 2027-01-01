# FAQ du portfolio

## Sommaire

- [Projets](#projets) : ajouter, classer, ordonner
- [Images et vidéos](#images-et-vidéos) : chemins, YouTube, cadres noirs
- [Mise en page du texte](#mise-en-page-du-texte) : `:::split`, images côte à côte
- [Apparence](#apparence) : couleurs, flèches, marges
- [Où se trouve quoi ?](#où-se-trouve-quoi-)

---

## Projets

### Comment ajouter un projet ?

Crée un fichier `.md` dans `src/content/projects/`. Son nom devient l'adresse de la page : `mon-jeu.md` donne `/projects/mon-jeu/`. Le polaroïd de l'accueil, la page et les flèches se créent tout seuls.

```md
---
title: "Mon jeu"
section: jams
order: 4
summary: "One sentence that sums up the game."
genre: "Platformer"
year: 2026
duration: "2 weeks"
engine: "Godot 4"
tools: "C#, Git"
role: "Gameplay programmer"
cover: ./covers/mon-jeu.jpg
coverVideo: /videos/mon-jeu.mp4
coverCaption: "Optional caption"
---

[Game's page](https://...)

https://www.youtube.com/watch?v=VIDEO_ID

## What I did

- ...
```

Seuls `title` et `section` sont obligatoires. Un champ absent n'est pas affiché.

### Comment changer un projet de catégorie ?

Change `section` dans son fichier. Les valeurs possibles sont les `id` de `src/sections.ts`. La couleur de la page et des flèches suit automatiquement.

### Dans quel ordre les projets s'affichent-ils ?

1. Les sections, dans l'ordre de `src/sections.ts`.
2. Le champ `order` de chaque projet, du plus petit au plus grand (100 s'il est absent).
3. Le nom du fichier, si deux projets ont le même `order`.

L'accueil et les flèches utilisent le même ordre, défini dans `src/projects.ts`. Les flèches passent d'une catégorie à l'autre, mais ne bouclent pas : le premier projet n'a pas de « précédent », le dernier n'a pas de « suivant ».

### Comment ajouter, renommer ou supprimer une section ?

Dans `src/sections.ts` :

- `id` : la valeur à écrire dans `section`
- `menu` : le nom dans le menu
- `title` : le titre sur la feuille de l'accueil
- `width` : `'half'` (demi-largeur) ou `'full'` (toute la largeur), sans effet sur mobile
- `color` : la couleur, `'yellow'`, `'pink'`, `'blue'`, `'green'` ou `'purple'`

Tout se change librement, sauf l'`id` : **si tu changes un `id`**, change aussi `section` dans chaque projet concerné.

Avant d'en supprimer une, vérifie qu'aucun projet ne l'utilise, sinon le build échoue.

---

## Images et vidéos

### Les chemins partent de quel dossier ?

| Chemin | Part de | Fichier réel |
|---|---|---|
| `./covers/x.jpg` | le dossier du fichier markdown | `src/content/projects/covers/x.jpg` |
| `/videos/x.mp4` | le dossier `public/` | `public/videos/x.mp4` |

Ces règles valent pour `cover` et `coverVideo`, et aussi dans le texte avec `![Description](chemin)`.

N'écris jamais `public` dans le chemin : c'est `/videos/x.mp4`, pas `/public/videos/x.mp4`.

### Pourquoi deux dossiers différents ?

- **Images, dans `src/` :** Astro les redimensionne et les convertit en webp. Si le fichier n'existe pas, le build échoue.
- **Vidéos, dans `public/` :** Astro les copie telles quelles. Si le nom est faux, il n'y a **aucune erreur**, la vidéo ne s'affiche simplement pas.

### Est-ce que je peux ranger les fichiers autrement ?

Oui. `covers/` et `videos/` ne sont que des noms, tu peux créer les sous-dossiers que tu veux et adapter les chemins. Deux contraintes :

- `cover` doit être une image dans `src/` (imposé par Astro).
- Le chemin d'une vidéo doit commencer par `/` (imposé par ce projet).

### Quel format d'image ou de vidéo utiliser ?

| Endroit | Format affiché | Taille conseillée |
|---|---|---|
| `:::split` ou deux images côte à côte | **4:3** paysage | 1200 × 900 |
| Image ou mp4 seul dans le texte | aucun recadrage | 1600 px de large minimum pour une image |
| `cover` et `coverVideo` | **4:3** sur l'accueil, **carré** sur la page projet | 1280 × 960, sujet au centre |

- **Une image d'un autre format est recadrée au centre.** En 4:3, une capture 16:9 perd un quart de sa largeur : évite les textes près des bords, ou sors l'image du `:::split` pour l'afficher en entier.
- **Pour les covers,** garde l'important dans le carré central.
- **`cover` et `coverVideo` doivent avoir les mêmes proportions,** sinon l'image « saute » quand la vidéo démarre.

Pour changer le format des splits et des images côte à côte, modifie `aspect-ratio: 4 / 3` dans `src/components/ProjectContent.astro`.

### Mon image ne s'affiche pas, pourquoi ?

- **Le nom du fichier contient des espaces :** le markdown ne reconnaît plus l'image et affiche la ligne comme du texte. Renomme-le, par exemple `mon-image.jpg`.
- **Le chemin ne commence pas par `./` ou `/` :** pour une image rangée dans `src/content/projects/images/`, écris `![Description](./images/mon-image.jpg)`.
- **Les majuscules sont différentes :** `Images` et `images` peuvent marcher sur ton ordinateur, mais pas sur le site publié.

### Comment mettre une vidéo YouTube ?

Écris son adresse seule sur une ligne. Un Short (`/shorts/`) s'affiche à la verticale.

```md
https://www.youtube.com/watch?v=VIDEO_ID
```

### Comment convertir un GIF en boucle mp4 ?

Un mp4 est beaucoup plus léger qu'un GIF. Avec ffmpeg :

```bash
ffmpeg -i mon-jeu.gif -an -vf "fps=30,scale='min(960,iw)':-2,crop=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" -c:v libx264 -crf 25 -movflags +faststart public/videos/mon-jeu.mp4
```

Puis, pour extraire la première image, à utiliser comme `cover` :

```bash
ffmpeg -i public/videos/mon-jeu.mp4 -frames:v 1 -q:v 2 src/content/projects/covers/mon-jeu.jpg
```

### Pourquoi y a-t-il un cadre noir sur la page d'un projet ?

- **Grand rectangle dans la feuille blanche :** c'est le lecteur YouTube. Il reste sombre tant que la vidéo n'est pas chargée, ou si elle est bloquée (extension, visualiseur intégré à VS Code). Vérifie dans un vrai navigateur.
- **Bandes noires autour d'une vidéo :** elles font partie de la vidéo elle-même.
- **Carré gris foncé dans un polaroïd :** le projet n'a pas encore de `cover`.

---

## Mise en page du texte

### Comment mettre un texte et une image côte à côte ?

Avec un bloc `:::split` :

```md
## Android and PC builds

:::split
Le texte, sur un ou plusieurs paragraphes.

![Description](/videos/mon-jeu.mp4 "Légende facultative")
:::
```

- `:::split` et le `:::` de fin sont chacun **seuls sur leur ligne**.
- Laisse une ligne vide avant le bloc, et une entre le texte et l'image.
- Mets une seule image ou un seul mp4 par bloc. YouTube ne passe pas dans la colonne d'à côté.
- Texte puis image : image à droite. Image puis texte : image à gauche.
- Sur un écran étroit, les colonnes s'empilent.

### Mon `:::split` ne marche pas, pourquoi ?

- Il est écrit à la suite d'une phrase : mets-le seul sur sa ligne.
- Il manque le `:::` de fin.
- Il n'y a pas d'image ou de mp4 dedans.
- Tu regardes l'aperçu Markdown de VS Code, qui ne connaît pas cette syntaxe. Regarde la page sur `http://localhost:4321`.

### Comment mettre deux images côte à côte ?

Écris-les sur deux lignes qui se suivent, sans ligne vide et sans `:::split` :

```md
![Première image](./image-1.png)
![Deuxième image](./image-2.png)
```

---

## Apparence

### Comment changer la couleur d'une section ?

Change `color` dans `src/sections.ts`. Le changement s'applique partout : accueil, menu, fiche du projet, titres et flèches.

Pour modifier une teinte, change `--paper-yellow`, etc. au début de `src/styles/settings.css`. Pour en créer une, ajoute par exemple `--paper-orange: #ffd9b0;` au même endroit, puis `'orange'` à la liste des couleurs à la fin de `src/sections.ts`.

### Comment régler les flèches précédent / suivant ?

Tout est dans `src/components/ProjectPager.astro`.

| Réglage | Où |
|---|---|
| Taille, sans changer la forme | `width: clamp(minimum, taille selon l'écran, maximum)` dans `svg` |
| Distance au bord de l'écran (desktop) | `--edge` |
| Écart entre les deux flèches (mobile) | `--half-gap`, la moitié de l'écart |
| Distance au bas de l'écran (mobile) | `bottom`, dans `@media (max-width: 800px)` |

### Comment élargir le triangle ?

Trois valeurs à changer ensemble dans `ProjectPager.astro`. Exemple pour passer de 24 à 32 de large :

1. **Les points :** remplace les `23` par `31` (la largeur moins 1).
2. **Le cadre :** `viewBox="0 0 32 72"`.
3. **La taille :** `width: clamp(32px, 3.33vw, 53px)`, multipliée dans la même proportion.

Reste sous 36 de large, sinon la pointe n'est plus un angle obtus.

### Où est la marge du haut sur mobile ?

Dans `src/pages/projects/[...id].astro`, c'est le `padding-top` de `.page`, dans `@media (max-width: 800px)`. Il s'ajoute aux 32 px que le menu a déjà au-dessus de lui.

### La barre noire d'Astro gêne en bas de l'écran

Elle n'existe qu'en développement, pas sur le site publié. Pour la désactiver :

```bash
npx astro preferences disable devToolbar
```

---

## Où se trouve quoi ?

| Je veux modifier... | Fichier |
|---|---|
| Le contenu d'un projet | `src/content/projects/*.md` |
| L'intro, « About me », le contact | `src/pages/index.astro` |
| L'email | `src/variables.ts` |
| Les sections, leur couleur et le menu | `src/sections.ts` |
| Les teintes, polices et espacements | `src/styles/settings.css` |
| La structure d'une page projet | `src/pages/projects/[...id].astro` |
| La fiche colorée (année, moteur...) | `src/components/ProjectCard.astro` |
| Le style du texte, des images et de YouTube | `src/components/ProjectContent.astro` |
| Les flèches | `src/components/ProjectPager.astro` |
| Les champs autorisés en haut des `.md` | `src/content.config.ts` |
| La syntaxe `:::split`, polaroïds et YouTube | `src/markdown/plugins.mjs` |

Après une modification de `plugins.mjs`, relance le serveur avec `npx astro dev --force`, sinon Astro garde les anciennes pages en cache.
