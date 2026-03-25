import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'

export default function RegisterScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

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
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Créer un compte</Text>
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      <TextInput style={styles.input} placeholder="Nom d'utilisateur" value={username} onChangeText={setUsername} autoCapitalize="none" accessibilityLabel="Nom d'utilisateur" />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" accessibilityLabel="Adresse email" />
      <TextInput style={styles.input} placeholder="Mot de passe (6 caractères min)" value={password} onChangeText={setPassword} secureTextEntry accessibilityLabel="Mot de passe" />
      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleRegister} disabled={loading} accessibilityRole="button" accessibilityLabel="Créer mon compte">
        <Text style={styles.buttonText}>{loading ? 'Création...' : 'Créer mon compte'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.back()} accessibilityRole="link">
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#FAFAF8' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 32, color: '#1A1A1A' },
  input: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16, backgroundColor: '#fff' },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { textAlign: 'center', color: '#8B4513', marginTop: 16, fontSize: 15 },
  error: { color: '#C0392B', marginBottom: 12, backgroundColor: '#FDEAEA', padding: 10, borderRadius: 8 },
})
