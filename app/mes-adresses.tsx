import { useState } from 'react'
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Alert, Modal, KeyboardAvoidingView, Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { FormulaireAdresse } from '@/components/commande/FormulaireAdresse'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useSettingsStore, type SavedAddress } from '@/store/useSettingsStore'

const EMPTY_FORM = { street: '', zip: '', city: '' }

function isComplete(a: Omit<SavedAddress, 'id'>) {
  return Object.values(a).every(v => v.trim() !== '')
}

// ── Address card ──────────────────────────────────────────────────────────────
function AddressCard({
  address, isDefault, onSetDefault, onEdit, onDelete,
}: {
  address: SavedAddress
  isDefault: boolean
  onSetDefault: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const colors = useColors()

  return (
    <View style={[
      styles.addressCard,
      { backgroundColor: colors.surface, borderColor: isDefault ? colors.primary + '50' : colors.border },
    ]}>
      {/* Left icon */}
      <View style={[styles.cardIcon, { backgroundColor: isDefault ? colors.primaryLight : colors.background }]}>
        <Ionicons
          name={isDefault ? 'location' : 'location-outline'}
          size={20}
          color={isDefault ? colors.primary : colors.textTertiary}
        />
      </View>

      {/* Info */}
      <View style={styles.cardInfo}>
        <View style={styles.cardNameRow}>
          <Text style={[styles.cardName, { color: colors.text }]} numberOfLines={1}>
            {address.street}
          </Text>
          {isDefault && (
            <View style={[styles.defaultBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.defaultBadgeLabel, { color: colors.primary }]}>Défaut</Text>
            </View>
          )}
        </View>
        <Text style={[styles.cardLine, { color: colors.textSecondary }]}>{address.street}</Text>
        <Text style={[styles.cardLine, { color: colors.textSecondary }]}>
          {address.zip} {address.city}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        {!isDefault && (
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.background }]}
            onPress={onSetDefault}
            accessibilityRole="button"
            accessibilityLabel="Définir par défaut"
          >
            <Ionicons name="star-outline" size={15} color={colors.primary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.background }]}
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel="Modifier"
        >
          <Ionicons name="pencil-outline" size={15} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.background }]}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Supprimer"
        >
          <Ionicons name="trash-outline" size={15} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ── Add / Edit modal ──────────────────────────────────────────────────────────
function AddressModal({
  visible, editTarget, onClose,
}: {
  visible: boolean
  editTarget: SavedAddress | null
  onClose: () => void
}) {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const { addAddress, updateAddress } = useSettingsStore()

  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState(false)

  const isEditing = editTarget !== null

  // Sync form when modal opens
  const handleOpen = () => {
    setForm(editTarget
      ? { street: editTarget.street, zip: editTarget.zip, city: editTarget.city }
      : EMPTY_FORM
    )
    setError(false)
  }

  const handleSave = () => {
    if (!isComplete(form)) { setError(true); return }
    if (isEditing) {
      updateAddress({ ...editTarget!, ...form })
    } else {
      addAddress({ id: Date.now().toString(), ...form })
    }
    onClose()
  }

  const handleClose = () => { setForm(EMPTY_FORM); setError(false); onClose() }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
      onShow={handleOpen}
    >
      <KeyboardAvoidingView
        style={[styles.modalRoot, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.modalHeader, { borderBottomColor: colors.border, paddingTop: insets.top || Spacing.md }]}>
          <TouchableOpacity onPress={handleClose} accessibilityRole="button" accessibilityLabel="Fermer">
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: colors.text }]}>
            {isEditing ? 'Modifier l\'adresse' : 'Ajouter une adresse'}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.modalScroll, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Map illustration */}
          <View style={[styles.mapPreview, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="map-outline" size={48} color={colors.primary} style={{ opacity: 0.5 }} />
            <Text style={[styles.mapLabel, { color: colors.primary }]}>
              {form.street || 'Adresse de livraison'}
            </Text>
            {form.zip || form.city ? (
              <Text style={[styles.mapSub, { color: colors.primary }]}>
                {form.zip} {form.city}
              </Text>
            ) : null}
          </View>

          {/* Error banner */}
          {error && (
            <View style={[styles.errorBanner, { backgroundColor: colors.danger + '15', borderColor: colors.danger + '30' }]}>
              <Ionicons name="alert-circle-outline" size={15} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.danger }]}>Veuillez remplir tous les champs.</Text>
            </View>
          )}

          {/* Form */}
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <FormulaireAdresse address={form} onChange={v => { setForm(v); setError(false) }} />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={isEditing ? "Enregistrer les modifications" : "Ajouter l'adresse"}
          >
            <Ionicons name="checkmark" size={18} color="#fff" />
            <Text style={styles.submitLabel}>
              {isEditing ? 'Enregistrer les modifications' : 'Ajouter l\'adresse'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function MesAdressesScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { addresses, defaultAddressId, removeAddress, setDefaultAddressId } = useSettingsStore()

  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<SavedAddress | null>(null)

  const openAdd = () => { setEditTarget(null); setShowModal(true) }
  const openEdit = (a: SavedAddress) => { setEditTarget(a); setShowModal(true) }

  const handleDelete = (a: SavedAddress) => {
    Alert.alert('Supprimer l\'adresse', `Supprimer l\'adresse au ${a.street} ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => removeAddress(a.id) },
    ])
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mes adresses</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {addresses.length === 0 ? (
          /* ── Empty state ── */
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.emptyIconWrap, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="location-outline" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune adresse enregistrée</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
              Ajoutez une adresse pour accélérer vos prochaines commandes.
            </Text>
          </View>
        ) : (
          /* ── Address list ── */
          <>
            <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>MES ADRESSES</Text>
            {addresses.map(a => (
              <AddressCard
                key={a.id}
                address={a}
                isDefault={a.id === defaultAddressId}
                onSetDefault={() => setDefaultAddressId(a.id)}
                onEdit={() => openEdit(a)}
                onDelete={() => handleDelete(a)}
              />
            ))}
          </>
        )}

        {/* ── Add button ── */}
        <TouchableOpacity
          style={[styles.addBtn, { borderColor: colors.primary, backgroundColor: colors.surface }]}
          onPress={openAdd}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Ajouter une adresse"
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          <Text style={[styles.addBtnLabel, { color: colors.primary }]}>Ajouter une adresse</Text>
        </TouchableOpacity>

        {/* ── Info note ── */}
        <View style={[styles.infoNote, { backgroundColor: colors.accent }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            L'adresse par défaut est pré-remplie à la commande
          </Text>
        </View>
      </ScrollView>

      <AddressModal
        visible={showModal}
        editTarget={editTarget}
        onClose={() => setShowModal(false)}
      />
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

  // ── Address card ──
  addressCard: {
    borderRadius: 16, borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row', alignItems: 'flex-start',
    gap: Spacing.sm2,
  },
  cardIcon: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardInfo: { flex: 1, gap: 3 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  cardName: { fontFamily: Fonts.bodySemiBold, fontSize: 14 },
  cardLine: { fontFamily: Fonts.bodyRegular, fontSize: 13, lineHeight: 18 },
  defaultBadge: {
    borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2,
  },
  defaultBadgeLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 10 },
  cardActions: { flexDirection: 'column', gap: Spacing.xs },
  iconBtn: {
    width: 30, height: 30, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },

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

  // ── Info note ──
  infoNote: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 12, paddingVertical: Spacing.sm2,
    paddingHorizontal: Spacing.md, marginTop: Spacing.xs,
  },
  infoText: { ...Typography.bodySm },

  // ── Modal ──
  modalRoot: { flex: 1 },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontFamily: Fonts.heading, fontSize: 17, letterSpacing: -0.4 },
  modalScroll: { padding: Spacing.md, gap: Spacing.sm2 },

  // ── Map preview ──
  mapPreview: {
    borderRadius: 16, paddingVertical: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs,
  },
  mapLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 14 },
  mapSub: { fontFamily: Fonts.bodyRegular, fontSize: 13 },

  // ── Error banner ──
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    borderRadius: 10, borderWidth: 1,
    paddingHorizontal: Spacing.sm2, paddingVertical: 10,
  },
  errorText: { fontFamily: Fonts.bodyMedium, fontSize: 13 },

  // ── Form ──
  formCard: {
    borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md,
  },

  // ── Submit ──
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 14, paddingVertical: 16, marginTop: Spacing.xs,
  },
  submitLabel: { fontFamily: Fonts.heading, fontSize: 16, color: '#fff' },
})
