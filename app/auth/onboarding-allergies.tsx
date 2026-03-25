import { useState } from 'react'
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'

const EU26_ALLERGENES = [
  'amyl_cinnamal', 'benzyl_alcohol', 'cinnamyl_alcohol', 'citral', 'eugenol',
  'hydroxycitronellal', 'isoeugenol', 'benzyl_salicylate', 'cinnamal', 'coumarin',
  'geraniol', 'hydroxyisohexyl', 'benzyl_cinnamate', 'farnesol', 'linalool',
  'benzyl_benzoate', 'citronellol', 'hexyl_cinnamal', 'limonene', 'menthol',
  'alpha_isomethyl_ionone', 'amande', 'gluten', 'propolis', 'asteraceae', 'terpinene',
]

export default function OnboardingAllergiesScreen() {
  const [selected, setSelected] = useState<string[]>([])
  const { session, fetchProfile } = useAuthStore()
  const router = useRouter()

  const toggle = (a: string) =>
    setSelected(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])

  const handleSave = async () => {
    if (session) {
      await supabase.from('profiles').update({ allergies: selected }).eq('id', session.user.id)
      await fetchProfile(session.user.id)
    }
    router.replace('/(tabs)')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vos allergies</Text>
      <Text style={styles.subtitle}>Sélectionnez vos allergènes connus. Cette information protège votre peau lors de la création de savons.</Text>
      <FlatList
        data={EU26_ALLERGENES}
        keyExtractor={i => i}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, selected.includes(item) && styles.itemSelected]}
            onPress={() => toggle(item)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected.includes(item) }}
            accessibilityLabel={item.replace(/_/g, ' ')}
          >
            <Text style={[styles.itemText, selected.includes(item) && styles.itemTextSelected]}>
              {item.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.button} onPress={handleSave} accessibilityRole="button" accessibilityLabel="Enregistrer mes allergies et continuer">
        <Text style={styles.buttonText}>Enregistrer et continuer</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.replace('/(tabs)')} accessibilityRole="link">
        <Text style={styles.skip}>Passer cette étape</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#FAFAF8' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8, marginTop: 40, color: '#1A1A1A' },
  subtitle: { color: '#555', marginBottom: 16, lineHeight: 22 },
  item: { flex: 1, margin: 4, padding: 10, borderRadius: 8, backgroundColor: '#F5F0E8', alignItems: 'center' },
  itemSelected: { backgroundColor: '#8B4513' },
  itemText: { fontSize: 12, textAlign: 'center', color: '#333' },
  itemTextSelected: { color: '#fff', fontWeight: '600' },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  skip: { textAlign: 'center', color: '#888', marginTop: 12, fontSize: 14 },
})
