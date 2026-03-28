import { useEffect, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  ActivityIndicator,
  TextInput,
  Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { CartItem } from '@/components/commande/CartItem'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'

type Step = 1 | 2 | 3
type PaymentMethod = 'card' | 'apple' | 'paypal'

const STEP_LABELS = ['SAVON', 'ADRESSE', 'PAIEMENT'] as const
const EMPTY_ADDRESS = { firstname: '', lastname: '', street: '', zip: '', city: '' }

export default function CommanderScreen() {
  const router = useRouter()
  const colors = useColors()
  const { session } = useAuthStore()
  const { items, loading, fetchCart, clearCart, total } = useCartStore()
  const [step, setStep] = useState<Step>(1)
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [addModal, setAddModal] = useState(false)
  const [paying, setPaying] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card')

  useEffect(() => {
    if (session) fetchCart(session.user.id)
  }, [session])

  const handleNextFromStep1 = () => {
    if (items.length === 0) return
    if (!session) { router.push('/auth/login'); return }
    setStep(2)
  }

  const handlePay = async () => {
    if (!session) return
    setPaying(true)
    for (const item of items) {
      await supabase.from('orders').insert({
        user_id: session.user.id,
        soap_id: item.soap_id,
        size: item.size,
        quantity: item.quantity,
        gift_message: item.is_gift && item.gift_message ? item.gift_message : null,
        address,
        status: 'confirmed',
      })
    }
    await clearCart(session.user.id)
    setPaying(false)
    router.replace('/commande-success')
  }

  const canGoToStep2 = items.length > 0
  const canPay = Object.values(address).every(v => v.trim().length > 0)

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── HEADER ── */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={styles.headerLeft}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={16} color={colors.text} />
          <Text style={[styles.headerTitle, { color: colors.text }]}>L'ATELIER</Text>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <Ionicons name="bag-outline" size={16} color={colors.text} />
          {items.length > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.badgeText, { color: colors.buttonPrimaryText }]}>{items.length}</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── STEPPER ── */}
      <View style={[styles.stepper, { backgroundColor: colors.surface, borderBottomColor: 'rgba(218,194,182,0.2)' }]}>
        {STEP_LABELS.map((label, i) => {
          const stepNum = (i + 1) as Step
          const isActive = step === stepNum
          const isDone = step > stepNum
          const isInactive = step < stepNum

          return (
            <View key={label} style={styles.stepWrapper}>
              {/* Connector left */}
              {i > 0 && (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: isDone || isActive ? 'rgba(108,47,0,0.2)' : 'rgba(218,194,182,0.3)' },
                  ]}
                />
              )}

              <View style={styles.stepItem}>
                {/* Dot */}
                {isDone ? (
                  <View style={[styles.dotDone, { backgroundColor: 'rgba(108,47,0,0.2)' }]}>
                    <Ionicons name="checkmark" size={10} color="rgba(108,47,0,0.6)" />
                  </View>
                ) : isActive ? (
                  <View style={[styles.dotActive, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
                    <Text style={[styles.dotText, { color: colors.buttonPrimaryText }]}>{stepNum}</Text>
                  </View>
                ) : (
                  <View style={[styles.dotInactive, { backgroundColor: colors.border }]}>
                    <Text style={[styles.dotTextInactive, { color: colors.textSecondary }]}>{stepNum}</Text>
                  </View>
                )}

                {/* Label */}
                <Text
                  style={[
                    styles.stepLabel,
                    isDone && { color: 'rgba(108,47,0,0.6)' },
                    isActive && { color: colors.primary },
                    isInactive && { color: colors.textSecondary },
                  ]}
                >
                  {label}
                </Text>
              </View>

              {/* Connector right */}
              {i < STEP_LABELS.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: isActive || isDone ? 'rgba(108,47,0,0.2)' : 'rgba(218,194,182,0.3)' },
                  ]}
                />
              )}
            </View>
          )
        })}
      </View>

      {/* ── CONTENT ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* STEP 1: Ma Séléction */}
        {step === 1 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Ma Séléction</Text>

            {loading ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
            ) : (
              items.map(item => <CartItem key={item.id} item={item} />)
            )}

            {/* Add new soap dashed button */}
            <TouchableOpacity
              style={[styles.addBtn, { borderColor: 'colors.border' }]}
              onPress={() => setAddModal(true)}
              accessibilityRole="button"
              accessibilityLabel="Ajouter un nouveau savon"
            >
              <View style={[styles.addBtnIcon, { backgroundColor: colors.filterPillInactive }]}>
                <Ionicons name="add" size={20} color={colors.textSecondary} />
              </View>
              <Text style={[styles.addBtnText, { color: colors.textSecondary }]}>AJOUTER UN NOUVEAU SAVON</Text>
            </TouchableOpacity>

            {/* Footer Step 1 */}
            <View style={styles.footerStep1}>
              <View style={styles.totalBlock}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>Total de la commande</Text>
                <Text style={[styles.totalDelivery, { color: colors.textSecondary }]}>Livraison offerte</Text>
              </View>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>{total()},00 €</Text>
            </View>

            <PrimaryButton
              label="Payer la commande"
              onPress={handleNextFromStep1}
              disabled={!canGoToStep2}
              showArrow
            />
          </>
        )}

        {/* STEP 2: L'Adresse de livraison */}
        {step === 2 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>L'Adresse de livraison</Text>

            {/* Row 1: Prénom + Nom */}
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>PRÉNOM</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
                  placeholder="Jean"
                  placeholderTextColor={colors.textTertiary}
                  value={address.firstname}
                  onChangeText={v => setAddress({ ...address, firstname: v })}
                  accessibilityLabel="Prénom"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>NOM</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
                  placeholder="Dupont"
                  placeholderTextColor={colors.textTertiary}
                  value={address.lastname}
                  onChangeText={v => setAddress({ ...address, lastname: v })}
                  accessibilityLabel="Nom"
                />
              </View>
            </View>

            {/* Row 2: Rue */}
            <View style={styles.inputFull}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>RUE</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
                placeholder="12 rue de la Paix"
                placeholderTextColor={colors.textTertiary}
                value={address.street}
                onChangeText={v => setAddress({ ...address, street: v })}
                accessibilityLabel="Rue"
              />
            </View>

            {/* Row 3: Code postal + Ville */}
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>CODE POSTAL</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
                  placeholder="75001"
                  placeholderTextColor={colors.textTertiary}
                  value={address.zip}
                  onChangeText={v => setAddress({ ...address, zip: v })}
                  keyboardType="numeric"
                  accessibilityLabel="Code postal"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>VILLE</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
                  placeholder="Paris"
                  placeholderTextColor={colors.textTertiary}
                  value={address.city}
                  onChangeText={v => setAddress({ ...address, city: v })}
                  accessibilityLabel="Ville"
                />
              </View>
            </View>

            {/* Footer Step 2 */}
            <View style={styles.footerStep1}>
              <View style={styles.totalBlock}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>Total de la commande</Text>
                <Text style={[styles.totalDelivery, { color: colors.textSecondary }]}>Livraison offerte</Text>
              </View>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>{total()},00 €</Text>
            </View>

            <PrimaryButton
              label="Payer la commande"
              onPress={() => setStep(3)}
              disabled={!canPay}
              showArrow
            />
          </>
        )}

        {/* STEP 3: Méthodes de paiement */}
        {step === 3 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Méthodes de paiement</Text>

            {/* Payment option: Carte Bancaire */}
            <TouchableOpacity
              style={[styles.paymentCard, { backgroundColor: colors.surface }, paymentMethod === 'card' && { borderWidth: 1.5, borderColor: 'rgba(108,47,0,0.25)' }]}
              onPress={() => setPaymentMethod('card')}
              accessibilityRole="radio"
              accessibilityLabel="Carte Bancaire"
              accessibilityState={{ selected: paymentMethod === 'card' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: 'colors.accent' }]}>
                <Ionicons name="card-outline" size={22} color={colors.primary} />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={[styles.paymentTitle, { color: colors.text }]}>Carte Bancaire</Text>
                <Text style={[styles.paymentSubtitle, { color: colors.textSecondary }]}>Visa, Mastercard, CB</Text>
              </View>
              <View style={[styles.radioOuter, { borderColor: 'colors.border' }, paymentMethod === 'card' && { borderColor: colors.primary }]}>
                {paymentMethod === 'card' && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>

            {/* Payment option: Apple Pay */}
            <TouchableOpacity
              style={[styles.paymentCard, { backgroundColor: colors.surface }, paymentMethod === 'apple' && { borderWidth: 1.5, borderColor: 'rgba(108,47,0,0.25)' }]}
              onPress={() => setPaymentMethod('apple')}
              accessibilityRole="radio"
              accessibilityLabel="Apple Pay"
              accessibilityState={{ selected: paymentMethod === 'apple' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: colors.filterPillInactive }]}>
                <Ionicons name="phone-portrait-outline" size={22} color={colors.text} />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={[styles.paymentTitle, { color: colors.text }]}>Apple Pay</Text>
                <Text style={[styles.paymentSubtitle, { color: colors.textSecondary }]}>Paiement instantané</Text>
              </View>
              <View style={[styles.radioOuter, { borderColor: 'colors.border' }, paymentMethod === 'apple' && { borderColor: colors.primary }]}>
                {paymentMethod === 'apple' && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>

            {/* Payment option: PayPal */}
            <TouchableOpacity
              style={[styles.paymentCard, { backgroundColor: colors.surface }, paymentMethod === 'paypal' && { borderWidth: 1.5, borderColor: 'rgba(108,47,0,0.25)' }]}
              onPress={() => setPaymentMethod('paypal')}
              accessibilityRole="radio"
              accessibilityLabel="PayPal"
              accessibilityState={{ selected: paymentMethod === 'paypal' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: colors.filterPillInactive }]}>
                <Ionicons name="logo-paypal" size={22} color="#003087" />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={[styles.paymentTitle, { color: colors.text }]}>PayPal</Text>
                <Text style={[styles.paymentSubtitle, { color: colors.textSecondary }]}>Compte PayPal</Text>
              </View>
              <View style={[styles.radioOuter, { borderColor: 'colors.border' }, paymentMethod === 'paypal' && { borderColor: colors.primary }]}>
                {paymentMethod === 'paypal' && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>

            {/* Summary */}
            <View style={[styles.summaryCard, { backgroundColor: colors.accent, borderColor: 'rgba(218,194,182,0.1)' }]}>
              <Text style={[styles.summaryLabel, { color: 'rgba(108,47,0,0.7)' }]}>RÉCAPITULATIF</Text>

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryKey, { color: colors.textSecondary }]}>Articles ({items.length})</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>{total()},00 €</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryKey, { color: colors.textSecondary }]}>Livraison artisanale</Text>
                <Text style={[styles.summaryValueBrown, { color: colors.primary }]}>Offerte</Text>
              </View>

              <View style={[styles.summaryDivider, { backgroundColor: 'rgba(108,47,0,0.15)' }]} />

              <View style={styles.summaryTotalRow}>
                <View>
                  <Text style={[styles.summaryTotalLabel, { color: 'rgba(108,47,0,0.7)' }]}>TOTAL À RÉGLER</Text>
                  <View style={styles.tvaChip}>
                    <Text style={[styles.tvaText, { color: colors.primary }]}>TVA INCLUSE</Text>
                  </View>
                </View>
                <Text style={[styles.summaryTotalAmount, { color: colors.primary }]}>{total()},00 €</Text>
              </View>
            </View>

            {/* Pay button */}
            <PrimaryButton
              label={paying ? 'Traitement…' : 'Payer la commande'}
              onPress={handlePay}
              disabled={paying}
              loading={paying}
              showArrow={!paying}
            />

            <Text style={[styles.stripeNote, { color: colors.textSecondary }]}>🔒 Paiement 100% sécurisé via Stripe</Text>
          </>
        )}
      </ScrollView>

      {/* ── BACK BUTTON (steps 2 & 3) ── */}
      {step > 1 && (
        <View style={[styles.backRow, { backgroundColor: colors.background, borderTopColor: 'rgba(218,194,182,0.2)' }]}>
          <TouchableOpacity
            style={[styles.backBtn, { borderColor: 'colors.border' }]}
            onPress={() => setStep((step - 1) as Step)}
            accessibilityRole="button"
            accessibilityLabel="Retour à l'étape précédente"
          >
            <Ionicons name="arrow-back" size={16} color={colors.textSecondary} />
            <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>Retour</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── MODAL ajout savon ── */}
      <Modal visible={addModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Ajouter un savon</Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => { setAddModal(false); router.push('/(tabs)/creer') }}
              accessibilityRole="button"
              accessibilityLabel="Créer un nouveau savon"
            >
              <LinearGradient
                colors={colors.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalBtnGradient}
              >
                <Text style={[styles.modalBtnText, { color: colors.buttonPrimaryText }]}>Créer un nouveau savon</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtnSecondary, { borderColor: colors.primary }]}
              onPress={() => { setAddModal(false); router.push('/(tabs)/profil') }}
              accessibilityRole="button"
              accessibilityLabel="Choisir parmi mes savons"
            >
              <Text style={[styles.modalBtnSecondaryText, { color: colors.primary }]}>Choisir parmi mes savons</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setAddModal(false)}
              accessibilityRole="button"
              accessibilityLabel="Annuler"
            >
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ── HEADER ──
  header: {
    height: 80,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -1,
    textTransform: 'uppercase',
  },
  headerRight: {
    position: 'relative',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    borderRadius: 9999,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: Fonts.heading,
    fontSize: 10,
  },

  // ── STEPPER ──
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  stepWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepItem: {
    alignItems: 'center',
    gap: 4,
  },
  connector: {
    flex: 1,
    height: 2,
  },
  dotActive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  dotDone: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotInactive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    fontFamily: Fonts.heading,
    fontSize: 12,
  },
  dotTextInactive: {
    fontFamily: Fonts.heading,
    fontSize: 12,
  },
  stepLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // ── SCROLL ──
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 12,
  },

  // ── SECTION TITLE ──
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    paddingHorizontal: 8,
    marginBottom: 4,
  },

  // ── ADD BUTTON ──
  addBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 12,
  },
  addBtnIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },

  // ── FOOTER TOTAL BLOCK (step 1 & 2) ──
  footerStep1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginTop: 4,
  },
  totalBlock: {
    gap: 2,
  },
  totalLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },
  totalDelivery: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
  },
  totalAmount: {
    fontFamily: Fonts.heading,
    fontSize: 30,
    letterSpacing: -0.75,
  },

  // ── STEP 2 INPUTS ──
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
    gap: 6,
  },
  inputFull: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontFamily: Fonts.bodyRegular,
    fontSize: 14,
  },

  // ── STEP 3 PAYMENT CARDS ──
  paymentCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  paymentIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentTextBlock: {
    flex: 1,
    gap: 2,
  },
  paymentTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
  },
  paymentSubtitle: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  // ── SUMMARY CARD ──
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  summaryLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryKey: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
  },
  summaryValue: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },
  summaryValueBrown: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },
  summaryDivider: {
    height: 1,
  },
  summaryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  summaryTotalLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  tvaChip: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  tvaText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryTotalAmount: {
    fontFamily: Fonts.heading,
    fontSize: 30,
    letterSpacing: -0.75,
  },

  stripeNote: {
    textAlign: 'center',
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    marginTop: 4,
  },

  // ── BACK ROW ──
  backRow: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
  },
  backBtnText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },

  // ── MODAL ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  modalBtnGradient: {
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  modalBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
  },
  modalBtnSecondary: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  modalBtnSecondaryText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
  },
  modalCancel: {
    textAlign: 'center',
    padding: 12,
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
  },
})
