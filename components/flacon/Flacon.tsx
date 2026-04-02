import { useState, useRef, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Animated, Modal, FlatList } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Svg, { ClipPath, Rect, Defs, G, Path } from 'react-native-svg'
import ViewShot from 'react-native-view-shot'
import { CoucheIngredient } from './CoucheIngredient'
import { BoundaryHandle } from './BoundaryHandle'
import { PanneauEdition } from './PanneauEdition'
import { AlerteAllergene } from './AlerteAllergene'
import { detecterAllergenes } from '@/lib/allergenes'
import { useAuthStore } from '@/store/useAuthStore'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { Recette, RecetteIngredient, Ingredient } from '@/types'

const { width } = Dimensions.get('window')
const CONTAINER_W = width * 0.65
const CONTAINER_H = CONTAINER_W * 1.5

const ZONE_ICONS: Record<string, string> = {
  visage: '👤',
  corps: '🧍',
  mains: '🤲',
  cheveux: '💇',
}

interface Props {
  recette: Recette
  soapName?: string
  onNameChange?: (name: string) => void
  onCapture?: (uri: string) => void
  onPress?: () => void
  readonly?: boolean
  allIngredients?: Ingredient[]
}

export function Flacon({ recette, soapName = '', onNameChange, onCapture, onPress, readonly = false, allIngredients }: Props) {
  const colors = useColors()
  const [selected, setSelected] = useState<RecetteIngredient | null>(null)
  const [name, setName] = useState(soapName)
  const flaconRef = useRef<ViewShot>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const { profile } = useAuthStore()
  const { removeIngredient } = useRecetteStore()

  const ingredientsSignature = recette.ingredients.map(i => i.ingredient.id).join('-')

  useEffect(() => {
    fadeAnim.setValue(0)
    const anim = Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [ingredientsSignature])

  useEffect(() => {
    if (recette.ingredients.length === 0) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.35, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      )
      loop.start()
      return () => loop.stop()
    } else {
      pulseAnim.setValue(1)
    }
  }, [recette.ingredients.length])

  const allergenResult = detecterAllergenes(recette.ingredients, profile?.allergies ?? [])
  const isEmpty = recette.ingredients.length === 0
  const isLiquide = recette.format === 'liquide'

  let currentY = 0
  const couches = [...recette.ingredients].reverse().map(item => {
    const height = Math.max(8, (item.pct / 100) * CONTAINER_H)
    const y = currentY
    currentY += height
    return { item, y, height }
  })

  const boundaries = couches.slice(0, -1).map((couche, idx) => ({
    id: couche.item.ingredient.id + '-' + idx,
    y: couche.y + couche.height,
    itemTop: couche.item,
    itemBottom: couches[idx + 1].item,
    side: (idx % 2 === 0 ? 'left' : 'right') as 'left' | 'right'
  }))

  const handleCapture = async () => {
    if (!flaconRef.current) return
    try {
      // @ts-ignore
      const uri = await flaconRef.current.capture()
      onCapture?.(uri)
    } catch (e) {
      console.error('Capture failed', e)
    }
  }

  const flaconPath = isLiquide
    ? `M ${CONTAINER_W * 0.35} 0 L ${CONTAINER_W * 0.65} 0 L ${CONTAINER_W * 0.65} ${CONTAINER_H * 0.15} L ${CONTAINER_W} ${CONTAINER_H * 0.25} L ${CONTAINER_W} ${CONTAINER_H} L 0 ${CONTAINER_H} L 0 ${CONTAINER_H * 0.25} L ${CONTAINER_W * 0.35} ${CONTAINER_H * 0.15} Z`
    : null

  return (
    <View style={styles.container}>
      {!readonly && onNameChange ? (
        <View style={styles.nameInputContainer}>
          <TextInput
            style={[styles.nameInput, { color: colors.text, borderColor: colors.accent }]}
            value={name}
            onChangeText={(t) => { setName(t); onNameChange(t) }}
            placeholder="Nommez votre savon..."
            accessibilityLabel="Nom de votre savon"
            maxLength={17}
          />
          <Ionicons name="pencil" size={18} color={colors.textTertiary} style={styles.nameIcon} />
        </View>
      ) : (
        <Text style={[styles.nameText, { color: colors.text }]}>{name || 'Mon savon'}</Text>
      )}



      <AlerteAllergene allergenes={allergenResult.allergenesDangereux} />

      <View style={styles.flaconRow}>
        {/* Colonne gauche — boundaries 'left' */}
        {!readonly && !isEmpty && (
          <View style={[styles.swapCol, { height: CONTAINER_H }]}>
            {boundaries
              .filter(b => b.side === 'left')
              .map(b => (
                <BoundaryHandle key={b.id} boundary={b} />
              ))}
          </View>
        )}

        <TouchableOpacity
          onPress={!readonly ? onPress : undefined}
          activeOpacity={readonly ? 1 : 0.85}
          accessibilityRole={readonly ? undefined : 'button'}
          accessibilityLabel={isEmpty
            ? 'Flacon vide, appuie pour ajouter des ingrédients'
            : `Flacon avec ${recette.ingredients.length} ingrédient${recette.ingredients.length > 1 ? 's' : ''}`
          }
        >
          <Animated.View style={{ opacity: isEmpty ? pulseAnim : fadeAnim }}>
            <ViewShot ref={flaconRef} options={{ format: 'png', quality: 0.8 }}>
              <Svg
                width={CONTAINER_W}
                height={CONTAINER_H}
                accessibilityLabel={`Visualisation du savon ${isLiquide ? 'liquide' : 'solide'}. ${recette.ingredients.length} ingrédients.`}
              >
                <Defs>
                  <ClipPath id="container-clip">
                    {isLiquide
                      ? <Path d={flaconPath!} />
                      : <Rect x={0} y={0} width={CONTAINER_W} height={CONTAINER_H} rx={24} />
                    }
                  </ClipPath>
                </Defs>
                <G clipPath="url(#container-clip)">
                  {isEmpty ? (
                    isLiquide
                      ? <Path d={flaconPath!} fill="none" stroke={colors.border} strokeWidth={3} />
                      : <Rect x={1.5} y={1.5} width={CONTAINER_W - 3} height={CONTAINER_H - 3} rx={22} fill={colors.filterPillInactive} stroke={colors.border} strokeWidth={3} />
                  ) : (
                    couches.map(({ item, y, height }) => (
                      <CoucheIngredient
                        key={item.ingredient.id}
                        item={item}
                        y={y}
                        height={height}
                        width={CONTAINER_W}
                        onPress={() => !readonly && setSelected(item)}
                      />
                    ))
                  )}
                </G>
              </Svg>
            </ViewShot>
          </Animated.View>
        </TouchableOpacity>

        {/* Colonne droite — boundaries 'right' */}
        {!readonly && !isEmpty && (
          <View style={[styles.swapCol, { height: CONTAINER_H }]}>
            {boundaries
              .filter(b => b.side === 'right')
              .map(b => (
                <BoundaryHandle key={b.id} boundary={b} />
              ))}
          </View>
        )}
      </View>

      {isEmpty && !readonly && (
        <Text style={[styles.emptyLabel, { color: colors.textSecondary }]}>Appuie pour ajouter des ingrédients</Text>
      )}

      {allergenResult.allergenesDansRecette.length > 0 && (
        <View style={styles.allergenesSection}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textTertiary} />
          <Text style={[styles.allergenesText, { color: colors.textSecondary }]}>
            Allergènes contenus : {allergenResult.allergenesDansRecette.join(', ')}
          </Text>
        </View>
      )}

      {!readonly && onCapture && (
        <TouchableOpacity style={[styles.captureBtn, { backgroundColor: colors.primary }]} onPress={handleCapture} accessibilityRole="button" accessibilityLabel="Capturer le savon pour publication">
          <Text style={[styles.captureBtnText, { color: colors.buttonPrimaryText }]}>📸 Prêt à publier</Text>
        </TouchableOpacity>
      )}

      {selected && !readonly && (
        <Modal visible={true} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
          <View style={styles.panneauOverlay}>
            <TouchableOpacity style={styles.panneauBackdrop} onPress={() => setSelected(null)} />
            <PanneauEdition
              item={selected}
              recette={recette}
              allIngredients={allIngredients}
              onClose={() => setSelected(null)}
              onRemove={() => removeIngredient(selected.ingredient.id)}
            />
          </View>
        </Modal>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 16 },
  flaconRow: { flexDirection: 'row', alignItems: 'flex-start' },
  swapCol: { position: 'relative', width: 44, zIndex: 10 },
  nameInputContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10, position: 'relative', width: '80%' },
  nameInput: {
    fontSize: 22,
    fontFamily: Fonts.bodySemiBold,
    textAlign: 'center',
    borderBottomWidth: 2,
    paddingVertical: 6,
    width: '100%',
    paddingHorizontal: 28,
  },
  nameIcon: { position: 'absolute', right: 0, bottom: 12 },
  nameText: { fontSize: 22, fontFamily: Fonts.bodySemiBold, textAlign: 'center', marginBottom: 10 },
  zoneBadge: { fontSize: 13, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 14, textTransform: 'capitalize', overflow: 'hidden' },
  emptyLabel: { marginTop: 14, fontSize: 14, fontStyle: 'italic', textAlign: 'center' },
  allergenesSection: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 16, paddingHorizontal: 12, gap: 6, opacity: 0.85, width: '100%' },
  allergenesText: { fontSize: 13, fontFamily: Fonts.bodyMedium, flex: 1, lineHeight: 18 },
  captureBtn: { marginTop: 12, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  captureBtnText: { fontFamily: Fonts.bodySemiBold },
  panneauOverlay: { flex: 1, justifyContent: 'flex-end' },
  panneauBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
})
