import { useState, useEffect, useCallback } from 'react'
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ScrollView,
} from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { SavonCard } from '@/components/communaute/SavonCard'
import { FiltresFeed } from '@/components/communaute/FiltresFeed'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Sticky header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity
          style={styles.headerIcon}
          accessibilityRole="button"
          accessibilityLabel="Rechercher"
        >
          <Ionicons name="search" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={[Typography.appHeader, { color: colors.primary }]}>Mon Beau Savon</Text>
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
            <Ionicons name="search" size={15} color={colors.textTertiary} />
            <TextInput
              style={[Typography.body, { color: colors.text, padding: 0, flex: 1 }]}
              placeholder="Rechercher un savon ou un créateur..."
              placeholderTextColor={colors.textTertiary}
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
          {QUICK_FILTERS.map((f, index) => (
            <Chip
              key={f.value}
              label={f.label}
              selected={activeQuickFilter === f.value}
              onPress={() => handleQuickFilter(f.value)}
              accessibilityLabel={`Filtre ${f.label}`}
              style={index === 0 ? styles.pillFirst : undefined}
            />
          ))}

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
              color={activeFilterCount > 0 ? colors.buttonPrimaryText : colors.filterPillTextInactive}
            />
            <Text
              style={[
                styles.pillText,
                {
                  color: activeFilterCount > 0 ? colors.buttonPrimaryText : colors.filterPillTextInactive,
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
          style={[styles.ctaCard, { backgroundColor: colors.primary }]}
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
        <View style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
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
          <EmptyState
            title="Aucun savon trouvé"
            description="Soyez le premier à publier !"
          />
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
    paddingHorizontal: Spacing.lg,
    height: 64,
    paddingTop: Spacing.md,
  },
  headerIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search bar (sticky wrapper)
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm2,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm2,
  },

  // Pills
  pillsScroll: {
    marginTop: 4,
  },
  pillsContent: {
    paddingRight: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  pillFirst: {
    marginLeft: Spacing.lg,
  },
  pill: {
    height: 32,
    borderRadius: 9999,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
  },

  // CTA Card
  ctaCard: {
    borderRadius: 32,
    padding: Spacing.lg,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  ctaLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  ctaTitle: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 24,
    color: '#ffffff',
    lineHeight: 27.6,
    marginBottom: Spacing.md2,
  },
  ctaSubtitle: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: Spacing.md2,
    marginTop: -12,
  },
  ctaButton: {
    backgroundColor: '#ffdea5',
    borderRadius: 9999,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md2,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: '#261900',
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.sectionTitle,
  },
  sectionLink: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },

  // Horizontal cards
  horizontalList: {
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    gap: Spacing.sm2,
  },
  horizontalCardWrapper: {
    width: 200,
  },

  bottomPad: {
    height: 40,
  },
})
