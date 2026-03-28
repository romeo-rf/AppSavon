import { View, Text, TextInput, StyleSheet } from 'react-native'

interface Address { firstname: string; lastname: string; street: string; zip: string; city: string }
interface Props { address: Address; onChange: (a: Address) => void }

const FIELDS: { key: keyof Address; label: string; placeholder: string }[] = [
  { key: 'firstname', label: 'Prénom', placeholder: 'Jean' },
  { key: 'lastname', label: 'Nom', placeholder: 'Dupont' },
  { key: 'street', label: 'Adresse', placeholder: '12 rue de la Paix' },
  { key: 'zip', label: 'Code postal', placeholder: '75001' },
  { key: 'city', label: 'Ville', placeholder: 'Paris' },
]

export function FormulaireAdresse({ address, onChange }: Props) {
  return (
    <View>
      {FIELDS.map((f, index) => (
        <View
          key={f.key}
          style={[
            styles.field,
            index === FIELDS.length - 1 && styles.fieldLast,
          ]}
        >
          <Text style={styles.label}>{f.label}</Text>
          <TextInput
            style={styles.input}
            placeholder={f.placeholder}
            placeholderTextColor="#877369"
            value={address[f.key]}
            onChangeText={v => onChange({ ...address, [f.key]: v })}
            accessibilityLabel={f.label}
            keyboardType={f.key === 'zip' ? 'numeric' : 'default'}
          />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { marginBottom: 4 },
  fieldLast: { marginBottom: 0 },

  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#54433a',
    marginBottom: 2,
    marginTop: 8,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e6',
    paddingVertical: 12,
    backgroundColor: 'transparent',
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
    color: '#1a1c1b',
  },
})
