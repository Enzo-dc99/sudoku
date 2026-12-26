# Sudoku

Jeu de Sudoku en PWA (application web installable) : 5 niveaux, jouable hors ligne,
sans publicité, sans compte, sans dépendance externe. L'app contient aussi
**Code couleur**, un jeu de déduction de combinaison de couleurs, et deux jeux d'ambiance à
plusieurs, **Mot au front** et **Mots interdits** (onglets en haut de l'accueil).

**▶ Jouer / installer : <https://enzo-dc99.github.io/sudoku/>**
(sur iPhone, ouvrir ce lien dans Safari → Partager → « Sur l'écran d'accueil »)

## Fonctionnalités

- **5 niveaux** : Facile, Moyen, Difficile, Expert, Diabolique. La difficulté n'est pas
  seulement le nombre d'indices : chaque grille est notée par un solveur logique
  (singletons nus/cachés, candidats verrouillés, paires nues/cachées) et rejetée si elle
  ne correspond pas au niveau demandé.
- **Solution unique garantie** pour chaque grille.
- Notes (petits chiffres), annulation illimitée, gomme, indices.
- Surlignage de la ligne / colonne / bloc et de tous les chiffres identiques.
- Erreurs signalées en rouge, compteur d'erreurs.
- Chronomètre avec pause (la grille est masquée).
- **Sauvegarde automatique** : on peut fermer l'app et reprendre plus tard.
- Statistiques par niveau : parties gagnées, meilleur temps, temps moyen.
- Thème clair / sombre automatique, gestion des encoches (safe areas), retour haptique.
- Clavier pris en charge sur ordinateur : `1`–`9`, `Backspace`, `N` (notes), `H` (indice), flèches.

## Code couleur

Un code de couleurs est caché ; à chaque essai, des pastilles indiquent combien de pions
sont de la bonne couleur à la bonne place (●) et combien sont de la bonne couleur mais
mal placés (○), sans dire lesquels.

- **4 niveaux** : Facile (4 pions, 6 couleurs, sans doublon), Moyen (4 pions, 6 couleurs),
  Difficile (5 pions, 7 couleurs), Expert (6 pions, 8 couleurs, 12 essais).
- Compteur des codes encore compatibles avec les réponses reçues.
- Indice : révèle la couleur d'une position (au plus tous les pions sauf un).
- Sauvegarde automatique, statistiques par niveau (record en nombre d'essais).
- Clavier sur ordinateur : `1`–`8` (couleurs), `Backspace`, `Entrée` (valider), `H` (indice),
  flèches gauche/droite (emplacement).

## Mot au front

Un joueur pose le téléphone sur son front ; les autres lui font deviner un maximum de mots
avant la fin du temps. Écran penché vers le sol : trouvé. Vers le plafond : passer.

- **Réglages** : temps par joueur (0:30 à 5:00), 1 à 10 joueurs, un nom par joueur.
- **11 catégories** plus « Tout mélanger » (qui exclut « À mimer »). **Mots en français ou en
  anglais**, au choix ; les listes sont rangées par langue dans [js/front.js](js/front.js).
- Chacun joue à son tour, puis classement ; les scores s'additionnent d'une manche à l'autre.
- **Sons et musique**, réglables séparément : décompte, réponses (plus aiguës quand on les
  enchaîne), tic-tac des 10 dernières secondes, gong, fanfare du classement.
- Les mots déjà vus ne reviennent qu'une fois la catégorie épuisée.
- Affichage toujours horizontal, même si l'écran est verrouillé en portrait.
- Le capteur de mouvement demande une adresse HTTPS et, sur iPhone, une autorisation.
  Sans capteur, on touche la moitié droite (trouvé) ou gauche (passer) de l'écran.
- Clavier sur ordinateur : `Espace` (commencer), `→` (trouvé), `←` (passer), `Échap` (terminer).

## Mots interdits

Un joueur fait deviner un mot à son équipe sans prononcer les mots interdits de la carte.
Un adversaire surveille l'écran et buzze en cas d'erreur.

- **Points** : trouvé +1, interdit −1, passer 0 ; corrigeables à la fin du tour.
- **Réglages** : temps par tour (0:30 à 5:00), 2 à 6 équipes nommées, 5 mots interdits par
  carte ou 3 (facile), sons et musique.
- **180 cartes en anglais** (par défaut) **et 180 en français**, 6 catégories plus « Tout mélanger », dans
  [js/forbidden.js](js/forbidden.js). Une carte vue ne revient qu'une fois la catégorie épuisée.
- Clavier sur ordinateur : `→` (trouvé), `↓` (passer), `←` (interdit), `Échap` (terminer).

## Tester sur l'ordinateur

```bash
node serve.js          # puis ouvrir http://localhost:8080
```

## Installer sur l'iPhone

L'app s'installe **sans App Store et sans compte développeur Apple**.

### Option A — hébergement gratuit (recommandé, fonctionne hors ligne)

iOS n'active le mode hors ligne (service worker) que sur une adresse **HTTPS**.
Il faut donc publier le dossier une fois :

1. **Netlify Drop** — le plus rapide, aucune installation :
   aller sur <https://app.netlify.com/drop> et glisser-déposer le dossier `sudoku`.
   Une adresse `https://…netlify.app` est générée immédiatement.
2. **GitHub Pages** — si le projet est sur GitHub :
   ```bash
   git init && git add -A && git commit -m "Sudoku"
   git branch -M main
   git remote add origin git@github.com:<utilisateur>/sudoku.git
   git push -u origin main
   ```
   puis dans *Settings → Pages*, choisir la branche `main` et le dossier `/ (root)`.

Ensuite, sur l'iPhone :

1. Ouvrir l'adresse **dans Safari** (obligatoire, Chrome iOS ne sait pas installer).
2. Bouton **Partager** (le carré avec la flèche) → **Sur l'écran d'accueil** → **Ajouter**.
3. L'icône apparaît sur l'écran d'accueil. Le jeu s'ouvre en plein écran, sans barre
   d'adresse, et fonctionne **sans connexion**.

### Option B — test rapide sur le réseau local

```bash
node serve.js
```
La commande affiche une adresse du type `http://192.168.1.20:8080`. Depuis l'iPhone
connecté au même Wi-Fi, ouvrir cette adresse dans Safari. On peut l'ajouter à l'écran
d'accueil, mais comme ce n'est pas du HTTPS, **le mode hors ligne ne fonctionnera pas** :
le Mac devra faire tourner `serve.js` à chaque partie. Pratique pour essayer, pas pour
jouer au quotidien.

### Option C — vraie app native (facultatif)

Pour publier sur l'App Store, ce même code peut être empaqueté avec
[Capacitor](https://capacitorjs.com/) (`npx cap add ios`), mais cela demande un Mac avec
Xcode et un compte développeur Apple à 99 €/an. La PWA suffit pour un usage personnel.

## Structure

```
index.html               écrans (accueil, jeu, victoire, statistiques)
css/style.css            thème clair/sombre, grille, pavé numérique
js/sudoku.js             moteur : génération, unicité, notation de difficulté
js/app.js                interface, sauvegarde, chronomètre, statistiques
js/code.js               moteur Code couleur : code secret, évaluation, codes possibles
js/code-app.js           interface Code couleur
js/front.js              moteur Mot au front : listes de mots, tirage, inclinaison
js/front-sound.js        sons et musique des jeux d'ambiance (synthétisés, aucun fichier audio)
js/front-app.js          interface Mot au front
js/forbidden.js          moteur Mots interdits : cartes et points
js/forbidden-app.js      interface Mots interdits
manifest.webmanifest     métadonnées d'installation
sw.js                    service worker (fonctionnement hors ligne)
icons/                   icônes PNG (générées par tools/make-icons.js)
serve.js                 serveur statique local
```

## Mettre à jour l'app installée

Après modification des fichiers, incrémenter `VERSION` dans [sw.js](sw.js)
(`sudoku-v8` → `sudoku-v9`) et republier : l'app télécharge la nouvelle version complète au
lancement suivant (ou quand on y revient), puis se recharge seule depuis l'accueil.

Pour régénérer les icônes : `node tools/make-icons.js`.
