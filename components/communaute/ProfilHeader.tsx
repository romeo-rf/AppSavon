import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import type { Profile } from '@/types'

interface Props {
  profile: Profile
  soapCount: number
  onSignOut: () => void
}

export function ProfilHeader({ profile, soapCount, onSignOut }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.avatar} accessibilityLabel={`Avatar de ${profile.username}`}>
        <Text style={styles.avatarText}>{profile.username.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.username}>@{profile.username}</Text>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{soapCount}</Text>
          <Text style={styles.statLabel}>Savons</Text>
        </View>
      </View>
      {profile.skin_type && (
        <Text style={styles.skinType}>Peau : {profile.skin_type}</Text>
      )}
      <TouchableOpacity style={styles.signOutBtn} onPress={onSignOut} accessibilityRole="button" accessibilityLabel="Se déconnecter">
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 24, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#E0D8D0' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#8B4513', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  username: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  stats: { flexDirection: 'row', gap: 32, marginBottom: 8 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#8B4513' },
  statLabel: { fontSize: 12, color: '#888' },
  skinType: { color: '#555', fontSize: 13, marginBottom: 12 },
  signOutBtn: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 24, borderRadius: 20, borderWidth: 1, borderColor: '#E0D8D0' },
  signOutText: { color: '#888', fontSize: 14 },
})
