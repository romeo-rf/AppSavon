import type { RecetteIngredient, ScentProfile } from '@/types'

export function deriveColor(ingredients: RecetteIngredient[]): string {
  if (ingredients.length === 0) return '#F5F0E8'
  const dominant = ingredients.reduce((max, cur) => cur.pct > max.pct ? cur : max)
  return dominant.ingredient.color_hex || '#F5F0E8'
}

export function deriveScent(ingredients: RecetteIngredient[]): ScentProfile {
  const scented = ingredients.find(i => i.ingredient.scent_profile !== null)
  return scented?.ingredient.scent_profile ?? 'neutre'
}
