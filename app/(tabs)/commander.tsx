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

type Step = 1 | 2 | 3
type PaymentMethod = 'card' | 'apple' | 'paypal'

const STEP_LABELS = ['SAVON', 'ADRESSE', 'PAIEMENT'] as const
const EMPTY_ADDRESS = { firstname: '', lastname: '', street: '', zip: '', city: '' }

export default function CommanderScreen() {
  const router = useRouter()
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
    <View style={styles.container}>
      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerLeft}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={16} color="#1c1917" />
          <Text style={styles.headerTitle}>L'ATELIER</Text>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <Ionicons name="bag-outline" size={16} color="#1c1917" />
          {items.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{items.length}</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── STEPPER ── */}
      <View style={styles.stepper}>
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
                  <View style={styles.dotDone}>
                    <Ionicons name="checkmark" size={10} color="rgba(108,47,0,0.6)" />
                  </View>
                ) : isActive ? (
                  <View style={styles.dotActive}>
                    <Text style={styles.dotText}>{stepNum}</Text>
                  </View>
                ) : (
                  <View style={styles.dotInactive}>
                    <Text style={styles.dotTextInactive}>{stepNum}</Text>
                  </View>
                )}

                {/* Label */}
                <Text
                  style={[
                    styles.stepLabel,
                    isDone && styles.stepLabelDone,
                    isActive && styles.stepLabelActive,
                    isInactive && styles.stepLabelInactive,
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
            <Text style={styles.sectionTitle}>Ma Séléction</Text>

            {loading ? (
              <ActivityIndicator color="#6c2f00" style={{ marginTop: 40 }} />
            ) : (
              items.map(item => <CartItem key={item.id} item={item} />)
            )}

            {/* Add new soap dashed button */}
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setAddModal(true)}
              accessibilityRole="button"
              accessibilityLabel="Ajouter un nouveau savon"
            >
              <View style={styles.addBtnIcon}>
                <Ionicons name="add" size={20} color="#54433a" />
              </View>
              <Text style={styles.addBtnText}>AJOUTER UN NOUVEAU SAVON</Text>
            </TouchableOpacity>

            {/* Footer Step 1 */}
            <View style={styles.footerStep1}>
              <View style={styles.totalBlock}>
                <Text style={styles.totalLabel}>Total de la commande</Text>
                <Text style={styles.totalDelivery}>Livraison offerte</Text>
              </View>
              <Text style={styles.totalAmount}>{total()},00 €</Text>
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
            <Text style={styles.sectionTitle}>L'Adresse de livraison</Text>

            {/* Row 1: Prénom + Nom */}
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>PRÉNOM</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Jean"
                  placeholderTextColor="#877369"
                  value={address.firstname}
                  onChangeText={v => setAddress({ ...address, firstname: v })}
                  accessibilityLabel="Prénom"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>NOM</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Dupont"
                  placeholderTextColor="#877369"
                  value={address.lastname}
                  onChangeText={v => setAddress({ ...address, lastname: v })}
                  accessibilityLabel="Nom"
                />
              </View>
            </View>

            {/* Row 2: Rue */}
            <View style={styles.inputFull}>
              <Text style={styles.inputLabel}>RUE</Text>
              <TextInput
                style={styles.input}
                placeholder="12 rue de la Paix"
                placeholderTextColor="#877369"
                value={address.street}
                onChangeText={v => setAddress({ ...address, street: v })}
                accessibilityLabel="Rue"
              />
            </View>

            {/* Row 3: Code postal + Ville */}
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>CODE POSTAL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="75001"
                  placeholderTextColor="#877369"
                  value={address.zip}
                  onChangeText={v => setAddress({ ...address, zip: v })}
                  keyboardType="numeric"
                  accessibilityLabel="Code postal"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>VILLE</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Paris"
                  placeholderTextColor="#877369"
                  value={address.city}
                  onChangeText={v => setAddress({ ...address, city: v })}
                  accessibilityLabel="Ville"
                />
              </View>
            </View>

            {/* Footer Step 2 */}
            <View style={styles.footerStep1}>
              <View style={styles.totalBlock}>
                <Text style={styles.totalLabel}>Total de la commande</Text>
                <Text style={styles.totalDelivery}>Livraison offerte</Text>
              </View>
              <Text style={styles.totalAmount}>{total()},00 €</Text>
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
            <Text style={styles.sectionTitle}>Méthodes de paiement</Text>

            {/* Payment option: Carte Bancaire */}
            <TouchableOpacity
              style={[styles.paymentCard, paymentMethod === 'card' && styles.paymentCardSelected]}
              onPress={() => setPaymentMethod('card')}
              accessibilityRole="radio"
              accessibilityState={{ selected: paymentMethod === 'card' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: '#ffdbc9' }]}>
                <Ionicons name="card-outline" size={22} color="#6c2f00" />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={styles.paymentTitle}>Carte Bancaire</Text>
                <Text style={styles.paymentSubtitle}>Visa, Mastercard, CB</Text>
              </View>
              <View style={[styles.radioOuter, paymentMethod === 'card' && styles.radioOuterSelected]}>
                {paymentMethod === 'card' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            {/* Payment option: Apple Pay */}
            <TouchableOpacity
              style={[styles.paymentCard, paymentMethod === 'apple' && styles.paymentCardSelected]}
              onPress={() => setPaymentMethod('apple')}
              accessibilityRole="radio"
              accessibilityState={{ selected: paymentMethod === 'apple' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: '#eeeeec' }]}>
                <Ionicons name="phone-portrait-outline" size={22} color="#1a1c1b" />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={styles.paymentTitle}>Apple Pay</Text>
                <Text style={styles.paymentSubtitle}>Paiement instantané</Text>
              </View>
              <View style={[styles.radioOuter, paymentMethod === 'apple' && styles.radioOuterSelected]}>
                {paymentMethod === 'apple' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            {/* Payment option: PayPal */}
            <TouchableOpacity
              style={[styles.paymentCard, paymentMethod === 'paypal' && styles.paymentCardSelected]}
              onPress={() => setPaymentMethod('paypal')}
              accessibilityRole="radio"
              accessibilityState={{ selected: paymentMethod === 'paypal' }}
            >
              <View style={[styles.paymentIconCircle, { backgroundColor: '#eeeeec' }]}>
                <Ionicons name="logo-paypal" size={22} color="#003087" />
              </View>
              <View style={styles.paymentTextBlock}>
                <Text style={styles.paymentTitle}>PayPal</Text>
                <Text style={styles.paymentSubtitle}>Compte PayPal</Text>
              </View>
              <View style={[styles.radioOuter, paymentMethod === 'paypal' && styles.radioOuterSelected]}>
                {paymentMethod === 'paypal' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            {/* Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>RÉCAPITULATIF</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Articles ({items.length})</Text>
                <Text style={styles.summaryValue}>{total()},00 €</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Livraison artisanale</Text>
                <Text style={styles.summaryValueBrown}>Offerte</Text>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryTotalRow}>
                <View>
                  <Text style={styles.summaryTotalLabel}>TOTAL À RÉGLER</Text>
                  <View style={styles.tvaChip}>
                    <Text style={styles.tvaText}>TVA INCLUSE</Text>
                  </View>
                </View>
                <Text style={styles.summaryTotalAmount}>{total()},00 €</Text>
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

            <Text style={styles.stripeNote}>🔒 Paiement 100% sécurisé via Stripe</Text>
          </>
        )}
      </ScrollView>

      {/* ── BACK BUTTON (steps 2 & 3) ── */}
      {step > 1 && (
        <View style={styles.backRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setStep((step - 1) as Step)}
            accessibilityRole="button"
            accessibilityLabel="Retour à l'étape précédente"
          >
            <Ionicons name="arrow-back" size={16} color="#54433a" />
            <Text style={styles.backBtnText}>Retour</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── MODAL ajout savon ── */}
      <Modal visible={addModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Ajouter un savon</Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => { setAddModal(false); router.push('/(tabs)/creer') }}
              accessibilityRole="button"
            >
              <LinearGradient
                colors={['#6c2f00', '#8b4513']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalBtnGradient}
              >
                <Text style={styles.modalBtnText}>Créer un nouveau savon</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalBtnSecondary}
              onPress={() => { setAddModal(false); router.push('/(tabs)/profil') }}
              accessibilityRole="button"
            >
              <Text style={styles.modalBtnSecondaryText}>Choisir parmi mes savons</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAddModal(false)} accessibilityRole="button">
              <Text style={styles.modalCancel}>Annuler</Text>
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
    backgroundColor: '#fafaf8',
  },

  // ── HEADER ──
  header: {
    height: 80,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: 'rgba(250,250,248,0.7)',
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
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#1c1917',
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
    backgroundColor: '#6c2f00',
    borderRadius: 9999,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 10,
    color: '#ffffff',
  },

  // ── STEPPER ──
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(218,194,182,0.2)',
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
    backgroundColor: '#6c2f00',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6c2f00',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  dotDone: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(108,47,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotInactive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e8e8e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12,
    color: '#ffffff',
  },
  dotTextInactive: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12,
    color: '#54433a',
  },
  stepLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  stepLabelActive: {
    color: '#6c2f00',
  },
  stepLabelDone: {
    color: 'rgba(108,47,0,0.6)',
  },
  stepLabelInactive: {
    color: '#54433a',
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
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#1a1c1b',
    paddingHorizontal: 8,
    marginBottom: 4,
  },

  // ── ADD BUTTON ──
  addBtn: {
    borderWidth: 2,
    borderColor: '#dac2b6',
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
    backgroundColor: '#eeeeec',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#54433a',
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
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: '#1a1c1b',
  },
  totalDelivery: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: '#54433a',
  },
  totalAmount: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 30,
    color: '#6c2f00',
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
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    color: '#54433a',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#e2e3e1',
    borderRadius: 12,
    padding: 16,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: '#1a1c1b',
  },

  // ── STEP 3 PAYMENT CARDS ──
  paymentCard: {
    backgroundColor: '#ffffff',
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
  paymentCardSelected: {
    borderWidth: 1.5,
    borderColor: 'rgba(108,47,0,0.25)',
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
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: '#1a1c1b',
  },
  paymentSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: '#54433a',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#dac2b6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#6c2f00',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6c2f00',
  },

  // ── SUMMARY CARD ──
  summaryCard: {
    backgroundColor: '#f5f0e8',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.1)',
    padding: 20,
    gap: 12,
  },
  summaryLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: 'rgba(108,47,0,0.7)',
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
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#54433a',
  },
  summaryValue: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: '#1a1c1b',
  },
  summaryValueBrown: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: '#6c2f00',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(108,47,0,0.15)',
  },
  summaryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  summaryTotalLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    color: 'rgba(108,47,0,0.7)',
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
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 9,
    color: '#6c2f00',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryTotalAmount: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 30,
    color: '#6c2f00',
    letterSpacing: -0.75,
  },

  stripeNote: {
    textAlign: 'center',
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: '#54433a',
    marginTop: 4,
  },

  // ── BACK ROW ──
  backRow: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fafaf8',
    borderTopWidth: 1,
    borderTopColor: 'rgba(218,194,182,0.2)',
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
    borderColor: '#dac2b6',
  },
  backBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: '#54433a',
  },

  // ── MODAL ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#1a1c1b',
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
    color: '#ffffff',
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
  },
  modalBtnSecondary: {
    borderWidth: 2,
    borderColor: '#6c2f00',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  modalBtnSecondaryText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: '#6c2f00',
  },
  modalCancel: {
    textAlign: 'center',
    padding: 12,
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: '#54433a',
  },
})
