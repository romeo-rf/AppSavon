# Profil Cards Actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter un bouton "..." sur les cartes savon de la page profil, ouvrant un popover inline avec les actions Modifier / Rendre public⇔Priver / Supprimer.

**Architecture:** Tout le travail est dans `app/(tabs)/profil.tsx`. On ajoute un state `openCardId`, on restructure `renderSoapCard` pour extraire le clipping de l'image dans un sous-View (`overflow:hidden`), puis on rend le bouton "..." et le popover comme enfants absolus de la carte (sans `overflow:hidden` sur la carte elle-même). Un overlay transparent en position absolute dans le root View gère la fermeture au tap extérieur.

**Tech Stack:** React Native, Expo Router, Ionicons, StyleSheet

---

## Fichiers modifiés

- Modify: `app/(tabs)/profil.tsx` — seul fichier impacté

---

### Task 1 : Ajouter Alert aux imports et le state openCardId

**Files:**
- Modify: `app/(tabs)/profil.tsx:2-10` (imports RN) et `app/(tabs)/profil.tsx:42-47` (états)

- [ ] **Step 1 : Ajouter `Alert` dans l'import React Native**

Ligne 2–10, remplacer :

```tsx
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native'
```

par :

```tsx
import {
  View,
  Text,
  Alert,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native'
```

- [ ] **Step 2 : Ajouter le state `openCardId` après les autres useState**

Après la ligne `const [loading, setLoading] = useState(false)` (actuellement ~ligne 45), ajouter :

```tsx
const [openCardId, setOpenCardId] = useState<string | null>(null)
```

- [ ] **Step 3 : Vérifier que l'appli compile sans erreur**

```bash
npx expo start --clear
```

Attendu : pas d'erreur TypeScript dans la console.

- [ ] **Step 4 : Commit**

```bash
git add app/(tabs)/profil.tsx
git commit -m "feat: add openCardId state and Alert import for soap card menu"
```

---

### Task 2 : Corriger le padding haut de la grille

**Files:**
- Modify: `app/(tabs)/profil.tsx` — `contentContainerStyle` du FlatList

- [ ] **Step 1 : Changer `paddingTop: 24` en `paddingTop: 32`**

Dans le `contentContainerStyle` du FlatList (~ligne 255–260), remplacer :

```tsx
contentContainerStyle={[
  styles.listContent,
  isGrid && { paddingHorizontal: 16, paddingTop: 24 },
  !isGrid && { paddingHorizontal: 16, paddingTop: 16 },
]}
```

par :

```tsx
contentContainerStyle={[
  styles.listContent,
  isGrid && { paddingHorizontal: 16, paddingTop: 32 },
  !isGrid && { paddingHorizontal: 16, paddingTop: 16 },
]}
```

- [ ] **Step 2 : Vérifier visuellement**

Ouvrir l'app, aller sur Profil → onglet "Mes savons". La grille doit avoir un peu plus d'espace en haut après les onglets.

- [ ] **Step 3 : Commit**

```bash
git add app/(tabs)/profil.tsx
git commit -m "fix: increase grid paddingTop to 32 in profil tab"
```

---

### Task 3 : Restructurer renderSoapCard — extraire le clipping image

**Files:**
- Modify: `app/(tabs)/profil.tsx` — `renderSoapCard` et `styles.gridCard`

Le problème : `gridCard` a `overflow: 'hidden'` pour clipper les coins de l'image, mais cela empêche le popover de déborder hors de la carte. Solution : retirer `overflow: 'hidden'` de `gridCard` et l'encapsuler uniquement autour de l'image.

- [ ] **Step 1 : Retirer `overflow: 'hidden'` de `gridCard` dans les styles**

Dans `StyleSheet.create`, section `gridCard` (~ligne 441–445), remplacer :

```tsx
gridCard: {
  borderRadius: 12,
  overflow: 'hidden',
  position: 'relative',
},
```

par :

```tsx
gridCard: {
  borderRadius: 12,
  position: 'relative',
},
```

- [ ] **Step 2 : Ajouter le style `imageClip`**

Dans `StyleSheet.create`, après `gridCard`, ajouter :

```tsx
imageClip: {
  ...StyleSheet.absoluteFillObject,
  borderRadius: 12,
  overflow: 'hidden',
},
```

- [ ] **Step 3 : Envelopper l'image dans la `imageClip` View dans `renderSoapCard`**

Dans `renderSoapCard`, remplacer le bloc image existant :

```tsx
{/* Photo */}
{item.image_url ? (
  <Image
    source={optimizeImageUrl(item.image_url, 400)}
    style={StyleSheet.absoluteFill}
    contentFit="cover"
    cachePolicy="memory-disk"
    transition={150}
    recyclingKey={item.id}
  />
) : null}
```

par :

```tsx
{/* Image avec clipping indépendant du popover */}
<View style={styles.imageClip}>
  {item.image_url ? (
    <Image
      source={optimizeImageUrl(item.image_url, 400)}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      cachePolicy="memory-disk"
      transition={150}
      recyclingKey={item.id}
    />
  ) : null}
</View>
```

- [ ] **Step 4 : Vérifier visuellement**

Les coins de l'image doivent toujours être rognés proprement par le border radius. Les cartes sans image doivent afficher la couleur de fond.

- [ ] **Step 5 : Commit**

```bash
git add app/(tabs)/profil.tsx
git commit -m "refactor: extract image clip view from gridCard to allow popover overflow"
```

---

### Task 4 : Ajouter le bouton "..." et le popover sur la carte

**Files:**
- Modify: `app/(tabs)/profil.tsx` — `renderSoapCard`, styles

- [ ] **Step 1 : Ajouter les styles du bouton et du popover**

Dans `StyleSheet.create`, après `gridBadgeText`, ajouter :

```tsx
menuBtn: {
  position: 'absolute',
  top: 8,
  right: 8,
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: 'rgba(255,255,255,0.85)',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2,
},
popover: {
  position: 'absolute',
  top: 40,
  right: 8,
  width: 160,
  borderRadius: 12,
  borderWidth: StyleSheet.hairlineWidth,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 4,
  zIndex: 99,
},
popoverItem: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  paddingVertical: 10,
  paddingHorizontal: 14,
},
popoverLabel: {
  fontFamily: Fonts.bodyMedium,
  fontSize: 13,
},
popoverSep: {
  height: StyleSheet.hairlineWidth,
},
```

- [ ] **Step 2 : Ajouter le bouton "..." et le popover dans `renderSoapCard`**

Dans `renderSoapCard`, après le bloc badge public/privé et avant le bloc overlay bas, ajouter :

```tsx
{/* Bouton "..." */}
<TouchableOpacity
  style={styles.menuBtn}
  onPress={() => setOpenCardId(openCardId === item.id ? null : item.id)}
  hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
  accessibilityRole="button"
  accessibilityLabel="Options du savon"
>
  <Ionicons name="ellipsis-horizontal" size={16} color={colors.text} />
</TouchableOpacity>

{/* Popover inline */}
{openCardId === item.id && (
  <View style={[styles.popover, { backgroundColor: colors.surface, borderColor: colors.border }]}>
    <TouchableOpacity
      style={styles.popoverItem}
      onPress={() => {
        setOpenCardId(null)
        router.push(`/savon/${item.id}`)
      }}
    >
      <Ionicons name="create-outline" size={15} color={colors.text} />
      <Text style={[styles.popoverLabel, { color: colors.text }]}>Modifier</Text>
    </TouchableOpacity>

    <View style={[styles.popoverSep, { backgroundColor: colors.border }]} />

    <TouchableOpacity
      style={styles.popoverItem}
      onPress={() => {
        setOpenCardId(null)
        handleTogglePublic(item)
      }}
    >
      <Ionicons
        name={item.is_public ? 'eye-off-outline' : 'eye-outline'}
        size={15}
        color={colors.text}
      />
      <Text style={[styles.popoverLabel, { color: colors.text }]}>
        {item.is_public ? 'Priver' : 'Rendre public'}
      </Text>
    </TouchableOpacity>

    <View style={[styles.popoverSep, { backgroundColor: colors.border }]} />

    <TouchableOpacity
      style={styles.popoverItem}
      onPress={() => {
        setOpenCardId(null)
        Alert.alert(
          'Supprimer ce savon ?',
          'Cette action est irréversible.',
          [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: () => handleDelete(item.id) },
          ]
        )
      }}
    >
      <Ionicons name="trash-outline" size={15} color={colors.danger} />
      <Text style={[styles.popoverLabel, { color: colors.danger }]}>Supprimer</Text>
    </TouchableOpacity>
  </View>
)}
```

- [ ] **Step 3 : Vérifier visuellement**

- Le bouton "..." apparaît en haut à droite de chaque carte.
- Taper dessus ouvre le popover avec 3 items.
- Taper à nouveau le ferme.
- Taper "Modifier" navigue vers `/savon/[id]`.
- Taper "Rendre public" / "Priver" change le badge de la carte après rechargement.
- Taper "Supprimer" affiche une `Alert` de confirmation, puis supprime la carte.

- [ ] **Step 4 : Commit**

```bash
git add app/(tabs)/profil.tsx
git commit -m "feat: add '...' button with inline popover (modify/toggle/delete) on soap cards"
```

---

### Task 5 : Fermeture du popover au scroll et au tap hors popover

**Files:**
- Modify: `app/(tabs)/profil.tsx` — FlatList et `renderSoapCard`

> **Pourquoi pas un overlay root-level ?** En React Native, un `position:absolute` dans le root View se retrouve dans un stacking context différent du FlatList. Il bloquerait les touches sur les items du popover. On utilise à la place deux fermetures ciblées : le scroll et le tap sur la carte elle-même.

- [ ] **Step 1 : Fermer le popover au scroll — ajouter `onScrollBeginDrag` sur le FlatList**

Dans le `FlatList` (~ligne 249), ajouter la prop :

```tsx
onScrollBeginDrag={() => setOpenCardId(null)}
```

- [ ] **Step 2 : Fermer le popover au tap sur la carte (hors items popover)**

Dans `renderSoapCard`, modifier le `onPress` du `TouchableOpacity` racine de la carte :

```tsx
onPress={() => {
  if (openCardId === item.id) {
    setOpenCardId(null)
    return
  }
  router.push(`/savon/${item.id}`)
}}
```

- [ ] **Step 3 : Vérifier le comportement**

- Ouvrir un popover → scroller → le popover se ferme.
- Ouvrir un popover → taper sur la zone de la carte hors items → le popover se ferme.
- Ouvrir un popover → taper le "..." d'une autre carte → l'ancien se ferme, le nouveau s'ouvre.

- [ ] **Step 4 : Commit**

```bash
git add app/(tabs)/profil.tsx
git commit -m "feat: close soap card popover on scroll and on card tap"
```
