# PRD — Mon Beau Savon
**Hackathon CReATE a good app** | Pitch : 03 avril 2026
Date : 24 mars 2026
Version : 1.4 — ajout format liquide + zone du corps

---

## 1. Contexte et objectif

"Mon beau savon" est une application mobile permettant à chaque utilisateur de créer son savon unique et personnalisé — **solide ou liquide**, adapté à une zone du corps spécifique (visage, corps, mains, cheveux). La société éponyme fabrique et livre physiquement les savons commandés. L'app est à la fois un configurateur de produit, un réseau social créatif, et un canal de vente e-commerce.

**Contrainte obligatoire** : l'application doit être inclusive au sens des standards WCAG/W3C (accessibilité visuelle, cognitive, auditive, culturelle, technique et économique).

---

## 2. Personas

### Persona 1 — L'étudiant(e) · 18–23 ans

**Profil** : étudiant en école ou université, budget limité (~50€/mois loisirs), très actif sur les réseaux sociaux (Instagram, TikTok). Cherche des expériences créatives originales, des idées de cadeaux DIY, et des produits tendance.

**Motivations** :
- Créer un savon unique à offrir (anniversaire, fête des mères…)
- Partager sa création et découvrir celles des autres
- Ne pas payer pour la recette

**Frustrations** :
- Les apps complexes avec trop d'options
- Payer pour accéder aux fonctionnalités de base

**Attentes clés** :
- Questionnaire guidé simple (mode novice)
- Visualisation fun de son savon
- Partage en 1 clic
- Freemium : recette gratuite, commande optionnelle

---

### Persona 2 — La personne à peau sensible · tout âge

**Profil** : souffre d'allergies cutanées, d'eczéma, de psoriasis ou de peau réactive. Ne peut pas utiliser les savons du commerce sans risque de réaction.

**Motivations** :
- Contrôler exactement les ingrédients de son savon
- Trouver des recettes adaptées à son problème de peau
- Faire confiance à la marque et au produit

**Frustrations** :
- Compositions INCI illisibles
- Produits "naturels" qui cachent des allergènes

**Attentes clés** :
- Questionnaire ciblé sur les problèmes de peau
- Affichage clair de chaque ingrédient avec fiche détaillée
- Alertes automatiques allergènes
- Interface simple et lisible

> **Note croissance** : le segment 23–30 ans (jeune actif, sensible à la qualité et à l'éco-responsabilité) est identifié comme cible phase 2 — à mentionner dans le pitch pour justifier le modèle freemium avec commande premium.

---

## 3. Stack technique

| Couche | Technologie |
|---|---|
| Mobile | React Native (Expo) — iOS + Android |
| Navigation | Expo Router (file-based routing) |
| Auth | Supabase Auth |
| Base de données | Supabase (PostgreSQL) |
| Storage images | Supabase Storage |
| Paiement | Stripe (mocké pour la démo, intégration réelle post-hackathon) |
| État global | Zustand |

---

## 4. Structure de navigation

Barre de navigation inférieure à 4 onglets (MVP) :

```
🏠 Accueil    → Feed communautaire
🧼 Créer      → Configurateur + visualisation intégrée
🛒 Commander  → Panier + commande physique
👤 Profil     → Mes créations, paramètres
```

---

## 5. Features

### Périmètre MVP (démo 3 avril)

| Feature | MVP | Post-hackathon |
|---|---|---|
| Choix format (solide / liquide) | ✅ | — |
| Choix zone du corps (visage, corps, mains, cheveux) | ✅ | — |
| Questionnaire novice | ✅ | — |
| Mode avancé (ingrédients libres) | ✅ | — |
| Alerte allergènes | ✅ | — |
| Visualisation 2D temps réel (flacon / bouteille) | ✅ | Rotation 360° |
| Partage communautaire | ✅ | — |
| Forker une recette (login requis) | ✅ | — |
| Likes | ✅ | Commentaires |
| Message cadeau à la commande | ✅ | Emballage premium |
| Système d'abonnement (follows) | ❌ | ✅ |
| Lien cadeau partageable | ❌ | ✅ |
| Commande Stripe (mocked) | ✅ | Intégration réelle |

---

### Bloc 1 — Configurateur de savon

#### 1.1 Mode Novice (questionnaire guidé)
- Étape 1 : **format** (solide 🧼 / liquide 🧴)
- Étape 2 : **zone du corps** (visage, corps, mains, cheveux)
- Étape 3 : type de peau (sèche, grasse, mixte, sensible, normale)
- Étape 4 : problème ciblé (eczéma, acné, psoriasis, rides, pellicules, aucun)
- Étape 5 : préférence olfactive (boisé, floral, fruité, frais, neutre)
- Étape 6 : couleur principale (palette 8 couleurs → voir mapping colorants)
- Étape 7 : forme — si solide : (rectangle, ovale, cœur, étoile) / si liquide : automatiquement bouteille pompe
- L'app génère automatiquement une recette adaptée depuis la base de données, filtrée par format et zone

**Note zone du corps** : la zone influence le scoring des ingrédients :
- **Visage** : privilégie les actifs doux (argile blanche, aloe vera), exclut les actifs trop abrasifs
- **Corps** : recette équilibrée standard, tolérant les actifs plus puissants
- **Mains** : privilégie les ingrédients hydratants et protecteurs (karité, glycérine)
- **Cheveux** : privilégie les huiles légères (jojoba, ricin), exclut les beurres lourds ; ajoute des tensioactifs doux pour le liquide

**Note format liquide** : la base de la recette change :
- Remplacement des huiles saponifiées par une **base lavante douce** (tensioactif doux type coco glucoside)
- Ajout possible d'un **épaississant** (gomme xanthane)
- Les actifs, huiles essentielles et colorants restent les mêmes

#### 1.2 Mode Avancé
- Sélection libre des ingrédients par catégorie
- Ajustement des quantités par curseur (%) avec contraintes min/max
- Indicateur de compatibilité en temps réel (vert / orange / rouge)
- Alerte si allergène détecté ou combinaison incompatible

#### 1.3 Alerte allergènes
- Base EU 26 allergènes (seed data requis avant le 27/03)
- L'utilisateur renseigne ses allergies à l'onboarding (après création de compte, skipable)
- Alerte visuelle + vibration si un ingrédient contient un allergène de l'utilisateur

---

### Bloc 2 — Visualisation temps réel

**Concept UX** : après le questionnaire, l'utilisateur voit un conteneur transparent rempli de couches colorées représentant visuellement la composition de son savon. Le conteneur change selon le format :
- **Solide** → **fiole de laboratoire** (style flacon transparent)
- **Liquide** → **bouteille pompe** (style distributeur de savon)

Chaque couche = un ingrédient. La hauteur de la couche = sa proportion dans la recette.

Un **badge zone** (icône visage / corps / main / cheveux) est affiché sur le conteneur pour rappeler l'usage.

**Approche technique** : rendu par **couches SVG empilées** (`react-native-svg`). Deux composants SVG : `FlaconSolide` et `BouteilleLiquide`. Pas de WebGL ni 3D pour le MVP.

**Fallback** : si un ingrédient n'a pas de couleur définie, une teinte grise neutre est utilisée.

**Comportements :**
- Le conteneur se remplit progressivement à la fin du questionnaire (animation d'entrée)
- Chaque couche est colorée selon le `color_hex` de l'ingrédient (voir base de données)
- La hauteur de chaque couche est proportionnelle au pourcentage de l'ingrédient
- Taper sur une couche → panneau latéral avec :
  - Nom et description de l'ingrédient
  - Curseur pour modifier la quantité (%) avec contrainte min/max
  - Bouton "Changer cet ingrédient" → liste des alternatives de la même catégorie
- La recette se recalcule automatiquement pour que le total reste à 100%
- Section "Allergènes contenus" sous le conteneur (allergènes de l'utilisateur surlignés en rouge)
- Nom du savon personnalisable en haut du conteneur
- Bouton "Publier" → capture SVG + recette exportée vers le feed

---

### Bloc 3 — Auth & Onboarding

**Règle d'authentification :**

| Action | Login requis |
|---|---|
| Naviguer / consulter le feed | ❌ |
| Utiliser le configurateur | ❌ |
| Visualiser le flacon | ❌ |
| Publier un savon | ✅ |
| Forker une recette (sauvegarder) | ✅ |
| Liker un savon | ✅ |
| Commander | ✅ |

**Onboarding post-inscription** : après création de compte, une seule étape propose d'ajouter ses allergies (liste EU 26, sélection multiple). Skipable à tout moment.

---

### Bloc 4 — Communauté

#### 4.1 Feed
Deux onglets :
- **Tendances** : savons triés par likes sur les 7 derniers jours
- **Récents** : savons publiés chronologiquement

Chaque carte affiche : visuel du conteneur (flacon ou bouteille), nom du savon, badges format + zone, pseudo du créateur, nombre de likes, top 3 ingrédients en tags.

#### 4.2 Profil public
- Photo de profil + pseudo + bio courte (140 caractères)
- Galerie des savons partagés
- Compteur de savons publiés + likes reçus au total
- Pas de système d'abonnement pour le MVP

#### 4.3 Fork — expérience exacte
1. L'utilisateur appuie sur "Copier cette recette" depuis une fiche savon
2. Si non connecté → gate login avant de continuer
3. L'app charge la recette dans son configurateur avec le flacon pré-rempli
4. La mention "Basé sur le savon de @pseudo" apparaît sous le nom
5. L'utilisateur modifie librement puis sauvegarde ou commande
6. Le savon d'origine incrémente son compteur `fork_count` ("X fois copié")

#### 4.4 Publier un savon
Depuis le flacon → bouton "Publier" (login requis) :
1. L'app génère une image du flacon (capture SVG)
2. L'utilisateur donne un nom au savon
3. Choix visibilité : Public (feed) ou Privé (mes savons uniquement)

#### 4.5 Hors scope MVP
- Commentaires
- Système d'abonnement / follow
- Notifications push
- Partage externe (Instagram, TikTok)

---

### Bloc 5 — Sauvegarde — "Mes savons"

Accessible depuis le profil. Trois sections :
- **Brouillons** : savons créés mais non publiés, modifiables à tout moment
- **Publiés** : savons partagés sur le feed, dépubliables ou supprimables
- **Copiés** : savons forkés (avec mention du savon original)

Actions sur chaque savon : Modifier, Publier/Dépublier, Commander, Supprimer.

---

### Bloc 6 — Recherche & Filtres

**Barre de recherche** : par nom de savon ou pseudo créateur.

**Filtres cumulables** (colonnes indexées dans Supabase) :
- Format (`format` : solide / liquide)
- Zone du corps (`body_zone` : visage, corps, mains, cheveux)
- Type de peau (`skin_type`)
- Problème ciblé (`target_problem`)
- Profil olfactif (`scent_profile`)
- Ingrédient spécifique (recherche dans `ingredients` jsonb)

**Raccourci** : taper un tag (ingrédient, format, zone) sur une carte du feed applique directement le filtre.

---

### Bloc 7 — Commande (freemium)

| Gratuit | Payant |
|---|---|
| Configurateur complet | Commande du savon physique |
| Sauvegarde des recettes | — |
| Partage + fork | — |

**Tailles disponibles — savon solide :**

| Taille | Poids | Prix | Visuel |
|---|---|---|---|
| S — Mignon | 50g | 8€ | Petit flacon |
| M — Standard | 100g | 12€ | Flacon moyen |
| L — Généreux | 150g | 16€ | Grand flacon |

**Tailles disponibles — savon liquide :**

| Taille | Volume | Prix | Visuel |
|---|---|---|---|
| S — Voyage | 100ml | 9€ | Petite bouteille pompe |
| M — Standard | 250ml | 14€ | Bouteille pompe moyenne |
| L — Familial | 500ml | 20€ | Grande bouteille pompe |

Le visuel dans l'app s'adapte au format et à la taille choisie.

**Flux de commande (démo mockée)** :
1. Récapitulatif : visuel (flacon ou bouteille) + badges format/zone + liste ingrédients + allergènes surlignés
2. Choix taille (S / M / L) + quantité (1 à 4)
3. Case "C'est un cadeau" → champ message cadeau (140 caractères)
4. Formulaire adresse (prénom, nom, adresse, CP, ville) — sauvegardé si connecté
5. Bouton "Payer X€" → écran Stripe mocké → écran de succès animé
6. Message : "Votre savon est en cours de fabrication ! Livraison sous 7–10 jours."

**Hors scope MVP** : email de confirmation, suivi de commande, emballage premium, lien cadeau partageable.

---

### Bloc 8 — Accessibilité (obligatoire WCAG)

| Critère | Implémentation | Responsable | Date de test |
|---|---|---|---|
| Contraste ≥ 4.5:1 | Palette validée via Colour Contrast Analyser | Lead Dev | 31 mars |
| Mode sombre / clair | Toggle paramètres + auto OS | Lead Dev | 31 mars |
| Taille de texte ajustable | `useWindowDimensions` + Dynamic Type | Lead Dev | 31 mars |
| Lecteur d'écran | `accessibilityLabel` sur tous les éléments interactifs | QA Lead | 1 avril |
| Pas d'info par couleur seule | Icône + texte en complément systématique | UX Designer | 1 avril |
| Interface simple | Max 3 actions par écran | UX Designer | 27 mars (Figma) |
| Feedback immédiat | Toast + vibration à chaque action | Lead Dev | 1 avril |
| Freemium accessible | Configurateur 100% gratuit | PO | — |
| Appareils anciens | Support iOS 14+ / Android 8+ via Expo SDK | Lead Dev | 31 mars |

---

## 6. Gestion des erreurs (minimum pour la démo)

| Scénario | Comportement attendu |
|---|---|
| Échec de chargement du feed | Message "Impossible de charger les savons" + bouton Réessayer |
| Échec upload image savon | Placeholder "image non disponible" |
| Action nécessitant une connexion | Redirection vers l'écran de connexion |
| Commande échouée (mock) | Écran "Une erreur est survenue" + bouton Réessayer |

---

## 7. Modèle de données

```
users
  id, email, username, avatar_url,
  skin_type, target_problem, allergies[],
  is_public, created_at

soaps
  id, user_id, name, mode (novice|advanced),
  format (solide|liquide),  -- NEW: format du savon
  body_zone (visage|corps|mains|cheveux),  -- NEW: zone du corps
  ingredients (jsonb), color, shape,
  scent_profile,           -- queryable pour les filtres feed
  target_problem,          -- queryable pour les filtres feed
  image_url, is_public,
  forked_from,             -- référence soaps.id d'origine
  fork_count,              -- incrémenté à chaque fork
  likes_count, created_at

ingredients (seed data requis avant 27/03)
  id, name, inci_name, category,
  description, allergens[],
  good_for[], avoid_for[],
  compatible_formats[],    -- NEW: ['solide','liquide'] ou ['solide'] etc.
  compatible_zones[],      -- NEW: ['visage','corps','mains','cheveux']
  properties[], scent_profile,
  color_hex, default_pct, min_pct, max_pct

orders
  id, user_id, soap_id,
  size (S|M|L), quantity,
  gift_message,            -- null si pas cadeau
  address (jsonb),
  status (mock: always 'confirmed'),
  created_at

likes
  user_id, soap_id, created_at
```

**Mapping palette couleur → colorant** (8 couleurs) :

| Couleur palette | Colorant(s) utilisé(s) |
|---|---|
| Blanc naturel | Aucun colorant |
| Jaune / Miel | Curcuma |
| Orange | Curcuma + Oxyde de fer rouge (trace) |
| Terracotta / Rouge | Oxyde de fer rouge |
| Rose | Oxyde de fer rouge (faible dose) |
| Rose foncé / Mauve | Poudre de betterave |
| Vert | Spiruline |
| Noir | Charbon actif |

---

## 8. Livrables et jalons

| Date | Livrable | Responsable |
|---|---|---|
| 24 mars 2026 | Personas, PRD, schéma d'utilisation | PO |
| 27 mars 2026 | Maquette Figma + seed data ingrédients (26 ingrédients + colorants) | UX Designer + Lead Dev |
| 31 mars 2026 | Features MVP codées, tests accessibilité | Lead Dev + QA |
| 1 avril 2026 | Démo end-to-end validée, préparation pitch | Toute l'équipe |
| 3 avril 2026 | Pitch + démo | Pitch Lead |

---

## 9. Flux de démo (pitch day)

1. **Accroche** : montrer le problème (peau sensible qui réagit à un savon du commerce)
2. **Persona étudiant** : choisir liquide + cheveux → questionnaire novice → bouteille générée → publication
3. **Persona peau sensible** : choisir solide + visage → mode avancé → alerte allergène → recette sûre
4. **Communauté** : feed filtré par format/zone → fork du savon d'une "idole" → conteneur pré-rempli
5. **Commande** : choix taille (g ou ml selon format) → message cadeau → paiement mocké → confirmation
6. **Accessibilité** : montrer le mode sombre + compatibilité lecteur d'écran
7. **Scalabilité** : cible 23-30 ans + Stripe réel en phase 2
