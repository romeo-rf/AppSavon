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
      <Text style={styles.sectionTitle}>Adresse de livraison</Text>
      {FIELDS.map(f => (
        <View key={f.key} style={styles.field}>
          <Text style={styles.label}>{f.label}</Text>
          <TextInput
            style={styles.input}
            placeholder={f.placeholder}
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
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, color: '#555', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: '#fff' },
})
