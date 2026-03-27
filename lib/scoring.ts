import type { Ingredient, Recette, RecetteIngredient, SoapFormat, BodyZone, Texture, Mousse } from '@/types'

interface QuestionnaireAnswers {
  format: SoapFormat
  body_zone: BodyZone
  skin_type: string
  problem: string
  shape: string
  texture: Texture
  mousse: Mousse
}

export function generateRecette(answers: QuestionnaireAnswers, allIngredients: Ingredient[]): Recette {
  const { format, body_zone, skin_type, problem, texture, mousse } = answers

  const scored = allIngredients.map(ing => {
    let score = 0
    if (ing.compatible_formats?.length && !ing.compatible_formats.includes(format)) return { ingredient: ing, score: -100 }
    if (ing.compatible_zones?.length && !ing.compatible_zones.includes(body_zone)) return { ingredient: ing, score: -100 }
    if (ing.good_for.includes(skin_type)) score += 2
    if (ing.good_for.includes(problem) && problem !== 'aucun') score += 3
    if (ing.avoid_for.includes(skin_type)) score -= 10
    if (ing.avoid_for.includes(problem) && problem !== 'aucun') score -= 10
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
  const he = byCategory('huile_essentielle', 1)
  const colorants = byCategory('colorant', 1)

  const selected = [...huiles, ...beurres, ...actifs, ...he, ...colorants]

  if (selected.length === 0) {
    return generateRecette({ ...answers, problem: 'aucun' }, allIngredients)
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
    scent_profile: 'neutre',
    color: '#F5F0E8',
    shape: answers.shape as any,
    mode: 'novice',
    texture,
    mousse,
  }
}
