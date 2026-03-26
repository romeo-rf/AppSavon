import { useState, useCallback } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { ProfilHeader } from '@/components/communaute/ProfilHeader'
import type { Soap, Order } from '@/types'

type SoapTab = 'mesSavons' | 'enregistres' | 'commandes'

const TAB_LABELS: Record<SoapTab, string> = {
  mesSavons: '🧼 Mes savons',
  enregistres: '🔖 Enregistrés',
  commandes: '📦 Commandés',
}

export default function ProfilScreen() {
  const colors = useColors()
  const { session, profile } = useAuthStore()
  const [tab, setTab] = useState<SoapTab>('mesSavons')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const fetchData = useCallback(async () => {
    if (!session) return
    setLoading(true)

    if (tab === 'mesSavons') {
      const { data } = await supabase
        .from('soaps').select('*')
        .eq('user_id', session.user.id)
        .is('forked_from', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else if (tab === 'enregistres') {
      const { data } = await supabase
        .from('soaps').select('*')
        .eq('user_id', session.user.id)
        .not('forked_from', 'is', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else {
      const { data } = await supabase
        .from('orders')
        .select('*, soap:soaps(*)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
      setOrders((data as Order[]) ?? [])
    }
    setLoading(false)
  }, [session, tab])

  useFocusEffect(useCallback(() => { fetchData() }, [fetchData]))

  const handleDelete = async (soapId: string) => {
    await supabase.from('soaps').delete().eq('id', soapId)
    setSoaps(prev => prev.filter(s => s.id !== soapId))
  }

  const handleTogglePublic = async (soap: Soap) => {
    await supabase.from('soaps').update({ is_public: !soap.is_public }).eq('id', soap.id)
    fetchData()
  }

  const handleCommanderSavon = async (soap: Soap) => {
    if (!session) return
    const { useCartStore } = await import('@/store/useCartStore')
    const { addItem } = useCartStore.getState()
    await addItem(session.user.id, soap)
    router.push('/(tabs)/commander')
  }

  if (!session || !profile) {
    return (
      <View style={styles.noAuth}>
        <Text style={[styles.noAuthTitle, { color: colors.text }]}>Pas encore connecté ?</Text>
        <Text style={[styles.noAuthSub, { color: colors.textSecondary }]}>Créez un compte pour sauvegarder vos savons.</Text>
        <TouchableOpacity style={[styles.loginBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/auth/login')} accessibilityRole="button">
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ProfilHeader
        profile={profile}
        soapCount={soaps.length}
        onSignOut={() => router.push('/auth/login')}
        onSettings={() => router.push('/parametres')}
      />

      <View style={[styles.tabs, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {(Object.keys(TAB_LABELS) as SoapTab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityLabel={TAB_LABELS[t]}
            accessibilityState={{ selected: tab === t }}
          >
            <Text style={[styles.tabText, { color: tab === t ? colors.primary : colors.textSecondary }, tab === t && { fontWeight: '600' }]}>
              {TAB_LABELS[t]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : tab === 'commandes' ? (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>Aucune commande</Text>}
          renderItem={({ item }) => (
            <View style={[styles.orderRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.colorDot, { backgroundColor: item.soap?.color ?? '#F5F0E8' }]} />
              <View style={styles.orderInfo}>
                <Text style={[styles.soapName, { color: colors.text }]}>{item.soap?.name ?? '—'}</Text>
                <Text style={[styles.soapMeta, { color: colors.textSecondary }]}>
                  Taille {item.size} · {item.quantity} savon{item.quantity > 1 ? 's' : ''} · {new Date(item.created_at).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <Text style={[styles.orderStatus, { color: '#27AE60' }]}>✓ Confirmé</Text>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={soaps}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>Aucun savon dans cet onglet</Text>}
          renderItem={({ item }) => (
            <View style={[styles.soapRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TouchableOpacity
                style={styles.soapInfo}
                onPress={() => router.push(`/savon/${item.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Voir ${item.name}`}
              >
                <View style={[styles.colorDot, { backgroundColor: item.color ?? '#F5F0E8' }]} />
                <View>
                  <Text style={[styles.soapName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.soapMeta, { color: colors.textSecondary }]}>{item.format} · {item.body_zone}</Text>
                </View>
              </TouchableOpacity>
              <View style={styles.soapActions}>
                {tab === 'mesSavons' && (
                  <TouchableOpacity onPress={() => handleTogglePublic(item)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={item.is_public ? 'Dépublier' : 'Publier'}>
                    <Text>{item.is_public ? '🌍' : '🔒'}</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleCommanderSavon(item)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Commander ce savon">
                  <Text>🛒</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Supprimer ce savon">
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
  container: { flex: 1 },
  noAuth: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noAuthTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  noAuthSub: { textAlign: 'center', marginBottom: 24 },
  loginBtn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  loginBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabText: { fontSize: 12 },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 15 },
  soapRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1 },
  soapInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  soapName: { fontWeight: '600', fontSize: 15 },
  soapMeta: { fontSize: 12, marginTop: 2 },
  soapActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8 },
  orderRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, gap: 12 },
  orderInfo: { flex: 1 },
  orderStatus: { fontWeight: '600', fontSize: 13 },
})
