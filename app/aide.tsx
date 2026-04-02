import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true)
}

// ── FAQ data ─────────────────────────────────────────────────────────────────

interface FaqItem {
  id: number
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 1,
    question: 'Comment passer une commande ?',
    answer:
      'Parcourez les savons depuis l\'accueil ou l\'onglet Découvrir. Appuyez sur un savon pour ouvrir sa fiche, puis sur "Ajouter au panier". Une fois vos articles sélectionnés, rendez-vous dans votre panier via l\'onglet Commander, vérifiez votre sélection et appuyez sur "Valider la commande" pour finaliser l\'achat.',
  },
  {
    id: 2,
    question: 'Quels sont les délais de livraison ?',
    answer:
      'Les commandes sont expédiées sous 1 à 2 jours ouvrés après confirmation du paiement. La livraison en France métropolitaine est ensuite effectuée sous 3 à 5 jours ouvrés. Vous recevrez un e-mail de confirmation avec un numéro de suivi dès l\'expédition de votre colis.',
  },
  {
    id: 3,
    question: 'Comment fonctionne la personnalisation des savons ?',
    answer:
      'Depuis l\'onglet Créer, notre assistant vous guide pas à pas pour concevoir votre savon sur-mesure. Choisissez vos ingrédients, vos huiles essentielles, votre parfum et votre forme. Une fois votre recette validée, l\'artisan la fabrique à la main et vous l\'envoie directement. Le délai de fabrication est d\'environ 5 à 7 jours en plus du délai de livraison.',
  },
  {
    id: 4,
    question: 'Puis-je retourner un savon ?',
    answer:
      'Vous disposez de 14 jours à compter de la réception de votre commande pour exercer votre droit de rétractation. Les savons doivent être retournés dans leur emballage d\'origine, non ouverts et en parfait état. Les savons personnalisés (créés via l\'onglet Créer) ne sont pas éligibles au retour, sauf défaut de fabrication. Contactez-nous pour initier un retour.',
  },
  {
    id: 5,
    question: 'Comment contacter un artisan ?',
    answer:
      'Sur la fiche produit de chaque savon, vous trouverez le profil de l\'artisan avec un bouton "Contacter". Vous pouvez lui envoyer un message directement via la messagerie intégrée pour poser des questions sur ses créations, ses ingrédients ou pour une commande spéciale.',
  },
  {
    id: 6,
    question: 'Mon paiement est-il sécurisé ?',
    answer:
      'Oui, toutes vos transactions sont protégées par un chiffrement SSL 256 bits. Nous ne stockons jamais vos données bancaires sur nos serveurs : le traitement des paiements est confié à Stripe, certifié PCI-DSS niveau 1. Vous pouvez payer par carte bancaire ou PayPal en toute sécurité.',
  },
]

// ── Accordion item ────────────────────────────────────────────────────────────

function AccordionItem({
  item,
  isOpen,
  onPress,
}: {
  item: FaqItem
  isOpen: boolean
  onPress: () => void
}) {
  const colors = useColors()

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={item.question}
      accessibilityState={{ expanded: isOpen }}
    >
      <View style={styles.accordionHeader}>
        <Text
          style={[
            styles.questionText,
            { color: isOpen ? colors.primary : colors.text },
          ]}
        >
          {item.question}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={isOpen ? colors.primary : colors.textTertiary}
        />
      </View>
      {isOpen && (
        <View style={[styles.answerContainer, { borderTopColor: colors.border }]}>
          <Text style={[styles.answerText, { color: colors.textSecondary }]}>
            {item.answer}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

// ── Divider ───────────────────────────────────────────────────────────────────

function Divider() {
  const colors = useColors()
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function AideScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()

  const [openId, setOpenId] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const handleToggle = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
    setOpenId(prev => (prev === id ? null : id))
  }

  const filteredItems = FAQ_ITEMS.filter(item =>
    searchQuery.trim() === '' ||
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Centre d'aide</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* ── Search bar ── */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.searchBg },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher une question…"
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Rechercher dans la FAQ"
          />
          {searchQuery.length > 0 && Platform.OS === 'android' && (
            <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Effacer la recherche">
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Section label ── */}
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
          QUESTIONS FRÉQUENTES
        </Text>

        {/* ── FAQ accordion card ── */}
        {filteredItems.length > 0 ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {filteredItems.map((item, index) => (
              <View key={item.id}>
                <AccordionItem
                  item={item}
                  isOpen={openId === item.id}
                  onPress={() => handleToggle(item.id)}
                />
                {index < filteredItems.length - 1 && <Divider />}
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={32} color={colors.textTertiary} style={{ marginBottom: Spacing.sm }} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun résultat</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
              Essayez un autre mot-clé ou parcourez toutes les questions.
            </Text>
          </View>
        )}

        {/* ── Contact nudge ── */}
        <View style={[styles.contactCard, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
          <View style={styles.contactContent}>
            <Text style={[styles.contactTitle, { color: colors.text }]}>
              Vous n'avez pas trouvé votre réponse ?
            </Text>
            <Text style={[styles.contactSubtitle, { color: colors.textTertiary }]}>
              Notre équipe est disponible du lundi au vendredi, de 9h à 18h.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 36 },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.4,
  },

  // Scroll
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm2,
  },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: Spacing.sm2,
    paddingVertical: Platform.OS === 'ios' ? 11 : 8,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    padding: 0,
  },

  // Section label
  sectionLabel: {
    ...Typography.labelCaps,
    fontSize: 10,
    paddingHorizontal: 4,
    marginTop: Spacing.xs,
  },

  // FAQ card
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },

  // Accordion row
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 15,
    gap: Spacing.sm2,
  },
  questionText: {
    flex: 1,
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
  },
  answerContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm2,
    paddingBottom: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  answerText: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 14,
    lineHeight: 22,
  },

  // Divider
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.md,
  },

  // Empty state
  emptyState: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 16,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Contact nudge card
  contactCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.sm2,
    marginTop: Spacing.xs,
  },
  contactContent: { flex: 1, gap: 4 },
  contactTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  contactSubtitle: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
  },
})
