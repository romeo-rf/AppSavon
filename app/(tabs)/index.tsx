import { useState, useEffect, useCallback, useRef } from 'react'
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ScrollView,
  FlatList,
  Animated,
} from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { SavonCard } from '@/components/communaute/SavonCard'
import { FiltresFeed } from '@/components/communaute/FiltresFeed'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { Soap } from '@/types'

type Tab = 'tendances' | 'recents'

const EMPTY_FILTRES = { format: '', body_zone: '', scent_profile: '', target_problem: '' }

const QUICK_FILTERS = [
  { label: 'Tous', value: '' },
  { label: 'Peau sèche', value: 'seche' },
  { label: 'Anti-acné', value: 'acne' },
  { label: 'Floral', value: 'floral' },
  { label: 'Boisé', value: 'boise' },
]

export default function FeedScreen() {
  const colors = useColors()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('tendances')
  const [search, setSearch] = useState('')
  const [filtres, setFiltres] = useState(EMPTY_FILTRES)
  const [activeQuickFilter, setActiveQuickFilter] = useState('')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [loading, setLoading] = useState(false)
  const [showFiltres, setShowFiltres] = useState(false)

  const fetchSoaps = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('soaps')
      .select('*, profiles!soaps_user_id_fkey(username, avatar_url)')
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

  const handleQuickFilter = (value: string) => {
    setActiveQuickFilter(value)
    if (!value) {
      setFiltres(EMPTY_FILTRES)
    } else if (value === 'floral' || value === 'boise') {
      setFiltres({ ...EMPTY_FILTRES, scent_profile: value })
    } else {
      setFiltres({ ...EMPTY_FILTRES, target_problem: value })
    }
  }

  const activeFilterCount = Object.values(filtres).filter(Boolean).length

  const tendanceSoaps = tab === 'tendances' ? soaps : soaps.filter((_, i) => i % 2 === 0)
  const recentSoaps = tab === 'recents' ? soaps : soaps.filter((_, i) => i % 2 !== 0)
  const displaySoaps = soaps

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Sticky header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIcon}
          accessibilityRole="button"
          accessibilityLabel="Rechercher"
        >
          <Ionicons name="search" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mon Beau Savon</Text>
        <TouchableOpacity
          style={styles.headerIcon}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Ionicons name="notifications-outline" size={16} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchSoaps} tintColor={colors.primary} />
        }
        stickyHeaderIndices={[0]}
      >
        {/* Search bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.searchBar, { backgroundColor: colors.searchBg }]}>
            <Ionicons name="search" size={15} color="#a8a29e" />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher un savon ou un créateur..."
              placeholderTextColor="#a8a29e"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={fetchSoaps}
              returnKeyType="search"
              accessibilityLabel="Rechercher des savons"
            />
          </View>
        </View>

        {/* Quick filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillsScroll}
          contentContainerStyle={styles.pillsContent}
        >
          {QUICK_FILTERS.map((f, index) => {
            const isActive = activeQuickFilter === f.value
            return (
              <TouchableOpacity
                key={f.value}
                style={[
                  styles.pill,
                  { backgroundColor: isActive ? colors.filterPillActive : colors.filterPillInactive },
                  index === 0 && styles.pillFirst,
                ]}
                onPress={() => handleQuickFilter(f.value)}
                accessibilityRole="button"
                accessibilityLabel={`Filtre ${f.label}`}
              >
                <Text
                  style={[
                    styles.pillText,
                    {
                      color: isActive ? '#ffffff' : colors.filterPillTextInactive,
                      fontFamily: isActive ? Fonts.bodyBold : Fonts.bodyMedium,
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            )
          })}

          {/* Advanced filters toggle */}
          <TouchableOpacity
            style={[
              styles.pill,
              {
                backgroundColor:
                  activeFilterCount > 0 ? colors.filterPillActive : colors.filterPillInactive,
              },
            ]}
            onPress={() => setShowFiltres(v => !v)}
            accessibilityRole="button"
            accessibilityLabel={`Filtres avancés${activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}`}
          >
            <Ionicons
              name="options-outline"
              size={12}
              color={activeFilterCount > 0 ? '#ffffff' : colors.filterPillTextInactive}
            />
            <Text
              style={[
                styles.pillText,
                {
                  color: activeFilterCount > 0 ? '#ffffff' : colors.filterPillTextInactive,
                  fontFamily: activeFilterCount > 0 ? Fonts.bodyBold : Fonts.bodyMedium,
                  marginLeft: 4,
                },
              ]}
            >
              {activeFilterCount > 0 ? `Filtres (${activeFilterCount})` : 'Filtres'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Advanced filters panel */}
        {showFiltres && (
          <FiltresFeed filtres={filtres} onChange={f => { setFiltres(f); setActiveQuickFilter('') }} />
        )}

        {/* CTA Card */}
        <TouchableOpacity
          style={styles.ctaCard}
          onPress={() => router.push('/(tabs)/creer')}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="Créez votre savon idéal"
        >
          <Text style={styles.ctaLabel}>L'ATELIER DE COSMÉTIQUE</Text>
          <Text style={styles.ctaTitle}>Créez Votre{'\n'}Savon Idéal</Text>
          <Text style={styles.ctaSubtitle}>Étape par étape</Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => router.push('/(tabs)/creer')}
            accessibilityRole="button"
            accessibilityLabel="Commencer à créer un savon"
          >
            <Text style={styles.ctaButtonText}>Commencer</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Tendances section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tendances</Text>
          <TouchableOpacity
            onPress={() => setTab('tendances')}
            accessibilityRole="button"
            accessibilityLabel="Voir tout les tendances"
          >
            <Text style={[styles.sectionLink, { color: colors.primary }]}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {soaps
            .slice()
            .sort((a, b) => b.fork_count - a.fork_count)
            .slice(0, 10)
            .map(item => (
              <View key={item.id} style={styles.horizontalCardWrapper}>
                <SavonCard soap={item} />
              </View>
            ))}
        </ScrollView>

        {/* Récents section */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Récents</Text>
          <TouchableOpacity
            onPress={() => setTab('recents')}
            accessibilityRole="button"
            accessibilityLabel="Voir tous les récents"
          >
            <Text style={[styles.sectionLink, { color: colors.primary }]}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {soaps
            .slice()
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 10)
            .map(item => (
              <View key={item.id} style={styles.horizontalCardWrapper}>
                <SavonCard soap={item} />
              </View>
            ))}
        </ScrollView>

        {/* Empty state */}
        {!loading && soaps.length === 0 && (
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Aucun savon trouvé
            </Text>
            <Text style={[styles.emptyHint, { color: colors.textTertiary }]}>
              Soyez le premier à publier !
            </Text>
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    height: 64,
    paddingTop: 16,
    backgroundColor: 'rgba(249,249,247,0.95)',
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#6c2f00',
    letterSpacing: -1,
  },
  headerIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search bar (sticky wrapper)
  searchContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#1a1c1b',
    padding: 0,
  },

  // Pills
  pillsScroll: {
    marginTop: 4,
  },
  pillsContent: {
    paddingRight: 24,
    gap: 8,
    alignItems: 'center',
  },
  pill: {
    height: 32,
    borderRadius: 9999,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  pillFirst: {
    marginLeft: 24,
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
  },

  // CTA Card
  ctaCard: {
    backgroundColor: '#6c2f00',
    borderRadius: 32,
    padding: 24,
    marginHorizontal: 24,
    marginTop: 24,
  },
  ctaLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  ctaTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 24,
    color: '#ffffff',
    lineHeight: 27.6,
    marginBottom: 20,
  },
  ctaSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 20,
    marginTop: -12,
  },
  ctaButton: {
    backgroundColor: '#ffdea5',
    borderRadius: 9999,
    paddingVertical: 8,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
    color: '#261900',
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 32,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
  },
  sectionLink: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
  },

  // Horizontal cards
  horizontalList: {
    paddingLeft: 24,
    paddingRight: 8,
    gap: 12,
  },
  horizontalCardWrapper: {
    width: 200,
  },

  // Empty
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
  },
  emptyHint: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    marginTop: 8,
  },

  bottomPad: {
    height: 40,
  },
})
