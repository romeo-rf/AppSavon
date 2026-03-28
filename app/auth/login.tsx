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
