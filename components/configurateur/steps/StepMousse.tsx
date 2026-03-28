import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { Mousse } from '@/types'

interface Props {
  onSelect: (mousse: Mousse) => void
  selected?: Mousse
}

const OPTIONS: {
  value: Mousse
  label: string
  desc: string
  classic?: boolean
  filledBars: number
  drops: number
  level: 'LOW' | 'MED' | 'HIGH'
}[] = [
  { value: 'peu_moussant', label: 'Peu moussant',  desc: 'Émulsion crémeuse & discrète',   filledBars: 1, drops: 1, level: 'LOW' },
  { value: 'moussant',     label: 'Moussant',       desc: 'Équilibre pro-hydrolipidique',    filledBars: 2, drops: 2, level: 'MED', classic: true },
  { value: 'tres_moussant',label: 'Très moussant',  desc: 'Expérience sensorielle maximale', filledBars: 3, drops: 3, level: 'HIGH' },
]

const TOTAL_BARS = 3

function Bars({ filled, isSelected }: { filled: number; isSelected: boolean }) {
  return (
    <View style={styles.barsRow}>
      {Array.from({ length: TOTAL_BARS }).map((_, i) => {
        let bg: string
        if (i < filled) {
          bg = isSelected ? '#6c2f00' : 'rgba(108,47,0,0.4)'
        } else {
          bg = '#e8e8e6'
        }
        return <View key={i} style={[styles.bar, { backgroundColor: bg }]} />
      })}
    </View>
  )
}

function Drops({ count, isSelected }: { count: number; isSelected: boolean }) {
  const color = isSelected ? '#6c2f00' : '#c0aa96'
  // Each drop is 11.25×14 pt, subsequent ones overlap by ~4px
  return (
    <View style={styles.dropsRow}>
      {Array.from({ length: count }).map((_, i) => (
        <Ionicons
          key={i}
          name="water-outline"
          size={13}
          color={color}
          style={i > 0 ? { marginLeft: -4 } : undefined}
        />
      ))}
    </View>
  )
}

export function StepMousse({ onSelect, selected }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Votre Mousse</Text>

      {/* Groupe options */}
      <View style={styles.group}>
        {OPTIONS.map((opt, index) => {
          const isSelected = selected === opt.value
          const isLast = index === OPTIONS.length - 1
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.row,
                !isLast && styles.rowDivider,
                isSelected && styles.rowSelected,
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              {/* Radio */}
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioDot} />}
              </View>

              {/* Texte */}
              <View style={styles.textBlock}>
                <Text style={[styles.label, isSelected && styles.labelSelected]}>
                  {opt.label}
                </Text>
                <Text style={[styles.desc, isSelected && styles.descSelected]}>
                  {opt.desc}
                </Text>
              </View>

              {/* Badge classique */}
              {opt.classic && (
                <View style={styles.classicBadge}>
                  <Text style={styles.classicText}>CLASSIQUE</Text>
                </View>
              )}

              {/* Barres + niveau */}
              <View style={styles.rightCol}>
                <Bars filled={opt.filledBars} isSelected={isSelected} />
                <View style={styles.levelRow}>
                  <Drops count={opt.drops} isSelected={isSelected} />
                  <Text style={[styles.levelLabel, isSelected && styles.levelLabelSelected]}>
                    {opt.level}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Infos bas de page */}
      <View style={styles.footer}>
        <View style={styles.footerCard}>
          <Text style={styles.footerKey}>TENSIOACTIFS</Text>
          <Text style={styles.footerVal}>Bio-dégradables</Text>
        </View>
        <View style={styles.footerCard}>
          <Text style={styles.footerKey}>POUVOIR LAVANT</Text>
          <Text style={styles.footerVal}>Optimisé pH 5.5</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 36,
    color: '#6c2f00',
    textAlign: 'center',
    letterSpacing: -0.9,
    lineHeight: 45,
  },

  // Groupe
  group: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.2)',
    shadowColor: '#6c2f00',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
    position: 'relative',
    minHeight: 84,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(218,194,182,0.1)',
  },
  rowSelected: {
    backgroundColor: 'rgba(255,219,201,0.1)',
  },

  // Radio
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dac2b6',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioSelected: { borderColor: '#6c2f00', borderWidth: 2, backgroundColor: '#6c2f00' },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
  },

  textBlock: { flex: 1 },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: '#1a1c1b',
    lineHeight: 24,
  },
  labelSelected: { color: '#6c2f00' },
  desc: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#54433a',
    marginTop: 4,
    lineHeight: 16,
    opacity: 0.7,
  },
  descSelected: { opacity: 0.7 },

  // Badge classique — only bottom corners rounded
  classicBadge: {
    position: 'absolute',
    top: 0,
    right: 16,
    backgroundColor: '#735c00',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  classicText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 8,
    color: '#ffffff',
    letterSpacing: 0.8,
  },

  // Colonne droite
  rightCol: {
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(218,194,182,0.1)',
    paddingLeft: 9,
  },
  barsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  bar: {
    width: 32,
    height: 8,
    borderRadius: 9999,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dropsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  levelLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 8,
    color: '#877369',
    letterSpacing: 0.5,
  },
  levelLabelSelected: { color: '#6c2f00' },

  // Footer
  footer: {
    flexDirection: 'row',
    gap: 16,
  },
  footerCard: {
    flex: 1,
    backgroundColor: '#f4f4f2',
    borderRadius: 12,
    padding: 17,
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.1)',
    gap: 4,
  },
  footerKey: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 10,
    color: '#877369',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  footerVal: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#6c2f00',
    lineHeight: 20,
  },
})
