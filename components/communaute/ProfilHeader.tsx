import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { Profile } from '@/types'

interface Props {
  profile: Profile
  soapCount: number
  forkCount?: number
  onSignOut: () => void
  onSettings?: () => void
}

export function ProfilHeader({ profile, soapCount, forkCount = 0, onSignOut, onSettings }: Props) {
  const colors = useColors()

  const initials = profile.username
    ? profile.username.slice(0, 2).toUpperCase()
    : '?'

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {/* Top row: avatar + settings */}
      <View style={styles.topRow}>
        <View style={[styles.avatar, { backgroundColor: '#e7e2da' }]} accessibilityLabel={`Avatar de ${profile.username}`}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
        </View>
        {onSettings && (
          <TouchableOpacity
            onPress={onSettings}
            style={[styles.settingsBtn, { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityLabel="Paramètres"
          >
            <Text style={[styles.settingsBtnText, { color: colors.textTertiary }]}>Paramètres</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Username */}
      <Text style={[styles.username, { color: colors.text }]}>@{profile.username}</Text>

      {/* Email */}
      {profile.email ? (
        <Text style={[styles.email, { color: colors.textSecondary }]}>{profile.email}</Text>
      ) : null}

      {/* Skin type bio line */}
      {profile.skin_type ? (
        <Text style={[styles.bio, { color: colors.textSecondary }]}>Peau {profile.skin_type}</Text>
      ) : null}

      {/* Stats row */}
      <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{soapCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Savons créés</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{forkCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Forks reçus</Text>
        </View>
      </View>

      {/* Sign out button */}
      <TouchableOpacity
        style={[styles.signOutBtn, { borderColor: colors.border }]}
        onPress={onSignOut}
        accessibilityRole="button"
        accessibilityLabel="Se déconnecter"
      >
        <Text style={[styles.signOutText, { color: colors.textTertiary }]}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Fonts.heading,
    fontSize: 24,
  },
  settingsBtn: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  settingsBtnText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
  },
  username: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    marginBottom: 4,
  },
  email: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    marginBottom: 2,
  },
  bio: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    marginBottom: 0,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    marginBottom: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: Fonts.heading,
    fontSize: 20,
  },
  statLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 32,
    marginHorizontal: 8,
  },
  signOutBtn: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  signOutText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
  },
})
