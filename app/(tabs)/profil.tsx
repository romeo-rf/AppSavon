import { useState, useCallback } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { ProfilHeader } from '@/components/communaute/ProfilHeader'
import type { Soap } from '@/types'

type SoapTab = 'brouillons' | 'publies' | 'copies'

export default function ProfilScreen() {
  const colors = useColors()
  const { session, profile, signOut } = useAuthStore()
  const [tab, setTab] = useState<SoapTab>('brouillons')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const fetchSoaps = useCallback(async () => {
    if (!session) return
    setLoading(true)
    let query = supabase.from('soaps').select('*').eq('user_id', session.user.id)

    if (tab === 'brouillons') query = query.eq('is_public', false).is('forked_from', null)
    else if (tab === 'publies') query = query.eq('is_public', true)
    else query = query.not('forked_from', 'is', null)

    const { data } = await query.order('created_at', { ascending: false })
    setSoaps((data as Soap[]) ?? [])
    setLoading(false)
  }, [session, tab])

  useFocusEffect(useCallback(() => { fetchSoaps() }, [fetchSoaps]))

  const handleDelete = (soapId: string) => {
    Alert.alert('Supprimer', 'Supprimer ce savon définitivement ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          await supabase.from('soaps').delete().eq('id', soapId)
          setSoaps(prev => prev.filter(s => s.id !== soapId))
        }
      }
    ])
  }

  const handleTogglePublic = async (soap: Soap) => {
    await supabase.from('soaps').update({ is_public: !soap.is_public }).eq('id', soap.id)
    fetchSoaps()
  }

  const handleSignOut = async () => {
    await signOut()
    router.replace('/auth/login')
  }

  if (!session || !profile) {
    return (
      <View style={styles.noAuth}>
        <Text style={styles.noAuthTitle}>Pas encore connecté ?</Text>
        <Text style={styles.noAuthSub}>Créez un compte pour sauvegarder et publier vos savons.</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/auth/login')} accessibilityRole="button">
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ProfilHeader profile={profile} soapCount={soaps.length} onSignOut={handleSignOut} />

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['brouillons', 'publies', 'copies'] as SoapTab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityLabel={{ brouillons: 'Brouillons', publies: 'Publiés', copies: 'Copiés' }[t]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {{ brouillons: '📝', publies: '🌍', copies: '🔁' }[t]}
              {' '}
              {{ brouillons: 'Brouillons', publies: 'Publiés', copies: 'Copiés' }[t]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#8B4513" />
      ) : (
        <FlatList
          data={soaps}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Aucun savon dans cet onglet</Text>}
          renderItem={({ item }) => (
            <View style={styles.soapRow}>
              <TouchableOpacity
                style={styles.soapInfo}
                onPress={() => router.push(`/savon/${item.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Voir ${item.name}`}
              >
                <View style={[styles.colorDot, { backgroundColor: item.color ?? '#F5F0E8' }]} />
                <View>
                  <Text style={styles.soapName}>{item.name}</Text>
                  <Text style={styles.soapMeta}>{item.format} · {item.body_zone}</Text>
                </View>
              </TouchableOpacity>
              <View style={styles.soapActions}>
                <TouchableOpacity
                  onPress={() => handleTogglePublic(item)}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel={item.is_public ? 'Dépublier' : 'Publier'}
                >
                  <Text>{item.is_public ? '🌍' : '🔒'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Supprimer ce savon"
                >
                  <Text>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  noAuth: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noAuthTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  noAuthSub: { color: '#888', textAlign: 'center', marginBottom: 24 },
  loginBtn: { backgroundColor: '#8B4513', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  loginBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#E0D8D0' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabActive: { borderBottomWidth: 2, borderColor: '#8B4513' },
  tabText: { fontSize: 13, color: '#888' },
  tabTextActive: { color: '#8B4513', fontWeight: '600' },
  list: { padding: 16 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
  soapRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E0D8D0' },
  soapInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  soapName: { fontWeight: '600', fontSize: 15 },
  soapMeta: { color: '#888', fontSize: 12, marginTop: 2 },
  soapActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8 },
})
