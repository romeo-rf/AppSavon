import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function CommandeSuccessScreen() {
  const router = useRouter()
  return (
    <View style={styles.container}>
      <Ionicons name="checkmark-circle" size={80} color="#27AE60" accessibilityLabel="Commande confirmée" />
      <Text style={styles.title}>Commande confirmée !</Text>
      <Text style={styles.subtitle}>Votre savon est en cours de fabrication.{'\n'}Livraison sous 7–10 jours.</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace('/(tabs)/profil')}
        accessibilityRole="button"
        accessibilityLabel="Voir mes commandes"
      >
        <Text style={styles.buttonText}>📦 Voir mes commandes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.buttonSecondary}
        onPress={() => router.replace('/(tabs)/creer')}
        accessibilityRole="button"
        accessibilityLabel="Créer un autre savon"
      >
        <Text style={styles.buttonSecondaryText}>🧼 Créer un autre savon</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#FAFAF8' },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 24, marginBottom: 12, color: '#1A1A1A' },
  subtitle: { textAlign: 'center', color: '#555', fontSize: 16, lineHeight: 26, marginBottom: 32 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32, marginBottom: 12, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonSecondary: { borderWidth: 2, borderColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32, width: '100%', alignItems: 'center' },
  buttonSecondaryText: { color: '#8B4513', fontWeight: 'bold', fontSize: 16 },
})
