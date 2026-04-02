import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useAuthStore } from '@/store/useAuthStore'

export default function EditProfilScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { session, profile, fetchProfile } = useAuthStore()

  const [username, setUsername] = useState(profile?.username ?? '')
  const [email, setEmail] = useState(profile?.email ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!username.trim()) e.username = 'Le nom d\'utilisateur est requis'
    if (!email.trim()) e.email = 'L\'email est requis'
    if (password && password.length < 6) e.password = '6 caractères minimum'
    if (password && password !== confirmPassword) e.confirmPassword = 'Les mots de passe ne correspondent pas'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!session || !validate()) return
    setLoading(true)
    setSuccess(false)

    try {
      // Update username in profiles table
      if (username !== profile?.username) {
        const { error } = await supabase
          .from('profiles')
          .update({ username: username.trim() })
          .eq('id', session.user.id)
        if (error) throw new Error(error.message)
      }

      // Update email in Supabase Auth
      if (email !== profile?.email) {
        const { error } = await supabase.auth.updateUser({ email: email.trim() })
        if (error) throw new Error(error.message)
      }

      // Update password if provided
      if (password) {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw new Error(error.message)
      }

      // Refresh profile in store
      await fetchProfile(session.user.id)

      setPassword('')
      setConfirmPassword('')
      setSuccess(true)
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mon profil</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Success banner */}
        {success && (
          <View style={[styles.successBanner, { backgroundColor: `${colors.badgeSuccess}18` }]}>
            <Ionicons name="checkmark-circle-outline" size={16} color={colors.badgeSuccess} />
            <Text style={[Typography.bodySm, { color: colors.badgeSuccess }]}>
              Profil mis à jour avec succès
            </Text>
          </View>
        )}

        {/* Section: Informations */}
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>INFORMATIONS</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Input
            label="Nom d'utilisateur"
            value={username}
            onChangeText={t => { setUsername(t); setSuccess(false) }}
            type="text"
            error={errors.username}
            accessibilityLabel="Nom d'utilisateur"
          />
          <Input
            label="Email"
            value={email}
            onChangeText={t => { setEmail(t); setSuccess(false) }}
            type="email"
            error={errors.email}
            accessibilityLabel="Adresse email"
          />
        </View>

        {/* Section: Mot de passe */}
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>CHANGER LE MOT DE PASSE</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[Typography.bodySm, { color: colors.textSecondary }]}>
            Laisser vide pour conserver le mot de passe actuel.
          </Text>
          <Input
            label="Nouveau mot de passe"
            value={password}
            onChangeText={t => { setPassword(t); setSuccess(false) }}
            type="password"
            error={errors.password}
            accessibilityLabel="Nouveau mot de passe"
            accessibilityHint="6 caractères minimum"
          />
          <Input
            label="Confirmer le mot de passe"
            value={confirmPassword}
            onChangeText={t => { setConfirmPassword(t); setSuccess(false) }}
            type="password"
            error={errors.confirmPassword}
            accessibilityLabel="Confirmer le mot de passe"
          />
        </View>

        <PrimaryButton
          label={loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
          onPress={handleSave}
          disabled={loading}
          loading={loading}
          showArrow={!loading}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 36 },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.4,
  },

  scroll: {
    padding: Spacing.md,
    gap: Spacing.sm2,
  },

  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm2,
    paddingVertical: 10,
    marginBottom: Spacing.sm,
  },

  sectionLabel: {
    ...Typography.labelCaps,
    fontSize: 10,
    paddingHorizontal: 4,
    marginTop: Spacing.sm,
  },

  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.md,
  },
})
