# Flux de création savon — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le flux de création en 3 modes séparés par un flux unifié en 3 étapes : choix du flacon → remplissage interactif → finalisation.

**Architecture:** Le flacon est l'interface principale. Il s'initialise vide après le choix de format/forme (étape 1), puis se remplit via un bottom sheet unique (étape 2) qui sert à la fois de guide pour les débutants (mini-questionnaire 3 questions) et d'outil libre pour les experts (liste filtrée). L'étape 3 permet de nommer et commander/partager.

**Tech Stack:** React Native, Expo Router, Zustand, Supabase, react-native-svg, Animated API

---

## Structure des fichiers

| Fichier | Action |
|---|---|
| `store/useRecetteStore.ts` | Modifier — ajouter `initRecette`, `addIngredient`, `removeIngredient` |
| `components/configurateur/ChoixFlacon.tsx` | Créer — étape 1 : format + forme |
| `components/flacon/Flacon.tsx` | Modifier — état vide cliquable + prop `onPress` |
| `components/flacon/PanneauEdition.tsx` | Modifier — ajouter bouton "Retirer l'ingrédient" |
| `components/configurateur/BottomSheetIngredients.tsx` | Créer — bottom sheet : mini-questionnaire + liste libre |
| `app/(tabs)/creer.tsx` | Réécrire — 3 étapes avec les nouveaux composants |
| `__tests__/useRecetteStore.test.ts` | Créer — tests du store |

---

## Task 1 : Étendre useRecetteStore

**Files:**
- Modify: `store/useRecetteStore.ts`
- Create: `__tests__/useRecetteStore.test.ts`

- [ ] **Étape 1 : Écrire les tests en échec**

Créer le fichier `__tests__/useRecetteStore.test.ts` :

```ts
import { useRecetteStore } from '../store/useRecetteStore'

const mockIngredient = (id: string, defaultPct: number) => ({
  id,
  name: `Ingredient ${id}`,
  inci_name: '',
  category: 'huile_base' as const,
  description: '',
  good_for: [],
  avoid_for: [],
  allergens: [],
  properties: [],
  scent_profile: null,
  compatible_formats: [],
  compatible_zones: [],
  color_hex: '#aaa',
  default_pct: defaultPct,
  min_pct: 5,
  max_pct: 80,
})

describe('useRecetteStore', () => {
  beforeEach(() => {
    useRecetteStore.getState().reset()
  })

  it('initRecette crée une recette vide avec le bon format et la bonne forme', () => {
    useRecetteStore.getState().initRecette('solide', 'rectangle')
    const recette = useRecetteStore.getState().recette
    expect(recette).not.toBeNull()
    expect(recette!.ingredients).toHaveLength(0)
    expect(recette!.format).toBe('solide')
    expect(recette!.shape).toBe('rectangle')
    expect(recette!.body_zone).toBe('corps')
  })

  it('addIngredient ajoute un ingrédient et normalise à 100%', () => {
    useRecetteStore.getState().initRecette('solide', 'rectangle')
    useRecetteStore.getState().addIngredient({ ingredient: mockIngredient('a', 60), pct: 60 })
    useRecetteStore.getState().addIngredient({ ingredient: mockIngredient('b', 40), pct: 40 })
    const ingredients = useRecetteStore.getState().recette!.ingredients
    expect(ingredients).toHaveLength(2)
    const total = ingredients.reduce((sum, i) => sum + i.pct, 0)
    expect(Math.round(total)).toBe(100)
  })

  it('addIngredient ignore un ingrédient déjà présent', () => {
    useRecetteStore.getState().initRecette('solide', 'rectangle')
    const item = { ingredient: mockIngredient('a', 60), pct: 60 }
    useRecetteStore.getState().addIngredient(item)
    useRecetteStore.getState().addIngredient(item)
    expect(useRecetteStore.getState().recette!.ingredients).toHaveLength(1)
  })

  it('removeIngredient retire un ingrédient et normalise à 100%', () => {
    useRecetteStore.getState().initRecette('solide', 'rectangle')
    useRecetteStore.getState().addIngredient({ ingredient: mockIngredient('a', 60), pct: 60 })
    useRecetteStore.getState().addIngredient({ ingredient: mockIngredient('b', 40), pct: 40 })
    useRecetteStore.getState().removeIngredient('a')
    const ingredients = useRecetteStore.getState().recette!.ingredients
    expect(ingredients).toHaveLength(1)
    expect(Math.round(ingredients[0].pct)).toBe(100)
  })

  it('removeIngredient sur le dernier ingrédient laisse un tableau vide', () => {
    useRecetteStore.getState().initRecette('solide', 'rectangle')
    useRecetteStore.getState().addIngredient({ ingredient: mockIngredient('a', 100), pct: 100 })
    useRecetteStore.getState().removeIngredient('a')
    expect(useRecetteStore.getState().recette!.ingredients).toHaveLength(0)
  })
})
```

- [ ] **Étape 2 : Vérifier que les tests échouent**

```bash
npx jest __tests__/useRecetteStore.test.ts
```

Résultat attendu : FAIL — `initRecette is not a function` (ou similaire)

- [ ] **Étape 3 : Implémenter les nouvelles actions dans le store**

Remplacer le contenu de `store/useRecetteStore.ts` :

```ts
import { create } from 'zustand'
import type { Recette, RecetteIngredient, SoapFormat, SoapShape } from '@/types'

interface RecetteState {
  recette: Recette | null
  setRecette: (recette: Recette) => void
  initRecette: (format: SoapFormat, shape: SoapShape) => void
  addIngredient: (item: RecetteIngredient) => void
  removeIngredient: (ingredientId: string) => void
  updateIngredientPct: (ingredientId: string, pct: number) => void
  replaceIngredient: (oldId: string, newIngredient: RecetteIngredient) => void
  reset: () => void
}

function normalize(ingredients: RecetteIngredient[]): RecetteIngredient[] {
  if (ingredients.length === 0) return []
  const total = ingredients.reduce((sum, i) => sum + i.pct, 0)
  const normalized = ingredients.map(i => ({
    ...i,
    pct: Math.round((i.pct / total) * 100 * 10) / 10,
  }))
  const currentTotal = normalized.reduce((sum, i) => sum + i.pct, 0)
  const diff = Math.round((100 - currentTotal) * 10) / 10
  normalized[0] = { ...normalized[0], pct: Math.round((normalized[0].pct + diff) * 10) / 10 }
  return normalized
}

export const useRecetteStore = create<RecetteState>((set, get) => ({
  recette: null,

  setRecette: (recette) => set({ recette }),

  initRecette: (format, shape) => set({
    recette: {
      ingredients: [],
      format,
      body_zone: 'corps',
      skin_type: 'normale',
      target_problem: 'aucun',
      scent_profile: 'neutre',
      color: '#F5F0E8',
      shape,
      mode: 'novice',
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

  reset: () => set({ recette: null }),
}))
```

- [ ] **Étape 4 : Vérifier que les tests passent**

```bash
npx jest __tests__/useRecetteStore.test.ts
```

Résultat attendu : PASS — 5 tests passent

- [ ] **Étape 5 : Commit**

```bash
git add store/useRecetteStore.ts __tests__/useRecetteStore.test.ts
git commit -m "feat: extend useRecetteStore with initRecette, addIngredient, removeIngredient"
```

---

## Task 2 : Créer ChoixFlacon

**Files:**
- Create: `components/configurateur/ChoixFlacon.tsx`

- [ ] **Étape 1 : Créer le composant**

Créer `components/configurateur/ChoixFlacon.tsx` :

```tsx
import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import type { SoapFormat, SoapShape } from '@/types'

interface Props {
  onComplete: (format: SoapFormat, shape: SoapShape) => void
}

const SHAPE_OPTIONS_SOLIDE: { value: SoapShape; label: string }[] = [
  { value: 'rectangle', label: '▬ Rectangle' },
  { value: 'ovale', label: '⬭ Ovale' },
  { value: 'coeur', label: '❤️ Cœur' },
  { value: 'etoile', label: '⭐ Étoile' },
]

export function ChoixFlacon({ onComplete }: Props) {
  const [format, setFormat] = useState<SoapFormat | null>(null)
  const [shape, setShape] = useState<SoapShape | null>(null)

  const handleFormatSelect = (f: SoapFormat) => {
    setFormat(f)
    if (f === 'liquide') {
      setShape('bouteille_pompe')
    } else {
      setShape(null)
    }
  }

  const canStart = format !== null && shape !== null

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Créer mon savon</Text>

      <Text style={styles.subtitle}>Choisis ton format</Text>
      <View style={styles.formatRow}>
        {(['solide', 'liquide'] as SoapFormat[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.formatCard, format === f && styles.formatCardSelected]}
            onPress={() => handleFormatSelect(f)}
            accessibilityRole="button"
            accessibilityLabel={f === 'solide' ? 'Savon solide' : 'Savon liquide'}
          >
            <Text style={styles.formatEmoji}>{f === 'solide' ? '🧼' : '🧴'}</Text>
            <Text style={[styles.formatLabel, format === f && styles.formatLabelSelected]}>
              {f === 'solide' ? 'Solide' : 'Liquide'}
            </Text>
            <Text style={styles.formatDesc}>
              {f === 'solide' ? 'Savon en barre traditionnel' : 'Gel lavant ou shampooing'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {format === 'solide' && (
        <>
          <Text style={styles.subtitle}>Choisis la forme</Text>
          <View style={styles.shapeRow}>
            {SHAPE_OPTIONS_SOLIDE.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.shapeChip, shape === opt.value && styles.shapeChipSelected]}
                onPress={() => setShape(opt.value)}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
              >
                <Text style={[styles.shapeLabel, shape === opt.value && styles.shapeLabelSelected]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {canStart && (
        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => onComplete(format!, shape!)}
          accessibilityRole="button"
          accessibilityLabel="Créer mon savon"
        >
          <Text style={styles.startBtnText}>Créer mon savon →</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  content: { padding: 24, paddingTop: 48, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#555', marginBottom: 16, marginTop: 24 },
  formatRow: { flexDirection: 'row', gap: 12 },
  formatCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 20,
    borderWidth: 2, borderColor: '#E0D8D0', alignItems: 'center',
  },
  formatCardSelected: { borderColor: '#8B4513', backgroundColor: '#FDF5EC' },
  formatEmoji: { fontSize: 36, marginBottom: 8 },
  formatLabel: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
  formatLabelSelected: { color: '#8B4513' },
  formatDesc: { fontSize: 12, color: '#777', textAlign: 'center', marginTop: 4 },
  shapeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shapeChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    backgroundColor: '#F5F0E8', borderWidth: 1, borderColor: '#E0D8D0',
  },
  shapeChipSelected: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  shapeLabel: { fontSize: 15, color: '#1A1A1A' },
  shapeLabelSelected: { color: '#fff', fontWeight: 'bold' },
  startBtn: {
    backgroundColor: '#8B4513', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 32,
  },
  startBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
```

- [ ] **Étape 2 : Commit**

```bash
git add components/configurateur/ChoixFlacon.tsx
git commit -m "feat: add ChoixFlacon component for step 1"
```

---

## Task 3 : Modifier Flacon — état vide cliquable + bouton Retirer dans PanneauEdition

**Files:**
- Modify: `components/flacon/Flacon.tsx`
- Modify: `components/flacon/PanneauEdition.tsx`

- [ ] **Étape 1 : Modifier PanneauEdition pour ajouter le bouton Retirer**

Dans `components/flacon/PanneauEdition.tsx`, ajouter la prop `onRemove` et le bouton :

```tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { RecetteIngredient, Recette } from '@/types'

interface Props {
  item: RecetteIngredient
  recette: Recette
  onClose: () => void
  onRemove?: () => void
}

export function PanneauEdition({ item, recette, onClose, onRemove }: Props) {
  const { updateIngredientPct } = useRecetteStore()
  const { ingredient, pct } = item

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={[styles.colorDot, { backgroundColor: ingredient.color_hex }]} />
        <Text style={styles.name}>{ingredient.name}</Text>
        <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer">
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.description}>{ingredient.description}</Text>
      <Text style={styles.pctLabel}>Proportion : {pct.toFixed(1)}%</Text>
      <Slider
        style={{ width: '100%', height: 40 }}
        minimumValue={ingredient.min_pct}
        maximumValue={ingredient.max_pct}
        value={pct}
        onValueChange={(v) => updateIngredientPct(ingredient.id, Math.round(v * 10) / 10)}
        minimumTrackTintColor="#8B4513"
        maximumTrackTintColor="#E0D8D0"
        accessibilityLabel={`Ajuster la proportion de ${ingredient.name}`}
      />
      <View style={styles.row}>
        <Text style={styles.minMax}>{ingredient.min_pct}%</Text>
        <Text style={styles.minMax}>{ingredient.max_pct}%</Text>
      </View>
      {ingredient.allergens.length > 0 && (
        <View style={styles.allergenBox}>
          <Text style={styles.allergenTitle}>⚠️ Allergènes</Text>
          <Text style={styles.allergenList}>{ingredient.allergens.join(', ')}</Text>
        </View>
      )}
      {onRemove && (
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => { onRemove(); onClose() }}
          accessibilityRole="button"
          accessibilityLabel={`Retirer ${ingredient.name}`}
        >
          <Text style={styles.removeBtnText}>🗑 Retirer cet ingrédient</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  colorDot: { width: 20, height: 20, borderRadius: 10, marginRight: 10 },
  name: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  close: { fontSize: 20, color: '#888', padding: 4 },
  description: { color: '#555', marginBottom: 16, lineHeight: 20 },
  pctLabel: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  minMax: { color: '#888', fontSize: 12 },
  allergenBox: { backgroundColor: '#FFF3CD', borderRadius: 8, padding: 10, marginTop: 12 },
  allergenTitle: { fontWeight: '600', marginBottom: 4 },
  allergenList: { color: '#555', fontSize: 13 },
  removeBtn: { marginTop: 16, borderWidth: 1, borderColor: '#C0392B', borderRadius: 10, padding: 12, alignItems: 'center' },
  removeBtnText: { color: '#C0392B', fontWeight: '600', fontSize: 14 },
})
```

- [ ] **Étape 2 : Modifier Flacon pour l'état vide + prop onPress**

Remplacer le contenu de `components/flacon/Flacon.tsx` :

```tsx
import { useState, useRef, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Animated } from 'react-native'
import Svg, { ClipPath, Rect, Defs, G, Ellipse, Path } from 'react-native-svg'
import ViewShot from 'react-native-view-shot'
import { CoucheIngredient } from './CoucheIngredient'
import { PanneauEdition } from './PanneauEdition'
import { AlerteAllergene } from './AlerteAllergene'
import { detecterAllergenes } from '@/lib/allergenes'
import { useAuthStore } from '@/store/useAuthStore'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { Recette, RecetteIngredient } from '@/types'

const { width } = Dimensions.get('window')
const CONTAINER_W = width * 0.55
const CONTAINER_H = CONTAINER_W * 1.7

const ZONE_ICONS: Record<string, string> = {
  visage: '👤',
  corps: '🧍',
  mains: '🤲',
  cheveux: '💇',
}

interface Props {
  recette: Recette
  soapName?: string
  onNameChange?: (name: string) => void
  onCapture?: (uri: string) => void
  onPress?: () => void
  readonly?: boolean
}

export function Flacon({ recette, soapName = '', onNameChange, onCapture, onPress, readonly = false }: Props) {
  const [selected, setSelected] = useState<RecetteIngredient | null>(null)
  const [name, setName] = useState(soapName)
  const flaconRef = useRef<ViewShot>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const { profile } = useAuthStore()
  const { removeIngredient } = useRecetteStore()

  useEffect(() => {
    fadeAnim.setValue(0)
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start()
  }, [recette])

  useEffect(() => {
    if (recette.ingredients.length === 0) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.35, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      )
      loop.start()
      return () => loop.stop()
    } else {
      pulseAnim.setValue(1)
    }
  }, [recette.ingredients.length])

  const allergenResult = detecterAllergenes(recette.ingredients, profile?.allergies ?? [])
  const isEmpty = recette.ingredients.length === 0
  const isLiquide = recette.format === 'liquide'

  let currentY = 0
  const couches = [...recette.ingredients].reverse().map(item => {
    const height = Math.max(8, (item.pct / 100) * CONTAINER_H)
    const y = currentY
    currentY += height
    return { item, y, height }
  })

  const handleCapture = async () => {
    if (!flaconRef.current) return
    try {
      // @ts-ignore
      const uri = await flaconRef.current.capture()
      onCapture?.(uri)
    } catch (e) {
      console.error('Capture failed', e)
    }
  }

  const flaconPath = isLiquide
    ? `M ${CONTAINER_W * 0.35} 0 L ${CONTAINER_W * 0.65} 0 L ${CONTAINER_W * 0.65} ${CONTAINER_H * 0.15} L ${CONTAINER_W} ${CONTAINER_H * 0.25} L ${CONTAINER_W} ${CONTAINER_H} L 0 ${CONTAINER_H} L 0 ${CONTAINER_H * 0.25} L ${CONTAINER_W * 0.35} ${CONTAINER_H * 0.15} Z`
    : null

  return (
    <View style={styles.container}>
      {!readonly && onNameChange ? (
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={(t) => { setName(t); onNameChange(t) }}
          placeholder="Nommez votre savon..."
          accessibilityLabel="Nom de votre savon"
          maxLength={50}
        />
      ) : (
        <Text style={styles.nameText}>{name || 'Mon savon'}</Text>
      )}

      <Text style={styles.zoneBadge}>
        {ZONE_ICONS[recette.body_zone]} {recette.body_zone}
      </Text>

      <AlerteAllergene allergenes={allergenResult.allergenesDangereux} />

      <TouchableOpacity
        onPress={!readonly ? onPress : undefined}
        activeOpacity={readonly ? 1 : 0.85}
        accessibilityRole={readonly ? undefined : 'button'}
        accessibilityLabel={isEmpty ? 'Flacon vide, appuie pour ajouter des ingrédients' : 'Flacon, appuie pour ajouter des ingrédients'}
      >
        <Animated.View style={{ opacity: isEmpty ? pulseAnim : fadeAnim }}>
          <ViewShot ref={flaconRef} options={{ format: 'png', quality: 0.8 }}>
            <Svg
              width={CONTAINER_W}
              height={CONTAINER_H}
              accessibilityLabel={`Visualisation du savon ${isLiquide ? 'liquide' : 'solide'}. ${recette.ingredients.length} ingrédients.`}
            >
              <Defs>
                <ClipPath id="container-clip">
                  {isLiquide
                    ? <Path d={flaconPath!} />
                    : <Rect x={0} y={0} width={CONTAINER_W} height={CONTAINER_H} rx={24} />
                  }
                </ClipPath>
              </Defs>
              <G clipPath="url(#container-clip)">
                {isEmpty ? (
                  // Fond vide : outline seulement
                  isLiquide
                    ? <Path d={flaconPath!} fill="none" stroke="#E0D8D0" strokeWidth={3} />
                    : <Rect x={1.5} y={1.5} width={CONTAINER_W - 3} height={CONTAINER_H - 3} rx={22} fill="#F5F0E8" stroke="#E0D8D0" strokeWidth={3} />
                ) : (
                  couches.map(({ item, y, height }) => (
                    <CoucheIngredient
                      key={item.ingredient.id}
                      item={item}
                      y={y}
                      height={height}
                      width={CONTAINER_W}
                      onPress={() => !readonly && setSelected(item)}
                    />
                  ))
                )}
              </G>
            </Svg>
          </ViewShot>
        </Animated.View>
      </TouchableOpacity>

      {isEmpty && !readonly && (
        <Text style={styles.emptyLabel}>Appuie pour ajouter des ingrédients</Text>
      )}

      {allergenResult.allergenesDansRecette.length > 0 && (
        <View style={styles.allergenesSection}>
          <Text style={styles.allergenesTitle}>Allergènes contenus</Text>
          <Text style={styles.allergenesText}>{allergenResult.allergenesDansRecette.join(', ')}</Text>
        </View>
      )}

      {!readonly && onCapture && (
        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} accessibilityRole="button" accessibilityLabel="Capturer le savon pour publication">
          <Text style={styles.captureBtnText}>📸 Prêt à publier</Text>
        </TouchableOpacity>
      )}

      {selected && !readonly && (
        <View style={styles.panneauOverlay}>
          <TouchableOpacity style={styles.panneauBackdrop} onPress={() => setSelected(null)} />
          <PanneauEdition
            item={selected}
            recette={recette}
            onClose={() => setSelected(null)}
            onRemove={() => removeIngredient(selected.ingredient.id)}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 16 },
  nameInput: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', borderBottomWidth: 1, borderColor: '#E0D8D0', paddingVertical: 4, marginBottom: 8, width: '80%' },
  nameText: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  zoneBadge: { fontSize: 14, color: '#8B4513', backgroundColor: '#F5ECD0', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 12, textTransform: 'capitalize' },
  emptyLabel: { marginTop: 12, fontSize: 14, color: '#8B4513', fontStyle: 'italic' },
  allergenesSection: { marginTop: 12, padding: 12, backgroundColor: '#F5F0E8', borderRadius: 8, width: '100%' },
  allergenesTitle: { fontWeight: '600', marginBottom: 4, fontSize: 13 },
  allergenesText: { color: '#555', fontSize: 12 },
  captureBtn: { marginTop: 12, backgroundColor: '#8B4513', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  captureBtnText: { color: '#fff', fontWeight: 'bold' },
  panneauOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, top: 0 },
  panneauBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
})
```

- [ ] **Étape 3 : Commit**

```bash
git add components/flacon/Flacon.tsx components/flacon/PanneauEdition.tsx
git commit -m "feat: flacon empty state with pulse animation, onPress, and remove ingredient button"
```

---

## Task 4 : Créer BottomSheetIngredients

**Files:**
- Create: `components/configurateur/BottomSheetIngredients.tsx`

- [ ] **Étape 1 : Créer le composant**

Créer `components/configurateur/BottomSheetIngredients.tsx` :

```tsx
import { useState, useRef, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet,
  Animated, Dimensions, TextInput,
} from 'react-native'
import { supabase } from '@/lib/supabase'
import { generateRecette } from '@/lib/scoring'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { Ingredient, SoapFormat, BodyZone, Problem, ScentProfile } from '@/types'

const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.72

interface MiniAnswers {
  body_zone: BodyZone | null
  problem: Problem | null
  scent: ScentProfile | null
}

interface Props {
  visible: boolean
  format: SoapFormat
  onClose: () => void
}

const ZONE_OPTIONS: { value: BodyZone; label: string }[] = [
  { value: 'visage', label: '👤 Visage' },
  { value: 'corps', label: '🧍 Corps' },
  { value: 'mains', label: '🤲 Mains' },
  { value: 'cheveux', label: '💇 Cheveux' },
]

const PROBLEM_OPTIONS: { value: Problem; label: string }[] = [
  { value: 'aucun', label: '😊 Aucun' },
  { value: 'pellicules', label: '❄️ Pellicules' },
  { value: 'acne', label: '🟠 Acné' },
  { value: 'eczema', label: '🔴 Eczéma' },
  { value: 'psoriasis', label: '🟡 Psoriasis' },
  { value: 'rides', label: '🕰️ Rides' },
]

const SCENT_OPTIONS: { value: ScentProfile; label: string }[] = [
  { value: 'neutre', label: '🌫️ Neutre' },
  { value: 'floral', label: '🌹 Floral' },
  { value: 'boise', label: '🌲 Boisé' },
  { value: 'fruite', label: '🍊 Fruité' },
  { value: 'frais', label: '🌿 Frais' },
]

export function BottomSheetIngredients({ visible, format, onClose }: Props) {
  const slideAnim = useRef(new Animated.Value(PANEL_HEIGHT)).current
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [search, setSearch] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const [miniAnswers, setMiniAnswers] = useState<MiniAnswers>({ body_zone: null, problem: null, scent: null })
  const [miniStep, setMiniStep] = useState<'zone' | 'problem' | 'scent' | null>(null)
  const { addIngredient, setRecette, recette } = useRecetteStore()

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : PANEL_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start()
  }, [visible])

  useEffect(() => {
    if (visible && allIngredients.length === 0) {
      supabase.from('ingredients').select('*').then(({ data }) => {
        if (data) setAllIngredients(data as Ingredient[])
      })
    }
  }, [visible])

  const handleSuggestStart = () => {
    setShowSuggest(true)
    setMiniStep('zone')
    setMiniAnswers({ body_zone: null, problem: null, scent: null })
  }

  const handleMiniAnswer = async (field: keyof MiniAnswers, value: string) => {
    const updated = { ...miniAnswers, [field]: value }
    setMiniAnswers(updated)

    if (field === 'zone') { setMiniStep('problem'); return }
    if (field === 'problem') { setMiniStep('scent'); return }

    // scent answered — generate and pour
    if (field === 'scent' && recette) {
      const answers = {
        format: recette.format,
        body_zone: updated.body_zone ?? 'corps',
        skin_type: recette.skin_type,
        problem: updated.problem ?? 'aucun',
        scent: value,
        color: recette.color,
        shape: recette.shape as string,
      }
      const generated = generateRecette(answers as any, allIngredients)
      // Update meta fields on recette
      setRecette({
        ...recette,
        body_zone: updated.body_zone ?? 'corps',
        target_problem: (updated.problem ?? 'aucun') as any,
        scent_profile: value as any,
        ingredients: recette.ingredients, // keep existing
      })
      // Pour ingredients one by one
      generated.ingredients.forEach((item, i) => {
        setTimeout(() => addIngredient(item), i * 150)
      })
      setShowSuggest(false)
      setMiniStep(null)
      onClose()
    }
  }

  const filtered = allIngredients.filter(ing => {
    const matchesFormat = !ing.compatible_formats?.length || ing.compatible_formats.includes(format)
    const matchesSearch = ing.name.toLowerCase().includes(search.toLowerCase())
    return matchesFormat && matchesSearch
  })

  return (
    <>
      {visible && (
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      )}
      <Animated.View style={[styles.panel, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handle} />

        {/* Section Suggère-moi */}
        {!showSuggest ? (
          <TouchableOpacity style={styles.suggestBtn} onPress={handleSuggestStart} accessibilityRole="button">
            <Text style={styles.suggestBtnText}>✨ Suggère-moi des ingrédients</Text>
            <Text style={styles.suggestBtnSub}>3 questions rapides</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.miniQuestionnaire}>
            {miniStep === 'zone' && (
              <>
                <Text style={styles.miniQuestion}>Pour quelle zone ?</Text>
                <View style={styles.chipRow}>
                  {ZONE_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('body_zone', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            {miniStep === 'problem' && (
              <>
                <Text style={styles.miniQuestion}>Un problème ciblé ?</Text>
                <View style={styles.chipRow}>
                  {PROBLEM_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('problem', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            {miniStep === 'scent' && (
              <>
                <Text style={styles.miniQuestion}>Quel parfum ?</Text>
                <View style={styles.chipRow}>
                  {SCENT_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('scent', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            <TouchableOpacity onPress={() => { setShowSuggest(false); setMiniStep(null) }}>
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.divider} />

        {/* Liste libre */}
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un ingrédient..."
          accessibilityLabel="Rechercher un ingrédient"
        />
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.ingredientRow}>
              <View style={[styles.colorDot, { backgroundColor: item.color_hex }]} />
              <View style={styles.ingredientInfo}>
                <Text style={styles.ingredientName}>{item.name}</Text>
                <Text style={styles.ingredientDesc} numberOfLines={1}>{item.description}</Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => addIngredient({ ingredient: item, pct: item.default_pct })}
                accessibilityRole="button"
                accessibilityLabel={`Ajouter ${item.name}`}
              >
                <Text style={styles.addBtnText}>+ Ajouter</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: PANEL_HEIGHT, backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 16, elevation: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 12,
  },
  handle: { width: 40, height: 4, backgroundColor: '#E0D8D0', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  suggestBtn: {
    backgroundColor: '#FDF5EC', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#8B4513', alignItems: 'center', marginBottom: 8,
  },
  suggestBtnText: { fontSize: 16, fontWeight: 'bold', color: '#8B4513' },
  suggestBtnSub: { fontSize: 12, color: '#B06030', marginTop: 2 },
  miniQuestionnaire: { marginBottom: 8 },
  miniQuestion: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F5F0E8', borderWidth: 1, borderColor: '#E0D8D0' },
  chipText: { fontSize: 14, color: '#1A1A1A' },
  cancelText: { color: '#888', fontSize: 13, marginTop: 4, textAlign: 'center' },
  divider: { height: 1, backgroundColor: '#E0D8D0', marginVertical: 12 },
  searchInput: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 10, padding: 10, marginBottom: 8, fontSize: 14 },
  list: { flex: 1 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0EDE8' },
  colorDot: { width: 16, height: 16, borderRadius: 8, marginRight: 10 },
  ingredientInfo: { flex: 1 },
  ingredientName: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  ingredientDesc: { fontSize: 12, color: '#777', marginTop: 1 },
  addBtn: { backgroundColor: '#8B4513', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
})
```

- [ ] **Étape 2 : Commit**

```bash
git add components/configurateur/BottomSheetIngredients.tsx
git commit -m "feat: add BottomSheetIngredients with mini-questionnaire and free ingredient list"
```

---

## Task 5 : Réécrire creer.tsx

**Files:**
- Modify: `app/(tabs)/creer.tsx`

- [ ] **Étape 1 : Réécrire creer.tsx**

Remplacer entièrement le contenu de `app/(tabs)/creer.tsx` :

```tsx
import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { ChoixFlacon } from '@/components/configurateur/ChoixFlacon'
import { BottomSheetIngredients } from '@/components/configurateur/BottomSheetIngredients'
import { Flacon } from '@/components/flacon/Flacon'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useCommandeStore } from '@/store/useCommandeStore'
import type { SoapFormat, SoapShape, Soap } from '@/types'

type Step = 'forme' | 'remplissage' | 'finalisation'

export default function CreerScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { recette, initRecette, reset } = useRecetteStore()
  const { setSoap } = useCommandeStore()
  const [step, setStep] = useState<Step>('forme')
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false)
  const [soapName, setSoapName] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChoixFlaconComplete = (format: SoapFormat, shape: SoapShape) => {
    initRecette(format, shape)
    setStep('remplissage')
  }

  const handleCapture = async (uri: string) => {
    if (!session) { router.push('/auth/login'); return }
    const blob = await fetch(uri).then(r => r.blob())
    const filename = `soaps/${session.user.id}/${Date.now()}.png`
    const { error } = await supabase.storage.from('soaps').upload(filename, blob, { contentType: 'image/png', upsert: false })
    let imageUrl = ''
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('soaps').getPublicUrl(filename)
      imageUrl = publicUrl
    }
    router.push({ pathname: '/publication', params: { imageUrl, recette: JSON.stringify(recette) } })
  }

  const handleCommander = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!recette || recette.ingredients.length === 0) return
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
      is_public: false,
    }).select().single()
    setSaving(false)
    if (!error && data) {
      setSoap(data as Soap)
      router.push('/(tabs)/commander')
    }
  }

  const handleRecommencer = () => {
    reset()
    setSoapName('')
    setStep('forme')
  }

  if (step === 'forme') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ChoixFlacon onComplete={handleChoixFlaconComplete} />
      </View>
    )
  }

  if (step === 'remplissage' && recette) {
    const hasIngredients = recette.ingredients.length > 0
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.remplissageContent}>
          <Flacon
            recette={recette}
            onPress={() => setBottomSheetVisible(true)}
          />
          {hasIngredients && (
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => setStep('finalisation')}
              accessibilityRole="button"
              accessibilityLabel="Mon savon est prêt"
            >
              <Text style={styles.nextBtnText}>Mon savon est prêt →</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.resetBtn} onPress={handleRecommencer} accessibilityRole="button">
            <Text style={styles.resetText}>↩ Recommencer</Text>
          </TouchableOpacity>
        </ScrollView>
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
      </View>
    )
  }

  if (step === 'finalisation' && recette) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.finalisationContent}>
        <Flacon
          recette={recette}
          soapName={soapName}
          onNameChange={setSoapName}
          onCapture={handleCapture}
          onPress={() => setBottomSheetVisible(true)}
        />
        <View style={styles.actionBtns}>
          <TouchableOpacity
            style={styles.commanderBtn}
            onPress={handleCommander}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel="Commander ce savon"
          >
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.commanderBtnText}>🛒 Commander</Text>}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.retourBtn}
            onPress={() => setStep('remplissage')}
            accessibilityRole="button"
          >
            <Text style={styles.retourText}>← Modifier le flacon</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={handleRecommencer} accessibilityRole="button">
            <Text style={styles.resetText}>↩ Recommencer</Text>
          </TouchableOpacity>
        </View>
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
      </ScrollView>
    )
  }

  return null
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  remplissageContent: { paddingBottom: 40 },
  finalisationContent: { paddingBottom: 40 },
  nextBtn: { marginHorizontal: 24, backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  nextBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  actionBtns: { paddingHorizontal: 24, paddingBottom: 40, gap: 12 },
  commanderBtn: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center' },
  commanderBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  retourBtn: { alignItems: 'center', padding: 12 },
  retourText: { color: '#8B4513', fontSize: 15 },
  resetBtn: { alignItems: 'center', padding: 12 },
  resetText: { color: '#888', fontSize: 14 },
})
```

- [ ] **Étape 2 : Supprimer les anciens composants devenus inutilisés**

Vérifier si `Questionnaire.tsx` et `ModeAvance.tsx` sont importés ailleurs :

```bash
grep -r "Questionnaire\|ModeAvance" /c/Users/romeo/OneDrive/Bureau/ECE/Create/App/AppSavon/app /c/Users/romeo/OneDrive/Bureau/ECE/Create/App/AppSavon/components --include="*.tsx" --include="*.ts"
```

Si aucun résultat en dehors des fichiers eux-mêmes, supprimer :

```bash
rm components/configurateur/Questionnaire.tsx components/configurateur/ModeAvance.tsx
```

- [ ] **Étape 3 : Lancer l'app et vérifier les 3 étapes manuellement**

```bash
npx expo start
```

Vérifier :
1. L'écran "Créer" affiche bien les cartes format + chips de forme
2. Après sélection, le flacon vide pulse et affiche le label
3. Taper le flacon ouvre le bottom sheet
4. "Suggère-moi" → 3 questions → les ingrédients se versent dans le flacon
5. Taper un ingrédient dans la liste → il s'ajoute au flacon
6. Taper une couche du flacon → PanneauEdition avec slider + bouton Retirer
7. "Mon savon est prêt" apparaît dès qu'il y a au moins 1 ingrédient
8. Étape finalisation → nom, commander

- [ ] **Étape 4 : Commit final**

```bash
git add app/(tabs)/creer.tsx
git commit -m "feat: rewrite creation flow — 3-step interactive flacon builder"
```

---

## Récapitulatif des commits

1. `feat: extend useRecetteStore with initRecette, addIngredient, removeIngredient`
2. `feat: add ChoixFlacon component for step 1`
3. `feat: flacon empty state with pulse animation, onPress, and remove ingredient button`
4. `feat: add BottomSheetIngredients with mini-questionnaire and free ingredient list`
5. `feat: rewrite creation flow — 3-step interactive flacon builder`
