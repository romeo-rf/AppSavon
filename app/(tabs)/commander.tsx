import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { RecapSavon } from '@/components/commande/RecapSavon'
import { ChoixTaille } from '@/components/commande/ChoixTaille'
import { FormulaireAdresse } from '@/components/commande/FormulaireAdresse'
import type { SoapSize } from '@/types'

type Step = 1 | 2 | 3

const STEP_LABELS = ['Configurer', 'Adresse', 'Confirmation']

const EMPTY_ADDRESS = { firstname: '', lastname: '', street: '', zip: '', city: '' }

export default function CommanderScreen() {
  const colors = useColors()
  const { session } = useAuthStore()
  const { items, updateItem, clearCart, total } = useCartStore()
  // For single-item compat: use first cart item if available
  const firstItem = items[0] ?? null
  const soap = firstItem?.soap ?? null
  const size: SoapSize = firstItem?.size ?? 'M'
  const quantity: number = firstItem?.quantity ?? 1
  const isGift: boolean = firstItem?.is_gift ?? false
  const giftMessage: string = firstItem?.gift_message ?? ''
  const setSize = (s: SoapSize) => { if (firstItem) updateItem(firstItem.id, { size: s }) }
  const setQuantity = (q: number) => { if (firstItem) updateItem(firstItem.id, { quantity: q }) }
  const setIsGift = (v: boolean) => { if (firstItem) updateItem(firstItem.id, { is_gift: v }) }
  const setGiftMessage = (m: string) => { if (firstItem) updateItem(firstItem.id, { gift_message: m }) }
  const reset = () => { if (session) clearCart(session.user.id) }
  const [step, setStep] = useState<Step>(1)
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  if (!session) {
    return (
      <View style={styles.noAuth}>
        <Text style={styles.noAuthTitle}>Connexion requise</Text>
        <Text style={styles.noAuthSub}>Vous devez être connecté pour commander.</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/auth/login')} accessibilityRole="button">
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (!soap) {
    return (
      <View style={styles.noAuth}>
        <Text style={styles.noAuthTitle}>Aucun savon sélectionné</Text>
        <Text style={styles.noAuthSub}>Créez ou choisissez un savon d'abord.</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/(tabs)/creer')} accessibilityRole="button">
          <Text style={styles.loginBtnText}>Créer un savon</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const canProceed = () => {
    if (step === 1) return quantity >= 1
    if (step === 2) return Object.values(address).every(v => v.trim().length > 0)
    return true
  }

  const handlePay = async () => {
    setLoading(true)
    const { error } = await supabase.from('orders').insert({
      user_id: session.user.id,
      soap_id: soap.id,
      size,
      quantity,
      gift_message: isGift && giftMessage.trim() ? giftMessage.trim() : null,
      address,
      status: 'confirmed',
    })
    setLoading(false)
    if (error) {
      Alert.alert('Erreur', 'Impossible de passer la commande. Réessayez.')
      return
    }
    reset()
    router.replace('/commande-success')
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Stepper */}
      <View style={styles.stepper}>
        {STEP_LABELS.map((label, i) => (
          <View key={label} style={styles.stepItem}>
            <View style={[styles.stepDot, step > i + 1 ? styles.stepDone : step === i + 1 ? styles.stepActive : styles.stepPending]}>
              <Text style={styles.stepDotText}>{step > i + 1 ? '✓' : i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, step === i + 1 && styles.stepLabelActive]}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentPadding}>
        {step === 1 && (
          <View>
            <Text style={styles.stepTitle}>Votre commande</Text>
            <RecapSavon soap={soap} />
            <ChoixTaille size={size} onSelect={setSize} />
            <Text style={styles.label}>Quantité</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))} accessibilityRole="button" accessibilityLabel="Diminuer la quantité">
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(Math.min(10, quantity + 1))} accessibilityRole="button" accessibilityLabel="Augmenter la quantité">
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.total}>Total : {total()}€</Text>
            <View style={styles.giftRow}>
              <Text style={styles.giftLabel}>🎁 C'est un cadeau ?</Text>
              <Switch value={isGift} onValueChange={setIsGift} trackColor={{ true: '#8B4513' }} accessibilityLabel="Cocher si c'est un cadeau" />
            </View>
            {isGift && (
              <TextInput
                style={styles.messageInput}
                placeholder="Message cadeau (facultatif)..."
                value={giftMessage}
                onChangeText={setGiftMessage}
                multiline
                numberOfLines={3}
                maxLength={200}
                accessibilityLabel="Message cadeau"
              />
            )}
          </View>
        )}

        {step === 2 && (
          <FormulaireAdresse address={address} onChange={setAddress} />
        )}

        {step === 3 && (
          <View>
            <Text style={styles.stepTitle}>Récapitulatif</Text>
            <RecapSavon soap={soap} />
            <Text style={styles.recapLine}>📦 Taille : {size} · {quantity} savon{quantity > 1 ? 's' : ''}</Text>
            {isGift && <Text style={styles.recapLine}>🎁 {giftMessage || 'Cadeau sans message'}</Text>}
            <Text style={styles.recapLine}>🏠 {address.firstname} {address.lastname}, {address.street}, {address.zip} {address.city}</Text>
            <Text style={styles.totalFinal}>Total : {total()}€</Text>
            <Text style={styles.paymentNote}>💳 Paiement sécurisé (démo)</Text>
          </View>
        )}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.navRow}>
        {step > 1 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(prev => (prev - 1) as Step)} accessibilityRole="button">
            <Text style={styles.backBtnText}>← Retour</Text>
          </TouchableOpacity>
        )}
        {step < 3 ? (
          <TouchableOpacity
            style={[styles.nextBtn, !canProceed() && styles.nextBtnDisabled]}
            disabled={!canProceed()}
            onPress={() => setStep(prev => (prev + 1) as Step)}
            accessibilityRole="button"
          >
            <Text style={styles.nextBtnText}>Suivant →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.payBtn, loading && styles.nextBtnDisabled]}
            disabled={loading}
            onPress={handlePay}
            accessibilityRole="button"
            accessibilityLabel="Confirmer la commande"
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.payBtnText}>✅ Confirmer la commande</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  noAuth: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noAuthTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  noAuthSub: { color: '#888', textAlign: 'center', marginBottom: 24 },
  loginBtn: { backgroundColor: '#8B4513', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  loginBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  stepper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#E0D8D0' },
  stepItem: { alignItems: 'center', flex: 1 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepActive: { backgroundColor: '#8B4513' },
  stepDone: { backgroundColor: '#5A7A3A' },
  stepPending: { backgroundColor: '#E0D8D0' },
  stepDotText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  stepLabel: { fontSize: 10, color: '#888' },
  stepLabelActive: { color: '#8B4513', fontWeight: '600' },
  content: { flex: 1 },
  contentPadding: { padding: 24 },
  stepTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 24, marginBottom: 16 },
  qtyBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#E0D8D0', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  qtyBtnText: { fontSize: 22, color: '#8B4513' },
  qtyValue: { fontSize: 22, fontWeight: 'bold', minWidth: 32, textAlign: 'center' },
  total: { fontSize: 18, fontWeight: '600', color: '#8B4513' },
  giftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  giftLabel: { fontSize: 16 },
  messageInput: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 12, fontSize: 14, backgroundColor: '#fff', minHeight: 80, textAlignVertical: 'top' },
  recapLine: { color: '#555', marginBottom: 8, fontSize: 14 },
  totalFinal: { fontSize: 22, fontWeight: 'bold', color: '#8B4513', marginTop: 16 },
  paymentNote: { color: '#888', fontSize: 13, marginTop: 8 },
  navRow: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#E0D8D0' },
  backBtn: { flex: 1, borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 14, alignItems: 'center' },
  backBtnText: { color: '#555', fontSize: 15 },
  nextBtn: { flex: 2, backgroundColor: '#8B4513', borderRadius: 12, padding: 14, alignItems: 'center' },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  payBtn: { flex: 2, backgroundColor: '#2D7A3A', borderRadius: 12, padding: 14, alignItems: 'center' },
  payBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
