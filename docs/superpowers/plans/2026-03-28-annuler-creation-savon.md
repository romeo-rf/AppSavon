# Annuler la création d'un savon — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter un bouton ✕ dans le header du wizard qui permet d'annuler la création d'un savon à n'importe quelle étape, avec confirmation intelligente si des étapes ont déjà été remplies.

**Architecture:** On étend `WizardHeader` avec deux props optionnelles (`onCancel`, `showCancel`) pour afficher un bouton ✕ à droite du header. Dans `creer.tsx`, une fonction `handleCancel` gère la logique : annulation directe depuis la première étape, confirmation via `Alert` native depuis n'importe quelle autre étape.

**Tech Stack:** React Native, Expo Router, Zustand (useRecetteStore), `Alert` de react-native, `Ionicons` de @expo/vector-icons.

---

### Task 1 : Étendre `WizardHeader` avec le bouton ✕

**Files:**
- Modify: `components/ui/WizardHeader.tsx`

- [ ] **Step 1 : Ajouter les props `onCancel` et `showCancel` à l'interface**

Ouvrir `components/ui/WizardHeader.tsx`. Remplacer l'interface existante :

```tsx
interface Props {
  onBack?: () => void
  showBack?: boolean
}
```

par :

```tsx
interface Props {
  onBack?: () => void
  showBack?: boolean
  onCancel?: () => void
  showCancel?: boolean
}
```

- [ ] **Step 2 : Mettre à jour la signature de la fonction**

Remplacer :

```tsx
export function WizardHeader({ onBack, showBack = true }: Props) {
```

par :

```tsx
export function WizardHeader({ onBack, showBack = true, onCancel, showCancel = false }: Props) {
```

- [ ] **Step 3 : Ajouter le bouton ✕ dans le rendu**

La `View` interne contient actuellement `backBtn` + `Text`. On doit rendre le titre centré en ajoutant un slot symétrique à droite. Remplacer le contenu de `<View style={styles.inner}>` :

```tsx
<View style={styles.inner}>
  {showBack && onBack ? (
    <TouchableOpacity
      onPress={onBack}
      style={styles.backBtn}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons name="arrow-back" size={20} color={colors.primary} />
    </TouchableOpacity>
  ) : (
    <View style={styles.backBtn} />
  )}
  <Text style={[Typography.appHeader, { color: colors.primary }]}>Atelier</Text>
  {showCancel && onCancel ? (
    <TouchableOpacity
      onPress={onCancel}
      style={styles.backBtn}
      accessibilityRole="button"
      accessibilityLabel="Annuler"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons name="close" size={20} color={colors.primary} />
    </TouchableOpacity>
  ) : (
    <View style={styles.backBtn} />
  )}
</View>
```

- [ ] **Step 4 : Vérifier que le style `inner` utilise `justifyContent: 'space-between'`**

Le style actuel est `flexDirection: 'row', alignItems: 'center', gap: Spacing.md`. Avec trois enfants (gauche, centre, droite), remplacer `gap` par `justifyContent: 'space-between'` pour que le titre reste centré :

```tsx
inner: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},
```

- [ ] **Step 5 : Commit**

```bash
git add components/ui/WizardHeader.tsx
git commit -m "feat: add cancel button (✕) support to WizardHeader"
```

---

### Task 2 : Ajouter `handleCancel` dans `creer.tsx`

**Files:**
- Modify: `app/(tabs)/creer.tsx`

- [ ] **Step 1 : Importer `Alert` depuis react-native**

En haut du fichier, `Alert` n'est pas encore importé. Modifier la ligne d'import react-native :

```tsx
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Animated, ActivityIndicator, Alert } from 'react-native'
```

- [ ] **Step 2 : Ajouter la fonction `handleCancel`**

Ajouter après la fonction `handleRecommencer` (ligne ~187) :

```tsx
const handleCancel = () => {
  const isFirstStep = step === 'format'
  if (isFirstStep) {
    timerIdsRef.current.forEach(clearTimeout)
    reset()
    router.replace('/(tabs)/index')
    return
  }
  Alert.alert(
    'Abandonner ce savon ?',
    'Ta progression sera perdue.',
    [
      { text: 'Continuer', style: 'cancel' },
      {
        text: 'Abandonner',
        style: 'destructive',
        onPress: () => {
          timerIdsRef.current.forEach(clearTimeout)
          reset()
          router.replace('/(tabs)/index')
        },
      },
    ]
  )
}
```

- [ ] **Step 3 : Passer `showCancel` et `onCancel` aux deux appels de `WizardHeader`**

Il y a deux `<WizardHeader ... />` dans le JSX (lignes ~206-209). Les remplacer par :

```tsx
{step === 'flacon' ? (
  <WizardHeader onBack={handleRecommencer} showBack showCancel onCancel={handleCancel} />
) : (
  <WizardHeader onBack={canGoBack ? handleBack : undefined} showBack={canGoBack} showCancel onCancel={handleCancel} />
)}
```

- [ ] **Step 4 : Lancer les tests existants pour vérifier qu'il n'y a pas de régression**

```bash
npx jest --testPathPattern="useRecetteStore" --no-coverage
```

Résultat attendu : tous les tests passent (aucune modification du store).

- [ ] **Step 5 : Commit**

```bash
git add app/(tabs)/creer.tsx
git commit -m "feat: smart cancel in soap creation wizard — direct on step 1, confirm otherwise"
```

---

## Vérification manuelle

Après les deux commits, tester sur le simulateur/appareil :

1. **Annulation à la première étape** : ouvrir Créer → taper ✕ → retour immédiat à l'accueil, pas de modale.
2. **Annulation après sélection** : avancer jusqu'à l'étape zone → taper ✕ → modale "Abandonner ce savon ?" → taper "Continuer" → reste sur le wizard → taper ✕ à nouveau → taper "Abandonner" → retour à l'accueil, store vide.
3. **Annulation depuis flacon** : aller jusqu'à l'étape finale → ✕ → modale → "Abandonner" → accueil. Le bouton ← (recommencer) fonctionne toujours indépendamment.
4. **Pas de navigation arrière vers le wizard** : après annulation, le bouton retour natif ne doit pas revenir dans le wizard (grâce à `router.replace`).
