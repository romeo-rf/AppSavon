import { View, Text, TouchableOpacity, Switch, ScrollView, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { useAuthStore } from '@/store/useAuthStore'

export default function ParametresScreen() {
  const colors = useColors()
  const router = useRouter()
  const { signOut } = useAuthStore()

  const handleSignOut = async () => {
    Alert.alert('Déconnexion', 'Confirmer la déconnexion ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: async () => {
        await signOut()
        router.replace('/auth/login')
      }},
    ])
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/auth/onboarding-allergies')}
          accessibilityRole="button"
          accessibilityLabel="Gérer mes allergies"
        >
          <Text style={[styles.rowLabel, { color: colors.text }]}>🌿 Mes allergies</Text>
          <Text style={[styles.rowArrow, { color: colors.textSecondary }]}>→</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push('/auth/register')}
          accessibilityRole="button"
          accessibilityLabel="Modifier mon profil"
        >
          <Text style={[styles.rowLabel, { color: colors.text }]}>👤 Modifier mon profil</Text>
          <Text style={[styles.rowArrow, { color: colors.textSecondary }]}>→</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>🌙 Mode sombre</Text>
          <Switch
            value={false}
            onValueChange={() => {}}
            trackColor={{ true: colors.primary }}
            accessibilityLabel="Activer le mode sombre"
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>🔔 Notifications</Text>
          <Switch
            value={false}
            onValueChange={() => {}}
            trackColor={{ true: colors.primary }}
            accessibilityLabel="Activer les notifications"
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.signOutBtn, { borderColor: '#C0392B' }]}
        onPress={handleSignOut}
        accessibilityRole="button"
        accessibilityLabel="Se déconnecter"
      >
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 52 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 24 },
  section: { borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  rowLabel: { fontSize: 16 },
  rowArrow: { fontSize: 18 },
  divider: { height: 1 },
  signOutBtn: { borderWidth: 2, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  signOutText: { color: '#C0392B', fontWeight: 'bold', fontSize: 16 },
})
