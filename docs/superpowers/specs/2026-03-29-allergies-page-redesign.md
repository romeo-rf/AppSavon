# Retravail page allergies

## Contexte

La page `app/auth/onboarding-allergies.tsx` est utilisée dans deux contextes :
1. **Onboarding** : après l'inscription, l'utilisateur sélectionne ses allergènes
2. **Paramètres** : depuis `parametres.tsx` > "Mes allergies", l'utilisateur modifie ses allergènes

La page actuelle utilise des couleurs hardcodées, ignore le design system (pas de `useColors`, `Chip`, `PrimaryButton`, `Typography`, `Spacing`), n'a pas de header/retour pour le mode settings, et affiche les noms techniques des allergènes en anglais.

## Approche retenue

**Option A — Page unique avec mode `from`** : un seul fichier, un paramètre de route `from` (`onboarding` | `settings`) lu via `useLocalSearchParams()` qui conditionne le header et l'action du bouton CTA.

---

## Design

### 1. Structure & navigation

**Mode onboarding** (paramètre `from` absent ou `= 'onboarding'`) :
- Pas de header
- Safe area top via `useSafeAreaInsets()`
- Titre en haut : "Vos allergies" (`Typography.wizardTitle`)
- Sous-titre explicatif
- CTA : "Enregistrer et continuer" → `router.replace('/(tabs)')`
- Lien secondaire : "Passer cette étape" → `router.replace('/(tabs)')`

**Mode settings** (paramètre `from = 'settings'`) :
- Header avec bouton retour (flèche `Ionicons arrow-back`) et titre "Mes allergies"
- CTA : "Enregistrer" → `router.back()` après sauvegarde
- Pas de lien "Passer"

**Changement dans `parametres.tsx`** :
```ts
router.push('/auth/onboarding-allergies?from=settings')
```

### 2. Layout des allergènes

- `ScrollView` + conteneur `flexDirection: 'row'`, `flexWrap: 'wrap'`, `gap`
- Composant `Chip` existant (`components/ui/Chip.tsx`) pour chaque allergène
- Pré-sélection depuis `profile.allergies` en mode settings

**Mapping clé → nom français :**

| Clé | Affiché |
|-----|---------|
| `amyl_cinnamal` | Cinnamaldéhyde amylique |
| `benzyl_alcohol` | Alcool benzylique |
| `cinnamyl_alcohol` | Alcool cinnamylique |
| `citral` | Citral |
| `eugenol` | Eugénol |
| `hydroxycitronellal` | Hydroxycitronellal |
| `isoeugenol` | Isoeugénol |
| `benzyl_salicylate` | Salicylate de benzyle |
| `cinnamal` | Cinnamaldéhyde |
| `coumarin` | Coumarine |
| `geraniol` | Géraniol |
| `hydroxyisohexyl` | Hydroxyisohexyl 3-cyclohexène |
| `benzyl_cinnamate` | Cinnamate de benzyle |
| `farnesol` | Farnésol |
| `linalool` | Linalool |
| `benzyl_benzoate` | Benzoate de benzyle |
| `citronellol` | Citronellol |
| `hexyl_cinnamal` | Cinnamaldéhyde hexylique |
| `limonene` | Limonène |
| `menthol` | Menthol |
| `alpha_isomethyl_ionone` | Alpha-isométhyl ionone |
| `amande` | Amande |
| `gluten` | Gluten |
| `propolis` | Propolis |
| `asteraceae` | Astéracées (composites) |
| `terpinene` | Terpinène |

### 3. Détails visuels & état

- **Design system** : `useColors()`, `Typography`, `Spacing`, `Chip`, `PrimaryButton` — aucune couleur hardcodée
- **Pré-sélection** : `profile.allergies` (depuis `useAuthStore`) utilisé comme état initial en mode settings
- **Compteur** : label `"X sélectionné(s)"` en `Typography.labelCounter` + `colors.textTertiary`, mis à jour dynamiquement
- **État de chargement** : `PrimaryButton` avec `loading` pendant la sauvegarde Supabase
- **Safe area** : `useSafeAreaInsets()` pour padding top (onboarding) et bottom (bouton)
- **Pas de barre de recherche** : 26 items gérables sans filtre

## Fichiers impactés

| Fichier | Action |
|---------|--------|
| `app/auth/onboarding-allergies.tsx` | Réécriture complète |
| `app/parametres.tsx` | Mettre à jour le `router.push` avec `?from=settings` |
