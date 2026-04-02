import { useState, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useAuthStore } from '@/store/useAuthStore'
import { Input } from '@/components/ui/Input'

export default function ContactScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const profile = useAuthStore(s => s.profile)

  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState(
    profile?.email ? `Envoyé depuis le compte : ${profile.email}\n\n` : ''
  )
  const [messageFocused, setMessageFocused] = useState(false)

  const handleSend = useCallback(() => {
    if (!subject.trim()) {
      Alert.alert('Champ requis', 'Veuillez renseigner le sujet de votre message.')
      return
    }
    if (!message.trim()) {
      Alert.alert('Champ requis', 'Veuillez écrire votre message.')
      return
    }

    Alert.alert(
      'Message envoyé',
      'Nous vous répondrons dans les plus brefs délais.',
      [{ text: 'OK', onPress: () => router.back() }]
    )
    setSubject('')
    setMessage('')
  }, [subject, message, router])

  const messageBorderColor = messageFocused
    ? colors.inputFocus
    : colors.inputBorder

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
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
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Nous contacter
        </Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + Spacing.xl2 },
        ]}
      >
        {/* ── Contact info card ── */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrap, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="mail-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textTertiary }]}>
                Adresse e-mail
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                support@monbeausavon.fr
              </Text>
            </View>
          </View>

          <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={[styles.infoIconWrap, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="time-outline" size={18} color="#2E7D32" />
            </View>
            <View style={styles.infoTextWrap}>
              <Text style={[styles.infoLabel, { color: colors.textTertiary }]}>
                Délai de réponse
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                Réponse sous 24h
              </Text>
            </View>
          </View>
        </View>

        {/* ── Form card ── */}
        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.formHeading, { color: colors.text }]}>
            Envoyer un message
          </Text>

          {/* Subject */}
          <Input
            label="Sujet"
            value={subject}
            onChangeText={setSubject}
            type="text"
            placeholder="Ex : Question sur une commande"
            accessibilityLabel="Sujet du message"
          />

          {/* Message */}
          <View style={styles.fieldWrap}>
            <Text style={[Typography.bodySm, styles.fieldLabel, { color: colors.textSecondary }]}>
              Message
            </Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Décrivez votre demande en détail…"
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              onFocus={() => setMessageFocused(true)}
              onBlur={() => setMessageFocused(false)}
              style={[
                Typography.body,
                styles.messageInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: messageBorderColor,
                  color: colors.text,
                  borderWidth: messageFocused ? 2 : 1.5,
                },
              ]}
              accessibilityLabel="Message"
            />
          </View>
        </View>

        {/* ── Send button ── */}
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: colors.primary }]}
          onPress={handleSend}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Envoyer le message"
        >
          <Ionicons name="send" size={18} color="#fff" style={styles.sendIcon} />
          <Text style={styles.sendBtnText}>Envoyer le message</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 36,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.4,
  },

  // ── Scroll ───────────────────────────────────────────────────────────────────
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm2,
  },

  // ── Info card ────────────────────────────────────────────────────────────────
  infoCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    gap: Spacing.sm2,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoTextWrap: {
    flex: 1,
    gap: 1,
  },
  infoLabel: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  infoValue: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
  },
  infoDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 60,
  },

  // ── Form card ────────────────────────────────────────────────────────────────
  formCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  formHeading: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 16,
    letterSpacing: -0.3,
  },

  // ── Message field ────────────────────────────────────────────────────────────
  fieldWrap: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    marginBottom: 2,
  },
  messageInput: {
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm2,
    paddingBottom: Spacing.sm,
    minHeight: 130,
  },

  // ── Send button ──────────────────────────────────────────────────────────────
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  sendIcon: {
    marginRight: 2,
  },
  sendBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.3,
    color: '#ffffff',
  },
})
