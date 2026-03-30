# Savon Detail — Commander Direct au Panier

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer la redirection vers le wizard par un ajout direct au panier depuis la page de détail d'un savon.

**Architecture:** Un seul fichier modifié — `app/savon/[id].tsx`. On remplace `useRecetteStore` par `useCartStore`, on réécrit `handleCommander` pour faire un ajout async au panier avec vérification doublon, et on ajoute un état `adding` pour bloquer les doubles taps.

**Tech Stack:** React Native, Expo Router, Zustand (`useCartStore`, `useAuthStore`), Supabase

---

### Task 1 : Remplacer l'import useRecetteStore par useCartStore

**Files:**
- Modify: `app/savon/[id].tsx`

- [ ] **Step 1 : Supprimer l'import useRecetteStore**

Dans `app/savon/[id].tsx`, ligne 17, supprimer :

```ts
import { useRecetteStore } from '@/store/useRecetteStore'
```

- [ ] **Step 2 : Ajouter l'import useCartStore**

Ajouter après l'import `useAuthStore` (ligne 13) :

```ts
import { useCartStore } from '@/store/useCartStore'
```

- [ ] **Step 3 : Retirer l'usage de useRecetteStore dans le composant**

Dans `SavonDetailScreen`, supprimer la ligne :

```ts
const { setRecette } = useRecetteStore()
```

Et ajouter à la place :

```ts
const { items: cartItems, addItem } = useCartStore()
```

- [ ] **Step 4 : Vérifier que TypeScript compile sans erreur**

```bash
cd "C:\Users\romeo\OneDrive\Bureau\ECE\Create\App\AppSavon"
npx tsc --noEmit
```

Expected : aucune erreur sur `[id].tsx` (des erreurs préexistantes ailleurs sont acceptables).

---

### Task 2 : Ajouter l'état `adding` et réécrire handleCommander

**Files:**
- Modify: `app/savon/[id].tsx`

- [ ] **Step 1 : Ajouter l'état adding**

Dans les déclarations de state en haut de `SavonDetailScreen` (après `toastVisible`), ajouter :

```ts
const [adding, setAdding] = useState(false)
```

- [ ] **Step 2 : Réécrire handleCommander**

Remplacer la fonction `handleCommander` existante (lignes 109–125) par :

```ts
const handleCommander = async () => {
  if (!soap) return
  if (!session) { router.push('/auth/login'); return }

  const alreadyInCart = cartItems.some(item => item.soap_id === soap.id)
  if (alreadyInCart) {
    showToast('Déjà dans votre panier')
    return
  }

  setAdding(true)
  await addItem(session.user.id, soap)
  setAdding(false)
  showToast('Ajouté au panier ✓')
}
```

- [ ] **Step 3 : Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected : aucune erreur sur `[id].tsx`.

---

### Task 3 : Mettre à jour le bouton sticky

**Files:**
- Modify: `app/savon/[id].tsx`

- [ ] **Step 1 : Désactiver le bouton pendant l'ajout**

Dans la sticky bar (vers la ligne 325), mettre à jour le `TouchableOpacity` du bouton Commander :

```tsx
<TouchableOpacity
  style={[styles.commanderBtn, { backgroundColor: adding ? colors.overlay : colors.primary }]}
  onPress={handleCommander}
  disabled={adding}
  accessibilityRole="button"
  accessibilityLabel="Commander ce savon"
  activeOpacity={adding ? 1 : 0.85}
>
  {adding ? (
    <ActivityIndicator size="small" color={colors.buttonPrimaryText} />
  ) : (
    <Ionicons name="bag-outline" size={16} color={colors.buttonPrimaryText} />
  )}
  <Text style={[styles.commanderBtnText, { color: colors.buttonPrimaryText }]}>
    {adding ? 'Ajout...' : 'Commander'}
  </Text>
</TouchableOpacity>
```

Note : `ActivityIndicator` est déjà importé en haut du fichier (ligne 4).

- [ ] **Step 2 : Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected : aucune erreur sur `[id].tsx`.

---

### Task 4 : Test manuel et commit

**Files:**
- Modify: `app/savon/[id].tsx`

- [ ] **Step 1 : Lancer l'app et tester le flux non connecté**

```bash
npx expo start
```

Ouvrir la page détail d'un savon → taper "Commander" sans être connecté → doit rediriger vers `/auth/login`.

- [ ] **Step 2 : Tester l'ajout au panier**

Se connecter → ouvrir la page détail d'un savon → taper "Commander" → le bouton doit afficher "Ajout..." brièvement puis le toast "Ajouté au panier ✓" doit apparaître.

- [ ] **Step 3 : Tester le doublon**

Sans quitter la page ni retirer l'item du panier → taper "Commander" une deuxième fois → le toast doit afficher "Déjà dans votre panier", aucun doublon dans le panier.

- [ ] **Step 4 : Vérifier que l'onglet Créer fonctionne toujours**

Aller dans l'onglet "Créer" → le wizard doit démarrer normalement depuis l'étape format, indépendamment de ce qu'on a fait sur la page détail.

- [ ] **Step 5 : Commit**

```bash
git add app/savon/[id].tsx
git commit -m "feat: commander direct au panier depuis la page détail savon"
```
