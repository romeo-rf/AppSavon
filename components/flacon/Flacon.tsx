import { useState, useRef, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Animated } from 'react-native'
import Svg, { ClipPath, Rect, Defs, G, Ellipse, Path } from 'react-native-svg'
import ViewShot from 'react-native-view-shot'
import { CoucheIngredient } from './CoucheIngredient'
import { PanneauEdition } from './PanneauEdition'
import { AlerteAllergene } from './AlerteAllergene'
import { detecterAllergenes } from '@/lib/allergenes'
import { useAuthStore } from '@/store/useAuthStore'
import type { Recette, RecetteIngredient } from '@/types'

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
  readonly?: boolean
}

export function Flacon({ recette, soapName = '', onNameChange, onCapture, readonly = false }: Props) {
  const [selected, setSelected] = useState<RecetteIngredient | null>(null)
  const [name, setName] = useState(soapName)
  const flaconRef = useRef<ViewShot>(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const { profile } = useAuthStore()

  useEffect(() => {
    fadeAnim.setValue(0)
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
  }, [recette])

  const allergenResult = detecterAllergenes(recette.ingredients, profile?.allergies ?? [])

  // Build layers bottom-to-top
  let currentY = 0
  const couches = [...recette.ingredients].reverse().map(item => {
    const height = Math.max(8, (item.pct / 100) * CONTAINER_H)
    const y = currentY
    currentY += height
    return { item, y, height }
  })

  const isLiquide = recette.format === 'liquide'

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

  return (
    <View style={styles.container}>
      {/* Nom du savon */}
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

      {/* Badge zone */}
      <Text style={styles.zoneBadge}>
        {ZONE_ICONS[recette.body_zone]} {recette.body_zone}
      </Text>

      {/* Alerte allergènes */}
      <AlerteAllergene allergenes={allergenResult.allergenesDangereux} />

      {/* Visualisation SVG */}
      <Animated.View style={{ opacity: fadeAnim }}>
        <ViewShot ref={flaconRef} options={{ format: 'png', quality: 0.8 }}>
          <Svg
            width={CONTAINER_W}
            height={CONTAINER_H}
            accessibilityLabel={`Visualisation du savon ${isLiquide ? 'liquide' : 'solide'}. ${recette.ingredients.length} ingrédients.`}
          >
            <Defs>
              <ClipPath id="container-clip">
                {isLiquide ? (
                  // Pump bottle shape: narrower top, wider body
                  <Path d={`M ${CONTAINER_W * 0.35} 0 L ${CONTAINER_W * 0.65} 0 L ${CONTAINER_W * 0.65} ${CONTAINER_H * 0.15} L ${CONTAINER_W} ${CONTAINER_H * 0.25} L ${CONTAINER_W} ${CONTAINER_H} L 0 ${CONTAINER_H} L 0 ${CONTAINER_H * 0.25} L ${CONTAINER_W * 0.35} ${CONTAINER_H * 0.15} Z`} />
                ) : (
                  // Flask/vial shape: rounded rectangle
                  <Rect x={0} y={0} width={CONTAINER_W} height={CONTAINER_H} rx={24} />
                )}
              </ClipPath>
            </Defs>
            <G clipPath="url(#container-clip)">
              {couches.map(({ item, y, height }) => (
                <CoucheIngredient
                  key={item.ingredient.id}
                  item={item}
                  y={y}
                  height={height}
                  width={CONTAINER_W}
                  onPress={() => !readonly && setSelected(item)}
                />
              ))}
            </G>
          </Svg>
        </ViewShot>
      </Animated.View>

      {/* Section allergènes */}
      {allergenResult.allergenesDansRecette.length > 0 && (
        <View style={styles.allergenesSection}>
          <Text style={styles.allergenesTitle}>Allergènes contenus</Text>
          <Text style={styles.allergenesText}>
            {allergenResult.allergenesDansRecette.join(', ')}
          </Text>
        </View>
      )}

      {/* Bouton capture (pour publication) */}
      {!readonly && onCapture && (
        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} accessibilityRole="button" accessibilityLabel="Capturer le savon pour publication">
          <Text style={styles.captureBtnText}>📸 Prêt à publier</Text>
        </TouchableOpacity>
      )}

      {/* Panneau édition (slide-up) */}
      {selected && !readonly && (
        <View style={styles.panneauOverlay}>
          <TouchableOpacity style={styles.panneauBackdrop} onPress={() => setSelected(null)} />
          <PanneauEdition
            item={selected}
            recette={recette}
            onClose={() => setSelected(null)}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 16 },
  nameInput: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', borderBottomWidth: 1, borderColor: '#E0D8D0', paddingVertical: 4, marginBottom: 8, width: '80%' },
  nameText: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  zoneBadge: { fontSize: 14, color: '#8B4513', backgroundColor: '#F5ECD0', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 12, textTransform: 'capitalize' },
  allergenesSection: { marginTop: 12, padding: 12, backgroundColor: '#F5F0E8', borderRadius: 8, width: '100%' },
  allergenesTitle: { fontWeight: '600', marginBottom: 4, fontSize: 13 },
  allergenesText: { color: '#555', fontSize: 12 },
  captureBtn: { marginTop: 12, backgroundColor: '#8B4513', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  captureBtnText: { color: '#fff', fontWeight: 'bold' },
  panneauOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, top: 0 },
  panneauBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
})
