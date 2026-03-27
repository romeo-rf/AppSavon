import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { CartItem } from '@/components/commande/CartItem'
import { FormulaireAdresse } from '@/components/commande/FormulaireAdresse'

type Step = 1 | 2 | 3
const STEP_LABELS = ['Ma Sélection', 'Adresse', 'Paiement']
const EMPTY_ADDRESS = { firstname: '', lastname: '', street: '', zip: '', city: '' }

export default function CommanderScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { items, loading, fetchCart, clearCart, total } = useCartStore()
  const [step, setStep] = useState<Step>(1)
  const [address, setAddress] = useState(EMPTY_ADDRESS)
  const [addModal, setAddModal] = useState(false)
  const [paying, setPaying] = useState(false)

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
      <View style={[styles.stepper, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {STEP_LABELS.map((label, i) => (
          <View key={label} style={styles.stepItem}>
            <View style={[
              styles.stepDot,
              step > i + 1 ? { backgroundColor: '#5A7A3A' }
              : step === i + 1 ? { backgroundColor: colors.primary }
              : { backgroundColor: colors.border }
            ]}>
              <Text style={styles.stepDotText}>{step > i + 1 ? '✓' : i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, step === i + 1 && { color: colors.primary, fontWeight: '600' }]}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}>
        {step === 1 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Ma Sélection</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Gérez vos créations avant la commande.</Text>
            {loading
              ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
              : items.map(item => <CartItem key={item.id} item={item} />)
            }
            <TouchableOpacity
              style={[styles.addBtn, { borderColor: colors.primary }]}
              onPress={() => setAddModal(true)}
              accessibilityRole="button"
              accessibilityLabel="Ajouter un nouveau savon"
            >
              <Text style={[styles.addBtnText, { color: colors.primary }]}>+ AJOUTER UN NOUVEAU SAVON</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Adresse de livraison</Text>
            <FormulaireAdresse address={address} onChange={setAddress} />
          </>
        )}

        {step === 3 && (
          <>
            <Text style={[styles.title, { color: colors.text }]}>Paiement</Text>
            <Text style={[styles.totalFinal, { color: colors.primary }]}>Total : {total()}€</Text>
            <Text style={[styles.payNote, { color: colors.textSecondary }]}>💳 Paiement sécurisé (démo)</Text>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        {step === 1 && (
          <>
            <Text style={[styles.footerTotal, { color: colors.text }]}>
              TOTAL ESTIMÉ{'\n'}<Text style={[styles.footerTotalAmount, { color: colors.text }]}>{total()},00€</Text>
            </Text>
            <TouchableOpacity
              style={[styles.cta, !canGoToStep2 && styles.ctaDisabled, { backgroundColor: colors.primary }]}
              disabled={!canGoToStep2}
              onPress={handleNextFromStep1}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Valider ma commande →</Text>
            </TouchableOpacity>
          </>
        )}
        {step === 2 && (
          <View style={styles.navRow}>
            <TouchableOpacity style={[styles.backBtn, { borderColor: colors.border }]} onPress={() => setStep(1)} accessibilityRole="button">
              <Text style={[styles.backBtnText, { color: colors.text }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cta, !canPay && styles.ctaDisabled, { backgroundColor: colors.primary }]}
              disabled={!canPay}
              onPress={() => setStep(3)}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>Suivant →</Text>
            </TouchableOpacity>
          </View>
        )}
        {step === 3 && (
          <View style={styles.navRow}>
            <TouchableOpacity style={[styles.backBtn, { borderColor: colors.border }]} onPress={() => setStep(2)} accessibilityRole="button">
              <Text style={[styles.backBtnText, { color: colors.text }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cta, paying && styles.ctaDisabled, { backgroundColor: '#2D7A3A' }]}
              disabled={paying}
              onPress={handlePay}
              accessibilityRole="button"
              accessibilityLabel="Confirmer la commande"
            >
              {paying ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Payer {total()}€ ✓</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Modal visible={addModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Ajouter un savon</Text>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              onPress={() => { setAddModal(false); router.push('/(tabs)/creer') }}
              accessibilityRole="button"
            >
              <Text style={styles.modalBtnText}>🧼 Créer un nouveau savon</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtnSecondary, { borderColor: colors.primary }]}
              onPress={() => { setAddModal(false); router.push('/(tabs)/profil') }}
              accessibilityRole="button"
            >
              <Text style={[styles.modalBtnSecondaryText, { color: colors.primary }]}>📂 Choisir parmi mes savons</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setAddModal(false)} accessibilityRole="button">
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 16, borderBottomWidth: 1 },
  stepItem: { alignItems: 'center', flex: 1 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepDotText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  stepLabel: { fontSize: 10, color: '#888' },
  content: { flex: 1 },
  contentPad: { padding: 24 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  addBtn: { borderWidth: 2, borderRadius: 14, borderStyle: 'dashed', padding: 20, alignItems: 'center', marginTop: 8 },
  addBtnText: { fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  totalFinal: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  payNote: { fontSize: 14, marginBottom: 24 },
  footer: { padding: 16, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerTotal: { flex: 1, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  footerTotalAmount: { fontSize: 22, fontWeight: 'bold' },
  cta: { flex: 2, borderRadius: 14, padding: 16, alignItems: 'center' },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  navRow: { flex: 1, flexDirection: 'row', gap: 12 },
  backBtn: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  backBtnText: { fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  modalBtn: { borderRadius: 14, padding: 16, alignItems: 'center' },
  modalBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  modalBtnSecondary: { borderWidth: 2, borderRadius: 14, padding: 16, alignItems: 'center' },
  modalBtnSecondaryText: { fontWeight: 'bold', fontSize: 16 },
  modalCancel: { textAlign: 'center', padding: 12, fontSize: 15 },
})
