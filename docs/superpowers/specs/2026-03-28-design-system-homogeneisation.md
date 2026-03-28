# Design System — Homogénéisation AppSavon

**Date :** 2026-03-28
**Statut :** Approuvé
**Approche :** A — Design System First, puis migration complète

---

## Contexte

L'application AppSavon dispose de tokens de design bien définis (`constants/colors.ts`, `constants/typography.ts`) mais ils sont systématiquement ignorés dans les écrans et composants, qui hardcodent les valeurs directement. Résultat : 15+ fichiers contenant `#6c2f00`, 4 variantes de header différentes, 3 styles d'input distincts, aucun système de spacing ni d'ombres, et un dark mode incomplet.

## Objectifs

1. Rendre le design 100% homogène via un système de tokens complet
2. Créer une bibliothèque de composants partagés réutilisables
3. Migrer tous les écrans et composants vers ces fondations
4. Garantir l'accessibilité WCAG (contraste ≥ 4.5:1, screen readers, touch targets)
5. Compléter le dark mode sur l'ensemble de l'app

## Hors scope

- Refresh visuel (palette, fontes, style conservés à l'identique)
- Sous-titres audio/vidéo
- Internationalisation (i18n)
- Mode hors ligne
- Optimisation performance/data

---

## Phase 1 — Design System

### 1.1 Tokens (`constants/`)

#### `constants/spacing.ts` — NOUVEAU
Échelle 4pt grid :
```typescript
export const Spacing = {
  xs:  4,
  sm:  8,
  sm2: 12,
  md:  16,
  md2: 20,
  lg:  24,
  xl:  32,
  xl2: 40,
  xxl: 48,
}
```

#### `constants/shadows.ts` — NOUVEAU
3 niveaux adaptatifs (dark mode : opacité réduite de 50%) :
```typescript
export const Shadows = {
  sm:  { shadowOpacity: 0.04, shadowRadius: 4,  elevation: 2 },
  md:  { shadowOpacity: 0.08, shadowRadius: 8,  elevation: 4 },
  lg:  { shadowOpacity: 0.12, shadowRadius: 16, elevation: 8 },
}
```

#### `constants/colors.ts` — ÉTENDRE
Conserver la palette existante. Ajouter :
- Vérification contraste ≥ 4.5:1 sur chaque paire text/bg (correction si nécessaire)
- Tokens manquants : `input.bg`, `input.border`, `input.focus`, `input.error`
- Tokens d'état : `button.disabled.bg`, `button.disabled.text`
- Dark mode complété pour toutes les surfaces (aucune surface sans variante dark)

#### `constants/typography.ts` — ÉTENDRE
Conserver les 11 styles existants. Ajouter :
- `lineHeight` explicite sur chaque style (ratio 1.4–1.6 pour le body)
- `letterSpacing` défini partout

#### `constants/index.ts` — NOUVEAU
Barrel export :
```typescript
export * from './colors'
export * from './typography'
export * from './spacing'
export * from './shadows'
```

### 1.2 Composants partagés (`components/ui/`)

#### Composants existants à corriger
- `PrimaryButton.tsx` — tokeniser gradient, états loading/disabled, accessibilité complète
- `WizardHeader.tsx` — tokeniser couleurs, dark mode, `accessibilityRole="header"`

#### Nouveaux composants

**`Button.tsx`**
```typescript
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger'
type ButtonSize    = 'sm' | 'md' | 'lg'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: ButtonVariant     // default: 'primary'
  size?: ButtonSize           // default: 'md'
  loading?: boolean
  disabled?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  accessibilityLabel?: string
  accessibilityHint?: string
}
```
- Touch target minimum 44×44pt
- `accessibilityRole="button"`
- `accessibilityState={{ disabled, busy: loading }}`
- Couleurs exclusivement depuis tokens

**`Input.tsx`**
```typescript
interface InputProps {
  label: string
  value: string
  onChangeText: (v: string) => void
  type?: 'text' | 'email' | 'password' | 'number'
  placeholder?: string
  error?: string         // message d'erreur + bordure rouge
  multiline?: boolean
  accessibilityLabel?: string
}
```
- 3 états visuels : default, focus, error
- `accessibilityRole="text"` (ou `search`)
- Message d'erreur associé via `accessibilityDescribedBy`

**`Header.tsx`**
Remplace les 4 variantes de header existantes :
```typescript
interface HeaderProps {
  title?: string
  showBack?: boolean
  onBack?: () => void
  rightAction?: ReactNode
  transparent?: boolean    // pour les pages avec image hero
}
```
- `accessibilityRole="header"` sur le titre
- Bouton retour : `accessibilityLabel="Retour"`, touch target 44×44pt

**`Badge.tsx`**
- Variantes : `status` (couleur sémantique), `count` (chiffre), `dot`
- Couleur non seule porteuse d'information (toujours accompagnée d'un label ou icône)

**`Chip.tsx`**
- Pill sélectionnable pour filtres et tags
- `accessibilityRole="checkbox"` ou `"button"` selon usage
- `accessibilityState={{ selected }}`

**`Card.tsx`**
- Surface standard avec `Shadows.sm`, border-radius cohérent, padding via `Spacing`
- Props : `elevated` (shadow), `outlined` (border), `flat`

**`Divider.tsx`**
- Séparateur horizontal, couleur depuis token `colors.border`

**`EmptyState.tsx`**
- Illustration + titre + description + CTA optionnel
- Accessibilité : illustration avec `accessibilityLabel` descriptif

**`ErrorState.tsx`**
- Message d'erreur + bouton retry
- `accessibilityRole="alert"` sur le conteneur

**`ScreenLoader.tsx`**
- Full-screen et inline (prop `fullScreen?: boolean`)
- `accessibilityLabel="Chargement en cours"`

### 1.3 Règles universelles des composants

1. **Zéro hardcode** — toutes les valeurs passent par `Colors`, `Typography`, `Spacing`, `Shadows`
2. **Dark mode** — `useColors()` dans chaque composant, aucune couleur statique
3. **Touch targets** — `minHeight: 44`, `minWidth: 44` sur tous les éléments pressables
4. **Accessibilité** — `accessibilityRole` + `accessibilityLabel` sur chaque élément interactif
5. **États** — `disabled`, `loading`, `error`, `success` gérés visuellement et accessiblement

---

## Phase 2 — Migration des écrans

### Ordre de migration

**Phase 2A — Auth (plus simples)**
- `app/auth/login.tsx`
- `app/auth/register.tsx`

**Phase 2B — Tabs principaux**
- `app/(tabs)/_layout.tsx` — tab bar tokens
- `app/(tabs)/index.tsx` — feed + header
- `app/(tabs)/profil.tsx`
- `app/(tabs)/commander.tsx`
- `app/(tabs)/creer.tsx` — le plus complexe

**Phase 2C — Composants métier**
- `components/communaute/*`
- `components/commande/*`
- `components/configurateur/*` — wizard steps
- `components/flacon/*`

**Phase 2D — Écrans secondaires**
- `app/savon/[id].tsx`
- `app/publication.tsx`
- `app/commande-success.tsx`
- `app/parametres.tsx`

### Règles de migration

1. Remplacer tous les hardcodes (`#6c2f00`, `fontFamily: 'PlusJakartaSans_700Bold'`, padding arbitraires) par les tokens
2. Remplacer les implémentations locales de `Button`, `Input`, `Header`, `Card`, `Chip` par les composants partagés
3. Ajouter `useColors()` sur chaque composant qui utilise des couleurs statiques
4. Vérifier et compléter `accessibilityRole` + `accessibilityLabel` sur chaque élément interactif
5. Vérifier les touch targets 44×44pt visuellement

---

## Accessibilité — Checklist par composant

| Critère | Méthode |
|---|---|
| Contraste ≥ 4.5:1 | Calcul sur chaque paire text/bg dans `colors.ts`, correction si besoin |
| Info non uniquement par couleur | Icône ou label systématique en complément de la couleur |
| États feedback | `disabled`, `loading`, `error`, `success` dans chaque composant interactif |
| Lecteur d'écran | `accessibilityLabel` + `accessibilityHint` sur tous les éléments interactifs |
| Touch targets | `minHeight: 44`, `minWidth: 44` dans les styles de base |
| Texte scalable | Aucun `fontSize` hardcodé — uniquement tokens typography |

---

## Fichiers les plus impactés

| Fichier | Problèmes actuels |
|---|---|
| `app/(tabs)/_layout.tsx` | Tab bar couleurs hardcodées, fontFamily string |
| `app/(tabs)/index.tsx` | Header hardcodé, CTA card hardcodé, section titles |
| `app/(tabs)/creer.tsx` | Chips locaux, composition card, couleurs hardcodées |
| `app/(tabs)/commander.tsx` | Stepper inline, form styles, payment cards |
| `app/auth/login.tsx` | Toutes couleurs hardcodées, input style local |
| `app/auth/register.tsx` | Idem login |
| `components/ui/WizardHeader.tsx` | `#fafaf8` et `#6c2f00` hardcodés |
| `components/communaute/SavonCard.tsx` | Pas de dark mode |
| `components/configurateur/steps/*` | Backgrounds hardcodés |
| `components/commande/CartItem.tsx` | Paddings inhabituels (13, 21px) |
