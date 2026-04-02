import { create } from 'zustand'
import type { Recette, RecetteIngredient, SoapFormat, SoapShape, SoapMode, Texture, Mousse } from '@/types'

interface RecetteState {
  recette: Recette | null
  setRecette: (recette: Recette) => void
  initRecette: (format: SoapFormat, shape: SoapShape, mode?: SoapMode) => void
  addIngredient: (item: RecetteIngredient) => void
  removeIngredient: (ingredientId: string) => void
  updateIngredientPct: (ingredientId: string, pct: number) => void
  tradePercentage: (id1: string, id2: string, delta: number) => void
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

  tradePercentage: (id1, id2, delta) => {
    const recette = get().recette
    if (!recette) return
    const item1 = recette.ingredients.find(i => i.ingredient.id === id1)
    const item2 = recette.ingredients.find(i => i.ingredient.id === id2)
    if (!item1 || !item2) return

    // Limit delta so neither item drops below 1% (or its min_pct if applicable, but we assume 1% as absolute minimum for rendering)
    let maxDelta = item2.pct - 1 // How much can we increase item1 (take from item2)
    let minDelta = -(item1.pct - 1) // How much can we decrease item1 (give to item2)

    let finalDelta = Math.max(minDelta, Math.min(maxDelta, delta))
    if (finalDelta === 0) return

    const updated = recette.ingredients.map(item => {
      if (item.ingredient.id === id1) return { ...item, pct: Math.round(item.pct + finalDelta) }
      if (item.ingredient.id === id2) return { ...item, pct: Math.round(item.pct - finalDelta) }
      return item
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
