import { useState, useEffect, useCallback } from 'react'
import { View, TextInput, FlatList, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { SavonCard } from '@/components/communaute/SavonCard'
import { FiltresFeed } from '@/components/communaute/FiltresFeed'
import { EmptyState } from '@/components/ui/EmptyState'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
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
      ? query.order('fork_count', { ascending: false })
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
        <Text style={[Typography.sectionTitle, { color: colors.text }]}>Communauté</Text>
        <TouchableOpacity
          onPress={() => setShowFiltres(v => !v)}
          style={[styles.filtreBtn, activeFilterCount > 0 && { backgroundColor: colors.primary, borderColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel={`Filtres${activeFilterCount > 0 ? ` (${activeFilterCount} actif${activeFilterCount > 1 ? 's' : ''})` : ''}`}
        >
          <Text style={[Typography.body, styles.filtreBtnText, activeFilterCount > 0 && { color: '#fff' }]}>
            🎛 Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <TextInput
        style={[Typography.body, styles.search, { color: colors.text }]}
        placeholder="Rechercher un savon..."
        placeholderTextColor={colors.textSecondary}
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
            style={[styles.tab, tab === t && { backgroundColor: colors.primary }]}
            onPress={() => setTab(t)}
            accessibilityRole="tab"
            accessibilityLabel={t === 'tendances' ? 'Tendances' : 'Récents'}
          >
            <Text style={[Typography.body, styles.tabText, tab === t && { color: '#fff', fontWeight: 'bold' as const }]}>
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
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchSoaps} tintColor={colors.primary} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title="Aucun savon trouvé"
              description="Soyez le premier à publier !"
            />
          ) : null
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: 52, paddingBottom: Spacing.sm },
  filtreBtn: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 20, paddingHorizontal: Spacing.sm2, paddingVertical: 6, backgroundColor: '#fff' },
  filtreBtnText: { color: '#555' },
  search: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: '#E0D8D0' },
  tabs: { flexDirection: 'row', marginHorizontal: Spacing.md, marginBottom: Spacing.sm, backgroundColor: '#fff', borderRadius: 10, padding: 4, borderWidth: 1, borderColor: '#E0D8D0' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: 8 },
  tabText: { color: '#555' },
  list: { padding: Spacing.md },
})
