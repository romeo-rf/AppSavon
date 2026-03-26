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
