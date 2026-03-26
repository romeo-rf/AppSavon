# User Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implémenter le flow utilisateur validé : wizard de création 11 étapes, panier Supabase multi-savons, profil restructuré (Mes savons / Enregistrés / Commandés), suppression des likes remplacés par les forks.

**Architecture:** Chaque feature est une tâche indépendante dans l'ordre ci-dessous. Les types et la DB doivent être faits en premier car tout en dépend. Le wizard est le changement le plus impactant visuellement.

**Tech Stack:** React Native (Expo), Expo Router, Zustand, Supabase (PostgreSQL + RLS), TypeScript

---

## Fichiers impactés

| Fichier | Action |
|---|---|
| `types/index.ts` | Modifier — nouveaux types Texture, Mousse, Problem étendu, SoapShape sans etoile |
| `store/useRecetteStore.ts` | Modifier — initRecette accepte texture + mousse |
| `store/useCartStore.ts` | Créer — panier Supabase persistant (remplace useCommandeStore) |
| `store/useCommandeStore.ts` | Supprimer |
| `lib/scoring.ts` | Modifier — accepte texture + mousse dans QuestionnaireAnswers |
| `components/configurateur/steps/StepFormat.tsx` | Créer |
| `components/configurateur/steps/StepZone.tsx` | Créer |
| `components/configurateur/steps/StepPeau.tsx` | Créer |
| `components/configurateur/steps/StepProbleme.tsx` | Créer |
| `components/configurateur/steps/StepTexture.tsx` | Créer |
| `components/configurateur/steps/StepMousse.tsx` | Créer |
| `components/configurateur/steps/StepParfum.tsx` | Créer |
| `components/configurateur/steps/StepCouleur.tsx` | Créer |
| `components/configurateur/steps/StepForme.tsx` | Créer |
| `components/configurateur/WizardProgress.tsx` | Créer |
| `components/configurateur/ChoixFlacon.tsx` | Supprimer (remplacé par steps) |
| `app/(tabs)/creer.tsx` | Réécrire — wizard 11 étapes |
| `app/(tabs)/commander.tsx` | Réécrire — panier multi-savons 3 étapes |
| `components/commande/CartItem.tsx` | Créer — ligne savon dans le panier |
| `app/(tabs)/profil.tsx` | Modifier — tabs Mes savons/Enregistrés/Commandés |
| `app/parametres.tsx` | Créer — allergies, profil, mode sombre, déconnexion |
| `app/(tabs)/index.tsx` | Modifier — tri Tendances sur fork_count |
| `app/savon/[id].tsx` | Modifier — supprimer like, Commander → fork implicite |
| `app/commande-success.tsx` | Modifier — 2 boutons : Mes commandes + Créer |
| `components/communaute/SavonCard.tsx` | Modifier — fork count à la place des likes |

---

## Task 1: Types & migrations DB

**Files:**
- Modify: `types/index.ts`
- SQL à exécuter dans Supabase Dashboard

- [ ] **Step 1: Mettre à jour types/index.ts**

```typescript
export type SkinType = 'seche' | 'grasse' | 'mixte' | 'sensible' | 'normale'
export type SkinTypeCheveux = 'sec' | 'gras' | 'mixte' | 'sensible' | 'normal'
export type Problem =
  | 'eczema' | 'acne' | 'psoriasis' | 'rides' | 'pellicules' | 'aucun'
  | 'taches' | 'secheresse' | 'sensibilite' | 'chute' | 'cheveux_gras' | 'cheveux_secs' | 'irritations'
export type ScentProfile = 'boise' | 'floral' | 'fruite' | 'frais' | 'neutre'
export type SoapShape = 'rectangle' | 'ovale' | 'coeur' | 'rond' | 'bouteille_pompe'
export type SoapSize = 'S' | 'M' | 'L'
export type SoapMode = 'novice' | 'avance'
export type SoapFormat = 'solide' | 'liquide'
export type BodyZone = 'visage' | 'corps' | 'mains' | 'cheveux'
export type Texture = 'lisse' | 'exfoliant_leger' | 'exfoliant_fort'
export type Mousse = 'peu_moussant' | 'moussant' | 'tres_moussant'

export interface Ingredient {
  id: string
  name: string
  inci_name: string
  category: 'huile_base' | 'beurre' | 'actif' | 'huile_essentielle' | 'colorant' | 'tensioactif'
  description: string
  good_for: string[]
  avoid_for: string[]
  allergens: string[]
  properties: string[]
  scent_profile: ScentProfile | null
  compatible_formats: SoapFormat[]
  compatible_zones: BodyZone[]
  color_hex: string
  default_pct: number
  min_pct: number
  max_pct: number
}

export interface RecetteIngredient {
  ingredient: Ingredient
  pct: number
}

export interface Recette {
  ingredients: RecetteIngredient[]
  format: SoapFormat
  body_zone: BodyZone
  skin_type: SkinType | SkinTypeCheveux
  target_problem: Problem
  scent_profile: ScentProfile
  color: string
  shape: SoapShape
  mode: SoapMode
  texture: Texture
  mousse: Mousse
}

export interface Soap {
  id: string
  user_id: string
  name: string
  mode: SoapMode
  format: SoapFormat
  body_zone: BodyZone
  ingredients: RecetteIngredient[]
  color: string
  shape: SoapShape
  scent_profile: ScentProfile
  target_problem: Problem
  texture: Texture | null
  mousse: Mousse | null
  image_url: string | null
  is_public: boolean
  forked_from: string | null
  fork_count: number
  created_at: string
  profiles?: { username: string; avatar_url: string | null }
}

export interface CartItem {
  id: string
  user_id: string
  soap_id: string
  size: SoapSize
  quantity: number
  is_gift: boolean
  gift_message: string | null
  created_at: string
  soap?: Soap
}

export interface Profile {
  id: string
  email: string
  username: string
  avatar_url: string | null
  skin_type: SkinType | null
  target_problem: Problem | null
  allergies: string[]
  is_public: boolean
}

export interface Order {
  id: string
  user_id: string
  soap_id: string
  size: SoapSize
  quantity: number
  gift_message: string | null
  address: {
    firstname: string
    lastname: string
    street: string
    zip: string
    city: string
  }
  status: 'confirmed'
  created_at: string
  soap?: Soap
}
```

- [ ] **Step 2: Migrations SQL dans Supabase Dashboard**

Ouvrir Supabase Dashboard → SQL Editor et exécuter :

```sql
-- Colonnes texture et mousse sur soaps
ALTER TABLE soaps
  ADD COLUMN IF NOT EXISTS texture text DEFAULT 'lisse',
  ADD COLUMN IF NOT EXISTS mousse text DEFAULT 'moussant';

-- Table panier persistant
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  soap_id uuid REFERENCES soaps(id) ON DELETE CASCADE NOT NULL,
  size text NOT NULL DEFAULT 'M' CHECK (size IN ('S', 'M', 'L')),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 4),
  is_gift boolean NOT NULL DEFAULT false,
  gift_message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own cart"
  ON cart_items FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

- [ ] **Step 3: Commit**

```bash
git add types/index.ts
git commit -m "feat: extend types — Texture, Mousse, Problem étendu, CartItem, SoapShape sans etoile"
```

---

## Task 2: useRecetteStore + scoring

**Files:**
- Modify: `store/useRecetteStore.ts`
- Modify: `lib/scoring.ts`

- [ ] **Step 1: Mettre à jour useRecetteStore.ts**

```typescript
import { create } from 'zustand'
import type { Recette, RecetteIngredient, SoapFormat, SoapShape, SoapMode, Texture, Mousse } from '@/types'

interface RecetteState {
  recette: Recette | null
  setRecette: (recette: Recette) => void
  initRecette: (format: SoapFormat, shape: SoapShape, mode?: SoapMode) => void
  addIngredient: (item: RecetteIngredient) => void
  removeIngredient: (ingredientId: string) => void
  updateIngredientPct: (ingredientId: string, pct: number) => void
  replaceIngredient: (oldId: string, newIngredient: RecetteIngredient) => void
  setTexture: (texture: Texture) => void
  setMousse: (mousse: Mousse) => void
  reset: () => void
}

function normalize(ingredients: RecetteIngredient[]): RecetteIngredient[] {
  if (ingredients.length === 0) return []
  const total = ingredients.reduce((sum, i) => sum + i.pct, 0)
  const mapped = ingredients.map(i => ({
    ...i,
    pct: Math.round((i.pct / total) * 100 * 10) / 10,
  }))
  const currentTotal = mapped.reduce((sum, i) => sum + i.pct, 0)
  const diff = Math.round((100 - currentTotal) * 10) / 10
  return mapped.map((i, idx) => idx === 0 ? { ...i, pct: Math.round((i.pct + diff) * 10) / 10 } : i)
}

export const useRecetteStore = create<RecetteState>((set, get) => ({
  recette: null,

  setRecette: (recette) => set({ recette }),

  initRecette: (format, shape, mode = 'novice') => set({
    recette: {
      ingredients: [],
      format,
      body_zone: 'corps',
      skin_type: 'normale',
      target_problem: 'aucun',
      scent_profile: 'neutre',
      color: '#F5F0E8',
      shape,
      mode,
      texture: 'lisse',
      mousse: 'moussant',
    },
  }),

  addIngredient: (item) => {
    const recette = get().recette
    if (!recette) return
    if (recette.ingredients.find(i => i.ingredient.id === item.ingredient.id)) return
    set({ recette: { ...recette, ingredients: normalize([...recette.ingredients, item]) } })
  },

  removeIngredient: (ingredientId) => {
    const recette = get().recette
    if (!recette) return
    const remaining = recette.ingredients.filter(i => i.ingredient.id !== ingredientId)
    set({ recette: { ...recette, ingredients: remaining.length > 0 ? normalize(remaining) : [] } })
  },

  updateIngredientPct: (ingredientId, pct) => {
    const recette = get().recette
    if (!recette) return
    const oldItem = recette.ingredients.find(i => i.ingredient.id === ingredientId)
    if (!oldItem) return
    const diff = pct - oldItem.pct
    const others = recette.ingredients.filter(i => i.ingredient.id !== ingredientId)
    const othersTotal = others.reduce((sum, i) => sum + i.pct, 0)
    const updated = recette.ingredients.map(item => {
      if (item.ingredient.id === ingredientId) return { ...item, pct }
      if (othersTotal === 0) return item
      return { ...item, pct: Math.max(item.ingredient.min_pct, item.pct - (diff * item.pct / othersTotal)) }
    })
    set({ recette: { ...recette, ingredients: updated } })
  },

  replaceIngredient: (oldId, newIngredient) => {
    const recette = get().recette
    if (!recette) return
    const updated = recette.ingredients.map(item =>
      item.ingredient.id === oldId ? newIngredient : item
    )
    set({ recette: { ...recette, ingredients: updated } })
  },

  setTexture: (texture) => {
    const recette = get().recette
    if (!recette) return
    set({ recette: { ...recette, texture } })
  },

  setMousse: (mousse) => {
    const recette = get().recette
    if (!recette) return
    set({ recette: { ...recette, mousse } })
  },

  reset: () => set({ recette: null }),
}))
```

- [ ] **Step 2: Mettre à jour lib/scoring.ts**

```typescript
import type { Ingredient, Recette, RecetteIngredient, SoapFormat, BodyZone, Texture, Mousse } from '@/types'

interface QuestionnaireAnswers {
  format: SoapFormat
  body_zone: BodyZone
  skin_type: string
  problem: string
  scent: string
  color: string
  shape: string
  texture: Texture
  mousse: Mousse
}

export function generateRecette(answers: QuestionnaireAnswers, allIngredients: Ingredient[]): Recette {
  const { format, body_zone, skin_type, problem, scent, texture, mousse } = answers

  const scored = allIngredients.map(ing => {
    let score = 0
    if (ing.compatible_formats?.length && !ing.compatible_formats.includes(format)) return { ingredient: ing, score: -100 }
    if (ing.compatible_zones?.length && !ing.compatible_zones.includes(body_zone)) return { ingredient: ing, score: -100 }
    if (ing.good_for.includes(skin_type)) score += 2
    if (ing.good_for.includes(problem) && problem !== 'aucun') score += 3
    if (ing.avoid_for.includes(skin_type)) score -= 10
    if (ing.avoid_for.includes(problem) && problem !== 'aucun') score -= 10
    if (ing.scent_profile === scent) score += 2
    // Texture : privilégier actifs exfoliants si demandé
    if (texture !== 'lisse' && ing.properties?.includes('exfoliant')) score += 2
    return { ingredient: ing, score }
  }).filter(s => s.score >= 0)

  const byCategory = (cat: string, count: number): RecetteIngredient[] =>
    scored
      .filter(s => s.ingredient.category === cat)
      .sort((a, b) => b.score - a.score)
      .slice(0, count)
      .map(s => ({ ingredient: s.ingredient, pct: s.ingredient.default_pct }))

  const huiles = byCategory('huile_base', 2)
  const beurres = byCategory('beurre', 1)
  const actifs = byCategory('actif', 2)
  const he = scent !== 'neutre' ? byCategory('huile_essentielle', 1) : []
  const colorants = byCategory('colorant', 1)

  const selected = [...huiles, ...beurres, ...actifs, ...he, ...colorants]

  if (selected.length === 0) {
    return generateRecette({ ...answers, problem: 'aucun', scent: 'neutre' }, allIngredients)
  }

  const total = selected.reduce((sum, i) => sum + i.pct, 0)
  const normalized = selected.map(i => ({
    ...i,
    pct: Math.round((i.pct / total) * 100 * 10) / 10
  }))

  const currentTotal = normalized.reduce((sum, i) => sum + i.pct, 0)
  const diff = Math.round((100 - currentTotal) * 10) / 10
  if (normalized.length > 0) normalized[0] = { ...normalized[0], pct: Math.round((normalized[0].pct + diff) * 10) / 10 }

  return {
    ingredients: normalized,
    format: answers.format,
    body_zone: answers.body_zone,
    skin_type: answers.skin_type as any,
    target_problem: answers.problem as any,
    scent_profile: answers.scent as any,
    color: answers.color,
    shape: answers.shape as any,
    mode: 'novice',
    texture,
    mousse,
  }
}
```

- [ ] **Step 3: Vérifier que les tests passent**

```bash
npx jest lib/__tests__/scoring.test.ts
```

- [ ] **Step 4: Commit**

```bash
git add store/useRecetteStore.ts lib/scoring.ts
git commit -m "feat: add texture + mousse to recette store and scoring"
```

---

## Task 3: useCartStore (nouveau, remplace useCommandeStore)

**Files:**
- Create: `store/useCartStore.ts`
- Delete: `store/useCommandeStore.ts` (après migration des imports)

- [ ] **Step 1: Créer store/useCartStore.ts**

```typescript
import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { CartItem, Soap, SoapSize } from '@/types'

const PRICES: Record<SoapSize, Record<'solide' | 'liquide', number>> = {
  S: { solide: 8, liquide: 9 },
  M: { solide: 12, liquide: 14 },
  L: { solide: 16, liquide: 20 },
}

export function getPrice(soap: Soap, size: SoapSize): number {
  return PRICES[size][soap.format] ?? PRICES[size]['solide']
}

interface CartState {
  items: CartItem[]
  loading: boolean
  fetchCart: (userId: string) => Promise<void>
  addItem: (userId: string, soap: Soap) => Promise<void>
  updateItem: (id: string, patch: Partial<Pick<CartItem, 'size' | 'quantity' | 'is_gift' | 'gift_message'>>) => Promise<void>
  removeItem: (id: string) => Promise<void>
  clearCart: (userId: string) => Promise<void>
  total: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,

  fetchCart: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('cart_items')
      .select('*, soap:soaps(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    set({ items: (data as CartItem[]) ?? [], loading: false })
  },

  addItem: async (userId, soap) => {
    const { data } = await supabase
      .from('cart_items')
      .insert({ user_id: userId, soap_id: soap.id, size: 'M', quantity: 1 })
      .select('*, soap:soaps(*)')
      .single()
    if (data) set(state => ({ items: [...state.items, data as CartItem] }))
  },

  updateItem: async (id, patch) => {
    set(state => ({
      items: state.items.map(item => item.id === id ? { ...item, ...patch } : item)
    }))
    await supabase.from('cart_items').update(patch).eq('id', id)
  },

  removeItem: async (id) => {
    set(state => ({ items: state.items.filter(item => item.id !== id) }))
    await supabase.from('cart_items').delete().eq('id', id)
  },

  clearCart: async (userId) => {
    set({ items: [] })
    await supabase.from('cart_items').delete().eq('user_id', userId)
  },

  total: () => {
    const { items } = get()
    return items.reduce((sum, item) => {
      if (!item.soap) return sum
      return sum + getPrice(item.soap, item.size) * item.quantity
    }, 0)
  },
}))
```

- [ ] **Step 2: Commit**

```bash
git add store/useCartStore.ts
git commit -m "feat: add useCartStore — Supabase-backed multi-item cart"
```

---

## Task 4: Composants wizard — 9 étapes

**Files:** `components/configurateur/steps/Step*.tsx` + `components/configurateur/WizardProgress.tsx`

- [ ] **Step 1: Créer WizardProgress.tsx**

```typescript
// components/configurateur/WizardProgress.tsx
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'

interface Props {
  current: number  // 1-based
  total: number
  label: string
}

export function WizardProgress({ current, total, label }: Props) {
  const colors = useColors()
  const pct = (current / total) * 100
  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
      </View>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 52, paddingBottom: 8 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  label: { fontSize: 12, marginTop: 6, textAlign: 'center' },
})
```

- [ ] **Step 2: Créer StepFormat.tsx**

```typescript
// components/configurateur/steps/StepFormat.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { SoapFormat } from '@/types'

interface Props {
  onSelect: (format: SoapFormat) => void
}

const OPTIONS: { value: SoapFormat; emoji: string; label: string; desc: string }[] = [
  { value: 'solide', emoji: '🧼', label: 'Solide', desc: 'Savon en barre traditionnel' },
  { value: 'liquide', emoji: '🧴', label: 'Liquide', desc: 'Gel lavant ou shampooing' },
]

export function StepFormat({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quel format ?</Text>
      <View style={styles.row}>
        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            <Text style={[styles.desc, { color: colors.textTertiary }]}>{opt.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 16 },
  card: { flex: 1, borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 2 },
  emoji: { fontSize: 48, marginBottom: 12 },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  desc: { fontSize: 12, textAlign: 'center' },
})
```

- [ ] **Step 3: Créer StepZone.tsx**

```typescript
// components/configurateur/steps/StepZone.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone } from '@/types'

interface Props { onSelect: (zone: BodyZone) => void }

const OPTIONS: { value: BodyZone; emoji: string; label: string }[] = [
  { value: 'visage', emoji: '👤', label: 'Visage' },
  { value: 'corps', emoji: '🧍', label: 'Corps' },
  { value: 'mains', emoji: '🤲', label: 'Mains' },
  { value: 'cheveux', emoji: '💇', label: 'Cheveux' },
]

export function StepZone({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Pour quelle zone ?</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: { width: '47%', borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 2 },
  emoji: { fontSize: 40, marginBottom: 8 },
  label: { fontSize: 16, fontWeight: '600' },
})
```

- [ ] **Step 4: Créer StepPeau.tsx**

```typescript
// components/configurateur/steps/StepPeau.tsx
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone, SkinType, SkinTypeCheveux } from '@/types'

interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
}

const OPTIONS_STANDARD: { value: SkinType; label: string; emoji: string }[] = [
  { value: 'seche', label: 'Sèche', emoji: '🏜️' },
  { value: 'grasse', label: 'Grasse', emoji: '💧' },
  { value: 'mixte', label: 'Mixte', emoji: '☯️' },
  { value: 'sensible', label: 'Sensible', emoji: '🌸' },
  { value: 'normale', label: 'Normale', emoji: '✨' },
]

const OPTIONS_CHEVEUX: { value: SkinTypeCheveux; label: string; emoji: string }[] = [
  { value: 'sec', label: 'Sec', emoji: '🏜️' },
  { value: 'gras', label: 'Gras', emoji: '💧' },
  { value: 'mixte', label: 'Mixte', emoji: '☯️' },
  { value: 'sensible', label: 'Sensible', emoji: '🌸' },
  { value: 'normal', label: 'Normal', emoji: '✨' },
]

export function StepPeau({ zone, onSelect }: Props) {
  const colors = useColors()
  const options = zone === 'cheveux' ? OPTIONS_CHEVEUX : OPTIONS_STANDARD
  const title = zone === 'cheveux' ? 'Quel type de cheveux ?' : 'Quel type de peau ?'
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>{title}</Text>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value as any)}
          accessibilityRole="button"
          accessibilityLabel={opt.label}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  emoji: { fontSize: 28 },
  label: { fontSize: 17, fontWeight: '600' },
})
```

- [ ] **Step 5: Créer StepProbleme.tsx**

```typescript
// components/configurateur/steps/StepProbleme.tsx
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone, Problem } from '@/types'

interface Props { zone: BodyZone; onSelect: (problem: Problem) => void }

const OPTIONS: Record<BodyZone, { value: Problem; label: string; emoji: string }[]> = {
  visage: [
    { value: 'acne', label: 'Acné', emoji: '🟠' },
    { value: 'rides', label: 'Rides', emoji: '🕰️' },
    { value: 'taches', label: 'Taches', emoji: '🔵' },
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'sensibilite', label: 'Sensibilité', emoji: '🌸' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  corps: [
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'eczema', label: 'Eczéma', emoji: '🔴' },
    { value: 'psoriasis', label: 'Psoriasis', emoji: '🟡' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  mains: [
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'irritations', label: 'Irritations', emoji: '🔴' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  cheveux: [
    { value: 'pellicules', label: 'Pellicules', emoji: '❄️' },
    { value: 'chute', label: 'Chute', emoji: '🍂' },
    { value: 'cheveux_gras', label: 'Cheveux gras', emoji: '💧' },
    { value: 'cheveux_secs', label: 'Cheveux secs', emoji: '🏜️' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
}

export function StepProbleme({ zone, onSelect }: Props) {
  const colors = useColors()
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Un problème ciblé ?</Text>
      {OPTIONS[zone].map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="button"
          accessibilityLabel={opt.label}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  emoji: { fontSize: 28 },
  label: { fontSize: 17, fontWeight: '600' },
})
```

- [ ] **Step 6: Créer StepTexture.tsx**

```typescript
// components/configurateur/steps/StepTexture.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { Texture } from '@/types'

interface Props { onSelect: (texture: Texture) => void }

const OPTIONS: { value: Texture; label: string; emoji: string; desc: string }[] = [
  { value: 'lisse', label: 'Lisse', emoji: '🪄', desc: 'Doux et crémeux' },
  { value: 'exfoliant_leger', label: 'Légèrement exfoliant', emoji: '✨', desc: 'Légère exfoliation douce' },
  { value: 'exfoliant_fort', label: 'Très exfoliant', emoji: '💪', desc: 'Gommage intense' },
]

export function StepTexture({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle texture ?</Text>
      {OPTIONS.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="button"
          accessibilityLabel={`${opt.label} — ${opt.desc}`}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <View style={styles.info}>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.desc}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16, borderWidth: 2, marginBottom: 14 },
  emoji: { fontSize: 32 },
  info: { flex: 1 },
  label: { fontSize: 17, fontWeight: '600' },
  desc: { fontSize: 13, marginTop: 2 },
})
```

- [ ] **Step 7: Créer StepMousse.tsx**

```typescript
// components/configurateur/steps/StepMousse.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { Mousse } from '@/types'

interface Props { onSelect: (mousse: Mousse) => void }

const OPTIONS: { value: Mousse; label: string; emoji: string }[] = [
  { value: 'peu_moussant', label: 'Peu moussant', emoji: '🫧' },
  { value: 'moussant', label: 'Moussant', emoji: '🫧🫧' },
  { value: 'tres_moussant', label: 'Très moussant', emoji: '🫧🫧🫧' },
]

export function StepMousse({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle mousse ?</Text>
      {OPTIONS.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="button"
          accessibilityLabel={opt.label}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16, borderWidth: 2, marginBottom: 14 },
  emoji: { fontSize: 28 },
  label: { fontSize: 17, fontWeight: '600' },
})
```

- [ ] **Step 8: Créer StepParfum.tsx**

```typescript
// components/configurateur/steps/StepParfum.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { ScentProfile } from '@/types'

interface Props { onSelect: (scent: ScentProfile) => void }

const OPTIONS: { value: ScentProfile; label: string; emoji: string }[] = [
  { value: 'neutre', label: 'Neutre', emoji: '🌫️' },
  { value: 'floral', label: 'Floral', emoji: '🌹' },
  { value: 'boise', label: 'Boisé', emoji: '🌲' },
  { value: 'fruite', label: 'Fruité', emoji: '🍊' },
  { value: 'frais', label: 'Frais', emoji: '🌿' },
]

export function StepParfum({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quel parfum ?</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47%', padding: 20, borderRadius: 16, borderWidth: 2, alignItems: 'center' },
  emoji: { fontSize: 36, marginBottom: 8 },
  label: { fontSize: 15, fontWeight: '600' },
})
```

- [ ] **Step 9: Créer StepCouleur.tsx**

```typescript
// components/configurateur/steps/StepCouleur.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'

interface Props { onSelect: (color: string) => void }

const COLORS: { hex: string; label: string }[] = [
  { hex: '#F5F0E8', label: 'Blanc naturel' },
  { hex: '#F5C842', label: 'Jaune / Miel' },
  { hex: '#E8854A', label: 'Orange' },
  { hex: '#C0614A', label: 'Terracotta' },
  { hex: '#E8A0A0', label: 'Rose' },
  { hex: '#C080A0', label: 'Mauve' },
  { hex: '#6B9E5E', label: 'Vert' },
  { hex: '#2C2C2C', label: 'Noir' },
]

export function StepCouleur({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle couleur ?</Text>
      <View style={styles.grid}>
        {COLORS.map(c => (
          <TouchableOpacity
            key={c.hex}
            style={styles.item}
            onPress={() => onSelect(c.hex)}
            accessibilityRole="button"
            accessibilityLabel={c.label}
          >
            <View style={[styles.swatch, { backgroundColor: c.hex, borderColor: colors.border }]} />
            <Text style={[styles.label, { color: colors.textSecondary }]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center' },
  item: { alignItems: 'center', width: '22%' },
  swatch: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, marginBottom: 6 },
  label: { fontSize: 10, textAlign: 'center' },
})
```

- [ ] **Step 10: Créer StepForme.tsx**

```typescript
// components/configurateur/steps/StepForme.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { SoapShape } from '@/types'

interface Props { onSelect: (shape: SoapShape) => void }

const OPTIONS: { value: SoapShape; label: string; emoji: string; desc: string }[] = [
  { value: 'rectangle', label: 'Rectangle arrondi', emoji: '▬', desc: 'Classique et facile à tenir' },
  { value: 'ovale', label: 'Ovale', emoji: '⬭', desc: 'Ergonomique, doux en main' },
  { value: 'rond', label: 'Rond', emoji: '⬤', desc: 'Simple et symétrique' },
  { value: 'coeur', label: 'Cœur', emoji: '❤️', desc: 'Idéal pour offrir' },
]

export function StepForme({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle forme ?</Text>
      {OPTIONS.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="button"
          accessibilityLabel={`${opt.label} — ${opt.desc}`}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <View style={styles.info}>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.desc}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  emoji: { fontSize: 32, width: 40, textAlign: 'center' },
  info: { flex: 1 },
  label: { fontSize: 17, fontWeight: '600' },
  desc: { fontSize: 13, marginTop: 2 },
})
```

- [ ] **Step 11: Commit tous les step components**

```bash
git add components/configurateur/
git commit -m "feat: wizard step components — Format, Zone, Peau, Probleme, Texture, Mousse, Parfum, Couleur, Forme + WizardProgress"
```

---

## Task 5: Réécriture de creer.tsx (wizard 11 étapes)

**Files:**
- Rewrite: `app/(tabs)/creer.tsx`

- [ ] **Step 1: Réécrire creer.tsx**

```typescript
import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Animated, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { generateRecette } from '@/lib/scoring'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { Flacon } from '@/components/flacon/Flacon'
import { BottomSheetIngredients } from '@/components/configurateur/BottomSheetIngredients'
import { Toast } from '@/components/ui/Toast'
import { WizardProgress } from '@/components/configurateur/WizardProgress'
import { StepFormat } from '@/components/configurateur/steps/StepFormat'
import { StepZone } from '@/components/configurateur/steps/StepZone'
import { StepPeau } from '@/components/configurateur/steps/StepPeau'
import { StepProbleme } from '@/components/configurateur/steps/StepProbleme'
import { StepTexture } from '@/components/configurateur/steps/StepTexture'
import { StepMousse } from '@/components/configurateur/steps/StepMousse'
import { StepParfum } from '@/components/configurateur/steps/StepParfum'
import { StepCouleur } from '@/components/configurateur/steps/StepCouleur'
import { StepForme } from '@/components/configurateur/steps/StepForme'
import type { SoapFormat, SoapShape, BodyZone, SkinType, SkinTypeCheveux, Problem, ScentProfile, Texture, Mousse, Ingredient } from '@/types'

type WizardStep =
  | 'format' | 'zone' | 'peau' | 'probleme'
  | 'texture' | 'mousse' | 'parfum' | 'couleur'
  | 'forme' | 'flacon' | 'finalisation'

const PHRASE: Record<WizardStep, string> = {
  format: 'Commençons ton savon...',
  zone: 'On personalise pour toi...',
  peau: 'On affine ta formule...',
  probleme: 'On cible tes besoins...',
  texture: 'On ajuste la texture...',
  mousse: 'On règle la mousse...',
  parfum: 'On choisit le parfum...',
  couleur: 'La couleur, c\'est toi !',
  forme: 'Presque prêt...',
  flacon: 'Ton savon est créé !',
  finalisation: 'Dernière étape...',
}

export default function CreerScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { recette, initRecette, setRecette, setTexture, setMousse, reset, addIngredient } = useRecetteStore()
  const { addItem } = useCartStore()

  const [step, setStep] = useState<WizardStep>('format')
  const [format, setFormat] = useState<SoapFormat | null>(null)
  const [zone, setZone] = useState<BodyZone | null>(null)
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false)
  const [soapName, setSoapName] = useState('')
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const fadeAnim = useRef(new Animated.Value(1)).current
  const timerIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setToastVisible(false)
    setTimeout(() => setToastVisible(true), 50)
  }

  useEffect(() => {
    supabase.from('ingredients').select('*').then(({ data }) => {
      if (data) setAllIngredients(data as Ingredient[])
    })
    return () => { timerIdsRef.current.forEach(clearTimeout) }
  }, [])

  const goTo = (next: WizardStep) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start()
    setStep(next)
  }

  // Calcul dynamique du nombre total d'étapes (liquide = pas de forme)
  const totalSteps = format === 'liquide' ? 10 : 11
  const stepIndex: Record<WizardStep, number> = {
    format: 1, zone: 2, peau: 3, probleme: 4,
    texture: 5, mousse: 6, parfum: 7, couleur: 8,
    forme: 9, flacon: format === 'liquide' ? 9 : 10,
    finalisation: format === 'liquide' ? 10 : 11,
  }

  const handleFormat = (f: SoapFormat) => {
    setFormat(f)
    const shape: SoapShape = f === 'liquide' ? 'bouteille_pompe' : 'rectangle'
    initRecette(f, shape)
    goTo('zone')
  }

  const handleZone = (z: BodyZone) => {
    setZone(z)
    if (recette) setRecette({ ...recette, body_zone: z })
    goTo('peau')
  }

  const handlePeau = (skinType: SkinType | SkinTypeCheveux) => {
    if (recette) setRecette({ ...recette, skin_type: skinType })
    goTo('probleme')
  }

  const handleProbleme = (problem: Problem) => {
    if (recette) setRecette({ ...recette, target_problem: problem })
    goTo('texture')
  }

  const handleTexture = (texture: Texture) => {
    setTexture(texture)
    goTo('mousse')
  }

  const handleMousse = (mousse: Mousse) => {
    setMousse(mousse)
    goTo('parfum')
  }

  const handleParfum = (scent: ScentProfile) => {
    if (recette) setRecette({ ...recette, scent_profile: scent })
    goTo('couleur')
  }

  const handleCouleur = (color: string) => {
    if (recette) setRecette({ ...recette, color })
    if (format === 'liquide') {
      generateAndPour(color)
      goTo('flacon')
    } else {
      goTo('forme')
    }
  }

  const handleForme = (shape: SoapShape) => {
    if (recette) setRecette({ ...recette, shape })
    generateAndPour(recette?.color ?? '#F5F0E8', shape)
    goTo('flacon')
  }

  const generateAndPour = (color: string, shape?: SoapShape) => {
    if (!recette || allIngredients.length === 0) return
    const answers = {
      format: recette.format,
      body_zone: recette.body_zone,
      skin_type: recette.skin_type,
      problem: recette.target_problem,
      scent: recette.scent_profile,
      color,
      shape: shape ?? recette.shape,
      texture: recette.texture,
      mousse: recette.mousse,
    }
    const generated = generateRecette(answers as any, allIngredients)
    setRecette({ ...generated, color, shape: shape ?? recette.shape })
    // Verser les ingrédients un par un
    timerIdsRef.current.forEach(clearTimeout)
    timerIdsRef.current = generated.ingredients.map((item, i) =>
      setTimeout(() => addIngredient(item), i * 150)
    )
  }

  const handleCommander = async () => {
    if (!recette || recette.ingredients.length === 0) {
      showToast('Ajoute au moins un ingrédient')
      return
    }
    if (!session) { router.push('/auth/login'); return }
    setSaving(true)
    const name = soapName.trim() || 'Mon savon'
    const { data, error } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name,
      mode: recette.mode,
      format: recette.format,
      body_zone: recette.body_zone,
      ingredients: recette.ingredients,
      color: recette.color,
      shape: recette.shape,
      scent_profile: recette.scent_profile,
      target_problem: recette.target_problem,
      texture: recette.texture,
      mousse: recette.mousse,
      is_public: false,
    }).select('*').single()
    setSaving(false)
    if (error || !data) { showToast('Erreur lors de la sauvegarde'); return }
    await addItem(session.user.id, data as any)
    reset()
    router.push('/(tabs)/commander')
  }

  const handlePartager = async () => {
    if (!recette || recette.ingredients.length === 0) {
      showToast('Ajoute au moins un ingrédient')
      return
    }
    // La gate login se fera à la confirmation dans publication.tsx
    router.push({ pathname: '/publication', params: { recette: JSON.stringify(recette), soapName: soapName.trim() || 'Mon savon' } })
  }

  const handleRecommencer = () => {
    timerIdsRef.current.forEach(clearTimeout)
    reset()
    setSoapName('')
    setFormat(null)
    setZone(null)
    setStep('format')
  }

  const canGoBack = step !== 'format'
  const handleBack = () => {
    const prev: Record<WizardStep, WizardStep | null> = {
      format: null, zone: 'format', peau: 'zone', probleme: 'peau',
      texture: 'probleme', mousse: 'texture', parfum: 'mousse', couleur: 'parfum',
      forme: 'couleur', flacon: format === 'liquide' ? 'couleur' : 'forme',
      finalisation: 'flacon',
    }
    const p = prev[step]
    if (p) goTo(p)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {step !== 'format' && (
        <WizardProgress
          current={stepIndex[step]}
          total={totalSteps}
          label={PHRASE[step]}
        />
      )}

      <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
        {step === 'format' && <StepFormat onSelect={handleFormat} />}
        {step === 'zone' && <StepZone onSelect={handleZone} />}
        {step === 'peau' && zone && <StepPeau zone={zone} onSelect={handlePeau} />}
        {step === 'probleme' && zone && <StepProbleme zone={zone} onSelect={handleProbleme} />}
        {step === 'texture' && <StepTexture onSelect={handleTexture} />}
        {step === 'mousse' && <StepMousse onSelect={handleMousse} />}
        {step === 'parfum' && <StepParfum onSelect={handleParfum} />}
        {step === 'couleur' && <StepCouleur onSelect={handleCouleur} />}
        {step === 'forme' && <StepForme onSelect={handleForme} />}

        {(step === 'flacon' || step === 'finalisation') && recette && (
          <ScrollView contentContainerStyle={styles.flaconContent}>
            <Flacon
              recette={recette}
              soapName={step === 'finalisation' ? soapName : undefined}
              onNameChange={step === 'finalisation' ? setSoapName : undefined}
              onPress={() => setBottomSheetVisible(true)}
            />
            {step === 'flacon' && (
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                onPress={() => goTo('finalisation')}
                accessibilityRole="button"
              >
                <Text style={styles.primaryBtnText}>Mon savon est prêt →</Text>
              </TouchableOpacity>
            )}
            {step === 'finalisation' && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                  onPress={handleCommander}
                  disabled={saving}
                  accessibilityRole="button"
                  accessibilityLabel="Commander ce savon"
                >
                  {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>🛒 Commander</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.secondaryBtn, { borderColor: colors.primary }]}
                  onPress={handlePartager}
                  accessibilityRole="button"
                  accessibilityLabel="Partager ce savon"
                >
                  <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>🌍 Partager</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}
      </Animated.View>

      {/* Footer navigation */}
      {canGoBack && step !== 'flacon' && step !== 'finalisation' && (
        <TouchableOpacity style={styles.backBtn} onPress={handleBack} accessibilityRole="button">
          <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>← Retour</Text>
        </TouchableOpacity>
      )}
      {(step === 'flacon' || step === 'finalisation') && (
        <TouchableOpacity style={styles.backBtn} onPress={handleRecommencer} accessibilityRole="button">
          <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>↩ Recommencer</Text>
        </TouchableOpacity>
      )}

      {recette && (
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
      )}
      <Toast message={toastMessage} visible={toastVisible} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepContainer: { flex: 1 },
  flaconContent: { paddingBottom: 40 },
  primaryBtn: { marginHorizontal: 24, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 12 },
  primaryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  secondaryBtn: { marginHorizontal: 24, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, borderWidth: 2 },
  secondaryBtnText: { fontWeight: 'bold', fontSize: 16 },
  actions: { gap: 0 },
  backBtn: { alignItems: 'center', paddingVertical: 12, paddingBottom: 24 },
  backBtnText: { fontSize: 15 },
})
```

- [ ] **Step 2: Commit**

```bash
git add app/(tabs)/creer.tsx
git commit -m "feat: rewrite creer.tsx — wizard 11 étapes gamifié avec génération automatique"
```

---

## Task 6: CartItem component + réécriture commander.tsx

**Files:**
- Create: `components/commande/CartItem.tsx`
- Rewrite: `app/(tabs)/commander.tsx`

- [ ] **Step 1: Créer components/commande/CartItem.tsx**

```typescript
import { View, Text, TouchableOpacity, Switch, TextInput, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { useCartStore, getPrice } from '@/store/useCartStore'
import type { CartItem as CartItemType, SoapSize } from '@/types'

interface Props { item: CartItemType }

const SIZES: SoapSize[] = ['S', 'M', 'L']

export function CartItem({ item }: Props) {
  const colors = useColors()
  const { updateItem, removeItem } = useCartStore()
  const soap = item.soap
  if (!soap) return null

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.colorDot, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{soap.name}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {soap.format} · {soap.body_zone}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => removeItem(item.id)}
          accessibilityRole="button"
          accessibilityLabel="Supprimer du panier"
        >
          <Text style={styles.trash}>🗑</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.price, { color: colors.primary }]}>
        {getPrice(soap, item.size) * item.quantity},00€
      </Text>

      {/* Format */}
      <Text style={[styles.label, { color: colors.textSecondary }]}>FORMAT</Text>
      <View style={styles.sizeRow}>
        {SIZES.map(s => (
          <TouchableOpacity
            key={s}
            style={[
              styles.sizeBtn,
              {
                backgroundColor: item.size === s ? colors.primary : colors.background,
                borderColor: item.size === s ? colors.primary : colors.border,
              },
            ]}
            onPress={() => updateItem(item.id, { size: s })}
            accessibilityRole="button"
            accessibilityLabel={`Taille ${s}`}
            accessibilityState={{ selected: item.size === s }}
          >
            <Text style={[styles.sizeBtnText, { color: item.size === s ? '#fff' : colors.text }]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quantité */}
      <Text style={[styles.label, { color: colors.textSecondary }]}>QUANTITÉ</Text>
      <View style={styles.qtyRow}>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
          accessibilityRole="button"
          accessibilityLabel="Diminuer la quantité"
        >
          <Text style={[styles.qtyBtnText, { color: colors.primary }]}>−</Text>
        </TouchableOpacity>
        <Text style={[styles.qtyValue, { color: colors.text }]}>{item.quantity}</Text>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => updateItem(item.id, { quantity: Math.min(4, item.quantity + 1) })}
          accessibilityRole="button"
          accessibilityLabel="Augmenter la quantité"
        >
          <Text style={[styles.qtyBtnText, { color: colors.primary }]}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Cadeau */}
      <View style={styles.giftRow}>
        <Text style={[styles.giftLabel, { color: colors.text }]}>🎁 Offrir ce savon</Text>
        <Switch
          value={item.is_gift}
          onValueChange={val => updateItem(item.id, { is_gift: val })}
          trackColor={{ true: colors.primary }}
          accessibilityLabel="Cocher si c'est un cadeau"
        />
      </View>
      {item.is_gift && (
        <TextInput
          style={[styles.giftInput, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          placeholder="Message pour ce savon..."
          placeholderTextColor={colors.textTertiary}
          value={item.gift_message ?? ''}
          onChangeText={val => updateItem(item.id, { gift_message: val })}
          multiline
          maxLength={140}
          accessibilityLabel="Message cadeau"
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  colorDot: { width: 48, height: 48, borderRadius: 24 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  trash: { fontSize: 20, padding: 4 },
  price: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 },
  sizeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  sizeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1.5, alignItems: 'center' },
  sizeBtnText: { fontWeight: '700', fontSize: 15 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 16 },
  qtyBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 22, fontWeight: 'bold' },
  qtyValue: { fontSize: 20, fontWeight: 'bold', minWidth: 28, textAlign: 'center' },
  giftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  giftLabel: { fontSize: 15 },
  giftInput: { borderWidth: 1, borderRadius: 10, padding: 10, minHeight: 64, textAlignVertical: 'top', fontSize: 14 },
})
```

- [ ] **Step 2: Réécrire commander.tsx**

```typescript
import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, Alert, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { CartItem } from '@/components/commande/CartItem'
import { FormulaireAdresse } from '@/components/commande/FormulaireAdresse'

type Step = 1 | 2 | 3
const STEP_LABELS = ['Ma Sélection', 'Adresse', 'Paiement']
const EMPTY_ADDRESS = { firstname: '', lastname: '', street: '', zip: '', city: '' }

export default function CommanderScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { items, loading, fetchCart, clearCart, total } = useCartStore()
  const [step, setStep] = useState<Step>(1)
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [addModal, setAddModal] = useState(false)
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    if (session) fetchCart(session.user.id)
  }, [session])

  const handleNextFromStep1 = () => {
    if (items.length === 0) return
    if (!session) { router.push('/auth/login'); return }
    setStep(2)
  }

  const handlePay = async () => {
    if (!session) return
    setPaying(true)
    for (const item of items) {
      await supabase.from('orders').insert({
        user_id: session.user.id,
        soap_id: item.soap_id,
        size: item.size,
        quantity: item.quantity,
        gift_message: item.is_gift && item.gift_message ? item.gift_message : null,
        address,
        status: 'confirmed',
      })
    }
    await clearCart(session.user.id)
    setPaying(false)
    router.replace('/commande-success')
  }

  const canGoToStep2 = items.length > 0
  const canPay = Object.values(address).every(v => v.trim().length > 0)

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Stepper */}
      <View style={[styles.stepper, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {STEP_LABELS.map((label, i) => (
          <View key={label} style={styles.stepItem}>
            <View style={[
              styles.stepDot,
              step > i + 1 ? { backgroundColor: '#5A7A3A' }
              : step === i + 1 ? { backgroundColor: colors.primary }
              : { backgroundColor: colors.border }
            ]}>
              <Text style={styles.stepDotText}>{step > i + 1 ? '✓' : i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, step === i + 1 && { color: colors.primary, fontWeight: '600' }]}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}>
        {step === 1 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Ma Sélection</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Gérez vos créations avant la commande.</Text>
            {loading
              ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
              : items.map(item => <CartItem key={item.id} item={item} />)
            }
            {/* Ajouter un savon */}
            <TouchableOpacity
              style={[styles.addBtn, { borderColor: colors.primary }]}
              onPress={() => setAddModal(true)}
              accessibilityRole="button"
              accessibilityLabel="Ajouter un nouveau savon"
            >
              <Text style={[styles.addBtnText, { color: colors.primary }]}>+ AJOUTER UN NOUVEAU SAVON</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Adresse de livraison</Text>
            <FormulaireAdresse address={address} onChange={setAddress} />
          </>
        )}

        {step === 3 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Paiement</Text>
            <Text style={[styles.totalFinal, { color: colors.primary }]}>Total : {total()}€</Text>
            <Text style={[styles.payNote, { color: colors.textSecondary }]}>💳 Paiement sécurisé (démo)</Text>
          </>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {step === 1 && (
          <>
            <Text style={[styles.footerTotal, { color: colors.text }]}>
              TOTAL ESTIMÉ{'\n'}<Text style={[styles.footerTotalAmount, { color: colors.text }]}>{total()},00€</Text>
            </Text>
            <TouchableOpacity
              style={[styles.cta, !canGoToStep2 && styles.ctaDisabled, { backgroundColor: colors.primary }]}
              disabled={!canGoToStep2}
              onPress={handleNextFromStep1}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Valider ma commande →</Text>
            </TouchableOpacity>
          </>
        )}
        {step === 2 && (
          <View style={styles.navRow}>
            <TouchableOpacity style={[styles.backBtn, { borderColor: colors.border }]} onPress={() => setStep(1)} accessibilityRole="button">
              <Text style={[styles.backBtnText, { color: colors.text }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cta, !canPay && styles.ctaDisabled, { backgroundColor: colors.primary }]}
              disabled={!canPay}
              onPress={() => setStep(3)}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Suivant →</Text>
            </TouchableOpacity>
          </View>
        )}
        {step === 3 && (
          <View style={styles.navRow}>
            <TouchableOpacity style={[styles.backBtn, { borderColor: colors.border }]} onPress={() => setStep(2)} accessibilityRole="button">
              <Text style={[styles.backBtnText, { color: colors.text }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cta, paying && styles.ctaDisabled, { backgroundColor: '#2D7A3A' }]}
              disabled={paying}
              onPress={handlePay}
              accessibilityRole="button"
              accessibilityLabel="Confirmer la commande"
            >
              {paying ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Payer {total()}€ ✓</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Modal ajout savon */}
      <Modal visible={addModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Ajouter un savon</Text>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              onPress={() => { setAddModal(false); router.push('/(tabs)/creer') }}
              accessibilityRole="button"
            >
              <Text style={styles.modalBtnText}>🧼 Créer un nouveau savon</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtnSecondary, { borderColor: colors.primary }]}
              onPress={() => { setAddModal(false); router.push('/(tabs)/profil') }}
              accessibilityRole="button"
            >
              <Text style={[styles.modalBtnSecondaryText, { color: colors.primary }]}>📂 Choisir parmi mes savons</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAddModal(false)} accessibilityRole="button">
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 16, borderBottomWidth: 1 },
  stepItem: { alignItems: 'center', flex: 1 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepDotText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  stepLabel: { fontSize: 10, color: '#888' },
  content: { flex: 1 },
  contentPad: { padding: 24 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  addBtn: { borderWidth: 2, borderRadius: 14, borderStyle: 'dashed', padding: 20, alignItems: 'center', marginTop: 8 },
  addBtnText: { fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  totalFinal: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  payNote: { fontSize: 14, marginBottom: 24 },
  footer: { padding: 16, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerTotal: { flex: 1, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  footerTotalAmount: { fontSize: 22, fontWeight: 'bold' },
  cta: { flex: 2, borderRadius: 14, padding: 16, alignItems: 'center' },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  navRow: { flex: 1, flexDirection: 'row', gap: 12 },
  backBtn: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  backBtnText: { fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  modalBtn: { borderRadius: 14, padding: 16, alignItems: 'center' },
  modalBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  modalBtnSecondary: { borderWidth: 2, borderRadius: 14, padding: 16, alignItems: 'center' },
  modalBtnSecondaryText: { fontWeight: 'bold', fontSize: 16 },
  modalCancel: { textAlign: 'center', padding: 12, fontSize: 15 },
})
```

- [ ] **Step 3: Supprimer useCommandeStore**

Supprimer `store/useCommandeStore.ts`. Vérifier qu'aucun fichier ne l'importe encore :

```bash
grep -r "useCommandeStore" app/ components/ store/ --include="*.tsx" --include="*.ts"
```

Si des résultats apparaissent (sauf `useCommandeStore.ts` lui-même), les corriger en retirant l'import et toute référence.

- [ ] **Step 4: Commit**

```bash
git add app/(tabs)/commander.tsx components/commande/CartItem.tsx
git rm store/useCommandeStore.ts
git commit -m "feat: cart-based order flow — Ma Sélection → Adresse → Paiement, useCartStore"
```

---

## Task 7: Profil restructuré + Paramètres

**Files:**
- Modify: `app/(tabs)/profil.tsx`
- Create: `app/parametres.tsx`

- [ ] **Step 1: Mettre à jour profil.tsx**

Remplacer les 3 onglets `brouillons / publies / copies` par `mesSavons / enregistres / commandes`. L'onglet "Commandés" lit dans la table `orders`.

```typescript
import { useState, useCallback } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { ProfilHeader } from '@/components/communaute/ProfilHeader'
import type { Soap, Order } from '@/types'

type SoapTab = 'mesSavons' | 'enregistres' | 'commandes'

const TAB_LABELS: Record<SoapTab, string> = {
  mesSavons: '🧼 Mes savons',
  enregistres: '🔖 Enregistrés',
  commandes: '📦 Commandés',
}

export default function ProfilScreen() {
  const colors = useColors()
  const { session, profile } = useAuthStore()
  const [tab, setTab] = useState<SoapTab>('mesSavons')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const fetchData = useCallback(async () => {
    if (!session) return
    setLoading(true)

    if (tab === 'mesSavons') {
      const { data } = await supabase
        .from('soaps').select('*')
        .eq('user_id', session.user.id)
        .is('forked_from', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else if (tab === 'enregistres') {
      const { data } = await supabase
        .from('soaps').select('*')
        .eq('user_id', session.user.id)
        .not('forked_from', 'is', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else {
      const { data } = await supabase
        .from('orders')
        .select('*, soap:soaps(*)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
      setOrders((data as Order[]) ?? [])
    }
    setLoading(false)
  }, [session, tab])

  useFocusEffect(useCallback(() => { fetchData() }, [fetchData]))

  const handleDelete = async (soapId: string) => {
    await supabase.from('soaps').delete().eq('id', soapId)
    setSoaps(prev => prev.filter(s => s.id !== soapId))
  }

  const handleTogglePublic = async (soap: Soap) => {
    await supabase.from('soaps').update({ is_public: !soap.is_public }).eq('id', soap.id)
    fetchData()
  }

  const handleCommanderSavon = async (soap: Soap) => {
    if (!session) return
    const { useCartStore } = await import('@/store/useCartStore')
    const { addItem } = useCartStore.getState()
    await addItem(session.user.id, soap)
    router.push('/(tabs)/commander')
  }

  if (!session || !profile) {
    return (
      <View style={styles.noAuth}>
        <Text style={[styles.noAuthTitle, { color: colors.text }]}>Pas encore connecté ?</Text>
        <Text style={[styles.noAuthSub, { color: colors.textSecondary }]}>Créez un compte pour sauvegarder vos savons.</Text>
        <TouchableOpacity style={[styles.loginBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/auth/login')} accessibilityRole="button">
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ProfilHeader
        profile={profile}
        soapCount={soaps.length}
        onSignOut={() => router.push('/auth/login')}
        onSettings={() => router.push('/parametres')}
      />

      <View style={[styles.tabs, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {(Object.keys(TAB_LABELS) as SoapTab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityLabel={TAB_LABELS[t]}
            accessibilityState={{ selected: tab === t }}
          >
            <Text style={[styles.tabText, { color: tab === t ? colors.primary : colors.textSecondary }, tab === t && { fontWeight: '600' }]}>
              {TAB_LABELS[t]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : tab === 'commandes' ? (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>Aucune commande</Text>}
          renderItem={({ item }) => (
            <View style={[styles.orderRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.colorDot, { backgroundColor: item.soap?.color ?? '#F5F0E8' }]} />
              <View style={styles.orderInfo}>
                <Text style={[styles.soapName, { color: colors.text }]}>{item.soap?.name ?? '—'}</Text>
                <Text style={[styles.soapMeta, { color: colors.textSecondary }]}>
                  Taille {item.size} · {item.quantity} savon{item.quantity > 1 ? 's' : ''} · {new Date(item.created_at).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <Text style={[styles.orderStatus, { color: '#27AE60' }]}>✓ Confirmé</Text>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={soaps}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>Aucun savon dans cet onglet</Text>}
          renderItem={({ item }) => (
            <View style={[styles.soapRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TouchableOpacity
                style={styles.soapInfo}
                onPress={() => router.push(`/savon/${item.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Voir ${item.name}`}
              >
                <View style={[styles.colorDot, { backgroundColor: item.color ?? '#F5F0E8' }]} />
                <View>
                  <Text style={[styles.soapName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.soapMeta, { color: colors.textSecondary }]}>{item.format} · {item.body_zone}</Text>
                </View>
              </TouchableOpacity>
              <View style={styles.soapActions}>
                {tab === 'mesSavons' && (
                  <TouchableOpacity onPress={() => handleTogglePublic(item)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={item.is_public ? 'Dépublier' : 'Publier'}>
                    <Text>{item.is_public ? '🌍' : '🔒'}</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleCommanderSavon(item)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Commander ce savon">
                  <Text>🛒</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Supprimer ce savon">
                  <Text>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  noAuth: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noAuthTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  noAuthSub: { textAlign: 'center', marginBottom: 24 },
  loginBtn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  loginBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabText: { fontSize: 12 },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 15 },
  soapRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1 },
  soapInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  soapName: { fontWeight: '600', fontSize: 15 },
  soapMeta: { fontSize: 12, marginTop: 2 },
  soapActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8 },
  orderRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, gap: 12 },
  orderInfo: { flex: 1 },
  orderStatus: { fontWeight: '600', fontSize: 13 },
})
```

Note: `ProfilHeader` doit recevoir un prop `onSettings` — modifier sa signature (voir Step 2).

- [ ] **Step 2: Ajouter onSettings à ProfilHeader**

Lire `components/communaute/ProfilHeader.tsx`, ajouter le prop `onSettings?: () => void` et un bouton ⚙️ dans le header.

```typescript
// Ajouter dans les Props :
onSettings?: () => void

// Ajouter dans le rendu, à côté du bouton déconnexion :
{onSettings && (
  <TouchableOpacity onPress={onSettings} accessibilityRole="button" accessibilityLabel="Paramètres">
    <Text style={{ fontSize: 22 }}>⚙️</Text>
  </TouchableOpacity>
)}
```

- [ ] **Step 3: Créer app/parametres.tsx**

```typescript
import { View, Text, TouchableOpacity, Switch, ScrollView, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { useAuthStore } from '@/store/useAuthStore'

export default function ParametresScreen() {
  const colors = useColors()
  const router = useRouter()
  const { signOut, profile } = useAuthStore()

  const handleSignOut = async () => {
    Alert.alert('Déconnexion', 'Confirmer la déconnexion ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: async () => {
        await signOut()
        router.replace('/auth/login')
      }},
    ])
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/auth/onboarding-allergies')}
          accessibilityRole="button"
          accessibilityLabel="Gérer mes allergies"
        >
          <Text style={[styles.rowLabel, { color: colors.text }]}>🌿 Mes allergies</Text>
          <Text style={[styles.rowArrow, { color: colors.textSecondary }]}>→</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/auth/register')}
          accessibilityRole="button"
          accessibilityLabel="Modifier mon profil"
        >
          <Text style={[styles.rowLabel, { color: colors.text }]}>👤 Modifier mon profil</Text>
          <Text style={[styles.rowArrow, { color: colors.textSecondary }]}>→</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>🌙 Mode sombre</Text>
          <Switch
            value={false}
            onValueChange={() => {}}
            trackColor={{ true: colors.primary }}
            accessibilityLabel="Activer le mode sombre"
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>🔔 Notifications</Text>
          <Switch
            value={false}
            onValueChange={() => {}}
            trackColor={{ true: colors.primary }}
            accessibilityLabel="Activer les notifications"
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.signOutBtn, { borderColor: '#C0392B' }]}
        onPress={handleSignOut}
        accessibilityRole="button"
        accessibilityLabel="Se déconnecter"
      >
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 52 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 24 },
  section: { borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  rowLabel: { fontSize: 16 },
  rowArrow: { fontSize: 18 },
  divider: { height: 1 },
  signOutBtn: { borderWidth: 2, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  signOutText: { color: '#C0392B', fontWeight: 'bold', fontSize: 16 },
})
```

- [ ] **Step 4: Ajouter la route /parametres dans _layout**

Vérifier que `app/_layout.tsx` permet la navigation vers `/parametres`. Si Expo Router est file-based, la création du fichier suffit.

- [ ] **Step 5: Commit**

```bash
git add app/(tabs)/profil.tsx app/parametres.tsx components/communaute/ProfilHeader.tsx
git commit -m "feat: profil — onglets Mes savons/Enregistrés/Commandés + écran Paramètres"
```

---

## Task 8: Feed likes → forks + savon détail

**Files:**
- Modify: `app/(tabs)/index.tsx`
- Modify: `components/communaute/SavonCard.tsx`
- Modify: `app/savon/[id].tsx`

- [ ] **Step 1: index.tsx — trier les Tendances par fork_count**

```typescript
// Dans fetchSoaps(), remplacer :
query = tab === 'tendances'
  ? query.order('likes_count', { ascending: false })
  : query.order('created_at', { ascending: false })

// Par :
query = tab === 'tendances'
  ? query.order('fork_count', { ascending: false })
  : query.order('created_at', { ascending: false })
```

- [ ] **Step 2: SavonCard — afficher fork_count, retirer likes**

Lire `components/communaute/SavonCard.tsx`. Remplacer l'affichage `likes_count` par `fork_count` :

```typescript
// Remplacer toute référence à likes_count par fork_count
// Remplacer l'icône ❤️ par 🔁
// Exemple : <Text>🔁 {soap.fork_count}</Text>
```

- [ ] **Step 3: savon/[id].tsx — supprimer like, mettre à jour Commander**

Supprimer :
- State `liked`, `setLiked`
- `useEffect` qui check la table `likes`
- La fonction `handleLike`
- Le bouton Like dans le JSX
- Les imports liés aux likes

Mettre à jour `handleCommander` pour fork implicite → configurateur pré-chargé :

```typescript
const { setRecette } = useRecetteStore()

const handleCommander = () => {
  if (!soap) return
  // Fork implicite : charger la recette dans le store
  setRecette({
    ingredients: soap.ingredients,
    format: soap.format,
    body_zone: soap.body_zone,
    skin_type: 'normale',
    target_problem: soap.target_problem,
    scent_profile: soap.scent_profile,
    color: soap.color,
    shape: soap.shape,
    mode: soap.mode,
    texture: soap.texture ?? 'lisse',
    mousse: soap.mousse ?? 'moussant',
  })
  // fork_count sera incrémenté à la confirmation de commande
  router.push('/(tabs)/creer')
}
```

Note: quand l'utilisateur commande depuis le configurateur pré-chargé, le `fork_count` s'incrémente au moment où il sauvegarde le savon (dans `handleCommander` de `creer.tsx` — ajouter `await supabase.from('soaps').update({ fork_count: soap.fork_count + 1 }).eq('id', soap.id)` si `forked_from` est défini).

- [ ] **Step 4: Commit**

```bash
git add app/(tabs)/index.tsx components/communaute/SavonCard.tsx app/savon/[id].tsx
git commit -m "feat: replace likes with forks — feed sorted by fork_count, remove like button"
```

---

## Task 9: commande-success.tsx

**Files:**
- Modify: `app/commande-success.tsx`

- [ ] **Step 1: Mettre à jour commande-success.tsx**

```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function CommandeSuccessScreen() {
  const router = useRouter()
  return (
    <View style={styles.container}>
      <Ionicons name="checkmark-circle" size={80} color="#27AE60" accessibilityLabel="Commande confirmée" />
      <Text style={styles.title}>Commande confirmée !</Text>
      <Text style={styles.subtitle}>Votre savon est en cours de fabrication.{'\n'}Livraison sous 7–10 jours.</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace('/(tabs)/profil')}
        accessibilityRole="button"
        accessibilityLabel="Voir mes commandes"
      >
        <Text style={styles.buttonText}>📦 Voir mes commandes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.buttonSecondary}
        onPress={() => router.replace('/(tabs)/creer')}
        accessibilityRole="button"
        accessibilityLabel="Créer un autre savon"
      >
        <Text style={styles.buttonSecondaryText}>🧼 Créer un autre savon</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#FAFAF8' },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 24, marginBottom: 12, color: '#1A1A1A' },
  subtitle: { textAlign: 'center', color: '#555', fontSize: 16, lineHeight: 26, marginBottom: 32 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32, marginBottom: 12, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonSecondary: { borderWidth: 2, borderColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32, width: '100%', alignItems: 'center' },
  buttonSecondaryText: { color: '#8B4513', fontWeight: 'bold', fontSize: 16 },
})
```

- [ ] **Step 2: Commit**

```bash
git add app/commande-success.tsx
git commit -m "feat: commande-success — 2 actions : Voir mes commandes + Créer un autre savon"
```

---

## Vérification finale

- [ ] Lancer l'app : `npx expo start`
- [ ] Tester le wizard complet (format → ... → commander)
- [ ] Tester le panier : ajouter 2 savons, modifier taille/qté, gift toggle
- [ ] Tester le flow commande 3 étapes (Ma Sélection → Adresse → Paiement)
- [ ] Vérifier le profil : 3 onglets + Paramètres
- [ ] Vérifier le feed : Tendances triées par forks
- [ ] Vérifier que le bouton Like a disparu de la fiche savon
- [ ] Commit final si tout est OK
