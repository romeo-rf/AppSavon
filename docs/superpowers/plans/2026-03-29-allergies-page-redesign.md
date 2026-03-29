# Allergies Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Réécrire la page allergies pour utiliser le design system complet, afficher les noms français des allergènes, et gérer deux modes (onboarding / settings).

**Architecture:** Un seul fichier `app/auth/onboarding-allergies.tsx` lit le paramètre `from` via `useLocalSearchParams()` pour conditionner le header et l'action CTA. `app/parametres.tsx` est mis à jour pour passer `?from=settings`. Les allergènes sont affichés via le composant `Chip` existant dans un layout flexbox wrap.

**Tech Stack:** Expo Router, React Native, `useColors` / `Typography` / `Spacing` (design system), `Chip`, `PrimaryButton`, `useSafeAreaInsets`, Supabase, `useAuthStore`

---

### Task 1 : Mettre à jour le lien dans parametres.tsx

**Files:**
- Modify: `app/parametres.tsx`

- [ ] **Step 1 : Ajouter `?from=settings` au push**

Dans `app/parametres.tsx`, ligne 126, remplacer :
```tsx
onPress={() => router.push('/auth/onboarding-allergies')}
```
par :
```tsx
onPress={() => router.push('/auth/onboarding-allergies?from=settings')}
```

- [ ] **Step 2 : Commit**

```bash
git add app/parametres.tsx
git commit -m "feat: pass from=settings param to allergies page"
```

---

### Task 2 : Réécrire onboarding-allergies.tsx

**Files:**
- Modify: `app/auth/onboarding-allergies.tsx`

- [ ] **Step 1 : Remplacer l'intégralité du fichier**

```tsx
import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { Chip } from '@/components/ui/Chip'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

const ALLERGENES: { key: string; label: string }[] = [
  { key: 'amyl_cinnamal',          label: 'Cinnamaldéhyde amylique' },
  { key: 'benzyl_alcohol',         label: 'Alcool benzylique' },
  { key: 'cinnamyl_alcohol',       label: 'Alcool cinnamylique' },
  { key: 'citral',                 label: 'Citral' },
  { key: 'eugenol',                label: 'Eugénol' },
  { key: 'hydroxycitronellal',     label: 'Hydroxycitronellal' },
  { key: 'isoeugenol',             label: 'Isoeugénol' },
  { key: 'benzyl_salicylate',      label: 'Salicylate de benzyle' },
  { key: 'cinnamal',               label: 'Cinnamaldéhyde' },
  { key: 'coumarin',               label: 'Coumarine' },
  { key: 'geraniol',               label: 'Géraniol' },
  { key: 'hydroxyisohexyl',        label: 'Hydroxyisohexyl 3-cyclohexène' },
  { key: 'benzyl_cinnamate',       label: 'Cinnamate de benzyle' },
  { key: 'farnesol',               label: 'Farnésol' },
  { key: 'linalool',               label: 'Linalool' },
  { key: 'benzyl_benzoate',        label: 'Benzoate de benzyle' },
  { key: 'citronellol',            label: 'Citronellol' },
  { key: 'hexyl_cinnamal',         label: 'Cinnamaldéhyde hexylique' },
  { key: 'limonene',               label: 'Limonène' },
  { key: 'menthol',                label: 'Menthol' },
  { key: 'alpha_isomethyl_ionone', label: 'Alpha-isométhyl ionone' },
  { key: 'amande',                 label: 'Amande' },
  { key: 'gluten',                 label: 'Gluten' },
  { key: 'propolis',               label: 'Propolis' },
  { key: 'asteraceae',             label: 'Astéracées (composites)' },
  { key: 'terpinene',              label: 'Terpinène' },
]

export default function OnboardingAllergiesScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { from } = useLocalSearchParams<{ from?: string }>()
  const isSettings = from === 'settings'

  const { session, profile, fetchProfile } = useAuthStore()

  const [selected, setSelected] = useState<string[]>(
    isSettings ? (profile?.allergies ?? []) : []
  )
  const [loading, setLoading] = useState(false)

  const toggle = (key: string) =>
    setSelected(prev =>
      prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]
    )

  const handleSave = async () => {
    setLoading(true)
    if (session) {
      await supabase
        .from('profiles')
        .update({ allergies: selected })
        .eq('id', session.user.id)
      await fetchProfile(session.user.id)
    }
    setLoading(false)
    if (isSettings) {
      router.back()
    } else {
      router.replace('/(tabs)')
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header — settings mode only */}
      {isSettings && (
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top,
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Mes allergies
          </Text>
          <View style={styles.backBtn} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: isSettings ? Spacing.lg : insets.top + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title — onboarding mode only */}
        {!isSettings && (
          <>
            <Text style={[Typography.wizardTitle, { color: colors.text }]}>
              Vos allergies
            </Text>
            <Text
              style={[
                Typography.body,
                { color: colors.textSecondary, marginTop: Spacing.sm, marginBottom: Spacing.lg },
              ]}
            >
              Sélectionnez vos allergènes connus. Cette information protège votre peau lors de la création de savons.
            </Text>
          </>
        )}

        {/* Settings mode subtitle */}
        {isSettings && (
          <Text
            style={[
              Typography.body,
              { color: colors.textSecondary, marginBottom: Spacing.lg },
            ]}
          >
            Sélectionnez vos allergènes connus. Cette information protège votre peau lors de la création de savons.
          </Text>
        )}

        {/* Counter */}
        <Text
          style={[
            Typography.labelCounter,
            { color: colors.textTertiary, marginBottom: Spacing.md },
          ]}
        >
          {selected.length} sélectionné{selected.length > 1 ? 's' : ''}
        </Text>

        {/* Chips */}
        <View style={styles.chips}>
          {ALLERGENES.map(({ key, label }) => (
            <Chip
              key={key}
              label={label}
              selected={selected.includes(key)}
              onPress={() => toggle(key)}
              accessibilityLabel={label}
              accessibilityHint={
                selected.includes(key)
                  ? 'Appuyer pour désélectionner'
                  : 'Appuyer pour sélectionner'
              }
            />
          ))}
        </View>

        {/* CTA */}
        <View style={{ marginTop: Spacing.xl }}>
          <PrimaryButton
            label={isSettings ? 'Enregistrer' : 'Enregistrer et continuer'}
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            showArrow={!loading && !isSettings}
            accessibilityLabel={
              isSettings ? 'Enregistrer mes allergies' : 'Enregistrer et continuer'
            }
          />
        </View>

        {/* Skip — onboarding only */}
        {!isSettings && (
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="link"
            accessibilityLabel="Passer cette étape"
            style={{ marginTop: Spacing.md }}
          >
            <Text
              style={[
                Typography.body,
                { color: colors.textTertiary, textAlign: 'center' },
              ]}
            >
              Passer cette étape
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 36,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.4,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
})
```

- [ ] **Step 2 : Vérifier visuellement**

Lancer l'app et tester :
- Inscription → page allergies sans header, chips en français, bouton "Enregistrer et continuer"
- Paramètres → "Mes allergies" → page avec header retour, allergies existantes pré-cochées, bouton "Enregistrer"
- Mode sombre : vérifier que toutes les couleurs s'adaptent

- [ ] **Step 3 : Commit**

```bash
git add app/auth/onboarding-allergies.tsx
git commit -m "feat: rework allergies page with design system, French labels, dual mode"
```
