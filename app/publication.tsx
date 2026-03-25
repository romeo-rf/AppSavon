import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Switch, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import type { Recette } from '@/types'

export default function PublicationScreen() {
  const { imageUrl, recette: recetteJson } = useLocalSearchParams<{ imageUrl: string; recette: string }>()
  const recette: Recette = JSON.parse(recetteJson ?? '{}')
  const [name, setName] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [loading, setLoading] = useState(false)
  const { session } = useAuthStore()
  const router = useRouter()

  const handlePublish = async () => {
    if (!session || !name.trim()) return
    setLoading(true)
    const { error } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: name.trim(),
      mode: recette.mode,
      ingredients: recette.ingredients,
      format: recette.format,
      body_zone: recette.body_zone,
      color: recette.color,
      shape: recette.shape,
      scent_profile: recette.scent_profile,
      skin_type: recette.skin_type,
      target_problem: recette.target_problem,
      image_url: imageUrl || null,
      is_public: isPublic,
    })
    setLoading(false)
    if (!error) router.replace('/')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Publier mon savon</Text>
      <TextInput
        style={styles.input}
        placeholder="Donnez un nom à votre savon..."
        value={name}
        onChangeText={setName}
        accessibilityLabel="Nom du savon"
        maxLength={50}
        autoFocus
      />
      <View style={styles.row}>
        <Text style={styles.label}>Visible sur le feed public</Text>
        <Switch
          value={isPublic}
          onValueChange={setIsPublic}
          accessibilityLabel="Rendre ce savon public"
          trackColor={{ true: '#8B4513' }}
        />
      </View>
      <TouchableOpacity
        style={[styles.button, (!name.trim() || loading) && styles.buttonDisabled]}
        onPress={handlePublish}
        disabled={!name.trim() || loading}
        accessibilityRole="button"
        accessibilityLabel={isPublic ? 'Publier sur le feed' : 'Sauvegarder en privé'}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>{isPublic ? '🌍 Publier sur le feed' : '🔒 Sauvegarder en privé'}</Text>
        }
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} accessibilityRole="button">
        <Text style={styles.cancelText}>Annuler</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#FAFAF8' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, marginTop: 40 },
  input: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16, backgroundColor: '#fff' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  label: { fontSize: 16 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { marginTop: 16, alignItems: 'center' },
  cancelText: { color: '#888', fontSize: 14 },
})
