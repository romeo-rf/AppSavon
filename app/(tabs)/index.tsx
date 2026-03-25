import { useState, useEffect, useCallback } from 'react'
import { View, TextInput, FlatList, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { SavonCard } from '@/components/communaute/SavonCard'
import { FiltresFeed } from '@/components/communaute/FiltresFeed'
import { useColors } from '@/constants/colors'
import type { Soap } from '@/types'

type Tab = 'tendances' | 'recents'

const EMPTY_FILTRES = { format: '', body_zone: '', scent_profile: '', target_problem: '' }

export default function FeedScreen() {
  const colors = useColors()
  const [tab, setTab] = useState<Tab>('tendances')
  const [search, setSearch] = useState('')
  const [filtres, setFiltres] = useState(EMPTY_FILTRES)
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [loading, setLoading] = useState(false)
  const [showFiltres, setShowFiltres] = useState(false)

  const fetchSoaps = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('soaps')
      .select('*, profiles(username, avatar_url)')
      .eq('is_public', true)

    if (search.trim()) {
      query = query.ilike('name', `%${search.trim()}%`)
    }
    if (filtres.format) query = query.eq('format', filtres.format)
    if (filtres.body_zone) query = query.eq('body_zone', filtres.body_zone)
    if (filtres.scent_profile) query = query.eq('scent_profile', filtres.scent_profile)
    if (filtres.target_problem) query = query.eq('target_problem', filtres.target_problem)

    query = tab === 'tendances'
      ? query.order('likes_count', { ascending: false })
      : query.order('created_at', { ascending: false })

    const { data } = await query.limit(30)
    setSoaps((data as Soap[]) ?? [])
    setLoading(false)
  }, [tab, search, filtres])

  useFocusEffect(useCallback(() => { fetchSoaps() }, [fetchSoaps]))
  useEffect(() => { fetchSoaps() }, [tab, filtres])

  const activeFilterCount = Object.values(filtres).filter(Boolean).length

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Communauté</Text>
        <TouchableOpacity
          onPress={() => setShowFiltres(v => !v)}
          style={[styles.filtreBtn, activeFilterCount > 0 && styles.filtreBtnActive]}
          accessibilityRole="button"
          accessibilityLabel={`Filtres${activeFilterCount > 0 ? ` (${activeFilterCount} actif${activeFilterCount > 1 ? 's' : ''})` : ''}`}
        >
          <Text style={[styles.filtreBtnText, activeFilterCount > 0 && styles.filtreBtnTextActive]}>
            🎛 Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <TextInput
        style={styles.search}
        placeholder="Rechercher un savon..."
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={fetchSoaps}
        returnKeyType="search"
        accessibilityLabel="Rechercher des savons"
        clearButtonMode="while-editing"
      />

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['tendances', 'recents'] as Tab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityLabel={t === 'tendances' ? 'Tendances' : 'Récents'}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'tendances' ? '🔥 Tendances' : '🕐 Récents'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Filtres panel */}
      {showFiltres && (
        <FiltresFeed filtres={filtres} onChange={f => setFiltres(f)} />
      )}

      {/* Feed */}
      <FlatList
        data={soaps}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <SavonCard soap={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchSoaps} tintColor="#8B4513" />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucun savon trouvé</Text>
              <Text style={styles.emptyHint}>Soyez le premier à publier !</Text>
            </View>
          ) : null
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: 'bold' },
  filtreBtn: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#fff' },
  filtreBtnActive: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  filtreBtnText: { fontSize: 13, color: '#555' },
  filtreBtnTextActive: { color: '#fff' },
  search: { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, borderWidth: 1, borderColor: '#E0D8D0' },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, backgroundColor: '#fff', borderRadius: 10, padding: 4, borderWidth: 1, borderColor: '#E0D8D0' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8 },
  tabActive: { backgroundColor: '#8B4513' },
  tabText: { fontSize: 14, color: '#555', fontWeight: '500' },
  tabTextActive: { color: '#fff', fontWeight: 'bold' },
  list: { padding: 16 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#555' },
  emptyHint: { color: '#888', marginTop: 8 },
})
