import { generateRecette } from '../scoring'
import type { Ingredient } from '../../types'

const mockIngredients: Ingredient[] = [
  { id: '1', name: 'Huile de coco', category: 'huile_base', good_for: ['peau_grasse', 'peau_normale'], avoid_for: ['peau_seche', 'eczema'], allergens: [], scent_profile: null, color_hex: '#FFF8E7', default_pct: 30, min_pct: 15, max_pct: 40, inci_name: 'Cocos Nucifera Oil', description: '', properties: [] },
  { id: '2', name: 'Huile d\'olive', category: 'huile_base', good_for: ['peau_seche', 'eczema', 'peau_normale'], avoid_for: [], allergens: [], scent_profile: null, color_hex: '#C8D96B', default_pct: 30, min_pct: 20, max_pct: 60, inci_name: 'Olea Europaea', description: '', properties: [] },
  { id: '3', name: 'Karité', category: 'beurre', good_for: ['peau_seche', 'eczema', 'peau_sensible'], avoid_for: ['peau_grasse'], allergens: [], scent_profile: null, color_hex: '#F5ECD0', default_pct: 15, min_pct: 5, max_pct: 25, inci_name: 'Butyrospermum', description: '', properties: [] },
  { id: '4', name: 'Argile verte', category: 'actif', good_for: ['peau_grasse', 'acne'], avoid_for: ['eczema', 'peau_seche', 'peau_sensible'], allergens: [], scent_profile: null, color_hex: '#8FAF6E', default_pct: 5, min_pct: 2, max_pct: 8, inci_name: 'Illite', description: '', properties: [] },
  { id: '5', name: 'HE Lavande', category: 'huile_essentielle', good_for: ['peau_sensible', 'peau_normale'], avoid_for: [], allergens: ['linalool'], scent_profile: 'floral', color_hex: '#9B8EC4', default_pct: 1.5, min_pct: 0.5, max_pct: 3, inci_name: 'Lavandula', description: '', properties: [] },
  { id: '6', name: 'HE Cèdre', category: 'huile_essentielle', good_for: ['peau_grasse', 'peau_normale'], avoid_for: ['peau_sensible'], allergens: [], scent_profile: 'boise', color_hex: '#A0784A', default_pct: 1, min_pct: 0.3, max_pct: 2, inci_name: 'Cedrus', description: '', properties: [] },
  { id: '7', name: 'Spiruline', category: 'colorant', good_for: ['peau_normale'], avoid_for: [], allergens: [], scent_profile: null, color_hex: '#4A9B6A', default_pct: 0.5, min_pct: 0.2, max_pct: 1, inci_name: 'Arthrospira', description: '', properties: [] },
]

const baseAnswers = { format: 'pain' as const, body_zone: 'corps' as const, texture: 'lisse' as const, mousse: 'moussant' as const, shape: 'rectangle' }

describe('generateRecette', () => {
  it('recommande les ingrédients good_for la peau sèche', () => {
    const recette = generateRecette({ ...baseAnswers, skin_type: 'peau_seche', problem: 'aucun' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    expect(ids).toContain('2') // olive bonne pour peau sèche
    expect(ids).toContain('3') // karité bon pour peau sèche
  })

  it('exclut les ingrédients avoid_for le problème eczema', () => {
    const recette = generateRecette({ ...baseAnswers, skin_type: 'peau_normale', problem: 'eczema' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    expect(ids).not.toContain('4') // argile verte avoid_for eczema
    expect(ids).not.toContain('1') // coco avoid_for eczema
  })

  it('sélectionne une huile essentielle adaptée à la peau normale', () => {
    const recette = generateRecette({ ...baseAnswers, skin_type: 'peau_normale', problem: 'aucun' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    // HE Lavande good_for peau_normale, HE Cèdre aussi — one should be selected
    const hasHE = ids.includes('5') || ids.includes('6')
    expect(hasHE).toBe(true)
  })

  it('total des pourcentages est proche de 100', () => {
    const recette = generateRecette({ ...baseAnswers, skin_type: 'peau_seche', problem: 'aucun' }, mockIngredients)
    const total = recette.ingredients.reduce((sum, i) => sum + i.pct, 0)
    expect(Math.abs(total - 100)).toBeLessThan(1)
  })

  it('retourne le bon skin_type et shape dans la recette', () => {
    const recette = generateRecette({ ...baseAnswers, skin_type: 'peau_grasse', problem: 'acne', shape: 'coeur' }, mockIngredients)
    expect(recette.skin_type).toBe('peau_grasse')
    expect(recette.target_problem).toBe('acne')
    expect(recette.shape).toBe('coeur')
  })
})
