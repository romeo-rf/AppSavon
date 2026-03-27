import { useRef, useState, useEffect } from 'react'
import { View, Text, PanResponder, StyleSheet, Vibration } from 'react-native'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { RecetteIngredient } from '@/types'

const LONG_PRESS_MS = 450
const PCT_PER_PX = 0.4 // 1% per 2.5px

interface Props {
  item: RecetteIngredient
  side: 'left' | 'right'
  top: number
  onSwap: () => void
}

export function SwapButton({ item, side, top, onSwap }: Props) {
  const [dragging, setDragging] = useState(false)
  const { updateIngredientPct } = useRecetteStore()

  // Refs to avoid stale closures inside PanResponder (created once with useRef)
  const itemRef = useRef(item)
  useEffect(() => { itemRef.current = item }, [item])
  const onSwapRef = useRef(onSwap)
  useEffect(() => { onSwapRef.current = onSwap }, [onSwap])

  const draggingRef = useRef(false)
  const startPctRef = useRef(item.pct)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // Only capture scroll gesture once drag mode is active
      onMoveShouldSetPanResponder: () => draggingRef.current,
      onMoveShouldSetPanResponderCapture: () => draggingRef.current,

      onPanResponderGrant: () => {
        startPctRef.current = itemRef.current.pct
        timerRef.current = setTimeout(() => {
          draggingRef.current = true
          setDragging(true)
          Vibration.vibrate(40)
        }, LONG_PRESS_MS)
      },

      onPanResponderMove: (_, gs) => {
        if (!draggingRef.current) return
        // Up (negative dy) = increase %, down = decrease %
        const delta = -gs.dy * PCT_PER_PX
        const newPct = Math.round(Math.min(85, Math.max(5, startPctRef.current + delta)))
        updateIngredientPct(itemRef.current.ingredient.id, newPct)
      },

      onPanResponderRelease: (_, gs) => {
        if (timerRef.current) clearTimeout(timerRef.current)
        const wasDragging = draggingRef.current
        draggingRef.current = false
        setDragging(false)
        // Treat as tap only if no drag was activated and minimal movement
        if (!wasDragging && Math.abs(gs.dy) < 6 && Math.abs(gs.dx) < 6) {
          onSwapRef.current()
        }
      },

      onPanResponderTerminate: () => {
        if (timerRef.current) clearTimeout(timerRef.current)
        draggingRef.current = false
        setDragging(false)
      },
    })
  ).current

  return (
    <View
      {...panResponder.panHandlers}
      style={[
        styles.btn,
        side === 'left' ? styles.btnLeft : styles.btnRight,
        { top },
        dragging && styles.btnActive,
      ]}
      accessibilityRole="button"
      accessibilityLabel={dragging
        ? `${item.ingredient.name} — glisse pour ajuster`
        : `Changer ${item.ingredient.name}`
      }
    >
      <Text style={[styles.arrow, dragging && styles.arrowActive]}>
        {dragging ? '↕' : side === 'left' ? '→' : '←'}
      </Text>
      {dragging && (
        <Text style={styles.pct}>{Math.round(item.pct)}%</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  btn: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5ECD0',
    borderWidth: 1.5,
    borderColor: '#8B4513',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLeft: { right: 0 },
  btnRight: { left: 0 },
  btnActive: {
    backgroundColor: '#8B4513',
    width: 44,
    height: 44,
    borderRadius: 22,
    top: -4, // compensate size increase
  },
  arrow: { fontSize: 16, color: '#8B4513', fontWeight: 'bold' },
  arrowActive: { color: '#fff', fontSize: 18 },
  pct: {
    position: 'absolute',
    bottom: -18,
    fontSize: 10,
    fontWeight: '700',
    color: '#8B4513',
    backgroundColor: '#F5ECD0',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
})
