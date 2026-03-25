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
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/(tabs)')} accessibilityRole="button" accessibilityLabel="Retour à l'accueil">
        <Text style={styles.buttonText}>Retour à l'accueil</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#FAFAF8' },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 24, marginBottom: 12, color: '#1A1A1A' },
  subtitle: { textAlign: 'center', color: '#555', fontSize: 16, lineHeight: 26 },
  button: { marginTop: 32, backgroundColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
