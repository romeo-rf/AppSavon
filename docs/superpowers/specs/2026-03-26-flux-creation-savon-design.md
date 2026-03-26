# Flux de création d'un savon — Design

**Date :** 2026-03-26
**Statut :** Approuvé

---

## Objectif

Rendre la création d'un savon ludique, visuelle et progressive. Le flux doit être accessible aux débutants (trouver un savon anti-pellicules sans rien connaître) tout en laissant une liberté totale aux utilisateurs expérimentés. Un seul flux unifié pour les deux profils.

---

## Étape 1 — Choix du flacon

L'utilisateur choisit :
- **Le format** : solide ou liquide (2 grandes cartes visuelles illustrées)
- **La forme** : rectangle, ovale, cœur, étoile (solide) / bouteille pompe (liquide) — chips visuelles avec illustration

Un bouton "Créer mon savon" déclenche une animation : le flacon vide sélectionné "tombe" au centre de l'écran et introduit l'étape 2.

---

## Étape 2 — Remplissage du flacon

### Le flacon comme point d'entrée unique

Le flacon vide est affiché au centre de l'écran avec :
- Une micro-animation en boucle (pulsation légère ou brillance) qui invite à l'interaction
- Un label discret animé : *"Appuie pour ajouter des ingrédients"*

**Taper sur le flacon vide** ouvre un bottom sheet avec deux zones :

#### Zone haute — Suggestion guidée
Un bouton "Suggère-moi des ingrédients" lance 3 questions rapides et visuelles (icônes + labels courts) :
1. **Zone** : visage / corps / cheveux / mains
2. **Problème** : pellicules, acné, sécheresse, rides, sensibilité, aucun
3. **Parfum** : boisé, floral, frais, fruité, neutre

→ Les ingrédients recommandés se versent dans le flacon en couches colorées animées (une par une, de bas en haut).

#### Zone basse — Liste libre
La liste complète des ingrédients est directement accessible et filtrable (par catégorie, zone, problème). Les experts l'utilisent directement sans passer par la suggestion.

### Interaction avec les couches existantes

- **Taper sur une couche** dans le flacon → options : remplacer / supprimer / voir les infos de l'ingrédient
- **Taper sur le flacon** une fois des couches présentes → rouvre le bottom sheet pour ajouter d'autres ingrédients
- Les pourcentages se recalculent et se normalisent automatiquement à chaque ajout/suppression

---

## Étape 3 — Finalisation

Une fois le flacon rempli :
- L'utilisateur donne un **nom** à son savon (optionnel, défaut : "Mon savon")
- Option de **photographier** le flacon (capture du composant Flacon)
- Deux actions : **Commander** (sauvegarde en BDD + navigue vers l'onglet Commander) ou **Partager** (navigue vers l'écran Publication)

---

## Architecture

### Fichiers impactés

| Fichier | Action |
|---|---|
| `app/(tabs)/creer.tsx` | Réécriture complète — nouveau flow en 3 étapes |
| `components/configurateur/Questionnaire.tsx` | Remplacé par un bottom sheet inline |
| `components/configurateur/ModeAvance.tsx` | Remplacé par la liste libre dans le bottom sheet |
| `components/flacon/Flacon.tsx` | Ajouter l'état "vide" cliquable avec animation |
| `components/flacon/PanneauEdition.tsx` | Adapter pour fonctionner en bottom sheet |

### État local (dans `creer.tsx`)

```ts
type Step = 'forme' | 'remplissage' | 'finalisation'
```

Le `useRecetteStore` continue de porter la recette en cours de construction.

---

## Gestion des erreurs

- Si l'utilisateur tente de commander avec un flacon vide → message toast "Ajoute au moins un ingrédient"
- Les allergènes de l'utilisateur (profil) déclenchent une `AlerteAllergene` visible dans le bottom sheet avant confirmation d'ajout

---

## Ce qui ne change pas

- Les types (`Recette`, `RecetteIngredient`, etc.) restent identiques
- Le `useRecetteStore` et le `useCommandeStore` restent identiques
- L'écran `commander.tsx` et le flux de commande restent identiques
