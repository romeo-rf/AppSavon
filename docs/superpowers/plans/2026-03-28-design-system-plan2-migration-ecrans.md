# Design System — Plan 2 : Migration de tous les écrans

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrer tous les écrans et composants de l'app pour utiliser exclusivement les tokens et composants du design system (Plan 1).

**Architecture:** Chaque fichier est migré indépendamment selon 5 règles fixes : (1) couleurs → `useColors()`, (2) fontFamily strings → `Fonts.*`, (3) padding/margin hardcodés → `Spacing.*`, (4) inputs/buttons locaux → composants partagés `Input`/`Button`/`Header`/`Chip`, (5) accessibilité complétée. Aucun comportement métier n'est modifié.

**Tech Stack:** React Native 0.81, Expo 54, TypeScript 5.9 — tokens disponibles : `constants/colors.ts` (`useColors()`), `constants/typography.ts` (`Fonts`, `Typography`), `constants/spacing.ts` (`Spacing`), `constants/shadows.ts` (`Shadows`, `DarkShadows`). Composants : `components/ui/Button`, `Input`, `Header`, `Chip`, `Card`, `Divider`, `EmptyState`, `ErrorState`, `LoadingScreen`.

**Vérification après chaque tâche :** `npx tsc --noEmit` — ignorer les erreurs pré-existantes dans `lib/__tests__/scoring.test.ts`.

---

## Fichiers modifiés

| Fichier | Priorité | Complexité |
|---|---|---|
| `components/ui/Toast.tsx` | 1 | Faible |
| `app/auth/login.tsx` | 1 | Faible |
| `app/auth/register.tsx` | 1 | Faible |
| `app/(tabs)/_layout.tsx` | 1 | Faible |
| `app/(tabs)/index.tsx` | 1 | Moyenne |
| `components/communaute/SavonCard.tsx` | 2 | Faible |
| `components/communaute/FiltresFeed.tsx` | 2 | Faible |
| `components/communaute/ProfilHeader.tsx` | 2 | Faible |
| `components/configurateur/WizardProgress.tsx` | 2 | Faible |
| `components/configurateur/steps/StepFormat.tsx` | 2 | Faible |
| `components/configurateur/steps/StepZone.tsx` | 2 | Faible |
| `components/configurateur/steps/StepPeau.tsx` | 2 | Moyenne |
| `components/configurateur/steps/StepProbleme.tsx` | 2 | Moyenne |
| `components/configurateur/steps/StepTexture.tsx` | 2 | Moyenne |
| `components/configurateur/steps/StepMousse.tsx` | 2 | Moyenne |
| `components/configurateur/steps/StepForme.tsx` | 2 | Faible |
| `components/commande/FormulaireAdresse.tsx` | 3 | Faible |
| `components/commande/RecapSavon.tsx` | 3 | Faible |
| `components/commande/ChoixTaille.tsx` | 3 | Faible |
| `components/commande/CartItem.tsx` | 3 | Haute |
| `app/(tabs)/profil.tsx` | 3 | Haute |
| `app/(tabs)/commander.tsx` | 3 | Haute |
| `app/(tabs)/creer.tsx` | 3 | Haute |
| `app/savon/[id].tsx` | 3 | Haute |
| `components/flacon/Flacon.tsx` | 3 | Haute |

---

## Task 1 : Toast.tsx — tokeniser couleurs

**Files:** Modify `components/ui/Toast.tsx`

- [ ] **Lire le fichier**

```bash
# Vérifier le contenu actuel
```

- [ ] **Remplacer le contenu entier**

```typescript
import { useEffect, useRef } from 'react'
import { Animated, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props {
  message: string
  visible: boolean
}

export function Toast({ message, visible }: Props) {
  const colors = useColors()
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2000),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start()
    }
  }, [visible, message])

  return (
    <Animated.View
      style={[styles.toast, { opacity, backgroundColor: colors.text }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={[styles.text, { color: colors.background }]}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 90,
    left: Spacing.lg,
    right: Spacing.lg,
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    zIndex: 999,
  },
  text: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune nouvelle erreur.

- [ ] **Commit**

```bash
git add components/ui/Toast.tsx
git commit -m "fix: tokenise Toast colors and spacing"
```

---

## Task 2 : app/auth/login.tsx — migrer vers Input + tokens

**Files:** Modify `app/auth/login.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { Input } from '@/components/ui/Input'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const colors = useColors()

  const handleLogin = async () => {
    if (!email || !password) { setError('Remplissez tous les champs'); return }
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { setError(error.message); return }
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo section */}
        <View style={styles.logoSection}>
          <View style={[styles.logoCircle, { backgroundColor: colors.accent }]}>
            <Ionicons name="hand-left-outline" size={28} color={colors.primary} />
          </View>
          <Text style={[Typography.logo, { color: colors.primary }]}>Mon Beau Savon</Text>
          <Text style={[Typography.metaCaps, { color: colors.textTertiary, opacity: 0.7 }]}>
            L'ATELIER DE COSMÉTIQUE
          </Text>
        </View>

        {/* Form section */}
        <View style={styles.formSection}>
          <Text style={[Typography.cardTitle, { color: colors.text, textAlign: 'center', marginBottom: Spacing.xl }]}>
            Bienvenue à l'atelier
          </Text>

          {/* Error banner */}
          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: `${colors.danger}18` }]} accessibilityRole="alert">
              <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
              <Text style={[Typography.bodySm, { color: colors.danger, flex: 1 }]}>{error}</Text>
            </View>
          ) : null}

          {/* Email field */}
          <Input
            label="Adresse email"
            value={email}
            onChangeText={setEmail}
            type="email"
            accessibilityLabel="Adresse email"
          />

          {/* Password field */}
          <View style={styles.passwordWrapper}>
            <View style={styles.passwordLabelRow}>
              <Text style={[Typography.bodySm, { color: colors.textTertiary }]}>Mot de passe</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mot de passe oublié">
                <Text style={[Typography.labelCaps, { color: colors.textTertiary, fontSize: 10 }]}>OUBLIÉ ?</Text>
              </TouchableOpacity>
            </View>
            <Input
              label=""
              value={password}
              onChangeText={setPassword}
              type="password"
              accessibilityLabel="Mot de passe"
            />
          </View>
        </View>

        {/* Bottom actions */}
        <View style={[styles.actions, { paddingTop: Spacing.xxl }]}>
          <PrimaryButton
            label={loading ? 'Connexion...' : 'Se connecter'}
            onPress={handleLogin}
            disabled={loading}
            loading={loading}
            showArrow={!loading}
          />

          <View style={styles.registerRow}>
            <Text style={[Typography.labelCaps, { color: colors.textTertiary, opacity: 0.6, fontSize: 10 }]}>
              PAS ENCORE DE COMPTE ?
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/auth/register')}
              accessibilityRole="link"
              accessibilityLabel="Créer un compte"
            >
              <Text style={[Typography.bodySm, { color: colors.textTertiary, textDecorationLine: 'underline', fontFamily: Fonts.bodySemiBold }]}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl2,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: 64,
    gap: Spacing.xs,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  formSection: {
    flex: 1,
    gap: Spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: 8,
    paddingHorizontal: Spacing.sm2,
    paddingVertical: 10,
    marginBottom: Spacing.md,
  },
  passwordWrapper: {
    gap: Spacing.xs,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actions: {
    gap: Spacing.lg,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

Expected: aucune nouvelle erreur.

- [ ] **Commit**

```bash
git add app/auth/login.tsx
git commit -m "feat: migrate login screen to design system tokens + Input component"
```

---

## Task 3 : app/auth/register.tsx — migrer vers Input + tokens

**Files:** Modify `app/auth/register.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { Input } from '@/components/ui/Input'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export default function RegisterScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const colors = useColors()

  const handleRegister = async () => {
    if (!email || !password || !username) { setError('Remplissez tous les champs'); return }
    if (password.length < 6) { setError('Mot de passe trop court (6 caractères min)'); return }
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { username } } })
    setLoading(false)
    if (error) { setError(error.message); return }
    router.push('/auth/onboarding-allergies')
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo section */}
        <View style={styles.logoSection}>
          <View style={[styles.logoCircle, { backgroundColor: colors.accent }]}>
            <Ionicons name="hand-left-outline" size={28} color={colors.primary} />
          </View>
          <Text style={[Typography.logo, { color: colors.primary }]}>Mon Beau Savon</Text>
          <Text style={[Typography.metaCaps, { color: colors.textTertiary, opacity: 0.7 }]}>
            L'ATELIER DE COSMÉTIQUE
          </Text>
        </View>

        {/* Form section */}
        <View style={styles.formSection}>
          <Text style={[Typography.cardTitle, { color: colors.text, textAlign: 'center', marginBottom: Spacing.xl }]}>
            Créer votre compte
          </Text>

          {/* Error banner */}
          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: `${colors.danger}18` }]} accessibilityRole="alert">
              <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
              <Text style={[Typography.bodySm, { color: colors.danger, flex: 1 }]}>{error}</Text>
            </View>
          ) : null}

          <Input
            label="Nom d'utilisateur"
            value={username}
            onChangeText={setUsername}
            type="text"
            accessibilityLabel="Nom d'utilisateur"
          />

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            type="email"
            accessibilityLabel="Adresse email"
          />

          <Input
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            type="password"
            accessibilityLabel="Mot de passe"
            accessibilityHint="6 caractères minimum"
          />
          <Text style={[Typography.bodySm, { color: colors.textTertiary, paddingLeft: Spacing.md }]}>
            6 caractères minimum
          </Text>
        </View>

        {/* Bottom actions */}
        <View style={[styles.actions, { paddingTop: Spacing.xxl }]}>
          <PrimaryButton
            label={loading ? 'Création...' : 'Créer mon compte'}
            onPress={handleRegister}
            disabled={loading}
            loading={loading}
            showArrow={!loading}
          />

          <View style={styles.loginRow}>
            <Text style={[Typography.labelCaps, { color: colors.textTertiary, opacity: 0.6, fontSize: 10 }]}>
              DÉJÀ UN COMPTE ?
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              accessibilityRole="link"
              accessibilityLabel="Se connecter"
            >
              <Text style={[Typography.bodySm, { color: colors.textTertiary, textDecorationLine: 'underline', fontFamily: Fonts.bodySemiBold }]}>
                Se connecter
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl2,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: 64,
    gap: Spacing.xs,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  formSection: {
    flex: 1,
    gap: Spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: 8,
    paddingHorizontal: Spacing.sm2,
    paddingVertical: 10,
    marginBottom: Spacing.md,
  },
  actions: {
    gap: Spacing.lg,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add app/auth/register.tsx
git commit -m "feat: migrate register screen to design system tokens + Input component"
```

---

## Task 4 : app/(tabs)/_layout.tsx — tokeniser la tab bar

**Files:** Modify `app/(tabs)/_layout.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Platform } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'

export default function TabLayout() {
  const colors = useColors()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          ...Typography.tabLabel,
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 84 : 64,
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 24,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
        },
        tabBarItemStyle: {
          paddingTop: 4,
          borderRadius: 16,
        },
        tabBarActiveBackgroundColor: `${colors.primary}14`,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} accessibilityLabel="Accueil" />,
        }}
      />
      <Tabs.Screen
        name="creer"
        options={{
          title: 'Créer',
          tabBarIcon: ({ color, size }) => <Ionicons name="flask" size={size} color={color} accessibilityLabel="Créer un savon" />,
        }}
      />
      <Tabs.Screen
        name="commander"
        options={{
          title: 'Commander',
          tabBarIcon: ({ color, size }) => <Ionicons name="cart" size={size} color={color} accessibilityLabel="Commander" />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} accessibilityLabel="Mon profil" />,
        }}
      />
    </Tabs>
  )
}
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add "app/(tabs)/_layout.tsx"
git commit -m "fix: tokenise tab bar colors and typography"
```

---

## Task 5 : app/(tabs)/index.tsx — corriger les hardcodes restants

**Files:** Modify `app/(tabs)/index.tsx`

Le fichier utilise déjà `useColors()` et `Fonts`. Corrections ciblées :

- [ ] **Ajouter `Typography` et `Spacing` aux imports**

Remplacer la ligne :
```typescript
import { Fonts } from '@/constants/typography'
```
par :
```typescript
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
```

- [ ] **Corriger le style `headerTitle`** (ligne ~319)

Remplacer :
```typescript
  headerTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#6c2f00',
    letterSpacing: -1,
  },
```
par :
```typescript
  headerTitle: {
    ...Typography.appHeader,
    color: '#6c2f00', // remplacé dynamiquement via colors.primary dans le JSX
  },
```

Et dans le JSX, mettre à jour le Text du headerTitle pour utiliser `colors.primary` :
```tsx
<Text style={[Typography.appHeader, { color: colors.primary }]}>Mon Beau Savon</Text>
```

- [ ] **Corriger le style `searchInput`** (ligne ~347)

Remplacer :
```typescript
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#1a1c1b',
    padding: 0,
  },
```
par :
```typescript
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: '#1a1c1b', // remplacé via { color: colors.text } dans le JSX
    padding: 0,
  },
```

Et dans le JSX TextInput, ajouter `style={[Typography.body, { color: colors.text, padding: 0, flex: 1 }]}`.

- [ ] **Corriger la `ctaCard`** (ligne ~379)

Remplacer `backgroundColor: '#6c2f00'` par dynamique : ajouter `backgroundColor: colors.primary` dans le JSX inline style.

Remplacer dans le JSX :
```tsx
<TouchableOpacity
  style={styles.ctaCard}
```
par :
```tsx
<TouchableOpacity
  style={[styles.ctaCard, { backgroundColor: colors.primary }]}
```

- [ ] **Corriger les fonts dans `ctaCard` styles**

Remplacer :
```typescript
  ctaLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 10,
    ...
  },
  ctaTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 24,
    ...
  },
```
par :
```typescript
  ctaLabel: {
    ...Typography.meta,
    ...
  },
  ctaTitle: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 24,
    ...
  },
```

- [ ] **Corriger `sectionTitle` et `emptyText`**

Remplacer :
```typescript
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
  },
  emptyText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
  },
  emptyHint: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    marginTop: 8,
  },
```
par :
```typescript
  sectionTitle: {
    ...Typography.sectionTitle,
  },
  emptyText: {
    ...Typography.cardTitle,
  },
  emptyHint: {
    ...Typography.body,
    marginTop: 8,
  },
```

- [ ] **Remplacer les pills quick filter par le composant Chip**

Ajouter l'import :
```typescript
import { Chip } from '@/components/ui/Chip'
```

Remplacer les `TouchableOpacity` des quick filter pills :
```tsx
{QUICK_FILTERS.map((f) => (
  <Chip
    key={f.value}
    label={f.label}
    selected={activeQuickFilter === f.value}
    onPress={() => handleQuickFilter(f.value)}
    accessibilityLabel={`Filtre ${f.label}`}
  />
))}
```

- [ ] **Remplacer l'empty state par le composant EmptyState**

Ajouter l'import :
```typescript
import { EmptyState } from '@/components/ui/EmptyState'
```

Remplacer :
```tsx
{!loading && soaps.length === 0 && (
  <View style={styles.empty}>
    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
      Aucun savon trouvé
    </Text>
    <Text style={[styles.emptyHint, { color: colors.textTertiary }]}>
      Soyez le premier à publier !
    </Text>
  </View>
)}
```
par :
```tsx
{!loading && soaps.length === 0 && (
  <EmptyState
    title="Aucun savon trouvé"
    description="Soyez le premier à publier !"
  />
)}
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add "app/(tabs)/index.tsx"
git commit -m "fix: tokenise feed screen hardcodes, use Chip and EmptyState components"
```

---

## Task 6 : components/communaute/SavonCard.tsx

**Files:** Modify `components/communaute/SavonCard.tsx`

- [ ] **Ajouter les imports**

```typescript
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
```

- [ ] **Ajouter `const colors = useColors()` dans le composant `SavonCard`**

- [ ] **Remplacer les styles hardcodés dans StyleSheet.create**

Remplacer :
```typescript
  card: {
    width: 200,
    height: 285.5,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#1a1c1b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 2,
  },
```
par (style dynamique) — retirer `backgroundColor` du StyleSheet et l'appliquer inline :
```typescript
  card: {
    width: 200,
    height: 285.5,
    borderRadius: 12,
    overflow: 'hidden',
    ...Shadows.sm,
  },
```

Et dans le JSX :
```tsx
<TouchableOpacity
  style={[styles.card, { backgroundColor: colors.surface }]}
```

- [ ] **Tokeniser les styles de texte**

Remplacer :
```typescript
  name: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#1a1c1b',
    lineHeight: 20,
  },
  username: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 10,
    color: '#615e58',
  },
  statText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: '#54433a',
  },
```
par :
```typescript
  name: {
    ...Typography.cardTitleSm,
  },
  username: {
    ...Typography.meta,
  },
  statText: {
    ...Typography.stats,
  },
```

Et dans le JSX, appliquer les couleurs inline :
```tsx
<Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{soap.name}</Text>
<Text style={[styles.username, { color: colors.textSecondary }]}>@{soap.profiles?.username ?? '...'}</Text>
<Text style={[styles.statText, { color: colors.textSecondary }]}>{soap.like_count ?? 0}</Text>
<Text style={[styles.statText, { color: colors.textSecondary }]}>{soap.fork_count}</Text>
```

Et les icônes :
```tsx
<Ionicons name="heart" size={11} color={colors.textSecondary} />
<Ionicons name="git-branch-outline" size={11} color={colors.textSecondary} />
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/communaute/SavonCard.tsx
git commit -m "fix: tokenise SavonCard colors, fonts, shadows"
```

---

## Task 7 : components/communaute/FiltresFeed.tsx — Chip + tokens

**Files:** Modify `components/communaute/FiltresFeed.tsx`

Le fichier utilise déjà `useColors()` et `Fonts`. Corrections ciblées :

- [ ] **Remplacer l'import et ajouter Chip**

```typescript
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Chip } from '@/components/ui/Chip'
```

- [ ] **Remplacer les TouchableOpacity chips dans FilterRow par Chip**

Remplacer dans la fonction `FilterRow` :
```tsx
{options.map(o => {
  const isActive = selected === o.value
  return (
    <TouchableOpacity
      key={o.value}
      style={[styles.chip, { backgroundColor: isActive ? colors.filterPillActive : colors.filterPillInactive }]}
      onPress={() => onSelect(o.value)}
      accessibilityRole="button"
      accessibilityLabel={`Filtrer par ${o.label}`}
    >
      <Text style={[styles.chipText, { color: isActive ? '#ffffff' : colors.filterPillTextInactive, fontFamily: isActive ? Fonts.bodyBold : Fonts.bodyMedium }]}>
        {o.label}
      </Text>
    </TouchableOpacity>
  )
})}
```
par :
```tsx
{options.map(o => (
  <Chip
    key={o.value}
    label={o.label}
    selected={selected === o.value}
    onPress={() => onSelect(o.value)}
    accessibilityLabel={`Filtrer par ${o.label}`}
  />
))}
```

- [ ] **Tokeniser le style `filterLabel`**

Remplacer :
```typescript
  filterLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
```
par :
```typescript
  filterLabel: {
    ...Typography.labelCaps,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    fontSize: 11,
  },
```

- [ ] **Supprimer les styles chip/chipText inutilisés** (maintenant gérés par le composant Chip)

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/communaute/FiltresFeed.tsx
git commit -m "fix: replace inline chips with Chip component in FiltresFeed"
```

---

## Task 8 : components/communaute/ProfilHeader.tsx — corriger hardcodes restants

**Files:** Modify `components/communaute/ProfilHeader.tsx`

Le fichier utilise déjà `useColors()` et `Fonts`. Une correction ciblée :

- [ ] **Lire le fichier pour identifier les hardcodes restants**

- [ ] **Corriger `backgroundColor: '#e7e2da'` de l'avatar**

Remplacer dans le JSX :
```tsx
<View style={[styles.avatar, { backgroundColor: '#e7e2da' }]} ...>
```
par :
```tsx
<View style={[styles.avatar, { backgroundColor: colors.filterPillInactive }]} ...>
```

- [ ] **Ajouter `Spacing` import et remplacer les paddings numériques**

Ajouter `import { Spacing } from '@/constants/spacing'`

Dans `StyleSheet.create`, remplacer les valeurs numériques :
```typescript
  container: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 }
  // → paddingHorizontal: Spacing.md2, paddingTop: Spacing.md2, paddingBottom: Spacing.md

  topRow: { marginBottom: 16 }
  // → marginBottom: Spacing.md

  avatar: { width: 64, height: 64, borderRadius: 32 }
  // → dimensions restent en valeurs absolutes (pas de token pour ces tailles fixes)

  settingsBtn: { paddingVertical: 8, paddingHorizontal: 16 }
  // → paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md

  statsRow: { marginTop: 20, paddingTop: 16, marginBottom: 16 }
  // → marginTop: Spacing.md2, paddingTop: Spacing.md, marginBottom: Spacing.md

  signOutBtn: { paddingVertical: 12 }
  // → paddingVertical: Spacing.sm2
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/communaute/ProfilHeader.tsx
git commit -m "fix: tokenise ProfilHeader remaining hardcoded colors and spacing"
```

---

## Task 9 : components/configurateur/WizardProgress.tsx

**Files:** Modify `components/configurateur/WizardProgress.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props {
  step: number
  totalSteps: number
  label?: string
}

export function WizardProgress({ step, totalSteps, label }: Props) {
  const colors = useColors()
  const pct = (step / totalSteps) * 100
  const stepLabel = label ?? `ÉTAPE ${String(step).padStart(2, '0')}`

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[Typography.labelCaps, { color: colors.textSecondary }]}>{stepLabel}</Text>
        <Text style={[Typography.labelCounter, { color: colors.textTertiary }]}>{step} / {totalSteps}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  track: {
    height: 2,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  fill: {
    height: 2,
    borderRadius: 9999,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/configurateur/WizardProgress.tsx
git commit -m "fix: tokenise WizardProgress colors and spacing"
```

---

## Task 10 : components/configurateur/steps/StepFormat.tsx

**Files:** Modify `components/configurateur/steps/StepFormat.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
import type { SoapFormat } from '@/types'

interface Props {
  onSelect: (format: SoapFormat) => void
  selected?: SoapFormat
}

const LIQUID_IMAGE = require('../../../assets/images/savon-liquide.png')
const SOLID_IMAGE = require('../../../assets/images/savon-solide.png')

const OPTIONS: { value: SoapFormat; label: string; image: any }[] = [
  { value: 'liquide', label: 'Liquide', image: LIQUID_IMAGE },
  { value: 'solide', label: 'Solide', image: SOLID_IMAGE },
]

export function StepFormat({ onSelect, selected }: Props) {
  const colors = useColors()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.row}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { backgroundColor: colors.surface },
                isSelected && { borderWidth: 2, borderColor: colors.primary },
                Shadows.md,
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
              accessibilityState={{ selected: isSelected }}
            >
              <Image source={opt.image} style={styles.image} resizeMode="cover" />

              {isSelected && (
                <View style={[styles.checkmark, { backgroundColor: colors.surface }]}>
                  <Ionicons name="checkmark-circle" size={25} color={colors.primary} />
                </View>
              )}

              <View style={styles.labelContainer}>
                <Text style={[Typography.cardTitle, { color: colors.text }]}>{opt.label}</Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 204,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    borderRadius: 12,
  },
  labelContainer: {
    paddingVertical: Spacing.md2,
    paddingHorizontal: Spacing.md2,
    alignItems: 'center',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/configurateur/steps/StepFormat.tsx
git commit -m "fix: tokenise StepFormat colors, fonts, shadows"
```

---

## Task 11 : components/configurateur/steps/StepZone.tsx

**Files:** Modify `components/configurateur/steps/StepZone.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { BodyZone } from '@/types'

interface Props {
  onSelect: (zone: BodyZone) => void
  selected?: BodyZone
}

const { width } = Dimensions.get('window')
const CARD_SIZE = (width - Spacing.lg * 2 - Spacing.md2) / 2

const IMAGES: Record<BodyZone, any> = {
  visage: require('../../../assets/images/zone-visage.png'),
  corps: require('../../../assets/images/zone-corps.png'),
  mains: require('../../../assets/images/zone-mains.png'),
  cheveux: require('../../../assets/images/zone-cheveux.png'),
}

const OPTIONS: { value: BodyZone; label: string }[] = [
  { value: 'visage', label: 'Visage' },
  { value: 'corps', label: 'Corps' },
  { value: 'mains', label: 'Mains' },
  { value: 'cheveux', label: 'Cheveux' },
]

export function StepZone({ onSelect, selected }: Props) {
  const colors = useColors()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[Typography.wizardTitle, { color: colors.primary, textAlign: 'center', marginBottom: Spacing.lg }]}>
        Zone du savon
      </Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { width: CARD_SIZE, height: CARD_SIZE * 1.25 },
                isSelected && { borderWidth: 2, borderColor: colors.primary },
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
              accessibilityState={{ selected: isSelected }}
            >
              <Image source={IMAGES[opt.value]} style={StyleSheet.absoluteFillObject} resizeMode="cover" />

              <LinearGradient
                colors={[`${colors.primary}00`, `${colors.primary}99`]}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />

              <Text style={[Typography.cardTitle, styles.zoneLabel]}>
                {opt.label}
              </Text>

              {isSelected && (
                <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                  <Ionicons name="checkmark-circle" size={25} color={colors.buttonPrimaryText} />
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md2,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  zoneLabel: {
    color: '#ffffff',
    position: 'absolute',
    left: Spacing.md,
    bottom: 15,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/configurateur/steps/StepZone.tsx
git commit -m "fix: tokenise StepZone colors, fonts, spacing"
```

---

## Tasks 12-16 : Wizard Steps restants (StepPeau, StepProbleme, StepTexture, StepMousse, StepForme)

Pour chaque step, appliquer le même pattern que Tasks 10-11 :

**Files à modifier :**
- `components/configurateur/steps/StepPeau.tsx`
- `components/configurateur/steps/StepProbleme.tsx`
- `components/configurateur/steps/StepTexture.tsx`
- `components/configurateur/steps/StepMousse.tsx`
- `components/configurateur/steps/StepForme.tsx`

Pour chaque fichier :

- [ ] **Lire le fichier**

- [ ] **Appliquer le pattern de migration :**

1. Ajouter les imports :
```typescript
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
```

2. Ajouter `const colors = useColors()` dans le composant

3. Remplacer **toutes** les chaînes `fontFamily` hardcodées par `Fonts.*` :
   - `'PlusJakartaSans_700Bold'` → `Fonts.heading`
   - `'PlusJakartaSans_600SemiBold'` → `Fonts.headingSemiBold`
   - `'PlusJakartaSans_800ExtraBold'` → `Fonts.headingExtraBold`
   - `'Manrope_500Medium'` → `Fonts.bodyMedium`
   - `'Manrope_700Bold'` → `Fonts.bodyBold`
   - `'Manrope_600SemiBold'` → `Fonts.bodySemiBold`
   - `'Inter_600SemiBold'` → `Fonts.labelSemiBold`

4. Remplacer **toutes** les couleurs hardcodées par tokens :
   - `'#6c2f00'` ou `'#8b4513'` → `colors.primary`
   - `'#fafaf8'` → `colors.background`
   - `'#ffffff'` → `colors.surface` (surfaces) ou `colors.buttonPrimaryText` (texte sur fond coloré)
   - `'#1a1c1b'` → `colors.text`
   - `'#54433a'` → `colors.textSecondary`
   - `'#877369'` → `colors.textTertiary`
   - `'#e8e8e6'` → `colors.border`
   - `'#e7e2da'` ou `'#F5ECD0'` → `colors.filterPillInactive`
   - `'rgba(108,47,0,*)'` → utiliser `colors.primary` avec opacity inline

5. Remplacer les paddings hardcodés par `Spacing.*` :
   - `24` → `Spacing.lg`
   - `16` → `Spacing.md`
   - `8` → `Spacing.sm`
   - `12` → `Spacing.sm2`
   - `20` → `Spacing.md2`
   - `32` → `Spacing.xl`

6. Remplacer les ombres inline par `Shadows.sm` ou `Shadows.md`

7. Ajouter `accessibilityState={{ selected: isSelected }}` sur les TouchableOpacity sélectionnables

- [ ] **Vérifier TypeScript après chaque fichier**

```bash
npx tsc --noEmit
```

- [ ] **Commit groupé**

```bash
git add components/configurateur/steps/StepPeau.tsx components/configurateur/steps/StepProbleme.tsx components/configurateur/steps/StepTexture.tsx components/configurateur/steps/StepMousse.tsx components/configurateur/steps/StepForme.tsx
git commit -m "fix: tokenise wizard steps (StepPeau, StepProbleme, StepTexture, StepMousse, StepForme)"
```

---

## Task 17 : components/commande/FormulaireAdresse.tsx — Input component

**Files:** Modify `components/commande/FormulaireAdresse.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View } from 'react-native'
import { Input } from '@/components/ui/Input'
import { Spacing } from '@/constants/spacing'

interface Address { firstname: string; lastname: string; street: string; zip: string; city: string }
interface Props { address: Address; onChange: (a: Address) => void }

const FIELDS: { key: keyof Address; label: string; placeholder: string; type?: 'text' | 'number' }[] = [
  { key: 'firstname', label: 'Prénom', placeholder: 'Jean' },
  { key: 'lastname', label: 'Nom', placeholder: 'Dupont' },
  { key: 'street', label: 'Adresse', placeholder: '12 rue de la Paix' },
  { key: 'zip', label: 'Code postal', placeholder: '75001', type: 'number' },
  { key: 'city', label: 'Ville', placeholder: 'Paris' },
]

export function FormulaireAdresse({ address, onChange }: Props) {
  return (
    <View style={{ gap: Spacing.sm }}>
      {FIELDS.map(f => (
        <Input
          key={f.key}
          label={f.label}
          value={address[f.key]}
          onChangeText={v => onChange({ ...address, [f.key]: v })}
          placeholder={f.placeholder}
          type={f.type ?? 'text'}
          accessibilityLabel={f.label}
        />
      ))}
    </View>
  )
}
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/commande/FormulaireAdresse.tsx
git commit -m "feat: replace FormulaireAdresse TextInputs with Input component"
```

---

## Task 18 : components/commande/RecapSavon.tsx

**Files:** Modify `components/commande/RecapSavon.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
import type { Soap } from '@/types'

interface Props { soap: Soap }

export function RecapSavon({ soap }: Props) {
  const colors = useColors()

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }, Shadows.sm]} accessibilityLabel={`Récapitulatif du savon ${soap.name}`}>
      <View style={[styles.preview, { backgroundColor: soap.color ?? colors.accent }]} />
      <View style={styles.info}>
        <Text style={[Typography.cardTitle, { color: colors.text }]}>{soap.name}</Text>
        <Text style={[Typography.body, { color: colors.textSecondary, marginTop: Spacing.xs }]}>
          {soap.format} · {soap.body_zone}
        </Text>
        <Text style={[Typography.bodySm, { color: colors.textTertiary, marginTop: 2 }]}>
          {soap.ingredients.length} ingrédient{soap.ingredients.length > 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  preview: {
    width: 60,
    height: 70,
    borderRadius: 8,
    marginRight: Spacing.md,
  },
  info: { flex: 1, justifyContent: 'center' },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/commande/RecapSavon.tsx
git commit -m "fix: tokenise RecapSavon colors, fonts, shadows"
```

---

## Task 19 : components/commande/ChoixTaille.tsx — tokens + Chip

**Files:** Modify `components/commande/ChoixTaille.tsx`

- [ ] **Remplacer le contenu entier**

```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { SoapSize } from '@/types'

interface Props { size: SoapSize; onSelect: (s: SoapSize) => void }

const SIZES: { value: SoapSize; label: string; desc: string; price: number }[] = [
  { value: 'S', label: 'S', desc: '100g', price: 8 },
  { value: 'M', label: 'M', desc: '200g', price: 12 },
  { value: 'L', label: 'L', desc: '400g', price: 16 },
]

export function ChoixTaille({ size, onSelect }: Props) {
  const colors = useColors()

  return (
    <View>
      <Text style={[Typography.cardTitleSm, { color: colors.text, marginBottom: Spacing.sm2 }]}>
        Choisissez la taille
      </Text>
      <View style={styles.row}>
        {SIZES.map(s => {
          const isActive = size === s.value
          return (
            <TouchableOpacity
              key={s.value}
              style={[
                styles.pill,
                { backgroundColor: isActive ? colors.primary : colors.filterPillInactive },
              ]}
              onPress={() => onSelect(s.value)}
              accessibilityRole="button"
              accessibilityLabel={`Taille ${s.label}, ${s.desc}, ${s.price} euros`}
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[Typography.cardTitle, { color: isActive ? colors.buttonPrimaryText : colors.filterPillTextInactive }]}>
                {s.label}
              </Text>
              <Text style={[Typography.meta, { color: isActive ? colors.buttonPrimaryText : colors.textTertiary }]}>
                {s.desc}
              </Text>
              <Text style={[Typography.bodySm, { color: isActive ? colors.buttonPrimaryText : colors.filterPillTextInactive, marginTop: 2, fontFamily: 'Manrope_700Bold' }]}>
                {s.price} €
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm2 },
  pill: {
    flex: 1,
    borderRadius: 9999,
    paddingHorizontal: Spacing.md2,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 44,
  },
})
```

- [ ] **Vérifier TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Commit**

```bash
git add components/commande/ChoixTaille.tsx
git commit -m "fix: tokenise ChoixTaille colors and fonts"
```

---

## Tasks 20-25 : Écrans complexes (CartItem, profil, commander, creer, savon/[id], Flacon)

Pour chaque fichier complexe, appliquer le même pattern de migration que les tâches précédentes.

**Pour chaque tâche :**

- [ ] **Lire le fichier complet**

```bash
# L'agent doit lire le fichier avant de le modifier
```

- [ ] **Appliquer le pattern de migration :**

**Imports à ajouter (si manquants) :**
```typescript
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows, DarkShadows } from '@/constants/shadows'
import { useColorScheme } from 'react-native'
```

**Substitutions couleurs (rechercher et remplacer) :**
| Valeur hardcodée | Remplacer par |
|---|---|
| `'#6c2f00'` | `colors.primary` |
| `'#8b4513'` | `colors.primary` |
| `'#D4956A'` | `colors.primary` (dark mode géré par useColors) |
| `'#fafaf8'` | `colors.background` |
| `'#ffffff'` | `colors.surface` (fond) ou `colors.buttonPrimaryText` (texte sur fond coloré) |
| `'#1a1c1b'` ou `'#1c1917'` | `colors.text` |
| `'#54433a'` | `colors.textSecondary` |
| `'#877369'` | `colors.textTertiary` |
| `'#e8e8e6'` | `colors.border` |
| `'#e7e2da'` | `colors.filterPillInactive` |
| `'#F5ECD0'` | `colors.accent` |
| `'#FDF5EE'` | `colors.primaryLight` |
| `'#C0392B'` ou `'#E74C3C'` | `colors.danger` |
| `rgba(108,47,0,*)` | utiliser `colors.primary` avec `opacity` inline |

**Substitutions fontFamily (rechercher et remplacer) :**
| Valeur hardcodée | Remplacer par |
|---|---|
| `'PlusJakartaSans_700Bold'` | `Fonts.heading` |
| `'PlusJakartaSans_600SemiBold'` | `Fonts.headingSemiBold` |
| `'PlusJakartaSans_800ExtraBold'` | `Fonts.headingExtraBold` |
| `'Manrope_500Medium'` | `Fonts.bodyMedium` |
| `'Manrope_700Bold'` | `Fonts.bodyBold` |
| `'Manrope_600SemiBold'` | `Fonts.bodySemiBold` |
| `'Manrope_400Regular'` | `Fonts.bodyRegular` |
| `'Inter_600SemiBold'` | `Fonts.labelSemiBold` |
| `'Inter_500Medium'` | `Fonts.labelMedium` |

**Substitutions spacing :**
| Valeur | Remplacer par |
|---|---|
| `4` (padding/margin) | `Spacing.xs` |
| `8` | `Spacing.sm` |
| `12` | `Spacing.sm2` |
| `16` | `Spacing.md` |
| `20` | `Spacing.md2` |
| `24` | `Spacing.lg` |
| `32` | `Spacing.xl` |
| `40` | `Spacing.xl2` |
| `48` | `Spacing.xxl` |

**Ombres hardcodées → tokens :**
```typescript
// Remplacer les inline shadows :
// shadowOpacity: 0.04-0.06 → Shadows.sm
// shadowOpacity: 0.06-0.1  → Shadows.md
// shadowOpacity: 0.1+      → Shadows.lg
```

**Composants à utiliser :**
- `TextInput` standalone → `<Input>` si c'est un champ de formulaire
- `TouchableOpacity` avec style bouton → `<Button variant="outline">` ou `<Button variant="secondary">`
- Header local → `<Header>` si applicable
- Empty state inline → `<EmptyState>`
- Loading state inline → `<LoadingScreen fullScreen={false}>`
- Error state inline → `<ErrorState>`

**Accessibilité à vérifier :**
- Tout `TouchableOpacity` interactif : `accessibilityRole="button"` + `accessibilityLabel`
- Tout élément sélectionnable : `accessibilityState={{ selected: isSelected }}`
- Tout champ : `accessibilityLabel` sur le `TextInput`
- Touch targets : `minHeight: 44` ou `hitSlop`

### Task 20 : components/commande/CartItem.tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet (couleurs, fonts, spacing, ombres, accessibilité)
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add components/commande/CartItem.tsx && git commit -m "fix: tokenise CartItem (colors, fonts, spacing, a11y)"`

### Task 21 : app/(tabs)/profil.tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet
- [ ] Si des états vides/erreurs inline existent, remplacer par `EmptyState` / `ErrorState`
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add "app/(tabs)/profil.tsx" && git commit -m "fix: tokenise profil screen (colors, fonts, spacing, a11y)"`

### Task 22 : app/(tabs)/commander.tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet
- [ ] Attention : le stepper (étapes de checkout) utilise des gradients — remplacer `'rgba(108,47,0,...)'` par `colors.primary` avec opacity
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add "app/(tabs)/commander.tsx" && git commit -m "fix: tokenise commander screen (colors, fonts, spacing, a11y)"`

### Task 23 : app/(tabs)/creer.tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet
- [ ] Les chips de composition : remplacer par `<Chip>` si applicable
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add "app/(tabs)/creer.tsx" && git commit -m "fix: tokenise creer screen (colors, fonts, spacing, chips)"`

### Task 24 : app/savon/[id].tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet
- [ ] Header transparent (image hero) : utiliser `<Header transparent>` si applicable
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add "app/savon/[id].tsx" && git commit -m "fix: tokenise savon detail screen (colors, fonts, spacing)"`

### Task 25 : components/flacon/Flacon.tsx

- [ ] Lire le fichier
- [ ] Appliquer le pattern de migration complet
- [ ] Vérifier TypeScript : `npx tsc --noEmit`
- [ ] Commit : `git add components/flacon/Flacon.tsx && git commit -m "fix: tokenise Flacon component (colors, fonts, spacing)"`

---

## Task 26 : Vérification TypeScript globale

**Files:** Aucun — vérification uniquement

- [ ] **Lancer TypeScript sur tout le projet**

```bash
npx tsc --noEmit
```

Expected : seules les erreurs pré-existantes dans `lib/__tests__/scoring.test.ts` apparaissent. Zéro nouvelle erreur.

- [ ] **Vérifier qu'aucun hardcode ne subsiste**

```bash
grep -r "'PlusJakartaSans_" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'Manrope_" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'Inter_" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'#6c2f00'" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'#8b4513'" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'#fafaf8'" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
grep -r "'#1a1c1b'" app/ components/ --include="*.tsx" | grep -v "node_modules" | grep -v ".worktrees"
```

Expected : 0 résultat (ou seulement dans des commentaires).

- [ ] **Commit final**

```bash
git add -A
git commit -m "feat: design system Plan 2 complete — full screen migration"
```
