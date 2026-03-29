# Spec — Amélioration visuelle des cartes savon (page Profil)

**Date :** 2026-03-29
**Scope :** `app/(tabs)/profil.tsx` — onglet "Mes savons" uniquement

---

## Objectif

Valoriser les photos de savon dans la grille "Mes savons" et exposer les actions par carte (modifier, toggle public/privé, supprimer) via un popover inline déclenché par un bouton "...".

---

## 1. Padding section grille

- `paddingTop` de la grille passe de `24` à `32` pour mieux respirer après les onglets.

---

## 2. Carte savon (`renderSoapCard`)

### Visuel existant conservé
- Ratio `140/170`, 2 colonnes, `borderRadius: 12`
- Photo en `contentFit: "cover"` (déjà en place)
- Badge public/privé en haut à gauche (déjà en place)
- Overlay bas avec nom du savon (déjà en place)

### Ajout : bouton "..."
- Position : haut droit de la carte, `top: 8, right: 8`
- Style : cercle 28×28, `borderRadius: 14`, `backgroundColor: rgba(255,255,255,0.85)`
- Icône : `ellipsis-horizontal` (Ionicons), taille 16, `color: colors.text`
- Toujours visible (pas de condition)
- `zIndex: 2` pour passer au-dessus du badge et de la photo

---

## 3. Popover inline

### Déclenchement
- State : `openCardId: string | null` — un seul popover ouvert à la fois
- Tap sur "..." → `setOpenCardId(item.id)` (ou ferme si déjà ouvert)
- Tap en dehors → overlay transparent `position: absolute` couvre tout l'écran, `onPress` ferme le popover

### Positionnement
- Rendu dans la carte, `position: absolute`, `top: 40, right: 8`
- `zIndex: 99`

### Style du menu
- `backgroundColor: colors.surface`
- `borderRadius: 12`
- `borderWidth: StyleSheet.hairlineWidth`, `borderColor: colors.border`
- Shadow : `shadowColor: '#000'`, `shadowOffset: {width:0, height:2}`, `shadowOpacity: 0.08`, `shadowRadius: 8`, `elevation: 4`
- Largeur fixe : `160`

### Items

| Icône | Label | Couleur | Action |
|---|---|---|---|
| `create-outline` | Modifier | `colors.text` | `router.push('/savon/[id]')` |
| `eye-outline` / `eye-off-outline` | Rendre public / Priver | `colors.text` | `handleTogglePublic(item)` + ferme popover |
| `trash-outline` | Supprimer | `colors.danger` | `Alert.alert` confirmation → `handleDelete(item.id)` + ferme popover |

- Chaque item : `flexDirection: row`, `alignItems: center`, `gap: 8`, `paddingVertical: 10`, `paddingHorizontal: 14`
- Séparateurs entre items : `height: StyleSheet.hairlineWidth`, `backgroundColor: colors.border`
- Label "Supprimer" et icône en `colors.danger`

### Fermeture du popover
- Après chaque action (toggle, delete, modifier)
- Tap en dehors via overlay plein écran transparent

---

## 4. Overlay de fermeture

- Un `TouchableOpacity` avec `style: {position:'absolute', top:0,left:0,right:0,bottom:0}` rendu **en dehors de la FlatList** (dans le `View` root) quand `openCardId !== null`
- `zIndex: 98` (juste sous le popover)
- `activeOpacity: 1`, `onPress: () => setOpenCardId(null)`

---

## Fichiers impactés

- `app/(tabs)/profil.tsx` — seul fichier modifié

## Hors scope

- En-tête profil (avatar photo, stats, bouton modifier)
- Onglets "Enregistrés" et "Commandés"
- Page `edit-profil.tsx`
