import { Rect, Text as SvgText } from 'react-native-svg'
import type { RecetteIngredient } from '@/types'
import { Fonts } from '@/constants/typography'

interface Props {
  item: RecetteIngredient
  y: number
  height: number
  width: number
  onPress: () => void
}

export function CoucheIngredient({ item, y, height, width, onPress }: Props) {
  return (
    <>
      <Rect
        x={0} y={y} width={width} height={height}
        fill={item.ingredient.color_hex}
        opacity={0.85}
        onPress={onPress}
        accessibilityLabel={`${item.ingredient.name} : ${item.pct}%`}
      />
      {height > 18 && (
        <>
          <SvgText
            x={width / 2} y={y + height / 2 + 4}
            fontSize={12} textAnchor="middle" fill="#333"
            fontFamily={Fonts.bodySemiBold}
            onPress={onPress}
          >
            {item.ingredient.name}
          </SvgText>
          <SvgText
            x={width - 12} y={y + height / 2 + 4}
            fontSize={12} textAnchor="end" fill="#333"
            fontFamily={Fonts.bodyRegular}
            onPress={onPress}
          >
            {`${Math.round(item.pct)}%`}
          </SvgText>
        </>
      )}
    </>
  )
}
