# User Flow Complet — Mon Beau Savon
**Date :** 2026-03-26
**Statut :** Approuvé

---

## Contexte

Ce document formalise le flow complet d'un utilisateur découvrant l'application pour la première fois, depuis l'ouverture jusqu'à la commande. Il remplace et étend les sections flow du PRD initial.

---

## 1. Entrée dans l'app

```
Ouverture → Feed directement (pas de splash, pas d'onboarding)
```

Le feed s'affiche immédiatement avec :
- Barre de recherche toujours visible en haut + bouton "Filtres" (panel cumulable)
- Deux onglets : **Tendances** (triés par nombre de forks sur 7 jours) / **Récents** (chronologique)
- Chaque carte affiche : visuel flacon, nom du savon, badges format+zone, pseudo créateur, compteur de forks, top 3 ingrédients en tags

**Note :** Les likes sont supprimés. Le fork est le seul signal de popularité — il mesure l'utilité réelle d'une recette.

---

## 2. Fiche détail d'un savon

Accessible depuis le feed (tap sur une carte) ou via `/savon/[id]`.

**Visiteur non connecté :**
- Lecture complète : visuel, nom, ingrédients, badges, compteur de forks
- Boutons "Copier cette recette" et "Commander" visibles
- Clic sur "Copier cette recette" → gate login immédiat
- Clic sur "Commander" → accès au choix format/quantité, gate login avant l'adresse

**Commander depuis le feed :**
- L'utilisateur est d'abord redirigé vers le configurateur avec la recette pré-chargée (fork implicite)
- Il peut modifier librement, puis commander
- Le compteur `fork_count` du savon d'origine est incrémenté au moment où la commande est confirmée (pas au chargement du configurateur)

---

## 3. Authentification

### Règles de gate login

| Action | Gate login |
|---|---|
| Naviguer / consulter le feed | ❌ |
| Utiliser le configurateur complet | ❌ |
| Copier une recette (fork) | ✅ |
| Confirmer une publication | ✅ |
| Saisir une adresse de commande | ✅ |

### Écrans

- Login et Register = deux écrans séparés, avec liens entre eux ("Pas encore de compte ? S'inscrire" et vice-versa)
- Après inscription → onboarding allergies (liste EU 26, sélection multiple, skipable)
- Après connexion ou inscription → **retour automatique à l'action déclenchante** (deep link)

---

## 4. Flow de création d'un savon (wizard multi-étapes)

### Principes transversaux

- Barre de progression dynamique en haut (s'adapte au nombre réel d'étapes selon format/zone)
- Le flacon se remplit couche par couche en temps réel à chaque réponse (visible en miniature ou arrière-plan)
- Une phrase dynamique évolue à chaque étape : *"Ton savon prend forme..."*, *"On affine ta formule..."*, *"Presque prêt..."*
- Retour possible à l'étape précédente à tout moment
- Chaque option = icône illustrée + label texte (jamais l'icône seule — accessibilité)

### Étapes

#### Étape 1 — Format
- Solide 🧼
- Liquide 🧴

#### Étape 2 — Zone du corps
- Visage / Corps / Mains / Cheveux

#### Étape 3 — Type de peau *(conditionnel selon zone)*
- Visage / Corps / Mains → Sèche / Grasse / Mixte / Sensible / Normale
- Cheveux → Sec / Gras / Sensible / Fin / Épais / Frisés / Bouclés / Afro / Colorés / Lisses

#### Étape 4 — Problème ciblé *(conditionnel selon zone)*
- Visage → Acné / Rides / Taches / Sécheresse / Sensibilité / Rougeurs / Excès de sébum / Pores dilatés / Points noirs / Teint terne / Cicatrices / Aucun
- Corps → Sécheresse / Eczéma / Psoriasis / Aucun
- Mains → Sécheresse / Irritations / Aucun
- Cheveux → Pellicules / Chute / Abîmés / Anti-jaunissement / Volume / Frisottis / Aucun

#### Étape 5 — Texture *(solide ET liquide)*
- Lisse
- Légèrement exfoliant
- Très exfoliant

#### Étape 6 — Mousse
- Peu moussant
- Moussant
- Très moussant

#### Étape 7 — Forme *(solide uniquement)*
- Rectangle arrondi / Ovale / Rond / Cœur
- Si liquide → bouteille pompe automatique, étape skippée

#### Étape 8 — Flacon (génération + ajustement)
- La recette est générée automatiquement à partir des réponses précédentes
- **Couleur** : dérivée automatiquement de l'ingrédient dominant (le plus fort en %)
- **Parfum** : déduit automatiquement du premier ingrédient avec un `scent_profile` non-null (ex : huile de mangue → fruité)
- Le flacon est affiché rempli avec ses couches colorées
- Tap sur une couche → options : remplacer / supprimer / voir infos ingrédient
- Tap sur le flacon (zone libre) → bottom sheet pour ajouter un ingrédient
- Les pourcentages se normalisent automatiquement à 100%
- Alerte allergène si un ingrédient contient un allergène du profil utilisateur

#### Étape 9 — Finalisation
- Champ nom du savon (optionnel, défaut : "Mon savon")
- **Commander** → savon ajouté au panier + navigation vers onglet Commander (Ma Sélection)
- **Partager** → navigation vers l'écran Publication
  - Si non connecté : accès à l'écran de publication, gate login à la confirmation finale

---

## 5. Flow de commande (panier)

Le panier est persistant en base (Supabase) — survit à la fermeture de l'app et au changement d'appareil.

### Points d'entrée vers le panier

| Depuis | Comportement |
|---|---|
| Étape 11 du configurateur | Savon ajouté au panier → navigation vers Ma Sélection |
| "Mes savons" dans le profil | Action "Commander" → savon ajouté au panier → Ma Sélection |
| Fiche savon du feed | Fork implicite → configurateur pré-chargé → modification → Commander |

### Étape 1 — Ma Sélection (panier)

Pour chaque savon dans le panier :
- Visuel + nom + top ingrédients en tags
- Choix format : S / M / L (avec prix mis à jour)
- Quantité : − / chiffre / + (1 à 4)
- Toggle "Offrir ce savon" → champ message cadeau (140 caractères)
- Bouton supprimer (icône corbeille)

En bas de page :
- Bouton "+" → "Ajouter un nouveau savon" → modal avec deux options :
  - **Créer** → navigation vers onglet Créer
  - **Choisir parmi mes savons** → navigation vers "Mes savons" dans le profil
- Total estimé affiché en bas
- Bouton "Valider ma commande" → Étape 2

### Étape 2 — Compte + Adresse

- Gate login si non connecté (avant l'accès à cette étape)
- Formulaire : prénom, nom, adresse, code postal, ville
- Adresse sauvegardée automatiquement sur le compte

### Étape 3 — Mode de paiement

- Bouton "Payer X€" → écran Stripe mocké → écran de succès animé
- Message : *"Votre savon est en cours de fabrication ! Livraison sous 7–10 jours."*

### Écran de succès

Deux actions :
- **Voir mes commandes** → profil, section "Commandés"
- **Créer un autre savon** → onglet Créer

---

## 6. Profil

### Structure

**En-tête :**
- Photo de profil + pseudo + bio (140 caractères)
- Bouton Paramètres en haut à droite

**Trois sections (onglets ou scroll) :**
- **Mes savons** : savons créés par l'utilisateur (publiés et non publiés), actions : modifier, publier/dépublier, commander, supprimer
- **Enregistrés** : savons forkés depuis le feed, avec mention du savon original
- **Commandés** : historique des commandes passées

### Paramètres

- Allergies (liste EU 26, modifiable)
- Modifier le profil (photo, pseudo, bio)
- Notifications
- Mode sombre / clair
- Se déconnecter

---

## 7. Accessibilité — formes de savon

Les formes proposées respectent les critères WCAG/W3C du hackathon :

| Forme | Justification accessibilité |
|---|---|
| Rectangle arrondi | Universellement reconnu, bords doux, icône lisible |
| Ovale | Ergonomique, facilement identifiable |
| Rond | Simple, symétrique, prise en main intuitive |
| Cœur | Universellement identifiable, populaire cadeau |

**Étoile retirée** : angles complexes, icône moins lisible en petit format, moins intuitive pour les lecteurs d'écran.

Chaque option affiche systématiquement icône + label texte — jamais l'icône seule.

---

## 8. Suppressions par rapport au PRD initial

| Élément supprimé | Remplacé par |
|---|---|
| Système de likes | Compteur de forks comme signal de popularité |
| Table `likes` en BDD | — |
| Sections Brouillons / Publiés / Copiés dans le profil | Mes savons / Enregistrés / Commandés |
| Flux commande en 6 étapes | Wizard 3 étapes : Ma Sélection → Compte+Adresse → Paiement |
