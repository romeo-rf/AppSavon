import { useRef, useState, useEffect } from 'react'
import { View, PanResponder, StyleSheet, Vibration } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { RecetteIngredient } from '@/types'

const PCT_PER_PX = 0.4 

export interface Boundary {
  id: string
  y: number
  itemTop: RecetteIngredient
  itemBottom: RecetteIngredient
  side: 'left' | 'right'
}

interface Props {
  boundary: Boundary
}

export function BoundaryHandle({ boundary }: Props) {
  const { y, itemTop, itemBottom, side } = boundary
  const [dragging, setDragging] = useState(false)
  const { tradePercentage } = useRecetteStore()

  const itemTopRef = useRef(itemTop)
  useEffect(() => { itemTopRef.current = itemTop }, [itemTop])
  
  const itemBottomRef = useRef(itemBottom)
  useEffect(() => { itemBottomRef.current = itemBottom }, [itemBottom])

  const draggingRef = useRef(false)
  const startPctTop = useRef(itemTop.pct)
  const startPctBottom = useRef(itemBottom.pct)
  const lastPctChangeRef = useRef(0)

  const grantIdTop = useRef(itemTop.ingredient.id)
  const grantIdBottom = useRef(itemBottom.ingredient.id)

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,

      onPanResponderGrant: () => {
        startPctTop.current = itemTopRef.current.pct
        startPctBottom.current = itemBottomRef.current.pct
        grantIdTop.current = itemTopRef.current.ingredient.id
        grantIdBottom.current = itemBottomRef.current.ingredient.id
        lastPctChangeRef.current = 0
        draggingRef.current = true
        setDragging(true)
      },

      onPanResponderMove: (_, gs) => {
        if (!draggingRef.current) return
        
        let pctChange = Math.round(gs.dy * PCT_PER_PX)
        
        let maxChange = startPctBottom.current - 1
        let minChange = -(startPctTop.current - 1)
        pctChange = Math.max(minChange, Math.min(maxChange, pctChange))

        const deltaDiff = pctChange - lastPctChangeRef.current
        
        if (deltaDiff !== 0) {
          tradePercentage(grantIdTop.current, grantIdBottom.current, deltaDiff)
          lastPctChangeRef.current = pctChange
        }
      },

      onPanResponderRelease: () => {
        draggingRef.current = false
        setDragging(false)
      },

      onPanResponderTerminate: () => {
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
        { top: y - 18 },
        dragging && styles.btnActive
      ]}
      accessibilityRole="adjustable"
      accessibilityLabel={`Ajuster proportion entre ${itemTop.ingredient.name} et ${itemBottom.ingredient.name}`}
    >
      <Ionicons name="swap-vertical" size={20} color={dragging ? '#fff' : '#8B4513'} />
      {/* Optional line visually connecting to the soap */}
      <View style={[styles.connector, side === 'left' ? styles.connectorLeft : styles.connectorRight]} />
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
    zIndex: 20,
  },
  btnLeft: { right: 8 },
  btnRight: { left: 8 },
  btnActive: {
    backgroundColor: '#8B4513',
    transform: [{ scale: 1.15 }],
  },
  connector: {
    position: 'absolute',
    top: 15.5,
    width: 8,
    height: 2,
    backgroundColor: '#8B4513',
    zIndex: -1,
  },
  connectorLeft: { right: -8 },
  connectorRight: { left: -8 },
})
