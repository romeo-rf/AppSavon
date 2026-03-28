import { View, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Spacing } from '@/constants/spacing'
import { Input } from '@/components/ui/Input'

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
  useColors() // ensure theme is loaded (colors used inside Input)
  return (
    <View style={styles.container}>
      {FIELDS.map((f) => (
        <Input
          key={f.key}
          label={f.label}
          placeholder={f.placeholder}
          value={address[f.key]}
          onChangeText={v => onChange({ ...address, [f.key]: v })}
          type={f.key === 'zip' ? 'number' : 'text'}
          accessibilityLabel={f.label}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm2,
  },
})
