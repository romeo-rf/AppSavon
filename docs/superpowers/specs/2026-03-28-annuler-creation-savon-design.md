# Annuler la création d'un savon

**Date :** 2026-03-28

## Contexte

Le wizard de création de savon (`app/(tabs)/creer.tsx`) comporte 8 étapes. Il existe déjà un bouton retour (←) pour naviguer entre les étapes, mais aucun moyen de quitter le wizard pour revenir à l'accueil. L'utilisateur est bloqué jusqu'à avoir terminé ou redémarré la création.

## Objectif

Permettre à l'utilisateur d'annuler la création d'un savon à n'importe quelle étape, avec une confirmation intelligente (uniquement si des étapes ont déjà été remplies).

## Design

### 1. Composant `WizardHeader`

Deux nouvelles props optionnelles :

```ts
onCancel?: () => void
showCancel?: boolean  // défaut: false
```

- Le bouton ✕ (`Ionicons "close"`, taille 20, `colors.primary`) est placé à droite du header.
- Si `showCancel` est `false` ou `onCancel` absent, un `View` vide occupe la place pour garder le titre "Atelier" centré.
- L'usage existant de `WizardHeader` sans ces props est inchangé.

### 2. Logique `handleCancel` dans `creer.tsx`

```
Si étape === 'format' (rien de rempli)
  → reset() + timerIdsRef cleanup + router.replace('/(tabs)/index')
Sinon
  → Alert native "Abandonner ce savon ?"
      [Continuer]  → dismiss
      [Abandonner] → reset() + timerIdsRef cleanup + router.replace('/(tabs)/index')
```

- `WizardHeader` reçoit `showCancel={true}` et `onCancel={handleCancel}` sur toutes les étapes.
- Sur l'étape `flacon`, `onBack={handleRecommencer}` reste en place — les deux boutons coexistent (← recommencer à gauche, ✕ annuler à droite).

### 3. Navigation

- `router.replace('/(tabs)/index')` — remplace le wizard dans la pile pour éviter un retour arrière vers le wizard vide.
- `reset()` vide le store recette.
- Les timers d'ingrédients sont nettoyés via `timerIdsRef.current.forEach(clearTimeout)`.

## Fichiers modifiés

| Fichier | Changement |
|---|---|
| `components/ui/WizardHeader.tsx` | Ajout props `onCancel` + `showCancel`, rendu du bouton ✕ |
| `app/(tabs)/creer.tsx` | Ajout `handleCancel`, passage des nouvelles props à `WizardHeader` |

## Ce qui ne change pas

- Aucun nouveau fichier.
- Le bouton retour (←) existant est inchangé.
- Le comportement de `handleRecommencer` sur l'étape `flacon` est inchangé.
