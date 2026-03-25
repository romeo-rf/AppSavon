import { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { detecterAllergenes } from '@/lib/allergenes'
import { Flacon } from '@/components/flacon/Flacon'
import { Toast } from '@/components/ui/Toast'
import { useCommandeStore } from '@/store/useCommandeStore'
import type { Soap } from '@/types'

export default function SavonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [soap, setSoap] = useState<Soap | null>(null)
  const [liked, setLiked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toastMessage, setToastMessage] = useState('')
  const [toastVisible, setToastVisible] = useState(false)

  const showToast = (message: string) => {
    setToastMessage(message)
    setToastVisible(false)
    setTimeout(() => setToastVisible(true), 50)
  }
  const { session, profile } = useAuthStore()
  const { setSoap: setCommandeSoap } = useCommandeStore()
  const router = useRouter()

  useEffect(() => {
    if (!id) return
    supabase
      .from('soaps')
      .select('*, profiles(username, avatar_url)')
      .eq('id', id)
      .single()
      .then(({ data }) => { setSoap(data as Soap); setLoading(false) })

    if (session) {
      supabase
        .from('likes')
        .select('user_id')
        .eq('soap_id', id)
        .eq('user_id', session.user.id)
        .then(({ data }) => setLiked((data?.length ?? 0) > 0))
    }
  }, [id, session])

  const handleLike = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!soap) return
    if (liked) {
      await supabase.from('likes').delete().eq('soap_id', id).eq('user_id', session.user.id)
      await supabase.from('soaps').update({ likes_count: Math.max(0, soap.likes_count - 1) }).eq('id', id)
      setSoap(prev => prev ? { ...prev, likes_count: Math.max(0, prev.likes_count - 1) } : null)
      setLiked(false)
      showToast('Cœur retiré')
    } else {
      await supabase.from('likes').insert({ user_id: session.user.id, soap_id: id })
      await supabase.from('soaps').update({ likes_count: soap.likes_count + 1 }).eq('id', id)
      setSoap(prev => prev ? { ...prev, likes_count: prev.likes_count + 1 } : null)
      setLiked(true)
      showToast('❤️ Savon liké !')
    }
  }

  const handleFork = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!soap) return
    const { data } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: `Copie de ${soap.name}`,
      mode: soap.mode,
      format: soap.format,
      body_zone: soap.body_zone,
      ingredients: soap.ingredients,
      color: soap.color,
      shape: soap.shape,
      scent_profile: soap.scent_profile,
      target_problem: soap.target_problem,
      forked_from: soap.id,
      is_public: false,
    }).select().single()
    await supabase.from('soaps').update({ fork_count: soap.fork_count + 1 }).eq('id', soap.id)
    showToast('🔁 Recette copiée dans vos brouillons')
    if (data) router.push(`/savon/${data.id}`)
  }

  const handleCommander = () => {
    if (!soap) return
    if (!session) { router.push('/auth/login'); return }
    setCommandeSoap(soap)
    router.push('/(tabs)/commander')
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#8B4513" /></View>
  if (!soap) return <View style={styles.center}><Text>Savon introuvable</Text></View>

  const allergenes = detecterAllergenes(soap.ingredients, profile?.allergies ?? [])

  return (
    <View style={styles.wrapper}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{soap.name}</Text>
      <Text style={styles.author}>par @{soap.profiles?.username ?? '...'}</Text>

      <View style={styles.tags}>
        <Text style={styles.tag}>{soap.format}</Text>
        <Text style={styles.tag}>{soap.body_zone}</Text>
        {soap.scent_profile !== 'neutre' && <Text style={styles.tag}>🌿 {soap.scent_profile}</Text>}
      </View>

      <Flacon
        recette={{
          ingredients: soap.ingredients,
          format: soap.format,
          body_zone: soap.body_zone,
          color: soap.color,
          shape: soap.shape,
          scent_profile: soap.scent_profile,
          target_problem: soap.target_problem,
          skin_type: 'normale',
          mode: soap.mode,
        }}
        readonly
      />

      {allergenes.allergenesDangereux.length > 0 && (
        <View style={styles.dangerBanner} accessibilityRole="alert">
          <Text style={styles.dangerText}>⚠️ Contient vos allergènes : {allergenes.allergenesDangereux.join(', ')}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Allergènes</Text>
      <Text style={styles.allergeneList}>{allergenes.allergenesDansRecette.join(', ') || 'Aucun'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleLike}
          accessibilityRole="button"
          accessibilityLabel={liked ? 'Retirer le like' : 'Liker ce savon'}
        >
          <Text style={styles.actionText}>{liked ? '❤️' : '🤍'} {soap.likes_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleFork}
          accessibilityRole="button"
          accessibilityLabel="Copier cette recette"
        >
          <Text style={styles.actionText}>🔁 Copier ({soap.fork_count})</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.primaryBtn]}
          onPress={handleCommander}
          accessibilityRole="button"
          accessibilityLabel="Commander ce savon"
        >
          <Text style={styles.primaryText}>🛒 Commander</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    <Toast message={toastMessage} visible={toastVisible} />
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 8 },
  author: { color: '#888', marginBottom: 8, fontSize: 14 },
  tags: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tag: { fontSize: 12, backgroundColor: '#F5ECD0', color: '#8B4513', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 4 },
  allergeneList: { color: '#555', fontSize: 13 },
  dangerBanner: { backgroundColor: '#C0392B', borderRadius: 8, padding: 12, marginVertical: 12 },
  dangerText: { color: '#fff', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 24, flexWrap: 'wrap' },
  actionBtn: { flex: 1, borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 12, alignItems: 'center', backgroundColor: '#fff' },
  primaryBtn: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  actionText: { fontSize: 14 },
  primaryText: { color: '#fff', fontWeight: 'bold' },
})
