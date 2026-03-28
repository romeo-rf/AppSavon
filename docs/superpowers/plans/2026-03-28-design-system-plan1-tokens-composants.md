# Design System — Plan 1 : Tokens & Composants partagés

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire un design system complet (tokens + composants UI partagés) servant de fondation à la migration de tous les écrans (Plan 2).

**Architecture:** Phase 1A étend `constants/` avec spacing, shadows, et les tokens manquants (input, button states, dark mode complet). Phase 1B crée les composants `components/ui/` avec accessibilité intégrée et zéro hardcode. Tous les composants utilisent `useColors()` pour le dark mode.

**Tech Stack:** React Native 0.81, Expo 54, TypeScript 5.9, expo-linear-gradient, @expo/vector-icons (Ionicons)

---

## Fichiers créés / modifiés

| Fichier | Action |
|---|---|
| `constants/spacing.ts` | Créer |
| `constants/shadows.ts` | Créer |
| `constants/index.ts` | Créer |
| `constants/colors.ts` | Modifier (+ tokens input, button disabled, overlay dark) |
| `constants/typography.ts` | Modifier (+ lineHeight manquants) |
| `components/ui/PrimaryButton.tsx` | Modifier (tokeniser couleurs + fonts + a11y) |
| `components/ui/WizardHeader.tsx` | Modifier (tokeniser, dark mode, touch target 44pt) |
| `components/ui/Button.tsx` | Créer |
| `components/ui/Input.tsx` | Créer |
| `components/ui/Header.tsx` | Créer |
| `components/ui/Badge.tsx` | Créer |
| `components/ui/Chip.tsx` | Créer |
| `components/ui/Card.tsx` | Créer |
| `components/ui/Divider.tsx` | Créer |
| `components/ui/EmptyState.tsx` | Créer |
| `components/ui/ErrorState.tsx` | Créer |
| `components/ui/ScreenLoader.tsx` | Modifier (dark mode + inline mode) |

---

## Task 1 : Créer `constants/spacing.ts`

**Files:**
- Create: `constants/spacing.ts`

- [ ] **Créer le fichier**

```typescript
// constants/spacing.ts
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
} as const
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add constants/spacing.ts
git commit -m "feat: add spacing scale (4pt grid)"
```

---

## Task 2 : Créer `constants/shadows.ts`

**Files:**
- Create: `constants/shadows.ts`

- [ ] **Créer le fichier**

```typescript
// constants/shadows.ts
import { Platform } from 'react-native'

const base = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
}

export const Shadows = {
  sm: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.04 : 0,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0,
    shadowRadius: 16,
    elevation: 8,
  },
} as const

// En dark mode, réduire l'opacité des ombres de 50%
export const DarkShadows = {
  sm: { ...Shadows.sm, shadowOpacity: Platform.OS === 'ios' ? 0.02 : 0, elevation: 1 },
  md: { ...Shadows.md, shadowOpacity: Platform.OS === 'ios' ? 0.04 : 0, elevation: 2 },
  lg: { ...Shadows.lg, shadowOpacity: Platform.OS === 'ios' ? 0.06 : 0, elevation: 4 },
} as const

export type ShadowLevel = keyof typeof Shadows
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add constants/shadows.ts
git commit -m "feat: add shadow system (sm/md/lg, dark mode aware)"
```

---

## Task 3 : Étendre `constants/colors.ts`

**Files:**
- Modify: `constants/colors.ts`

Ajouter les tokens manquants dans `LightColors`, `DarkColors` et `ColorTheme`.

- [ ] **Modifier `constants/colors.ts`**

Remplacer le contenu entier par :

```typescript
import { useColorScheme } from 'react-native'

export const LightColors = {
  background: '#fafaf8',
  surface: '#ffffff',
  primary: '#6c2f00',
  primaryGradient: ['#6c2f00', '#8b4513'] as [string, string],
  primaryLight: '#FDF5EE',
  text: '#1a1c1b',
  textSecondary: '#54433a',
  textTertiary: '#877369',
  danger: '#C0392B',
  border: '#e8e8e6',
  accent: '#F5ECD0',
  filterPillActive: '#6c2f00',
  filterPillInactive: '#e7e2da',
  filterPillTextActive: '#ffffff',
  filterPillTextInactive: '#494741',
  searchBg: '#e7e2da',
  overlay: 'rgba(108,47,0,0.6)',
  // Input states
  inputBg: '#f4f1ec',
  inputBorder: '#d4cfc8',
  inputFocus: '#6c2f00',
  inputError: '#C0392B',
  // Button disabled
  buttonDisabledBg: '#d4cfc8',
  buttonDisabledText: '#a09990',
} as const

export const DarkColors = {
  background: '#1A1510',
  surface: '#2A2018',
  primary: '#D4956A',
  primaryGradient: ['#D4956A', '#B8763A'] as [string, string],
  primaryLight: '#3A2E24',
  text: '#F5F0E8',
  textSecondary: '#B0A090',
  textTertiary: '#8A7060',
  danger: '#E74C3C',
  border: '#3A2E24',
  accent: '#2E2218',
  filterPillActive: '#D4956A',
  filterPillInactive: '#3A2E24',
  filterPillTextActive: '#1A1510',
  filterPillTextInactive: '#B0A090',
  searchBg: '#3A2E24',
  overlay: 'rgba(0,0,0,0.7)',
  // Input states
  inputBg: '#332518',
  inputBorder: '#4A3828',
  inputFocus: '#D4956A',
  inputError: '#E74C3C',
  // Button disabled
  buttonDisabledBg: '#3A2E24',
  buttonDisabledText: '#6A5A50',
} as const

export type ColorTheme = {
  background: string
  surface: string
  primary: string
  primaryGradient: [string, string]
  primaryLight: string
  text: string
  textSecondary: string
  textTertiary: string
  danger: string
  border: string
  accent: string
  filterPillActive: string
  filterPillInactive: string
  filterPillTextActive: string
  filterPillTextInactive: string
  searchBg: string
  overlay: string
  inputBg: string
  inputBorder: string
  inputFocus: string
  inputError: string
  buttonDisabledBg: string
  buttonDisabledText: string
}

export function useColors(): ColorTheme {
  const scheme = useColorScheme()
  return scheme === 'dark' ? DarkColors : LightColors
}
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur. Si des erreurs apparaissent sur les usages existants de `ColorTheme`, elles seront des ajouts de propriétés — pas de breaking changes car on n'en retire aucune.

- [ ] **Commit**

```bash
git add constants/colors.ts
git commit -m "feat: extend color tokens (input states, button disabled, dark overlay)"
```

---

## Task 4 : Compléter `constants/typography.ts`

**Files:**
- Modify: `constants/typography.ts`

Ajouter `lineHeight` sur `bodySm` et `appHeader` (manquants dans l'original).

- [ ] **Modifier `constants/typography.ts`**

Remplacer uniquement les deux entrées concernées :

```typescript
  // Header app (20px)
  appHeader: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -0.5,
    lineHeight: 28,
  },
```

```typescript
  // Body small (12px)
  bodySm: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add constants/typography.ts
git commit -m "fix: add missing lineHeight on appHeader and bodySm typography tokens"
```

---

## Task 5 : Créer `constants/index.ts` (barrel export)

**Files:**
- Create: `constants/index.ts`

- [ ] **Créer le fichier**

```typescript
// constants/index.ts
export * from './colors'
export * from './typography'
export * from './spacing'
export * from './shadows'
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add constants/index.ts
git commit -m "feat: add constants barrel export"
```

---

## Task 6 : Mettre à jour `PrimaryButton.tsx`

**Files:**
- Modify: `components/ui/PrimaryButton.tsx`

Remplacer les couleurs et fonts hardcodées, ajouter les props d'accessibilité, état disabled visuel.

- [ ] **Remplacer le contenu entier**

```typescript
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Shadows } from '@/constants/shadows'

interface Props {
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  showArrow?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  showArrow = true,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const colors = useColors()
  const isDisabled = disabled || loading

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={styles.touchable}
    >
      <LinearGradient
        colors={isDisabled ? [colors.buttonDisabledBg, colors.buttonDisabledBg] : colors.primaryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator color="#fff" accessibilityLabel="Chargement" />
        ) : (
          <>
            <Text style={[styles.label, isDisabled && { color: colors.buttonDisabledText }]}>
              {label}
            </Text>
            {showArrow && (
              <Text style={[styles.arrow, isDisabled && { color: colors.buttonDisabledText }]}>
                →
              </Text>
            )}
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  touchable: {
    minHeight: 44,
  },
  button: {
    height: 64,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows.lg,
  },
  label: {
    ...Typography.ctaButton,
    color: '#ffffff',
  },
  arrow: {
    ...Typography.ctaButton,
    color: '#ffffff',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/PrimaryButton.tsx
git commit -m "fix: tokenise PrimaryButton colors, fonts, add a11y + disabled state"
```

---

## Task 7 : Mettre à jour `WizardHeader.tsx`

**Files:**
- Modify: `components/ui/WizardHeader.tsx`

Tokeniser toutes les couleurs et fonts, ajouter dark mode, agrandir le touch target du bouton retour à 44×44pt.

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props {
  onBack?: () => void
  showBack?: boolean
}

export function WizardHeader({ onBack, showBack = true }: Props) {
  const colors = useColors()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityRole="header"
    >
      <View style={styles.inner}>
        {showBack && onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
        <Text style={[Typography.appHeader, { color: colors.primary }]}>Atelier</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/WizardHeader.tsx
git commit -m "fix: tokenise WizardHeader, add dark mode, fix touch target to 44pt"
```

---

## Task 8 : Créer `components/ui/Button.tsx`

**Files:**
- Create: `components/ui/Button.tsx`

Composant bouton multi-variantes : `primary`, `secondary`, `outline`, `text`, `danger`.

- [ ] **Créer le fichier**

```typescript
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
import type { ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  accessibilityLabel?: string
  accessibilityHint?: string
}

const HEIGHT: Record<ButtonSize, number> = { sm: 40, md: 52, lg: 64 }
const FONT_SIZE: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 }
const H_PAD: Record<ButtonSize, number> = { sm: Spacing.md, md: Spacing.lg, lg: Spacing.lg }

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const colors = useColors()
  const isDisabled = disabled || loading

  const labelStyle = [
    Typography.body,
    { fontSize: FONT_SIZE[size], fontFamily: Typography.ctaButton.fontFamily },
    getTextColor(variant, colors, isDisabled),
  ]

  const content = loading ? (
    <ActivityIndicator
      color={variant === 'primary' || variant === 'danger' ? '#fff' : colors.primary}
      accessibilityLabel="Chargement"
    />
  ) : (
    <>
      {iconLeft}
      <Text style={labelStyle}>{label}</Text>
      {iconRight}
    </>
  )

  const touchableProps = {
    onPress,
    disabled: isDisabled,
    activeOpacity: 0.8,
    accessibilityRole: 'button' as const,
    accessibilityLabel: accessibilityLabel ?? label,
    accessibilityHint,
    accessibilityState: { disabled: isDisabled, busy: loading },
    style: [styles.touchable, { minHeight: Math.max(HEIGHT[size], 44) }],
  }

  if (variant === 'primary') {
    return (
      <TouchableOpacity {...touchableProps}>
        <LinearGradient
          colors={isDisabled ? [colors.buttonDisabledBg, colors.buttonDisabledBg] : colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, styles.row, { height: HEIGHT[size], paddingHorizontal: H_PAD[size] }, Shadows.md]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity {...touchableProps}>
      <View style={[
        styles.base,
        styles.row,
        { height: HEIGHT[size], paddingHorizontal: H_PAD[size] },
        getContainerStyle(variant, colors, isDisabled),
      ]}>
        {content}
      </View>
    </TouchableOpacity>
  )
}

function getContainerStyle(
  variant: ButtonVariant,
  colors: ReturnType<typeof useColors>,
  isDisabled: boolean,
) {
  if (isDisabled) {
    return { backgroundColor: variant === 'text' ? 'transparent' : colors.buttonDisabledBg }
  }
  switch (variant) {
    case 'secondary':  return { backgroundColor: colors.primaryLight }
    case 'outline':    return { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary }
    case 'text':       return { backgroundColor: 'transparent' }
    case 'danger':     return { backgroundColor: colors.danger }
    default:           return {}
  }
}

function getTextColor(
  variant: ButtonVariant,
  colors: ReturnType<typeof useColors>,
  isDisabled: boolean,
) {
  if (isDisabled) return { color: colors.buttonDisabledText }
  switch (variant) {
    case 'primary':   return { color: '#ffffff' }
    case 'secondary': return { color: colors.primary }
    case 'outline':   return { color: colors.primary }
    case 'text':      return { color: colors.primary }
    case 'danger':    return { color: '#ffffff' }
  }
}

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 9999,
    overflow: 'hidden',
  },
  base: {
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Button.tsx
git commit -m "feat: add Button component (primary/secondary/outline/text/danger, sm/md/lg, a11y)"
```

---

## Task 9 : Créer `components/ui/Input.tsx`

**Files:**
- Create: `components/ui/Input.tsx`

Composant input unifié avec 3 états visuels (default, focus, error), label, message d'erreur.

- [ ] **Créer le fichier**

```typescript
import { useState } from 'react'
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

type InputType = 'text' | 'email' | 'password' | 'number'

interface InputProps {
  label: string
  value: string
  onChangeText: (v: string) => void
  type?: InputType
  placeholder?: string
  error?: string
  multiline?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function Input({
  label,
  value,
  onChangeText,
  type = 'text',
  placeholder,
  error,
  multiline = false,
  accessibilityLabel,
  accessibilityHint,
}: InputProps) {
  const colors = useColors()
  const [focused, setFocused] = useState(false)
  const [passwordVisible, setPasswordVisible] = useState(false)

  const borderColor = error
    ? colors.inputError
    : focused
    ? colors.inputFocus
    : colors.inputBorder

  return (
    <View style={styles.wrapper}>
      <Text style={[Typography.bodySm, styles.label, { color: colors.textSecondary }]}>
        {label}
      </Text>

      <View style={[
        styles.container,
        { backgroundColor: colors.inputBg, borderColor },
        focused && styles.focusedContainer,
        multiline && styles.multilineContainer,
      ]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={type === 'password' && !passwordVisible}
          keyboardType={
            type === 'email' ? 'email-address' :
            type === 'number' ? 'numeric' : 'default'
          }
          autoCapitalize={type === 'email' ? 'none' : 'sentences'}
          autoCorrect={type === 'text' || type === 'password' ? false : true}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            Typography.body,
            styles.input,
            { color: colors.text },
            multiline && styles.multilineInput,
          ]}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint}
          accessibilityRole="none"
          accessible
        />
        {type === 'password' && (
          <TouchableOpacity
            onPress={() => setPasswordVisible(v => !v)}
            style={styles.eyeBtn}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            <Ionicons
              name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text
          style={[Typography.bodySm, styles.errorMsg, { color: colors.inputError }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  focusedContainer: {
    borderWidth: 2,
  },
  multilineContainer: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  multilineInput: {
    paddingTop: Spacing.xs,
  },
  eyeBtn: {
    padding: Spacing.xs,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorMsg: {
    marginTop: 2,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Input.tsx
git commit -m "feat: add Input component (focus/error states, password toggle, a11y)"
```

---

## Task 10 : Créer `components/ui/Header.tsx`

**Files:**
- Create: `components/ui/Header.tsx`

Composant header unifié remplaçant les 4 variantes existantes.

- [ ] **Créer le fichier**

```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { ReactNode } from 'react'

interface HeaderProps {
  title?: string
  showBack?: boolean
  onBack?: () => void
  rightAction?: ReactNode
  transparent?: boolean
}

export function Header({ title, showBack, onBack, rightAction, transparent = false }: HeaderProps) {
  const colors = useColors()

  return (
    <View style={[
      styles.container,
      { backgroundColor: transparent ? 'transparent' : colors.background },
    ]}>
      <View style={styles.side}>
        {showBack && onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={transparent ? '#ffffff' : colors.text}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>

      {title ? (
        <Text
          style={[Typography.appHeader, { color: transparent ? '#ffffff' : colors.text }]}
          accessibilityRole="header"
          numberOfLines={1}
        >
          {title}
        </Text>
      ) : (
        <View />
      )}

      <View style={[styles.side, styles.sideRight]}>
        {rightAction ?? <View style={styles.iconBtn} />}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
  },
  side: {
    width: 44,
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  iconBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Header.tsx
git commit -m "feat: add Header component (back button, title, right action, transparent mode)"
```

---

## Task 11 : Créer `components/ui/Badge.tsx`

**Files:**
- Create: `components/ui/Badge.tsx`

- [ ] **Créer le fichier**

```typescript
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info'

interface BadgeProps {
  label?: string
  count?: number
  dot?: boolean
  variant?: BadgeVariant
  accessibilityLabel?: string
}

export function Badge({ label, count, dot = false, variant = 'default', accessibilityLabel }: BadgeProps) {
  const colors = useColors()
  const bg = getBg(variant, colors)
  const textColor = getTextColor(variant, colors)

  if (dot) {
    return (
      <View
        style={[styles.dot, { backgroundColor: bg }]}
        accessible
        accessibilityLabel={accessibilityLabel ?? label}
      />
    )
  }

  const displayText = count !== undefined ? String(count) : label ?? ''

  return (
    <View
      style={[styles.badge, { backgroundColor: bg }]}
      accessible
      accessibilityLabel={accessibilityLabel ?? displayText}
    >
      <Text style={[Typography.meta, styles.text, { color: textColor }]}>
        {displayText}
      </Text>
    </View>
  )
}

function getBg(variant: BadgeVariant, colors: ReturnType<typeof useColors>) {
  switch (variant) {
    case 'success': return '#2E7D32'
    case 'danger':  return colors.danger
    case 'warning': return '#F57C00'
    case 'info':    return colors.primary
    default:        return colors.filterPillInactive
  }
}

function getTextColor(variant: BadgeVariant, colors: ReturnType<typeof useColors>) {
  switch (variant) {
    case 'default': return colors.filterPillTextInactive
    default:        return '#ffffff'
  }
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 9999,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: Fonts.labelSemiBold,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Badge.tsx
git commit -m "feat: add Badge component (label/count/dot, 5 variants, a11y)"
```

---

## Task 12 : Créer `components/ui/Chip.tsx`

**Files:**
- Create: `components/ui/Chip.tsx`

Pill sélectionnable pour filtres et tags. Remplace les implémentations inline de `FiltresFeed` et des wizard steps.

- [ ] **Créer le fichier**

```typescript
import { TouchableOpacity, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface ChipProps {
  label: string
  selected?: boolean
  onPress?: () => void
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function Chip({ label, selected = false, onPress, accessibilityLabel, accessibilityHint }: ChipProps) {
  const colors = useColors()

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.75}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.filterPillActive : colors.filterPillInactive,
          borderColor: selected ? colors.filterPillActive : colors.border,
        },
      ]}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: selected }}
    >
      <Text style={[
        Typography.pill,
        { color: selected ? colors.filterPillTextActive : colors.filterPillTextInactive },
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Chip.tsx
git commit -m "feat: add Chip component (selectable pill, dark mode, a11y checkbox role)"
```

---

## Task 13 : Créer `components/ui/Card.tsx`

**Files:**
- Create: `components/ui/Card.tsx`

Surface standard avec 3 variantes : `elevated`, `outlined`, `flat`.

- [ ] **Créer le fichier**

```typescript
import { View, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Shadows, DarkShadows } from '@/constants/shadows'
import { Spacing } from '@/constants/spacing'
import { useColorScheme } from 'react-native'
import type { ReactNode } from 'react'

export type CardVariant = 'elevated' | 'outlined' | 'flat'

interface CardProps {
  children: ReactNode
  variant?: CardVariant
  padding?: number
  borderRadius?: number
  style?: object
}

export function Card({ children, variant = 'elevated', padding = Spacing.md, borderRadius = 16, style }: CardProps) {
  const colors = useColors()
  const scheme = useColorScheme()
  const shadows = scheme === 'dark' ? DarkShadows : Shadows

  return (
    <View style={[
      styles.base,
      { backgroundColor: colors.surface, borderRadius, padding },
      variant === 'elevated' && shadows.md,
      variant === 'outlined' && { borderWidth: 1, borderColor: colors.border },
      style,
    ]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Card.tsx
git commit -m "feat: add Card component (elevated/outlined/flat, dark-mode shadows)"
```

---

## Task 14 : Créer `components/ui/Divider.tsx`

**Files:**
- Create: `components/ui/Divider.tsx`

- [ ] **Créer le fichier**

```typescript
import { View, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Spacing } from '@/constants/spacing'

interface DividerProps {
  marginVertical?: number
}

export function Divider({ marginVertical = Spacing.md }: DividerProps) {
  const colors = useColors()
  return <View style={[styles.line, { backgroundColor: colors.border, marginVertical }]} />
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/Divider.tsx
git commit -m "feat: add Divider component"
```

---

## Task 15 : Créer `components/ui/EmptyState.tsx`

**Files:**
- Create: `components/ui/EmptyState.tsx`

- [ ] **Créer le fichier**

```typescript
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Button } from './Button'

interface EmptyStateProps {
  title: string
  description?: string
  ctaLabel?: string
  onCta?: () => void
  ctaAccessibilityHint?: string
}

export function EmptyState({ title, description, ctaLabel, onCta, ctaAccessibilityHint }: EmptyStateProps) {
  const colors = useColors()

  return (
    <View style={styles.container} accessible accessibilityRole="none">
      <Text style={[Typography.sectionTitle, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      {description ? (
        <Text style={[Typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          {description}
        </Text>
      ) : null}
      {ctaLabel && onCta ? (
        <Button
          label={ctaLabel}
          onPress={onCta}
          variant="primary"
          accessibilityHint={ctaAccessibilityHint}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/EmptyState.tsx
git commit -m "feat: add EmptyState component (title, description, optional CTA)"
```

---

## Task 16 : Créer `components/ui/ErrorState.tsx`

**Files:**
- Create: `components/ui/ErrorState.tsx`

- [ ] **Créer le fichier**

```typescript
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Button } from './Button'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message = 'Une erreur est survenue.', onRetry }: ErrorStateProps) {
  const colors = useColors()

  return (
    <View style={styles.container} accessibilityRole="alert" accessible>
      <Text style={[Typography.body, { color: colors.danger, textAlign: 'center' }]}>
        {message}
      </Text>
      {onRetry ? (
        <Button
          label="Réessayer"
          onPress={onRetry}
          variant="outline"
          accessibilityHint="Relance la requête"
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Commit**

```bash
git add components/ui/ErrorState.tsx
git commit -m "feat: add ErrorState component (alert role, optional retry)"
```

---

## Task 17 : Mettre à jour `ScreenLoader.tsx`

**Files:**
- Modify: `components/ui/LoadingScreen.tsx`

Ajouter le mode inline (non full-screen), dark mode via tokens, accessibilité.

- [ ] **Lire le fichier existant** avant de le modifier.

- [ ] **Remplacer le contenu entier**

```typescript
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'

interface LoadingScreenProps {
  fullScreen?: boolean
  size?: 'small' | 'large'
}

export function LoadingScreen({ fullScreen = true, size = 'large' }: LoadingScreenProps) {
  const colors = useColors()

  return (
    <View
      style={[styles.container, fullScreen && styles.fullScreen]}
      accessible
      accessibilityLabel="Chargement en cours"
      accessibilityRole="progressbar"
    >
      <ActivityIndicator size={size} color={colors.primary} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  fullScreen: {
    flex: 1,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune erreur.

- [ ] **Vérifier que les imports existants de `LoadingScreen` fonctionnent toujours**

```bash
npx tsc --noEmit
```

Le composant est rétrocompatible (`fullScreen` default `true`).

- [ ] **Commit**

```bash
git add components/ui/LoadingScreen.tsx
git commit -m "fix: LoadingScreen — dark mode token, inline mode, a11y progressbar role"
```

---

## Vérification finale

- [ ] **TypeScript clean**

```bash
npx tsc --noEmit
```

Expected: 0 erreurs.

- [ ] **Vérification visuelle Expo**

Lancer `npx expo start` et vérifier :
- `PrimaryButton` : gradient brun → état disabled grisé
- `WizardHeader` : logo brun, bouton retour visible et large
- `Button` : toutes les variantes s'affichent (tester dans un écran de test temporaire)
- `Input` : focus bleu → erreur rouge
- Dark mode : passer le téléphone en dark et vérifier que tout bascule

- [ ] **Commit final**

```bash
git add -A
git commit -m "feat: design system Plan 1 complete — tokens + shared components"
```
