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
