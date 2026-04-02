/**
 * Images locales de savons issues du dossier assets/images/savon/
 * Utilisées comme fallback quand un savon n'a pas d'image_url Supabase.
 */

export const SAVON_IMAGES = [
  require('@/assets/images/savon/savon-fleurs.jpg'),
  require('@/assets/images/savon/savon-colore.jpg'),
  require('@/assets/images/savon/savon-spa.jpg'),
  require('@/assets/images/savon/savon-feuilles.jpg'),
  require('@/assets/images/savon/savon-liquide.jpg'),
  require('@/assets/images/savon/unnamed (7).png'),
  require('@/assets/images/savon/unnamed (8).png'),
  require('@/assets/images/savon/unnamed (9).png'),
  require('@/assets/images/savon/unnamed (10).png'),
  require('@/assets/images/savon/unnamed (11).png'),
  require('@/assets/images/savon/unnamed (12).png'),
  require('@/assets/images/savon/unnamed (13).png'),
  require('@/assets/images/savon/unnamed (14).png'),
  require('@/assets/images/savon/unnamed (15).png'),
  require('@/assets/images/savon/unnamed (16).png'),
  require('@/assets/images/savon/unnamed (17).png'),
  require('@/assets/images/savon/unnamed (18).png'),
  require('@/assets/images/savon/unnamed (19).png'),
]

/**
 * Retourne une image locale de savon en fonction d'un index (cyclique).
 * Utile pour assigner une image cohérente à un savon sans image_url.
 */
export function getSavonImage(index: number) {
  return SAVON_IMAGES[index % SAVON_IMAGES.length]
}
