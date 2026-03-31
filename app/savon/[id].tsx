import { useEffect, useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Dimensions,
} from 'react-native'
import { Image } from 'expo-image'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { detecterAllergenes } from '@/lib/allergenes'
import { Flacon } from '@/components/flacon/Flacon'
import { Toast } from '@/components/ui/Toast'
import { optimizeImageUrl } from '@/lib/image'
import type { Soap, RecetteIngredient } from '@/types'

const SCREEN_WIDTH = Dimensions.get('window').width
const HEADER_HEIGHT = 340

/** Returns the appropriate Ionicons name for an ingredient category */
function categoryIcon(category: string): string {
  const map: Record<string, string> = {
    huile_base: 'water-outline',
    beurre: 'water-outline',
    actif: 'leaf-outline',
    huile_essentielle: 'flower-outline',
    colorant: 'color-palette-outline',
    tensioactif: 'beaker-outline',
  }
  return map[category] ?? 'sparkles-outline'
}

/** Generates a default description for the "Mot de la Créatrice" card */
function buildMotCreatrice(soap: Soap): string {
  const huileBase = soap.ingredients.find(
    ri => ri.ingredient.category === 'huile_base' || ri.ingredient.category === 'beurre'
  )
  const actif = soap.ingredients.find(ri => ri.ingredient.category === 'actif')
  const he = soap.ingredients.find(ri => ri.ingredient.category === 'huile_essentielle')

  const parts: string[] = []
  if (huileBase) parts.push(`une base nourrissante de ${huileBase.ingredient.name.toLowerCase()}`)
  if (actif) parts.push(`l'actif ciblé ${actif.ingredient.name.toLowerCase()}`)
  if (he) parts.push(`le parfum délicat de ${he.ingredient.name.toLowerCase()}`)

  if (parts.length === 0) {
    return 'Ce savon a été créé avec passion en suivant les meilleures pratiques artisanales.'
  }
  const last = parts.pop()!
  const joined = parts.length > 0 ? `${parts.join(', ')} et ${last}` : last
  return `Ce savon allie ${joined} pour une expérience de soin unique, élaboré avec passion et savoir-faire artisanal.`
}

export default function SavonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [soap, setSoap] = useState<Soap | null>(null)
  const [loading, setLoading] = useState(true)
  const [toastMessage, setToastMessage] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const [adding, setAdding] = useState(false)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favLoading, setFavLoading] = useState(false)

  const colors = useColors()
  const insets = useSafeAreaInsets()

  const showToast = (message: string) => {
    setToastMessage(message)
    setToastVisible(false)
    setTimeout(() => setToastVisible(true), 50)
  }
  const { session, profile } = useAuthStore()
  const { items: cartItems, addItem } = useCartStore()
  const { setRecette } = useRecetteStore()
  const router = useRouter()

  const isAlreadyInCart = soap ? cartItems.some(item => item.soap_id === soap.id) : false

  useEffect(() => {
    if (!id) return
    supabase
      .from('soaps')
      .select('*, profiles!soaps_user_id_fkey(username, avatar_url)')
      .eq('id', id)
      .single()
      .then(({ data }) => { setSoap(data as Soap); setLoading(false) })
  }, [id])

  // Check if already favorited
  useEffect(() => {
    if (!session || !id) return
    supabase
      .from('soaps')
      .select('id')
      .eq('user_id', session.user.id)
      .eq('forked_from', id)
      .maybeSingle()
      .then(({ data }) => setIsFavorited(!!data))
  }, [session, id])

  const handleToggleFavorite = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!soap || favLoading) return
    setFavLoading(true)
    if (isFavorited) {
      await supabase.from('soaps').delete().eq('user_id', session.user.id).eq('forked_from', soap.id)
      await supabase.from('soaps').update({ fork_count: Math.max(0, soap.fork_count - 1) }).eq('id', soap.id)
      setIsFavorited(false)
      showToast('Retiré des inspirations')
    } else {
      await supabase.from('soaps').insert({
        user_id: session.user.id,
        name: soap.name,
        mode: soap.mode,
        format: soap.format,
        body_zone: soap.body_zone,
        ingredients: soap.ingredients,
        color: soap.color,
        shape: soap.shape,
        scent_profile: soap.scent_profile,
        target_problem: soap.target_problem,
        texture: soap.texture,
        mousse: soap.mousse,
        forked_from: soap.id,
        is_public: false,
      })
      await supabase.from('soaps').update({ fork_count: soap.fork_count + 1 }).eq('id', soap.id)
      setIsFavorited(true)
      showToast('Ajouté aux inspirations ✓')
    }
    setFavLoading(false)
  }

  const handleForkToWizard = () => {
    if (!session) { router.push('/auth/login'); return }
    if (!soap) return
    setRecette({
      ingredients: soap.ingredients,
      format: soap.format,
      body_zone: soap.body_zone,
      skin_type: 'normale',
      target_problem: soap.target_problem || 'aucun',
      scent_profile: soap.scent_profile || 'neutre',
      color: soap.color || '#F5F0E8',
      shape: soap.shape,
      mode: soap.mode,
      texture: soap.texture || 'lisse',
      mousse: soap.mousse || 'moussant',
    })
    showToast('Recette chargée dans l\'Atelier')
    router.push({ pathname: '/(tabs)/creer', params: { step: 'flacon', copyName: `Copie de ${soap.name}` } })
  }

  const handleCommander = async () => {
    if (!soap) return
    if (!session) { router.push('/auth/login'); return }

    if (isAlreadyInCart) {
      router.push('/(tabs)/commander')
      return
    }

    setAdding(true)
    await addItem(session.user.id, soap)
    setAdding(false)
    showToast('Ajouté au panier ✓')
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }
  if (!soap) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textSecondary, fontFamily: Fonts.bodyMedium }}>Savon introuvable</Text>
      </View>
    )
  }

  const allergenes = detecterAllergenes(soap.ingredients, profile?.allergies ?? [])

  const formatLabel: Record<string, string> = {
    solide: 'SOLIDE',
    liquide: 'LIQUIDE',
  }
  const zoneLabel: Record<string, string> = {
    visage: 'VISAGE',
    corps: 'CORPS',
    mains: 'MAINS',
    cheveux: 'CHEVEUX',
  }
  const scentLabel: Record<string, string> = {
    boise: 'BOISÉ',
    floral: 'FLORAL',
    fruite: 'FRUITÉ',
    frais: 'FRAIS',
    neutre: 'NEUTRE',
  }

  const motCreatrice = buildMotCreatrice(soap)

  const isArtisanal = soap.target_problem && soap.target_problem !== 'aucun'

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Hero section ─── */}
        <View style={styles.heroContainer}>
          <View style={[styles.heroBackground, { backgroundColor: soap.color ?? '#e7e2da' }]}>
            {soap.image_url ? (
              <Image
                source={optimizeImageUrl(soap.image_url, 800)}
                style={styles.heroImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
              />
            ) : null}
          </View>

          {/* Top nav buttons */}
          <View style={[styles.navRow, { top: insets.top + 16 }]} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Retour"
            >
              <Ionicons name="arrow-back" size={16} color={colors.text} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navBtn}
              onPress={handleToggleFavorite}
              disabled={favLoading}
              accessibilityRole="button"
              accessibilityLabel={isFavorited ? "Retirer des inspirations" : "Ajouter aux inspirations"}
            >
              <Ionicons
                name={isFavorited ? 'heart' : 'heart-outline'}
                size={17}
                color={isFavorited ? '#e05555' : colors.text}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Info section ─── */}
        <View style={styles.infoSection}>
          {/* Row 1: Title + fork badge */}
          <View style={styles.titleRow}>
            <Text style={[styles.soapTitle, { color: colors.primary }]} numberOfLines={2}>{soap.name}</Text>
            <View style={styles.forkBadge}>
              <Ionicons name="star" size={15.75 * 0.75} color={colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={styles.forkBadgeText}>{soap.fork_count}</Text>
            </View>
          </View>

          {/* Row 2: Author */}
          <Text style={styles.authorText}>
            <Text style={[styles.authorPar, { color: colors.textSecondary }]}>par </Text>
            <Text style={[styles.authorHandle, { color: colors.primary }]}>@{soap.profiles?.username ?? '...'}</Text>
          </Text>

          {/* Row 3: Tags */}
          <View style={styles.tagsRow}>
            <View style={[styles.tagDefault, { backgroundColor: colors.border }]}>
              <Text style={[styles.tagTextDefault, { color: colors.textSecondary }]}>{formatLabel[soap.format] ?? soap.format.toUpperCase()}</Text>
            </View>
            <View style={[styles.tagDefault, { backgroundColor: colors.border }]}>
              <Text style={[styles.tagTextDefault, { color: colors.textSecondary }]}>{zoneLabel[soap.body_zone] ?? soap.body_zone.toUpperCase()}</Text>
            </View>
            {soap.scent_profile !== 'neutre' && (
              <View style={[styles.tagDefault, { backgroundColor: colors.border }]}>
                <Text style={[styles.tagTextDefault, { color: colors.textSecondary }]}>{scentLabel[soap.scent_profile] ?? soap.scent_profile.toUpperCase()}</Text>
              </View>
            )}
            {soap.target_problem && soap.target_problem !== 'aucun' && (
              <View style={styles.tagGolden}>
                <Text style={styles.tagTextGolden}>{soap.target_problem.toUpperCase()}</Text>
              </View>
            )}
          </View>
        </View>

        {/* ─── Danger allergen banner ─── */}
        {allergenes.allergenesDangereux.length > 0 && (
          <View style={[styles.dangerBanner, { backgroundColor: colors.danger, marginHorizontal: 24, marginBottom: 16 }]} accessibilityRole="alert">
            <Ionicons name="warning" size={16} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.dangerText}>
              Contient vos allergènes : {allergenes.allergenesDangereux.join(', ')}
            </Text>
          </View>
        )}

        {/* ─── Content section ─── */}
        <View style={styles.contentSection}>

          {/* Visualisation Atelier card */}
          <View style={[styles.atelierCard, { backgroundColor: colors.background }]}>
            <Text style={[styles.atelierLabel, { color: colors.overlay }]}>VISUALISATION ATELIER</Text>
            <View style={styles.atelierFlaconWrapper}>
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
                  texture: soap.texture ?? 'lisse',
                  mousse: soap.mousse ?? 'moussant',
                }}
                readonly
              />
            </View>
            <Text style={[styles.atelierCaption, { color: colors.textSecondary }]}>Composition stratifiée par densité</Text>
          </View>

          {/* Ingrédients Précieux section */}
          <View>
            <Text style={[styles.ingredientsSectionTitle, { color: colors.primary }]}>Ingrédients Précieux</Text>
            <View style={styles.ingredientsList}>
              {soap.ingredients.map((ri: RecetteIngredient) => (
                <View key={ri.ingredient.id} style={[styles.ingredientRow, { backgroundColor: colors.surface }]}>
                  <View style={[styles.ingredientIconBox, { backgroundColor: colors.primary + '0D' }]}>
                    <Ionicons
                      name={categoryIcon(ri.ingredient.category) as any}
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.ingredientInfo}>
                    <Text style={[styles.ingredientName, { color: colors.text }]} numberOfLines={1}>
                      {ri.ingredient.name}
                      <Text style={[styles.ingredientPct, { color: colors.textTertiary }]}>  {ri.pct}%</Text>
                    </Text>
                    <Text style={[styles.ingredientDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                      {ri.ingredient.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Le Mot de la Créatrice card */}
          <View style={[styles.motCard, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
            <Text style={[styles.motTitle, { color: colors.buttonPrimaryText }]}>Le Mot de la Créatrice</Text>
            <Text style={[styles.motDesc, { color: colors.buttonPrimaryText }]}>{motCreatrice}</Text>
          </View>

        </View>

        {/* Bottom spacer for sticky bar */}
        <View style={{ height: 110 }} />
      </ScrollView>

      {/* ─── Bottom sticky bar ─── */}
      <View style={[styles.stickyBar, { backgroundColor: colors.surface }]}>
        <View style={styles.stickyRow}>
          <TouchableOpacity
            style={[styles.forkBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
            onPress={handleForkToWizard}
            accessibilityRole="button"
            accessibilityLabel="Personnaliser ce savon dans l'Atelier"
            activeOpacity={0.75}
          >
            <Ionicons name="color-wand-outline" size={20} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.commanderBtn, { flex: 1, backgroundColor: adding ? colors.overlay : colors.primary }]}
            onPress={handleCommander}
            disabled={adding}
            accessibilityRole="button"
            accessibilityLabel={isAlreadyInCart ? "Commander" : "Ajouter au panier"}
            activeOpacity={adding ? 1 : 0.85}
          >
            {adding ? (
              <ActivityIndicator size="small" color={colors.buttonPrimaryText} />
            ) : (
              <Ionicons name="bag-outline" size={16} color={colors.buttonPrimaryText} />
            )}
            <Text style={[styles.commanderBtnText, { color: colors.buttonPrimaryText }]}>
              {adding ? 'Ajout...' : isAlreadyInCart ? 'Commander' : 'Ajouter au panier'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Toast message={toastMessage} visible={toastVisible} />
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 0 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  /* ── Hero ── */
  heroContainer: {
    width: SCREEN_WIDTH,
    height: HEADER_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },

  /* Nav buttons */
  navRow: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },

  /* ── Info section ── */
  infoSection: {
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 4,
    backgroundColor: 'transparent',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 12,
  },
  soapTitle: {
    flex: 1,
    fontFamily: Fonts.headingExtraBold,
    fontSize: 30,
    letterSpacing: -0.75,
  },
  forkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(254,214,91,0.2)',
    paddingLeft: 15,
    paddingRight: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginTop: 6,
  },
  forkBadgeText: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: '#735c00',
  },
  authorText: {
    marginBottom: 4,
  },
  authorPar: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 16,
  },
  authorHandle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 12,
  },
  tagDefault: {
    borderRadius: 9999,
    paddingVertical: 3,
    paddingHorizontal: 12,
  },
  tagTextDefault: {
    fontFamily: Fonts.heading,
    fontSize: 11,
    letterSpacing: 0.55,
  },
  tagGolden: {
    backgroundColor: 'rgba(254,214,91,0.4)',
    borderRadius: 9999,
    paddingVertical: 3,
    paddingHorizontal: 12,
  },
  tagTextGolden: {
    fontFamily: Fonts.heading,
    fontSize: 11,
    color: '#735c00',
    letterSpacing: 0.55,
  },

  /* ── Danger banner ── */
  dangerBanner: {
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dangerText: {
    fontFamily: Fonts.bodySemiBold,
    color: '#fff',
    fontSize: 13,
    flex: 1,
  },

  /* ── Content section ── */
  contentSection: {
    paddingHorizontal: 24,
    gap: 40,
  },

  /* Visualisation Atelier card */
  atelierCard: {
    borderRadius: 24,
    height: 312.5,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  atelierLabel: {
    fontFamily: Fonts.heading,
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
    marginLeft: 20,
  },
  atelierFlaconWrapper: {
    width: 112,
    height: 192,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 2,
    borderColor: '#ffffff',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  atelierCaption: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
  },

  /* Ingrédients Précieux */
  ingredientsSectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  ingredientsList: {
    gap: 10,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    height: 72,
    paddingHorizontal: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  ingredientIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    marginBottom: 2,
  },
  ingredientPct: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
  },
  ingredientDesc: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },

  /* Mot de la Créatrice card */
  motCard: {
    borderRadius: 24,
    padding: 32,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  motTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    marginBottom: 12,
  },
  motDesc: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 14,
    lineHeight: 22.75,
  },

  /* ── Sticky bottom bar ── */
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(218,194,182,0.1)',
    paddingBottom: 32,
    paddingTop: 17,
    paddingHorizontal: 24,
  },
  stickyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  forkBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commanderBtn: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  commanderBtnText: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 16,
  },
})
