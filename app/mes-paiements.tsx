import { useState } from 'react'
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Alert, Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useSettingsStore, type SavedCard, type CardBrand } from '@/store/useSettingsStore'

// ── Helpers ──────────────────────────────────────────────────────────────────

function detectBrand(number: string): CardBrand {
  const n = number.replace(/\s/g, '')
  if (n.startsWith('4')) return 'visa'
  if (n.startsWith('5')) return 'mastercard'
  if (n.startsWith('3')) return 'amex'
  return 'other'
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2)
  return digits
}

function brandIcon(brand: CardBrand): string {
  switch (brand) {
    case 'visa': return 'card'
    case 'mastercard': return 'card'
    case 'amex': return 'card'
    default: return 'card-outline'
  }
}

function brandLabel(brand: CardBrand): string {
  switch (brand) {
    case 'visa': return 'Visa'
    case 'mastercard': return 'Mastercard'
    case 'amex': return 'American Express'
    default: return 'Carte'
  }
}

function brandColor(brand: CardBrand): string {
  switch (brand) {
    case 'visa': return '#1A1F71'
    case 'mastercard': return '#EB001B'
    case 'amex': return '#007BC1'
    default: return '#546E7A'
  }
}

// ── Card chip ─────────────────────────────────────────────────────────────────
function CardChip({ card, onDelete }: { card: SavedCard; onDelete: () => void }) {
  const colors = useColors()
  const bg = brandColor(card.brand)

  return (
    <View style={[styles.cardChip, { backgroundColor: bg }]}>
      {/* Decorative circles */}
      <View style={styles.chipDecorA} />
      <View style={styles.chipDecorB} />

      <View style={styles.chipTop}>
        <View style={[styles.chipIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Ionicons name="card" size={16} color="#fff" />
        </View>
        <TouchableOpacity
          onPress={onDelete}
          style={styles.chipDelete}
          accessibilityRole="button"
          accessibilityLabel="Supprimer la carte"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="trash-outline" size={15} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </View>

      <Text style={styles.chipNumber}>•••• •••• •••• {card.last4}</Text>

      <View style={styles.chipBottom}>
        <View>
          <Text style={styles.chipLabel}>TITULAIRE</Text>
          <Text style={styles.chipHolder} numberOfLines={1}>{card.holderName.toUpperCase()}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.chipLabel}>EXPIRATION</Text>
          <Text style={styles.chipHolder}>{card.expiryMonth}/{card.expiryYear}</Text>
        </View>
      </View>
    </View>
  )
}

// ── Add card modal ────────────────────────────────────────────────────────────
function AddCardModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const { addCard } = useSettingsStore()

  const [number, setNumber] = useState('')
  const [holder, setHolder] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [cvvVisible, setCvvVisible] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const brand = detectBrand(number)
  const digits = number.replace(/\s/g, '')

  const reset = () => {
    setNumber(''); setHolder(''); setExpiry(''); setCvv(''); setErrors({})
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (digits.length < 16) e.number = 'Numéro de carte invalide'
    if (!holder.trim()) e.holder = 'Nom requis'
    const parts = expiry.split('/')
    if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) e.expiry = 'Format MM/AA'
    const month = parseInt(parts[0])
    if (month < 1 || month > 12) e.expiry = 'Mois invalide'
    if (cvv.length < 3) e.cvv = 'CVV invalide'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleAdd = () => {
    if (!validate()) return
    const parts = expiry.split('/')
    const card: SavedCard = {
      id: Date.now().toString(),
      holderName: holder.trim(),
      last4: digits.slice(-4),
      brand,
      expiryMonth: parts[0],
      expiryYear: parts[1],
    }
    addCard(card)
    reset()
    onClose()
  }

  const handleClose = () => { reset(); onClose() }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={[styles.modalRoot, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Modal header */}
        <View style={[styles.modalHeader, { borderBottomColor: colors.border, paddingTop: insets.top || Spacing.md }]}>
          <TouchableOpacity onPress={handleClose} accessibilityRole="button" accessibilityLabel="Fermer">
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Ajouter une carte</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.modalScroll, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Live card preview */}
          <View style={[styles.previewCard, { backgroundColor: digits.length ? brandColor(brand) : colors.textTertiary }]}>
            <View style={styles.chipDecorA} />
            <View style={styles.chipDecorB} />
            <View style={[styles.chipIcon, { backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start' }]}>
              <Ionicons name="card" size={16} color="#fff" />
            </View>
            <Text style={styles.chipNumber}>
              {number ? number.padEnd(19, ' ').replace(/ /g, ' ') : '•••• •••• •••• ••••'}
            </Text>
            <View style={styles.chipBottom}>
              <View>
                <Text style={styles.chipLabel}>TITULAIRE</Text>
                <Text style={styles.chipHolder}>{holder.toUpperCase() || 'VOTRE NOM'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.chipLabel}>EXPIRATION</Text>
                <Text style={styles.chipHolder}>{expiry || 'MM/AA'}</Text>
              </View>
            </View>
          </View>

          {/* Brand detected */}
          {digits.length > 0 && (
            <View style={[styles.brandRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="checkmark-circle" size={16} color={brandColor(brand)} />
              <Text style={[styles.brandLabel, { color: colors.textSecondary }]}>{brandLabel(brand)} détecté</Text>
            </View>
          )}

          {/* Fields */}
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Card number */}
            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Numéro de carte</Text>
              <View style={[styles.fieldRow, { backgroundColor: colors.inputBg, borderColor: errors.number ? colors.danger : colors.inputBorder }]}>
                <TextInput
                  style={[styles.fieldInput, { color: colors.text }]}
                  value={number}
                  onChangeText={v => { setNumber(formatCardNumber(v)); setErrors(e => ({ ...e, number: '' })) }}
                  placeholder="0000 0000 0000 0000"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="number-pad"
                  maxLength={19}
                  accessibilityLabel="Numéro de carte"
                />
                <Ionicons name="card-outline" size={18} color={colors.textTertiary} />
              </View>
              {errors.number ? <Text style={[styles.fieldError, { color: colors.danger }]}>{errors.number}</Text> : null}
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Holder name */}
            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Nom du titulaire</Text>
              <View style={[styles.fieldRow, { backgroundColor: colors.inputBg, borderColor: errors.holder ? colors.danger : colors.inputBorder }]}>
                <TextInput
                  style={[styles.fieldInput, { color: colors.text }]}
                  value={holder}
                  onChangeText={v => { setHolder(v); setErrors(e => ({ ...e, holder: '' })) }}
                  placeholder="Jean Dupont"
                  placeholderTextColor={colors.textTertiary}
                  autoCapitalize="characters"
                  accessibilityLabel="Nom du titulaire"
                />
              </View>
              {errors.holder ? <Text style={[styles.fieldError, { color: colors.danger }]}>{errors.holder}</Text> : null}
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Expiry + CVV */}
            <View style={styles.twoCol}>
              <View style={[styles.fieldWrap, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Date d'expiration</Text>
                <View style={[styles.fieldRow, { backgroundColor: colors.inputBg, borderColor: errors.expiry ? colors.danger : colors.inputBorder }]}>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text }]}
                    value={expiry}
                    onChangeText={v => { setExpiry(formatExpiry(v)); setErrors(e => ({ ...e, expiry: '' })) }}
                    placeholder="MM/AA"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="number-pad"
                    maxLength={5}
                    accessibilityLabel="Date d'expiration"
                  />
                </View>
                {errors.expiry ? <Text style={[styles.fieldError, { color: colors.danger }]}>{errors.expiry}</Text> : null}
              </View>

              <View style={[styles.fieldWrap, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>CVV</Text>
                <View style={[styles.fieldRow, { backgroundColor: colors.inputBg, borderColor: errors.cvv ? colors.danger : colors.inputBorder }]}>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text }]}
                    value={cvv}
                    onChangeText={v => { setCvv(v.replace(/\D/g, '').slice(0, 4)); setErrors(e => ({ ...e, cvv: '' })) }}
                    placeholder="•••"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry={!cvvVisible}
                    accessibilityLabel="CVV"
                  />
                  <TouchableOpacity onPress={() => setCvvVisible(v => !v)}>
                    <Ionicons name={cvvVisible ? 'eye-off-outline' : 'eye-outline'} size={16} color={colors.textTertiary} />
                  </TouchableOpacity>
                </View>
                {errors.cvv ? <Text style={[styles.fieldError, { color: colors.danger }]}>{errors.cvv}</Text> : null}
              </View>
            </View>
          </View>

          {/* Security note */}
          <View style={[styles.securityNote, { backgroundColor: colors.accent }]}>
            <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.securityText, { color: colors.textSecondary }]}>
              Connexion sécurisée SSL — numéro chiffré, jamais stocké en clair
            </Text>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={handleAdd}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Enregistrer la carte"
          >
            <Ionicons name="checkmark" size={18} color="#fff" />
            <Text style={styles.submitLabel}>Enregistrer la carte</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function MesPaiementsScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { cards, removeCard } = useSettingsStore()
  const [showModal, setShowModal] = useState(false)

  const handleDelete = (id: string, last4: string) => {
    Alert.alert('Supprimer la carte', `Supprimer la carte se terminant par ${last4} ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => removeCard(id) },
    ])
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Moyens de paiement</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}>

        {cards.length === 0 ? (
          /* ── Empty state ── */
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.emptyIconWrap, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="card-outline" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune carte enregistrée</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
              Ajoutez une carte pour régler vos commandes en toute simplicité.
            </Text>
          </View>
        ) : (
          /* ── Cards list ── */
          <>
            <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>MES CARTES</Text>
            {cards.map(card => (
              <CardChip
                key={card.id}
                card={card}
                onDelete={() => handleDelete(card.id, card.last4)}
              />
            ))}
          </>
        )}

        {/* ── Add card button ── */}
        <TouchableOpacity
          style={[styles.addBtn, { borderColor: colors.primary, backgroundColor: colors.surface }]}
          onPress={() => setShowModal(true)}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Ajouter une carte"
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          <Text style={[styles.addBtnLabel, { color: colors.primary }]}>Ajouter une carte</Text>
        </TouchableOpacity>

        {/* ── Security note ── */}
        <View style={[styles.securityNote, { backgroundColor: colors.accent }]}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.securityText, { color: colors.textSecondary }]}>
            Vos paiements sont sécurisés et chiffrés
          </Text>
        </View>
      </ScrollView>

      <AddCardModal visible={showModal} onClose={() => setShowModal(false)} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 36 },
  headerTitle: { fontFamily: Fonts.heading, fontSize: 17, letterSpacing: -0.4 },

  scroll: { padding: Spacing.md, gap: Spacing.sm2 },

  sectionLabel: { ...Typography.labelCaps, fontSize: 10, paddingHorizontal: 4 },

  // ── Card chip ──
  cardChip: {
    borderRadius: 20, padding: Spacing.md2, gap: Spacing.sm,
    overflow: 'hidden', position: 'relative',
  },
  chipDecorA: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -40,
  },
  chipDecorB: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.05)', bottom: -40, left: -20,
  },
  chipTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chipIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  chipDelete: { padding: 4 },
  chipNumber: {
    fontFamily: Fonts.labelSemiBold, fontSize: 18, color: '#fff',
    letterSpacing: 2, marginVertical: Spacing.sm,
  },
  chipBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  chipLabel: { fontFamily: Fonts.bodyMedium, fontSize: 9, color: 'rgba(255,255,255,0.6)', letterSpacing: 1 },
  chipHolder: { fontFamily: Fonts.heading, fontSize: 13, color: '#fff', marginTop: 2 },

  // ── Empty state ──
  emptyCard: {
    borderRadius: 16, borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm2,
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xs,
  },
  emptyTitle: { fontFamily: Fonts.headingSemiBold, fontSize: 16, letterSpacing: -0.3 },
  emptySubtitle: { ...Typography.bodySm, textAlign: 'center', maxWidth: 260 },

  // ── Add button ──
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed',
    paddingVertical: Spacing.md2, paddingHorizontal: Spacing.md, marginTop: Spacing.xs,
  },
  addBtnLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 15 },

  // ── Security note ──
  securityNote: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 12, paddingVertical: Spacing.sm2,
    paddingHorizontal: Spacing.md, marginTop: Spacing.xs,
  },
  securityText: { ...Typography.bodySm },

  // ── Modal ──
  modalRoot: { flex: 1 },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontFamily: Fonts.heading, fontSize: 17, letterSpacing: -0.4 },
  modalScroll: { padding: Spacing.md, gap: Spacing.sm2 },

  // ── Card preview ──
  previewCard: {
    borderRadius: 20, padding: Spacing.md2, gap: Spacing.sm,
    overflow: 'hidden', position: 'relative', marginBottom: Spacing.xs,
  },

  // ── Brand row ──
  brandRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    borderRadius: 10, borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.sm2, paddingVertical: 8,
  },
  brandLabel: { fontFamily: Fonts.bodyMedium, fontSize: 13 },

  // ── Form ──
  formCard: {
    borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md, gap: Spacing.sm2,
  },
  fieldWrap: { gap: 6 },
  fieldLabel: { fontFamily: Fonts.bodyMedium, fontSize: 12 },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderRadius: 12,
    paddingHorizontal: Spacing.md, height: 52,
  },
  fieldInput: { flex: 1, fontFamily: Fonts.bodyMedium, fontSize: 15 },
  fieldError: { fontFamily: Fonts.bodyMedium, fontSize: 11 },
  twoCol: { flexDirection: 'row', gap: Spacing.sm2 },
  divider: { height: StyleSheet.hairlineWidth },

  // ── Submit ──
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 14, paddingVertical: 16, marginTop: Spacing.xs,
  },
  submitLabel: { fontFamily: Fonts.heading, fontSize: 16, color: '#fff' },
})
