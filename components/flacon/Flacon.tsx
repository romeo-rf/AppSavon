import { useState, useRef, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Animated, Modal, FlatList } from 'react-native'
import Svg, { ClipPath, Rect, Defs, G, Path } from 'react-native-svg'
import ViewShot from 'react-native-view-shot'
import { CoucheIngredient } from './CoucheIngredient'
import { SwapButton } from './SwapButton'
import { PanneauEdition } from './PanneauEdition'
import { AlerteAllergene } from './AlerteAllergene'
import { detecterAllergenes } from '@/lib/allergenes'
import { useAuthStore } from '@/store/useAuthStore'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { Recette, RecetteIngredient, Ingredient } from '@/types'

const { width } = Dimensions.get('window')
const CONTAINER_W = width * 0.55
const CONTAINER_H = CONTAINER_W * 1.7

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
  const [selected, setSelected] = useState<RecetteIngredient | null>(null)
  const [swapTarget, setSwapTarget] = useState<RecetteIngredient | null>(null)
  const [name, setName] = useState(soapName)
  const flaconRef = useRef<ViewShot>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const { profile } = useAuthStore()
  const { removeIngredient, replaceIngredient } = useRecetteStore()

  useEffect(() => {
    fadeAnim.setValue(0)
    const anim = Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [recette])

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
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={(t) => { setName(t); onNameChange(t) }}
          placeholder="Nommez votre savon..."
          accessibilityLabel="Nom de votre savon"
          maxLength={50}
        />
      ) : (
        <Text style={styles.nameText}>{name || 'Mon savon'}</Text>
      )}

      <Text style={styles.zoneBadge}>
        {ZONE_ICONS[recette.body_zone]} {recette.body_zone}
      </Text>

      <AlerteAllergene allergenes={allergenResult.allergenesDangereux} />

      <View style={styles.flaconRow}>
        {/* Boutons gauche — ingrédients pairs (0, 2, 4…) */}
        {!readonly && !isEmpty && allIngredients && (
          <View style={[styles.swapCol, { height: CONTAINER_H }]}>
            {couches
              .filter((_, i) => i % 2 === 0)
              .map(({ item, y, height }) => (
                <SwapButton
                  key={item.ingredient.id}
                  item={item}
                  side="left"
                  top={y + height / 2 - 18}
                  onSwap={() => setSwapTarget(item)}
                />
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
                      ? <Path d={flaconPath!} fill="none" stroke="#E0D8D0" strokeWidth={3} />
                      : <Rect x={1.5} y={1.5} width={CONTAINER_W - 3} height={CONTAINER_H - 3} rx={22} fill="#F5F0E8" stroke="#E0D8D0" strokeWidth={3} />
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

        {/* Boutons droite — ingrédients impairs (1, 3, 5…) */}
        {!readonly && !isEmpty && allIngredients && (
          <View style={[styles.swapCol, { height: CONTAINER_H }]}>
            {couches
              .filter((_, i) => i % 2 === 1)
              .map(({ item, y, height }) => (
                <SwapButton
                  key={item.ingredient.id}
                  item={item}
                  side="right"
                  top={y + height / 2 - 18}
                  onSwap={() => setSwapTarget(item)}
                />
              ))}
          </View>
        )}
      </View>

      {isEmpty && !readonly && (
        <Text style={styles.emptyLabel}>Appuie pour ajouter des ingrédients</Text>
      )}

      {allergenResult.allergenesDansRecette.length > 0 && (
        <View style={styles.allergenesSection}>
          <Text style={styles.allergenesTitle}>Allergènes contenus</Text>
          <Text style={styles.allergenesText}>{allergenResult.allergenesDansRecette.join(', ')}</Text>
        </View>
      )}

      {!readonly && onCapture && (
        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} accessibilityRole="button" accessibilityLabel="Capturer le savon pour publication">
          <Text style={styles.captureBtnText}>📸 Prêt à publier</Text>
        </TouchableOpacity>
      )}

      {selected && !readonly && (
        <View style={styles.panneauOverlay}>
          <TouchableOpacity style={styles.panneauBackdrop} onPress={() => setSelected(null)} />
          <PanneauEdition
            item={selected}
            recette={recette}
            onClose={() => setSelected(null)}
            onRemove={() => removeIngredient(selected.ingredient.id)}
          />
        </View>
      )}

      {/* Modal de remplacement par catégorie */}
      <Modal visible={!!swapTarget} transparent animationType="slide" onRequestClose={() => setSwapTarget(null)}>
        <View style={styles.swapOverlay}>
          <TouchableOpacity style={styles.swapBackdrop} onPress={() => setSwapTarget(null)} activeOpacity={1} />
          <View style={styles.swapPanel}>
            <View style={styles.swapHandle} />
            <Text style={styles.swapTitle}>Remplacer {swapTarget?.ingredient.name}</Text>
            <Text style={styles.swapSubtitle}>Ingrédients de la même catégorie</Text>
            <FlatList
              data={(allIngredients ?? []).filter(
                i => i.category === swapTarget?.ingredient.category && i.id !== swapTarget?.ingredient.id
              )}
              keyExtractor={i => i.id}
              style={styles.swapList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.swapRow}
                  onPress={() => {
                    if (!swapTarget) return
                    replaceIngredient(swapTarget.ingredient.id, { ingredient: item, pct: swapTarget.pct })
                    setSwapTarget(null)
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                >
                  <View style={[styles.swapDot, { backgroundColor: item.color_hex }]} />
                  <View style={styles.swapInfo}>
                    <Text style={styles.swapName}>{item.name}</Text>
                    <Text style={styles.swapDesc} numberOfLines={1}>{item.description}</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.swapEmpty}>Aucun autre ingrédient dans cette catégorie</Text>}
            />
            <TouchableOpacity onPress={() => setSwapTarget(null)} style={styles.swapCancel} accessibilityRole="button">
              <Text style={styles.swapCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 16 },
  flaconRow: { flexDirection: 'row', alignItems: 'flex-start' },
  swapCol: { position: 'relative', width: 44 },
  swapOverlay: { flex: 1, justifyContent: 'flex-end' },
  swapBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  swapPanel: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingBottom: 32, maxHeight: '70%' },
  swapHandle: { width: 40, height: 4, backgroundColor: '#E0D8D0', borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 16 },
  swapTitle: { fontSize: 17, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 },
  swapSubtitle: { fontSize: 13, color: '#888', marginBottom: 12 },
  swapList: { flexGrow: 0 },
  swapRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0EDE8', gap: 12 },
  swapDot: { width: 20, height: 20, borderRadius: 10 },
  swapInfo: { flex: 1 },
  swapName: { fontSize: 15, fontWeight: '600', color: '#1A1A1A' },
  swapDesc: { fontSize: 12, color: '#777', marginTop: 2 },
  swapEmpty: { textAlign: 'center', color: '#888', marginTop: 24, fontSize: 14 },
  swapCancel: { marginTop: 16, padding: 14, alignItems: 'center' },
  swapCancelText: { color: '#888', fontSize: 15 },
  nameInput: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1A1A1A',
    borderBottomWidth: 2,
    borderColor: '#D4A87A',
    paddingVertical: 6,
    marginBottom: 10,
    width: '80%',
  },
  nameText: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: '#1A1A1A', marginBottom: 10 },
  zoneBadge: { fontSize: 13, color: '#8B4513', backgroundColor: '#F5ECD0', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 14, textTransform: 'capitalize', overflow: 'hidden' },
  emptyLabel: { marginTop: 14, fontSize: 14, color: '#8B4513', fontStyle: 'italic', textAlign: 'center' },
  allergenesSection: { marginTop: 12, padding: 12, backgroundColor: '#FFF3E0', borderRadius: 10, width: '100%', borderWidth: 1, borderColor: '#FFCC80' },
  allergenesTitle: { fontWeight: '600', marginBottom: 4, fontSize: 13 },
  allergenesText: { color: '#555', fontSize: 12 },
  captureBtn: { marginTop: 12, backgroundColor: '#8B4513', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  captureBtnText: { color: '#fff', fontWeight: 'bold' },
  panneauOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, top: 0 },
  panneauBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
})
