# Mon Beau Savon — Prompts Stitche (page par page)

> Chaque section ci-dessous est un **prompt autonome** à copier-coller dans Stitche pour générer une maquette précise.

---

## 🎨 Design System (à préciser en premier dans Stitche)

```
Contexte global pour toutes les maquettes :

App mobile "Mon Beau Savon" — configurateur de savon artisanal personnalisé.
Plateforme : iOS & Android (format iPhone 15, 393×852 pt).
Langue : français.

PALETTE :
- Primaire : #8B4513 (brun saddlebrown)
- Fond principal : #FAFAF8 (crème très clair)
- Surface/cartes : #FFFFFF avec border #E0D8D0
- Accent beige : #F5F0E8
- Texte principal : #1A1A1A
- Texte secondaire : #555555
- Succès : #27AE60
- Danger/erreur : #C0392B
- Warning : #E67E22

MODE SOMBRE :
- Fond : #1A1510
- Surface : #2A2018
- Primaire : #D4956A
- Texte : #F5F0E8
- Texte secondaire : #B0A090
- Bordures : #3A2E24

TYPOGRAPHIE :
- Font : Inter (ou équivalent sans-serif arrondi)
- Titres : 24-28px, bold
- Sous-titres : 16-18px, semi-bold
- Corps : 14-16px, regular
- Labels : 12px, medium, couleur secondaire

COMPOSANTS RÉCURRENTS :
- Border-radius : 12px (boutons, cartes, inputs)
- Ombres : 0 2px 8px rgba(0,0,0,0.08)
- Bouton primaire : fond #8B4513, texte blanc, 16px bold, padding 16px, radius 12px
- Bouton outline : bordure #E0D8D0, fond transparent, texte #1A1A1A
- Input : bordure 1px #E0D8D0, radius 12px, padding 14px, fond blanc
- Chip sélectionné : fond #8B4513, texte blanc, radius 20px
- Chip non sélectionné : fond #F5F0E8, texte #1A1A1A, radius 20px

TAB BAR (barre de navigation basse) :
- 4 onglets : Accueil (icône home) | Créer (icône flask/beaker) | Commander (icône cart) | Profil (icône person)
- Onglet actif : #8B4513
- Onglet inactif : #AAAAAA
- Fond : blanc, bordure top 1px #E0D8D0
```

---

## Écran 1 — Login

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran de connexion de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Contenu centré verticalement, padding horizontal 24px

ÉLÉMENTS (de haut en bas) :
1. Logo : icône de flacon/bouteille de savon stylisé, couleur #8B4513, taille 64px
2. Titre : "Mon Beau Savon" — 28px, bold, #1A1A1A, centré
3. Sous-titre : "Créez votre savon sur-mesure" — 14px, #555, centré, margin-bottom 32px
4. Champ email : input avec placeholder "Email", icône envelope à gauche, bordure #E0D8D0, radius 12px
5. Champ mot de passe : input avec placeholder "Mot de passe", icône lock à gauche, même style, margin-top 12px
6. Bouton "Se connecter" : plein #8B4513, texte blanc bold 16px, largeur 100%, radius 12px, padding 16px, margin-top 20px
7. Lien : "Pas encore de compte ? S'inscrire" — centré, couleur #8B4513, 14px, margin-top 16px

STYLE : minimaliste, artisanal et premium. Pas de bordures lourdes.
```

---

## Écran 1b — Inscription

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran d'inscription de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Contenu centré verticalement, padding horizontal 24px

ÉLÉMENTS (de haut en bas) :
1. Bouton retour : flèche gauche en haut à gauche, #1A1A1A
2. Titre : "Créer un compte" — 28px, bold, #1A1A1A
3. Sous-titre : "Rejoignez la communauté savonnière" — 14px, #555, margin-bottom 24px
4. Champ pseudo : input avec placeholder "Pseudo" — icône person
5. Champ email : input avec placeholder "Email" — icône envelope
6. Champ mot de passe : input avec placeholder "Mot de passe" — icône lock
7. Champ confirmer : input avec placeholder "Confirmer le mot de passe" — icône lock
   (espacement 12px entre chaque champ)
8. Bouton "S'inscrire" : plein #8B4513, texte blanc bold, largeur 100%, margin-top 20px
9. Lien : "Déjà un compte ? Se connecter" — centré, #8B4513, 14px

Même style visuel que l'écran login : bordures #E0D8D0, radius 12px, fond crème.
```

---

## Écran 2 — Onboarding Allergies

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran de sélection des allergies post-inscription de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Padding 24px, scroll vertical

ÉLÉMENTS (de haut en bas) :
1. Titre : "Vos allergies" — 24px, bold, #1A1A1A
2. Sous-titre : "Sélectionnez vos allergènes connus (liste EU 26). Nous vous alerterons automatiquement." — 14px, #555, margin-bottom 16px
3. Grille de chips/tags (3 colonnes, gap 8px) contenant les 26 allergènes de la liste européenne :
   amyl cinnamal, benzyl alcohol, cinnamyl alcohol, citral, eugenol, hydroxycitronellal, isoeugenol, linalool, geraniol, coumarin, farnesol, limonene, citronellol, benzyl benzoate, etc.
   - Chip NON sélectionné : fond #F5F0E8, texte #1A1A1A, radius 20px, padding 8px 14px
   - Chip SÉLECTIONNÉ : fond #8B4513, texte blanc, radius 20px
   - Montrer 4-5 chips sélectionnés (linalool, geraniol, limonene, eugenol) pour illustrer l'état
4. Footer fixe en bas :
   - Bouton "Enregistrer et continuer" : plein #8B4513, texte blanc bold, largeur 100%, radius 12px
   - Lien "Passer cette étape" : centré, #888, 14px, margin-top 12px

AMBIANCE : claire, rassurante, médicale mais douce.
```

---

## Écran 3 — Questionnaire Mode Novice (5 sous-écrans)

### Écran 3a — Étape 1 : Type de peau

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 1 du questionnaire de création de savon (mode novice) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Header : bouton retour flèche gauche + titre "Créer mon savon" 18px semi-bold
- Padding 24px

ÉLÉMENTS :
1. Barre de progression segmentée : 5 segments horizontaux, le 1er segment rempli en #8B4513, les 4 autres en #E0D8D0 — radius 4px, hauteur 4px
2. Label : "Étape 1/5" — 12px, #888, margin-top 12px
3. Question : "Quel est votre type de peau ?" — 22px, bold, #1A1A1A, margin-bottom 24px
4. 5 boutons-options empilés verticalement (gap 12px) :
   - "🫧 Sèche" — card fond #F5F0E8, radius 12px, padding 16px, texte 16px centré
   - "💧 Grasse"
   - "⚖️ Mixte"
   - "🌸 Sensible"
   - "✨ Normale"
   Chaque option a un emoji à gauche et le texte au centre.

PAS de tab bar sur cet écran (c'est un écran modal plein).
```

### Écran 3b — Étape 3 : Odeur préférée

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 3 du questionnaire (choix de l'odeur) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Barre de progression : 3 segments sur 5 remplis en #8B4513

ÉLÉMENTS :
1. Label : "Étape 3/5" — 12px, #888
2. Question : "Quelle odeur préférez-vous ?" — 22px, bold
3. 5 options empilées :
   - "🌺 Floral" — card #F5F0E8, un cercle de couleur #F0A0B0 à droite
   - "🌲 Boisé" — cercle #A0784A
   - "🍊 Fruité" — cercle #F0A040
   - "🌿 Frais" — cercle #A8D8B0
   - "⚪ Neutre" — cercle #E0D8D0
   Chaque card a : emoji + nom à gauche, cercle de couleur à droite.

Même structure visuelle que l'étape 1.
```

### Écran 3c — Étape 4 : Choix de la couleur

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 4 du questionnaire (choix de la couleur du savon) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Barre de progression : 4/5 remplis

ÉLÉMENTS :
1. Label : "Étape 4/5"
2. Question : "Choisissez une couleur" — 22px, bold
3. Grille 2×4 de cercles de couleur (gap 16px, cercles de 64px de diamètre) :
   - Blanc naturel (#F5F0E8) — label en dessous
   - Jaune miel (#E8A020)
   - Orange (#F0A040)
   - Terracotta (#C05030)
   - Rose (#F0A0B0)
   - Mauve (#C060A0)
   - Vert (#4A9B6A)
   - Noir (#2A2A2A)
   Le cercle sélectionné (ex: Vert) a une bordure épaisse #8B4513 (3px) et un check blanc au centre.

Chaque cercle a son nom en label 12px dessous.
```

### Écran 3d — Étape 5 : Forme du savon

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 5 du questionnaire (choix de la forme) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Barre de progression : 5/5 remplis

ÉLÉMENTS :
1. Label : "Étape 5/5"
2. Question : "Quelle forme pour votre savon ?" — 22px, bold
3. Grille 2×2 de cartes (gap 16px) :
   - Chaque carte : fond #F5F0E8, radius 16px, 170×140px
   - Illustration centrée de la forme en outline #8B4513 (trait 2px) :
     • Rectangle arrondi
     • Ovale
     • Cœur
     • Étoile à 5 branches
   - Label sous chaque forme : "Rectangle", "Ovale", "Cœur", "Étoile" — 14px, centré
   - La carte sélectionnée (ex: Cœur) a une bordure #8B4513 2px et fond légèrement plus sombre #EDE5D8
```

---

## Écran 4 — Mode Avancé

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour le mode avancé du configurateur de savon de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Scroll vertical, padding 16px

ÉLÉMENTS (de haut en bas) :
1. Toggle en haut : deux boutons côte à côte "Mode Novice" (inactif, fond transparent, texte #888) | "Mode Avancé" (actif, fond #8B4513, texte blanc) — radius 20px, fond gris clair #F5F0E8 derrière

2. Bandeau rouge d'alerte allergène (optionnel, montré sur la maquette) :
   - Fond #C0392B, radius 8px, padding 12px
   - Icône ⚠️ warning blanc + texte : "Allergène(s) détecté(s) : linalool" — blanc, 14px bold

3. Barre de total : "Total : 97.5% ✓" — 18px, bold, couleur #27AE60 (vert car ~100%)

4. Section "Ingrédients sélectionnés" — titre 16px semi-bold
   Pour chaque ingrédient (montrer 4-5) :
   - Ligne 1 : pastille ronde 12px de la couleur de l'ingrédient + nom bold 14px + bouton × supprimer à droite
   - Ligne 2 : slider horizontal, track brun #8B4513, thumb rond blanc, min et max affichés
   - Ligne 3 : pourcentage aligné à droite, 14px, #888
   Ingrédients à montrer :
   - 🟢 Huile d'olive (#C8D96B) — 35.2%
   - 🟡 Huile de coco (#FFF8E7) — 28.1%
   - 🟠 Beurre de karité (#F5ECD0) — 18.4%
   - 🟤 Argile verte (#8FAF6E) — 5.3%
   - 🟣 HE Lavande (#9B8EC4) — 1.5%

5. Séparateur trait fin #E0D8D0

6. Section "Ajouter un ingrédient" — titre 16px semi-bold
   Liste scrollable de 3-4 ingrédients disponibles :
   - Card #F5F0E8, radius 8px, padding 10px
   - Pastille couleur 16px + nom 14px + bouton + à droite
   Ex : Huile de jojoba, Beurre de cacao, Aloe vera, HE Tea Tree

7. Bouton "Voir mon savon" : plein #8B4513, texte blanc bold, largeur 100%, radius 12px (visible seulement si total ~100%)

PAS de tab bar (écran modal du configurateur).
```

---

## Écran 5 — Visualisation du Savon (rendu réaliste)

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran de visualisation du savon personnalisé de l'app "Mon Beau Savon".

CONCEPT VISUEL — IMPORTANT :
Le savon doit avoir un rendu RÉALISTE et PHOTORÉALISTE, comme un packshot de produit cosmétique haut de gamme.
Inspiré du style Curame / Aesop / packaging luxe : un vrai pain de savon artisanal en 3D,
avec des LIGNES DE CALLOUT (fines lignes + annotations) qui partent du savon vers les bords
de l'écran pour indiquer chaque ingrédient et sa proportion.

LAYOUT :
- Fond : gris très clair / blanc cassé (#F5F2EE), léger grain de papier ou texture subtile
- Header : bouton retour + titre "Mon savon" 18px semi-bold, centré
- Le savon est le hero central, occupant ~50-60% de l'écran

ÉLÉMENTS :
1. AU CENTRE : un pain de savon artisanal réaliste en vue 3/4 (perspective légère)
   - Forme : la forme choisie par l'utilisateur (ici : rectangle arrondi ou ovale)
   - Couleur : mélange des teintes des ingrédients — ici un beige-vert doux marbré
     (marbrage subtil avec les couleurs des ingrédients : nuances de #C8D96B olive,
     #F5ECD0 karité, touches de #8FAF6E argile, veines de #9B8EC4 lavande)
   - Texture : surface légèrement irrégulière, aspect fait-main, comme un vrai savon
     à froid avec de légères variations de couleur et de petites inclusions visibles
   - Éclairage : lumière douce venant du haut-gauche, ombre portée douce en dessous
   - Le savon doit avoir l'air RÉEL, comme si on pouvait le toucher

2. CALLOUTS / ANNOTATIONS (style technique/cosmétique élégant) :
   Des fines lignes droites (1px, #888) partent de différentes zones du savon vers les
   bords gauche et droit de l'écran. Chaque ligne se termine par un bloc de texte :

   Côté GAUCHE (3 callouts) :
   - Ligne partant du haut du savon → "Huile d'olive" en bold 13px + "Nourrissante,
     riche en acide oléique" en 11px #888 + "35.2%" en bold 14px #8B4513
   - Ligne partant du milieu → "Huile de coco" + "Lavante et moussante" + "28.1%"
   - Ligne partant du bas → "HE Lavande" + "Apaisante et cicatrisante" + "1.5%"

   Côté DROIT (3 callouts) :
   - "Beurre de karité" + "Ultra-nourrissant" + "18.4%"
   - "Argile verte" + "Purifiante, nettoie les pores" + "5.3%"
   - Un callout vers une zone avec marbrage coloré → "Spiruline" + "Colorant naturel" + "0.5%"

   Chaque callout a :
   - Un petit point/cercle (6px) sur le savon d'où part la ligne
   - Une fine ligne horizontale qui va vers le bord
   - Le texte aligné vers l'extérieur (gauche pour les callouts gauche, droite pour les droite)

3. SOUS LE SAVON :
   - Nom : "Douceur Lavande" — 20px, bold, centré, #1A1A1A
   - Tags : chips en ligne — "Peau sèche" "Floral" "Cœur" — fond #F5F0E8, 12px, gap 8px
   - Petites barres de qualité (3 barres horizontales courtes, style Curame) :
     • "Douceur" ████████░░ 80%
     • "Mousse"  ██████░░░░ 60%
     • "Hydratation" █████████░ 90%
     Barres en #8B4513, fond #E0D8D0, hauteur 4px, labels 11px

4. BOUTONS en bas (côte à côte, gap 12px, padding 16px) :
   - "📸 Publier" : plein #8B4513, texte blanc bold, flex 1, radius 12px
   - "🛒 Commander" : outline bordure #8B4513, texte #8B4513, flex 1, radius 12px

AMBIANCE : packshot luxe, le savon doit donner ENVIE. On doit avoir l'impression que le
savon est déjà fabriqué et prêt à être utilisé. Esthétique clean, minimaliste, type Aesop
ou Le Labo. Le fond sobre fait ressortir le savon comme pièce maîtresse.
```

---

## Écran 5b — Panneau d'édition d'un ingrédient (slide-up)

```
Générer une maquette mobile (iPhone 15, 393×852 pt) montrant le panneau d'édition d'un ingrédient
en slide-up par-dessus l'écran de visualisation réaliste du savon de l'app "Mon Beau Savon".

LAYOUT :
- Arrière-plan : l'écran du savon réaliste (flouté/assombri, opacité ~40%)
  On devine le savon 3D en arrière-plan à travers le flou
- Panneau blanc en bottom-sheet, radius top 20px, padding 24px, hauteur ~45% écran

CONTENU DU PANNEAU :
1. Barre de tirage (drag handle) : trait gris centré 40×4px, radius 2px
2. En-tête : pastille couleur #C8D96B (20px, rond) + "Huile d'olive" — 18px, bold
3. Nom INCI : "Olea Europaea Fruit Oil" — 12px, italic, #888
4. Description : "Huile nourrissante riche en acide oléique. Idéale pour les peaux sèches
   et sensibles." — 14px, #555, line-height 20px
5. Label "Proportion" à gauche + valeur "35.2%" à droite — 14px bold
6. Slider : min 20% — max 60%, position actuelle à 35.2%
   Track rempli : #8B4513, track vide : #E0D8D0, thumb rond blanc avec ombre
   Labels "20%" et "60%" aux extrémités en 11px #888
7. Tags propriétés (chips en ligne, wrap) :
   "hydratant" "nourrissant" "apaisant" "anti-âge" — fond #F5F0E8, texte #1A1A1A, 12px
8. Bouton "Changer cet ingrédient" : outline bordure #8B4513, texte #8B4513, largeur 100%, radius 12px
9. Bouton "Fermer" : texte seul #888, centré, 14px
```

---

## Écran 6 — Publication du savon

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran de publication d'un savon de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Header : bouton retour + titre "Publier mon savon" 18px
- Padding 24px

ÉLÉMENTS :
1. Aperçu du savon : image réaliste du savon en miniature (centrée, ~140×140px),
   vu de dessus en légère perspective — le même savon 3D marbré que l'écran 5,
   avec ombre douce, dans une carte blanche radius 12px
2. Champ texte : "Nom de mon savon" — input style standard, placeholder "Ex: Douceur d'été",
   max 50 caractères, compteur "0/50" aligné à droite en 12px #888
3. Ligne toggle :
   - Texte gauche : "Visible sur le feed public" — 16px
   - Switch à droite : actif (vert #27AE60)
4. Séparateur #E0D8D0
5. Résumé : "Ce savon contient 5 ingrédients • Profil floral • Peau sèche" — 14px, #555
6. Bouton "Publier sur le feed" : plein #8B4513, texte blanc bold, largeur 100%, radius 12px
   (si switch désactivé, le bouton dit "Sauvegarder en privé")

Style premium et épuré.
```

---

## Écran 7 — Feed Communautaire (Accueil)

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour le feed communautaire (onglet Accueil) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Tab bar en bas (onglet Accueil actif en #8B4513)
- Scroll vertical

ÉLÉMENTS (de haut en bas) :
1. Header : "Mon Beau Savon" — 24px, bold, #1A1A1A, padding 16px
2. Barre de recherche : input arrondi (radius 20px), fond #F5F0E8, icône loupe à gauche, placeholder "Rechercher un savon ou un créateur..." — 14px
3. Deux onglets : "🔥 Tendances" (actif, souligné #8B4513) | "🕐 Récents" (inactif, #888) — 14px semi-bold
4. Ligne de chips filtres (scroll horizontal) :
   - "Tous" (actif, #8B4513, texte blanc)
   - "Peau sèche" (inactif, #F5F0E8)
   - "Anti-acné"
   - "Floral"
   - "Boisé"

5. Liste de 4 cartes savon (gap 12px) :
   Chaque carte :
   - Fond blanc, radius 12px, ombre douce, flex horizontal
   - Gauche : carré arrondi 80×80px avec couleur de fond du savon (ex: #C8D96B, #F0A0B0, #2A2A2A, #E8A020)
   - Droite (padding 12px) :
     • Nom du savon : "Douceur Lavande" — 16px, bold
     • "@marie_soap" — 12px, #888
     • Ligne méta : "❤️ 42  🔁 8" — 13px, gap 12px
   Exemples de savons :
   - "Douceur Lavande" par @marie_soap — couleur #9B8EC4 — ❤️ 42 🔁 8
   - "Charbon Détox" par @alex_skin — couleur #2A2A2A — ❤️ 31 🔁 15
   - "Beurre de Mangue" par @cleo — couleur #F0C060 — ❤️ 28 🔁 3
   - "Rose Éternelle" par @julie_art — couleur #F0A0B0 — ❤️ 56 🔁 22

TAB BAR en bas avec 4 onglets (Accueil actif).
```

---

## Écran 7b — Feed Mode Sombre

```
Générer la même maquette que l'écran Feed Communautaire ci-dessus mais en MODE SOMBRE :

CHANGEMENTS :
- Fond principal : #1A1510 (brun très foncé)
- Cartes : fond #2A2018, bordure #3A2E24
- Texte principal : #F5F0E8
- Texte secondaire : #B0A090
- Barre de recherche : fond #2A2018, texte #B0A090
- Chip actif : #D4956A (brun clair chaud)
- Chip inactif : fond #2A2018
- Tab bar : fond #1A1510, bordure top #3A2E24, actif #D4956A, inactif #666
- Ombres des cartes : plus subtiles, rgba(0,0,0,0.3)

Tout le reste identique (même contenu, même layout).
```

---

## Écran 8 — Détail Savon

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour la page détail d'un savon de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #F5F2EE (gris chaud très clair)
- Header : bouton retour + bouton partage (icône share)
- Scroll vertical, padding 16px

ÉLÉMENTS (de haut en bas) :
1. Nom : "Douceur Lavande" — 24px, bold, #1A1A1A
2. Auteur : "par @marie_soap" — 14px, #888, margin-bottom 16px

3. VISUEL DU SAVON RÉALISTE (hero, centré, ~250px de haut) :
   Le même style que l'écran 5 — un vrai pain de savon artisanal en 3D
   vu en légère perspective, avec marbrages de couleur subtils.
   Ici en tons lavande/crème (marbrage #9B8EC4 et #F5ECD0).
   Éclairage doux, ombre portée naturelle.
   Avec 3-4 callouts fines lignes pointant vers les ingrédients principaux :
   - "Huile d'olive — 35%" à gauche
   - "Beurre de karité — 18%" à droite
   - "HE Lavande — 1.5%" en bas-gauche

4. Bandeau d'alerte allergène (conditionnel, montré ici) :
   - Fond #C0392B, radius 8px, padding 12px
   - "⚠️ Contient vos allergènes : linalool" — blanc, 14px bold

5. Section "Composition" — 16px semi-bold, margin-top 16px
   Liste des ingrédients avec barre de proportion pour chacun :
   - Pastille couleur (12px) + nom + barre horizontale proportionnelle + pourcentage
   - Huile d'olive  ████████████████░░░░ 35.2%
   - Huile de coco  ████████████░░░░░░░░ 28.1%
   - Beurre de karité ████████░░░░░░░░░░ 18.4%
   - Argile verte ███░░░░░░░░░░░░░░░░░ 5.3%
   - HE Lavande   █░░░░░░░░░░░░░░░░░░░ 1.5%
   Barres en couleur de l'ingrédient, fond #E0D8D0

6. Section "Allergènes dans ce savon" — 16px semi-bold
   - "linalool" — 14px, #555

7. Section "Propriétés" — chips en ligne :
   "hydratant", "nourrissant", "apaisant" — fond #F5F0E8, 12px

8. Infos : "Profil olfactif : Floral • Forme : Cœur • Peau sèche" — 14px, #555

9. Barre d'actions fixe en bas (3 boutons, gap 8px, padding 16px) :
   - "🤍 42" : outline, flex 1 — (ou ❤️ si liké)
   - "🔁 Copier (8)" : outline, flex 1
   - "🛒 Commander" : plein #8B4513, texte blanc bold, flex 1
```

---

## Écran 9 — Profil

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran profil de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Tab bar en bas (onglet Profil actif)

ÉLÉMENTS (de haut en bas) :
1. Header profil (centré, padding 24px) :
   - Avatar : cercle 80px, photo placeholder ou initiales "MS" sur fond #8B4513
   - Pseudo : "@marie_soap" — 20px, bold, margin-top 8px
   - Email : "marie@email.com" — 13px, #888
   - Ligne stats (3 colonnes centrées, gap 24px) :
     • "12" + "savons" (14px bold + 12px #888)
     • "156" + "likes reçus"
     • "34" + "copies"

2. Séparateur #E0D8D0

3. Trois onglets segmentés :
   - "Brouillons (3)" | "Publiés (7)" | "Copiés (2)"
   - Onglet actif : texte #8B4513, souligné
   - Onglet inactif : texte #888

4. Grille de savons (2 colonnes, gap 12px) :
   Chaque carte :
   - Carré arrondi (radius 12px) avec couleur du savon en fond — 170×140px
   - Nom du savon en bas : "Douceur Lavande" — 13px, bold, fond blanc semi-transparent
   - Badge "Public" (vert) ou "Privé" (gris) en coin haut-droit
   Montrer 4 cartes.

5. Bouton "Se déconnecter" : texte seul #C0392B, centré, en bas

6. Bouton paramètres (engrenage) en haut-droite du header

TAB BAR en bas.
```

---

## Écran 10 — Commande : Étape Récapitulatif

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 1 du flux de commande (récapitulatif) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Header : bouton retour + "Commander" 18px

ÉLÉMENTS :
1. Barre de progression stepper : 5 étapes, cercles numérotés reliés par des traits
   - Étape 1 active (cercle plein #8B4513), étapes 2-5 inactives (#E0D8D0)

2. Titre : "Récapitulatif de votre savon" — 20px, bold

3. Carte récap (fond blanc, radius 16px, ombre douce, padding 20px) :
   - En haut : miniature réaliste du savon (vue de dessus, ~100×80px),
     le même rendu 3D marbré que l'écran 5, centré dans la carte
   - Séparateur fin #E0D8D0
   - Nom : "Douceur Lavande" — 16px, bold
   - Détails : "5 ingrédients • Floral • Cœur" — 13px, #555
   - Liste ingrédients condensée :
     "Huile d'olive 35% · Huile de coco 28% · Karité 18% · ..." — 12px, #888

4. Bouton "Continuer" : plein #8B4513, texte blanc, largeur 100%, radius 12px, en bas
```

---

## Écran 10b — Commande : Choix Taille

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 2 du flux de commande (choix de taille) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Stepper : étape 2 active

ÉLÉMENTS :
1. Titre : "Choisissez la taille" — 20px, bold

2. 3 cartes taille en ligne (gap 12px) :
   - Carte S : fond blanc, radius 12px, bordure #E0D8D0
     • Illustration petit savon centré
     • "S" — 20px bold
     • "50g" — 13px #888
     • "8,00 €" — 18px, bold #8B4513
   - Carte M (sélectionnée) : bordure #8B4513 2px, badge "Populaire" en haut
     • "M" — "100g" — "12,00 €"
   - Carte L : même style que S
     • "L" — "150g" — "16,00 €"

3. Sélecteur quantité :
   - "Quantité" label + boutons [ – ] 1 [ + ] — radius 8px, fond #F5F0E8

4. Ligne total : "Total : 12,00 €" — 18px, bold, #1A1A1A, aligné droite

5. Bouton "Continuer" en bas
```

---

## Écran 10c — Commande : Adresse

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'étape 4 du flux de commande (formulaire adresse) de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Stepper : étape 4 active

ÉLÉMENTS :
1. Titre : "Adresse de livraison" — 20px, bold

2. Formulaire (gap 12px entre champs) :
   - 2 champs en ligne : "Prénom" + "Nom" (chacun flex 1, gap 12px)
   - Champ pleine largeur : "Adresse"
   - 2 champs en ligne : "Code postal" (flex 1) + "Ville" (flex 2)
   Chaque champ : input style standard, bordure #E0D8D0, radius 12px, padding 14px
   Montrer des valeurs remplies : "Marie", "Dupont", "12 rue des Savonniers", "75011", "Paris"

3. Case à cocher : "☑ Sauvegarder cette adresse" — 14px

4. Bouton "Payer 12,00 €" : plein #8B4513, texte blanc bold, largeur 100%
```

---

## Écran 11 — Confirmation de commande

```
Générer une maquette mobile (iPhone 15, 393×852 pt) pour l'écran de succès de commande de l'app "Mon Beau Savon".

LAYOUT :
- Fond : #FAFAF8
- Centré verticalement et horizontalement
- Pas de header, pas de tab bar

ÉLÉMENTS (centrés) :
1. Grande icône check : cercle vert #27AE60, 80px, avec checkmark blanc ✓ au centre
   (optionnel : animation de scale/pulse suggérée visuellement par des cercles concentriques légers)
2. Titre : "Commande confirmée !" — 26px, bold, #1A1A1A, margin-top 24px
3. Sous-titre : "Votre savon est en cours de fabrication.\nLivraison sous 7–10 jours." — 16px, #555, centré, line-height 24px
4. Numéro de commande : "#MBS-2026-0042" — 14px, #888, margin-top 8px
5. Bouton "Retour à l'accueil" : plein #8B4513, texte blanc bold, radius 12px, padding 16px 32px, margin-top 32px

Ambiance : joyeuse, rassurante, célébration douce.
```

---

## Récapitulatif des écrans

| # | Écran | Mode |
|---|-------|------|
| 1 | Login | Light |
| 1b | Inscription | Light |
| 2 | Onboarding Allergies | Light |
| 3a | Questionnaire — Type de peau | Light |
| 3b | Questionnaire — Odeur | Light |
| 3c | Questionnaire — Couleur | Light |
| 3d | Questionnaire — Forme | Light |
| 4 | Mode Avancé | Light |
| 5 | Visualisation Savon Réaliste (packshot 3D + callouts) | Light |
| 5b | Panneau édition slide-up | Light |
| 6 | Publication | Light |
| 7 | Feed Communautaire | Light |
| 7b | Feed Communautaire | **Dark** |
| 8 | Détail Savon | Light |
| 9 | Profil | Light |
| 10 | Commande — Récap | Light |
| 10b | Commande — Taille | Light |
| 10c | Commande — Adresse | Light |
| 11 | Confirmation commande | Light |
