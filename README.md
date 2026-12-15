# Demi-fond N'EPS

CA1 · Demi-fond · performance auto-référencée · Quentin Delisle · socle N'EPS 1.3.0 · **v2.8.6**

## Fichiers

| Fichier | Rôle |
|---|---|
| `activite.js` | configuration (synthèse par leçon : VMA, distance, cibles, piliers, abandons, méthode) |
| `df-core.js` | piste, programmation multi-exercices, VMA de référence, piliers, comptes à rebours, fusion des saisies |
| `df-exos.js` | écrans : test VMA (demi-Cooper ou VAMEVAL) / Bats tes perfs, course d'équipe, pelotons, fractionnés, évaluation 3 × 500 m |
| `df-aventuriers.js`, `df-plateau.js`, `aventuriers/plateau_44.jpg`, `plateau_france.jpg`, `plateau_europe.jpg` | Run Express (ex-« Les Aventuriers du … ») : plateau au choix Loire-Atlantique, France, Europe |
| `df-sons.js` | sifflet et voix de la tablette (appel des départs All finishers) |
| `df-prof.js` | espace enseignant : programmation, VMA, piliers enseignant, bilan, évaluation par blocs |
| `df-fiches.js` | fiches 📖 des exercices (rédigées pour les élèves de seconde ; fractionnés : schéma de la piste avec les plots de couleur calculés d'après la VMA des élèves), classe de démonstration, styles |
| le reste | socle N'EPS (inchangé) |

`specifique.js` (v1) n'est plus utilisé : il peut être supprimé du dépôt.

## Piste

Espace enseignant → ⚙️ **Paramètres du cycle** (tout le cycle : nombre de leçons, piste, forme de saisie des piliers, contrats) · 🗺️ **Programmation des leçons** (chaque leçon : exercices et réglages, équipes, parcours, pilier(s) observé(s), leçon d'évaluation). Piste : piste circulaire (1 tour = longueur) ou couloir en aller-retour (1 tour = 2 × longueur).
Tour impossible au-delà de 26 km/h. Demi-Cooper : un plot tous les ≈ 50 m, numérotés en continu ; on ne compte pas les tours sur la tablette, on place chaque élève sur la case de son plot d'arrêt (8 à 40 ; plot n = n ÷ 2 km/h avec 50 m).

## Cycle par défaut (1 à 4 exercices par leçon, modifiable)

| Leçon | Exercices |
|---|---|
| L1 | ⏱️ Test VMA (demi-Cooper) + 🤝 Course d'équipe |
| L2 | ⚡ Fractionné court 30/30 + 🚂 Run Express |
| L3 | 🔥 Bats tes perfs + 🐇 Course en pelotons |
| L4 | 🔁 Fractionné long 4 × 3 min + 🚂 Run Express |
| L5 | ⚡ Pyramide 15-30-45-30-15 s + 🤝 Course d'équipe |
| L6 | 🔁 Fractionné long 3 × 1000 m + 🐇 Course en pelotons |
| L7 | ⚡ 8 × 200 m + 🐇 Course en pelotons |
| L8 | 📝 Évaluation 3 × 500 m |

## Barèmes

- **Bats tes perfs /6** (progrès de VMA) : moins bien → 1 (plus de 1 km/h perdu) ou 2 · même VMA (−0,25 à +0,4) → 3 · +0,5 à 1,4 → 4 · +1,5 à 2,4 → 5 · +2,5 et plus → 6.
- **Pelotons /10 par course** : % de VMA (135 % et plus = 5, −0,5 par tranche de 5 %) + points du contrat validé ; au-delà de 10, report sur la course suivante.
- **Test VMA** : demi-Cooper (6 min, VMA = distance ÷ 100) ou VAMEVAL (paliers d'1 min, +0,5 km/h, un bip par plot ≈ 20 m ; VMA = dernier palier terminé), au choix dans la Programmation.
- **Run Express** : plateau au choix ; 1 tronçon = distance réglée en mètres (par défaut 1 tour) ; trajets 1 → 1 pt, 2 → 2, 3 → 4, 4 → 7, 5 → 10 ; parcours relié = sa valeur (plus court chemin en tronçons) ; +10 plus de villes, +10 plus de parcours (égalité : le premier) ; trinômes × coefficient s'il y a aussi des binômes.
- **Évaluation (blocs séparés)** : AFL1 3 × 500 m /12 (3 pts par course selon le % de VMA : 110 % = 3 · 105 = 2,5 · 100 = 2 · 95 = 1,5 · 90 = 1 · 85 = 0,5 ; régularité /3 : −0,5 par tranche de 4 s d'écart entre deux courses) · Bats tes perfs /6 · 🔴 **Fil rouge · Investissement /6** = coureur /3 (exercices sans abandon, cibles des fractionnés) + observateur /3 (observations faites, accord avec l'enseignant) · 🔵 **Fil bleu · Piliers /6** = piliers notés par l'enseignant (2/3) et par les observateurs (1/3).

## Déroulement d'une leçon

1. Appel (+ 😓 petite forme : −10 % de VMA aux fractionnés), équipes / séries / parcours dans Programmation du cycle.
2. **📲 QR de la leçon** : les tablettes reçoivent élèves, exercices, équipes, parcours, VMA.
3. Sur chaque tablette : Saisie → l'exercice → saisie en groupe (tuiles, chronos, carte…). 🚩 Abandon partout.
4. **📤 Envoyer mes saisies** → **📥 Récupérer** sur la tablette enseignant (fusion exercice par exercice).
5. Bilans : 🏃 Bilan des exercices (distance de chaque élève, équipes, binômes), 📝 Évaluation, 🎓 Piliers (enseignant).

Mise en ligne : La Forge (`.gitlab-ci.yml`) ou GitHub Pages. **Toute mise à jour = `version` (activite.js) et `CACHE` (sw.js) augmentés.**

## Nouveautés 2.5

- **Groupes par exercice** (tests, fractionnés, évaluation, course chronométrée) : nombre de groupes et composition dans la Programmation ; l'onglet « Groupes » de la classe est retiré.
- **Élèves concernés** par un exercice : toute la classe ou une sélection (ex. rattrapage du test VMA en L2 pour les absents de L1). Les autres ne le voient pas et il ne compte pas pour eux.
- **Course chronométrée** : distance au choix, temps en minutes et secondes (🏁 ou saisie ✎), vitesse et % de VMA.
- VMA fixée : la virgule (12,5) est acceptée.

## Nouveautés 2.6

Nouvelles situations à ajouter dans la Programmation des leçons (le cycle par défaut ne change pas) :

- **🚂 Run Express** : nouveau nom des « Aventuriers du … » (mêmes plateaux, mêmes règles ; les saisies déjà faites restent valables).
- **🏁 All finishers** (Course chronométrée → Départ) : temps visé de chaque coureur à X % de sa VMA (−10 % en petite forme) ; le plus lent part au top, les autres avec le retard nécessaire pour que tout le monde arrive ensemble. Ordre des départs affiché et annoncé, prénom appelé 10 s avant et au départ (sifflet), temps compté depuis le départ de chacun, écart au temps visé (vert ±3 %, orange ±6 %), ordre d'arrivée et écart premier–dernier.
- Voix de la tablette : bouton 🔊 / 🔇 dans All finishers (réglage propre à chaque tablette).

## Nouveautés 2.7 (socle N'EPS 1.5)

- **Menu enseignant en trois entrées** : 🛠 Préparer le cycle (classe, groupes, paramètres, 🗺️ programmation des leçons, ⚡ VMA) · 📅 **Mes leçons** (une tuile par leçon : à préparer, en cours avec le nombre de fiches reçues, terminée) · 📊 Suivi et bilans (bilan des exercices, évaluation, piliers, résultats, classement, fils rouges, export).
- **🧰 Ma leçon** : les outils dans l'ordre du déroulement, avec un bouton « Suivant » : ✏️ Réglages → 🏃 **Programme de la leçon** (les exercices de la leçon et leurs réglages) → ✅ Appel → 🎭 Rôles → 📲 QR → ✍️ Saisie → ⏱ Outils → 📥 Récupérer → 🏁 Bilan de la leçon (avec « 🏃 Bilan des exercices » et « ▶ Préparer la leçon suivante »). Sélecteur de leçon 1…8 en haut, sans quitter l'outil ouvert.
- « 🏁 Marquer la leçon terminée » : simple repère (✅ dans Mes leçons), rien n'est figé.
- Le reste du socle 1.5 : envoi des fiches d'une leçon précédente pas encore envoyées, outil 🪞 miroir différé disponible (non activé).

## Nouveautés 2.7.1

- **👀 Observer les piliers : choix par exercice** (Programmation → chaque exercice → « 👀 Observer les piliers dans cet exercice : Oui / Non »). Par défaut : oui pour les fractionnés et l'évaluation 3 × 500 m (comme avant), non pour les autres. Les piliers observés restent choisis pour la leçon.
- Exercice observé sans colonne 👀 (test VMA, Bats tes perfs, course d'équipe, pelotons, Run Express, course chronométrée) : panneau « 👀 Observation des piliers » en bas de l'écran ; touchez le coureur observé.
- Fractionné non observé : la colonne 👀 disparaît. La partie « observateur » du fil rouge ne compte que les exercices observés. « · 👀 piliers » s'affiche dans le résumé des exercices observés.

## Version 2.8.0

- Zombie Frac', Kart'Endurance et Gare aux loups sont retirés. Au démarrage, une leçon programmée avec Zombie Frac' le retrouve comme fractionné (court ou long selon sa forme, mêmes réglages) ; Kart'Endurance et Gare aux loups sont enlevés de la programmation.
- Restent de la 2.6 : Run Express (nouveau nom des Aventuriers) et le départ All finishers de la course chronométrée.

## Version 2.8.1

- **📄 Piliers du jour (PDF)** pour chaque leçon : niveaux notés par les observateurs pour chaque pilier de la leçon, observateurs, score, évaluation de l'enseignant (🎓), rappel des niveaux. Boutons dans 🧰 Ma leçon → 🏁 Bilan de la leçon, dans 📊 Bilan des exercices et dans 🎓 Suivi des piliers.
- **Tous les PDF / impressions** : plus d'en-tête ni de pied de page du navigateur (adresse, titre, date) ; seule mention en pied de page : « By Quentin Delisle ».
- **All finishers** : la voix annonce « Léa et Tom, dans 10 secondes », puis coup de sifflet au départ.

## Version 2.8.2

- Tuiles d'arrivée compactes (course chronométrée, All finishers, pelotons, évaluation 3 × 500 m) : 5 colonnes sur tablette, temps court à côté du prénom (2'10"6), boutons « 🏁 Arrivée » et « ✎ Temps » sur une ligne, 🚩 abandon en haut à droite.
- Voix All finishers : « Léa et Tom, dans 10 secondes », puis coup de sifflet.

## Version 2.8.3

- All finishers : coup de sifflet des départs fiabilisé sur tablette (iPad, Android). Le sifflet est un fichier son joué par le lecteur média, déverrouillé quand on appuie sur ▶ ; il n'est plus bloqué après la synthèse vocale. Si sifflet et annonce tombent en même temps, le sifflet passe d'abord.
- Les coureurs qui partent moins de 10 s après le top sont annoncés à l'appui sur ▶ (« Léa, dans 3 secondes »).

## Version 2.8.4

- **🐇 Bonus pelotons /5** dans l'Évaluation par blocs et l'export Excel : moyenne des notes /10 de toutes les courses en pelotons du cycle, classement de la classe, puis bonus par cinquième de classe (20 % les mieux classés → 5, 20–40 % → 4, 40–60 % → 3, 60–80 % → 2, 20 % derniers → 1). Élève sans course en pelotons : —. À saisir à part (bonus) dans Pronote.
- La fiche élève « 📝 Comment je suis évalué·e » explique le bonus (note /10 d'une course, moyenne, classement, barème).

## Version 2.8.5

- Course en pelotons : le bouton du contrat sert à tout. Avant l'arrivée, il permet de choisir le contrat ; après l'arrivée, chaque toucher le fait passer de « à valider » à « ✅ atteint » puis « ❌ pas atteint » (✎ pour changer de contrat). Contrat « lièvre » atteint : ligne « Doublés : − n + » pour le nombre de coureurs doublés (les boutons ne sont plus coupés dans les tuiles compactes). Texte d'explication 1-2-3-4 retiré.
- Le drapeau 🚩 est remplacé par un bouton « Abandon » (rouge « Abandon ✓ » une fois coché ; toucher à nouveau pour annuler), dans tous les exercices.
- Bouton de départ des chronos : 🗣️ Départ (au lieu du pistolet).

## Version 2.8.6

- Course en pelotons : les « jokers » s'appellent désormais des **contrats** (🤝), partout (tablette, programmation, fiches, évaluation). Les contrats déjà saisis sont conservés.

## Nouveautés 2.9 · course en pelotons en « course poursuite »
- Séries mélangées (VMA différentes, réglage « VMA mélangées » par défaut). Départs décalés comme All finishers : à l'allure choisie (110 % de VMA par défaut), tout le monde arrive ensemble ; la tablette annonce « Prénom et Prénom, dans 10 secondes » puis siffle chaque départ.
- Note d'une course /10 = vitesse /5 (130 % de VMA et plus = 5, ½ point de moins par tranche de 5 %) + points du contrat réussi ; plafond 10, surplus reporté à la course suivante.
- Note du cycle /10 = somme des notes de course ÷ nombre de courses à réaliser (Paramètres du cycle → 🐇 Course en pelotons : contrats et note ; par défaut, le nombre de courses programmées). Une course non courue compte 0. Elle remplace l'ancien bonus /5 au classement.
- Nouveaux contrats : ⚖️ Bilan positif, 🥇 Podium, ⏱️ Pile-poil, 📈 Je progresse (validés par l'appli 🤖) ; 🔥 La remontada, 🚀 Finish fort, 🐇 La locomotive (validés par l'observateur 👀). L'enseignant peut toujours corriger.
- Un contrat ne peut être pris qu'une seule fois par élève sur le cycle.
- 2.9.1 : fiche complète de la course en pelotons (📖 Fiche dans l'exercice) : principe, déroulement, barème, contrats avec conseils, et tableau de la classe par série (VMA, départ, temps visé, temps pour 5/5 à 2/5, contrats déjà pris, case « mon contrat »). Imprimable en PDF.
- 2.9.2 : la fiche de la course en pelotons parle de la leçon ; le tableau de la classe donne seulement la VMA retenue, la cible sur la distance (au % choisi) et le meilleur temps déjà chronométré sur cette distance (évaluation, course chronométrée, pelotons). Les séries ne figurent plus sur la fiche.
- 2.9.3 : saisie du demi-Cooper / Bats tes perfs : on touche la tuile du coureur à chaque passage de la ligne (+1 tour, − pour annuler, anti double-toucher). À la fin (« 🏁 Saisir les plots d'arrêt »), on sélectionne les coureurs et on touche le plot d'arrêt dans le dernier tour : distance = tours × longueur du tour + plot. Les abandons et les corrections de tours (± 1 tour) se font à la fin. Grandes tuiles qui remplissent l'écran, sans défilement.
- 2.9.4 : deux contrats de plus pour la course en pelotons, validés par l'appli : 🎯 Le chasseur (+1 pt par coureur doublé, max 6 réglable) et 🏆 Je gagne ma série (7 pts). Un coureur « doublé » = parti avant moi et arrivé après moi : s'il me redouble ensuite, il ne compte pas.
- 2.10.0 : page de la leçon (prof) allégée : « Structure de la leçon » réunit réglages et programme ; plus de « Réglages de la leçon », « Outils de la leçon », « Outils de séance », ni du bouton « Leçon par défaut » ; « Saisie (dépannage) » devient « Saisie manuelle » ; « Nombre de séries » devient « Nombre de groupes » (pelotons) ; textes d'aide inutiles retirés. Couleurs du site académique (bleu #204DB9, vert #5EBA92 / #2C9468), l'orange restant réservé aux alertes. Cadres plus compacts dans toute l'appli.
- 2.10.1 : Préparer le cycle : onglet « Groupes » retiré, nouvel onglet « 🎯 Piliers » (forme de saisie + textes reformulables : nom, où se placer, 4 niveaux, 3 critères ; ↺ textes d'origine ; envoyés aux tablettes avec le QR). Paramètres du cycle allégés (sans le cadre d'aide, « Fonctions affichées » ni « Nouveau cycle »). Niveaux des piliers réécrits en observables simples. Fiche pelotons : conseils de Bilan positif et Remontada simplifiés.

## Version 3.0.0
- Passage en version 3.0 (toutes les nouveautés 2.9 et 2.10 : course poursuite et contrats, saisie des tours en demi-Cooper, page de leçon allégée, piliers reformulables, couleurs du site académique).
- Nouvelle signature « by Quentin Delisle » en surépaisseur, en bas à droite.
- Copie automatique GitHub → La Forge (n-eps/demifond) par le fichier .github/workflows/forge.yml.
- 3.1.0 : arrivées (course chronométrée, All finishers, évaluation 3 × 500 m, course en pelotons) : grandes tuiles avec le prénom en gros ; toucher la tuile = arrivée (le temps de l'élève s'arrête), retoucher = il repart ; appui long = modifier le temps ou noter l'abandon (plus de bouton Abandon). Tablette élève, évaluation : seulement l'observation des piliers, course par course (pas de saisie des temps) ; les piliers de l'évaluation sont notés pour chaque course.
- 3.2.0 : écrans d'arrivée optimisés : tuiles qui occupent tout l'écran (prénom et temps en très gros, taille adaptée à la tuile), nouveau chrono (bandeau bleu → vert en course, gros bouton Départ / Stop, annonce et voix intégrées), lignes d'explication retirées, explications et ordre d'arrivée repliés, filtres sur une seule ligne. Évaluation : seulement la cible 3 pts sur la tuile prof.
