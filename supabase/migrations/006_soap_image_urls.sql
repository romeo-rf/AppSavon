-- ============================================================
-- 006_soap_image_urls.sql
-- Assigne des URLs d'images Unsplash aux savons seedés (migration 005)
-- Photos libres de droits, adaptées à la couleur/thème de chaque savon
-- ============================================================

-- Guard : évite une double exécution
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM soaps WHERE image_url IS NOT NULL LIMIT 1) THEN
    RAISE EXCEPTION 'Migration 006 already applied (image_url already set on some soaps).';
  END IF;
END $$;

UPDATE soaps SET image_url = CASE

  -- ── Savons LIQUIDES (bouteille pompe) ─────────────────────────
  WHEN format = 'liquide' AND (target_problem IN ('rides','cicatrices') OR scent_profile = 'floral')
    THEN 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&h=600&fit=crop&q=80'
  WHEN format = 'liquide' AND scent_profile = 'frais'
    THEN 'https://images.unsplash.com/photo-1621607512022-6aecc4fed814?w=600&h=600&fit=crop&q=80'
  WHEN format = 'liquide'
    THEN 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&h=600&fit=crop&q=80'

  -- ── Charbon / détox (cibles acné, points noirs) ───────────────
  WHEN target_problem IN ('acne','points_noirs') AND color IN ('#FFF8E7','#F0D080')
    THEN 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&h=600&fit=crop&q=80'

  -- ── Lavande / floral violet (#E8A830 honey-gold) ──────────────
  WHEN color = '#E8A830' AND scent_profile = 'floral' AND target_problem IN ('rides','cicatrices','sensibilite','rougeurs')
    THEN 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=600&h=600&fit=crop&q=80'

  -- ── Miel / éclat (curcuma, orange) ───────────────────────────
  WHEN color = '#E8A830' AND scent_profile = 'fruite'
    THEN 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=600&h=600&fit=crop&q=80'

  -- ── Doré classique (argan, rose de Damas) ─────────────────────
  WHEN color = '#E8A830'
    THEN 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop&q=80'

  -- ── Jaune doux / argile rose ──────────────────────────────────
  WHEN color = '#F0D080'
    THEN 'https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?w=600&h=600&fit=crop&q=80'

  -- ── Blanc crème / argile blanche ──────────────────────────────
  WHEN color IN ('#FFF8E7','#FFF0E6')
    THEN 'https://images.unsplash.com/photo-1600428610532-8a3c48e06f46?w=600&h=600&fit=crop&q=80'

  -- ── Beige sensible / amande douce ────────────────────────────
  WHEN color = '#F5E6C8' AND scent_profile = 'floral'
    THEN 'https://images.unsplash.com/photo-1629476114861-c9c92a20ca5b?w=600&h=600&fit=crop&q=80'
  WHEN color = '#F5E6C8'
    THEN 'https://images.unsplash.com/photo-1616693490456-9b31ef58aee2?w=600&h=600&fit=crop&q=80'

  -- ── Crème karité / lait (corps) ──────────────────────────────
  WHEN color = '#F5ECD0'
    THEN 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=600&h=600&fit=crop&q=80'

  -- ── Vert / argile verte / menthe ─────────────────────────────
  WHEN color IN ('#C8D96B','#A4C17E')
    THEN 'https://images.unsplash.com/photo-1640275880633-a19f6b2e5c73?w=600&h=600&fit=crop&q=80'

  -- ── Brun cacao / chocolat ────────────────────────────────────
  WHEN color IN ('#8B5E3C','#8B7355')
    THEN 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=600&h=600&fit=crop&q=80'

  -- ── Boisé / cèdre ────────────────────────────────────────────
  WHEN scent_profile = 'boise'
    THEN 'https://images.unsplash.com/photo-1531823463522-a9b4cdc4d659?w=600&h=600&fit=crop&q=80'

  -- ── Fallback générique ───────────────────────────────────────
  ELSE 'https://images.unsplash.com/photo-1571781565036-d3f759be73e4?w=600&h=600&fit=crop&q=80'

END
WHERE is_public = true
  AND image_url IS NULL;
