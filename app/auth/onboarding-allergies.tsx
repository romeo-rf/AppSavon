import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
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

const SUBTITLE =
  'Sélectionnez vos allergènes connus. Cette information protège votre peau lors de la création de savons.'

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
    if (!session) {
      Alert.alert('Erreur', 'Vous devez être connecté pour enregistrer vos allergies.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ allergies: selected })
        .eq('id', session.user.id)

      if (error) {
        Alert.alert('Erreur', "Impossible d'enregistrer vos allergies. Veuillez réessayer.")
        return
      }

      try {
        await fetchProfile(session.user.id)
      } catch {
        // profile refresh failed — save succeeded, navigate anyway
      }
    } finally {
      setLoading(false)
    }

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
              {SUBTITLE}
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
            {SUBTITLE}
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
        <View style={styles.cta}>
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
            accessibilityRole="button"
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
  cta: {
    marginTop: Spacing.xl,
  },
})
