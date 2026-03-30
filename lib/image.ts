import type { Recette, ScentProfile } from '@/types'

/**
 * Transforms a Supabase Storage URL to use the image rendering endpoint,
 * which resizes and compresses on the fly.
 *
 * Falls back to the original URL if it doesn't match the expected format.
 */
export function optimizeImageUrl(url: string | null, width: number, quality = 80): string | null {
  if (!url) return null
  if (url.includes('/storage/v1/object/public/')) {
    const transformed = url.replace(
      '/storage/v1/object/public/',
      '/storage/v1/render/image/public/',
    )
    return `${transformed}?width=${width}&quality=${quality}&format=webp`
  }
  return url
}

function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0
  }
  return Math.abs(h)
}

const SCENT_EN: Record<ScentProfile, string> = {
  floral: 'floral',
  frais: 'fresh',
  boise: 'woody',
  fruite: 'fruity',
  neutre: 'natural',
}

export function buildSoapImageUrl(recette: Recette, soapName: string): string {
  const top3 = [...recette.ingredients]
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)
    .map(i => i.ingredient.name)
    .join(', ')

  const format = recette.format === 'liquide' ? 'liquid soap' : 'bar soap'
  const scent = SCENT_EN[recette.scent_profile] ?? 'natural'

  const prompt = `handmade artisan ${format}, ${top3}, ${scent} fragrance, luxury cosmetic product photography, soft natural lighting, clean white background, high quality`
  const encoded = encodeURIComponent(prompt)
  const seed = hashCode(soapName)

  return `https://image.pollinations.ai/prompt/${encoded}?width=600&height=600&nologo=true&seed=${seed}`
}
