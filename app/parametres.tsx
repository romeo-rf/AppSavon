import { type ReactNode } from 'react'
import { View, Text, TouchableOpacity, Switch, ScrollView, StyleSheet, Alert, Share } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useAuthStore } from '@/store/useAuthStore'
import { useSettingsStore, selectDefaultAddress } from '@/store/useSettingsStore'

// ── Icon chip ────────────────────────────────────────────────────────────────
function IconChip({ name, bg, color }: { name: string; bg: string; color: string }) {
  return (
    <View style={[styles.iconChip, { backgroundColor: bg }]}>
      <Ionicons name={name as any} size={16} color={color} />
    </View>
  )
}

// ── Setting row (navigation) ─────────────────────────────────────────────────
function SettingRow({
  icon, iconBg, iconColor, label, sublabel, onPress,
}: {
  icon: string; iconBg: string; iconColor: string
  label: string; sublabel?: string; onPress: () => void
}) {
  const colors = useColors()
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <IconChip name={icon} bg={iconBg} color={iconColor} />
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        {sublabel && <Text style={[styles.rowSublabel, { color: colors.textTertiary }]}>{sublabel}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
    </TouchableOpacity>
  )
}

// ── Setting row (switch) ─────────────────────────────────────────────────────
function SwitchRow({
  icon, iconBg, iconColor, label, sublabel, value, onValueChange,
}: {
  icon: string; iconBg: string; iconColor: string
  label: string; sublabel?: string
  value: boolean; onValueChange: (v: boolean) => void
}) {
  const colors = useColors()
  return (
    <View style={styles.row}>
      <IconChip name={icon} bg={iconBg} color={iconColor} />
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        {sublabel && <Text style={[styles.rowSublabel, { color: colors.textTertiary }]}>{sublabel}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
        accessibilityLabel={label}
      />
    </View>
  )
}

// ── Section ──────────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: ReactNode }) {
  const colors = useColors()
  return (
    <View style={styles.sectionBlock}>
      <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  )
}

function Divider() {
  const colors = useColors()
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />
}

const soon = () => Alert.alert('Bientôt disponible', 'Cette fonctionnalité arrive prochainement.')

const handleShare = () => Share.share({
  title: 'Mon Beau Savon',
  message: '🌿 Découvre Mon Beau Savon, la marketplace de savons artisanaux faits avec amour ! Crée, personnalise et commande des savons naturels. Télécharge l\'app : https://monbeausavon.fr',
})

// ── Main screen ──────────────────────────────────────────────────────────────
export default function ParametresScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { signOut } = useAuthStore()
  const { darkMode, notifications, setDarkMode, setNotifications } = useSettingsStore()
  const defaultAddress = useSettingsStore(selectDefaultAddress)

  const handleSignOut = () => {
    Alert.alert('Déconnexion', 'Confirmer la déconnexion ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter', style: 'destructive', onPress: async () => {
          await signOut()
          router.replace('/auth/login')
        },
      },
    ])
  }

  const addressSublabel = defaultAddress
    ? `${defaultAddress.street}, ${defaultAddress.zip} ${defaultAddress.city}`
    : 'Aucune adresse enregistrée'

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Paramètres</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* ── Mon compte ── */}
        <Section title="MON COMPTE">
          <SettingRow
            icon="person-outline"
            iconBg="#E3F2FD"
            iconColor="#1565C0"
            label="Mon profil"
            sublabel="Nom, email, mot de passe"
            onPress={() => router.push('/edit-profil' as any)}
          />
          <Divider />
          <SettingRow
            icon="leaf-outline"
            iconBg="#E8F5E9"
            iconColor="#2E7D32"
            label="Mes allergies"
            sublabel="Gérer mes intolérances"
            onPress={() => router.push('/auth/onboarding-allergies?from=settings')}
          />
        </Section>

        {/* ── Mes achats ── */}
        <Section title="MES ACHATS">
          <SettingRow
            icon="bag-outline"
            iconBg="#FFF8E1"
            iconColor="#F9A825"
            label="Mes commandes"
            sublabel="Historique et suivi"
            onPress={() => router.push('/mes-commandes' as any)}
          />
          <Divider />
          <SettingRow
            icon="location-outline"
            iconBg="#FCE4EC"
            iconColor="#C62828"
            label="Mes adresses"
            sublabel={addressSublabel}
            onPress={() => router.push('/mes-adresses' as any)}
          />
          <Divider />
          <SettingRow
            icon="card-outline"
            iconBg="#E8EAF6"
            iconColor="#283593"
            label="Moyens de paiement"
            sublabel="Carte, PayPal…"
            onPress={() => router.push('/mes-paiements' as any)}
          />
        </Section>

        {/* ── Préférences ── */}
        <Section title="PRÉFÉRENCES">
          <SwitchRow
            icon="moon-outline"
            iconBg="#EDE7F6"
            iconColor="#512DA8"
            label="Mode sombre"
            sublabel={darkMode ? 'Activé' : 'Désactivé'}
            value={darkMode}
            onValueChange={setDarkMode}
          />
          <Divider />
          <SwitchRow
            icon="notifications-outline"
            iconBg="#FFF3E0"
            iconColor="#E65100"
            label="Notifications"
            sublabel={notifications ? 'Activées' : 'Désactivées'}
            value={notifications}
            onValueChange={setNotifications}
          />
          <Divider />
          <SettingRow
            icon="language-outline"
            iconBg="#E0F2F1"
            iconColor="#00695C"
            label="Langue"
            sublabel="Français"
            onPress={soon}
          />
        </Section>

        {/* ── Aide & support ── */}
        <Section title="AIDE & SUPPORT">
          <SettingRow
            icon="help-circle-outline"
            iconBg="#E3F2FD"
            iconColor="#0277BD"
            label="Centre d'aide"
            onPress={() => router.push('/aide' as any)}
          />
          <Divider />
          <SettingRow
            icon="chatbubble-outline"
            iconBg="#E8F5E9"
            iconColor="#2E7D32"
            label="Nous contacter"
            onPress={() => router.push('/contact' as any)}
          />
          <Divider />
          <SettingRow
            icon="share-social-outline"
            iconBg="#E8F5E9"
            iconColor="#2E7D32"
            label="Partager l'application"
            sublabel="Inviter des amis"
            onPress={handleShare}
          />
        </Section>

        {/* ── Légal ── */}
        <Section title="LÉGAL">
          <SettingRow
            icon="document-text-outline"
            iconBg="#FAFAFA"
            iconColor="#546E7A"
            label="Conditions générales de vente"
            onPress={() => router.push('/cgv' as any)}
          />
          <Divider />
          <SettingRow
            icon="shield-checkmark-outline"
            iconBg="#FAFAFA"
            iconColor="#546E7A"
            label="Politique de confidentialité"
            onPress={() => router.push('/confidentialite' as any)}
          />
          <Divider />
          <SettingRow
            icon="information-circle-outline"
            iconBg="#FAFAFA"
            iconColor="#546E7A"
            label="À propos"
            sublabel="Version 1.0.0"
            onPress={() => router.push('/a-propos' as any)}
          />
        </Section>

        {/* ── Session ── */}
        <Section title="SESSION">
          <TouchableOpacity
            style={styles.row}
            onPress={handleSignOut}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel="Se déconnecter"
          >
            <IconChip name="log-out-outline" bg="#FFEBEE" color={colors.danger} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.danger }]}>Se déconnecter</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={`${colors.danger}80`} />
          </TouchableOpacity>
        </Section>

        <Text style={[styles.version, { color: colors.textTertiary }]}>Mon Beau Savon · v1.0.0</Text>
      </ScrollView>
    </View>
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm2,
  },

  sectionBlock: { gap: Spacing.sm },
  sectionLabel: {
    ...Typography.labelCaps,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    gap: Spacing.sm2,
  },
  iconChip: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rowContent: { flex: 1, gap: 1 },
  rowLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
  },
  rowSublabel: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },

  version: {
    ...Typography.meta,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
})
