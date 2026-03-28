import { useState } from 'react'
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

type InputType = 'text' | 'email' | 'password' | 'number'

interface InputProps {
  label: string
  value: string
  onChangeText: (v: string) => void
  type?: InputType
  placeholder?: string
  error?: string
  multiline?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function Input({
  label,
  value,
  onChangeText,
  type = 'text',
  placeholder,
  error,
  multiline = false,
  accessibilityLabel,
  accessibilityHint,
}: InputProps) {
  const colors = useColors()
  const [focused, setFocused] = useState(false)
  const [passwordVisible, setPasswordVisible] = useState(false)

  const borderColor = error
    ? colors.inputError
    : focused
    ? colors.inputFocus
    : colors.inputBorder

  return (
    <View style={styles.wrapper}>
      <Text style={[Typography.bodySm, styles.label, { color: colors.textSecondary }]}>
        {label}
      </Text>

      <View style={[
        styles.container,
        { backgroundColor: colors.inputBg, borderColor },
        focused && styles.focusedContainer,
        multiline && styles.multilineContainer,
      ]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={type === 'password' && !passwordVisible}
          keyboardType={
            type === 'email' ? 'email-address' :
            type === 'number' ? 'numeric' : 'default'
          }
          autoCapitalize={type === 'email' ? 'none' : 'sentences'}
          autoCorrect={false}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            Typography.body,
            styles.input,
            { color: colors.text },
            multiline && styles.multilineInput,
          ]}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint}
        />
        {type === 'password' && (
          <TouchableOpacity
            onPress={() => setPasswordVisible(v => !v)}
            style={styles.eyeBtn}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            <Ionicons
              name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text
          style={[Typography.bodySm, styles.errorMsg, { color: colors.inputError }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  focusedContainer: {
    borderWidth: 2,
  },
  multilineContainer: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  multilineInput: {
    paddingTop: Spacing.xs,
  },
  eyeBtn: {
    padding: Spacing.xs,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorMsg: {
    marginTop: 2,
  },
})
