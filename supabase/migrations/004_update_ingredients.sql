-- Guard : évite une double exécution accidentelle
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM ingredients WHERE name = 'SCI (Sodium Cocoyl Isethionate)') THEN
    RAISE EXCEPTION 'Migration 004 already applied. Comment out this guard if intentional.';
  END IF;
END $$;

-- ============================================================
-- 004_update_ingredients.sql
-- Nouveaux ingrédients pour le flux wizard 9 étapes
-- Exécuter dans le Supabase SQL editor (service_role)
-- ============================================================

-- ── TENSIOACTIFS ─────────────────────────────────────────────
INSERT INTO ingredients (name, inci_name, category, description, good_for, avoid_for, allergens, properties, compatible_formats, compatible_zones, scent_profile, color_hex, default_pct, min_pct, max_pct) VALUES

('SCI (Sodium Cocoyl Isethionate)',
 'Sodium Cocoyl Isethionate',
 'tensioactif',
 'Tensioactif solide doux issu de la noix de coco. Très moussant et peu irritant.',
 ARRAY['peau_normale','peau_grasse','peau_mixte','pellicules','cheveux_gras'],
 ARRAY['peau_seche','eczema','peau_sensible'],
 ARRAY[]::text[],
 ARRAY['tres_moussant','moussant','lavant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#F8F8F0', 45, 30, 65),

('SLSA (Sodium Lauryl Sulfoacetate)',
 'Sodium Lauryl Sulfoacetate',
 'tensioactif',
 'Tensioactif doux à mousse vive. Plus doux que le SLS classique.',
 ARRAY['peau_normale','peau_grasse'],
 ARRAY['peau_seche','eczema','peau_sensible'],
 ARRAY[]::text[],
 ARRAY['tres_moussant','lavant','moussant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#F0EEF0', 20, 10, 30),

('Coco-Glucoside',
 'Coco-Glucoside',
 'tensioactif',
 'Tensioactif liquide d''origine végétale, très doux. Convient aux peaux sensibles.',
 ARRAY['peau_sensible','eczema','peau_seche','peau_normale','pellicules','fin'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['moussant','doux','lavant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#F0EEE0', 35, 20, 50),

('Décyl Glucoside',
 'Decyl Glucoside',
 'tensioactif',
 'Tensioactif ultra-doux pour cuir chevelu sensible et nourrissons.',
 ARRAY['peau_sensible','eczema','peau_seche','peau_normale','fin'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['peu_moussant','doux','apaisant','lavant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#F0F0EC', 30, 15, 45),

-- ── ACTIFS CHEVEUX ───────────────────────────────────────────

('Protéines de soie',
 'Hydrolyzed Silk',
 'actif',
 'Protéines hydrolysées qui lissent et réparent la fibre capillaire. Brillance intense.',
 ARRAY['abimes','frises','boucles','afro','colores','anti_jaunissement','frisottis'],
 ARRAY[]::text[],
 ARRAY['soie'],
 ARRAY['reparateur','brillance','conditionneur','lissant'],
 ARRAY['solide','liquide'],
 ARRAY['cheveux','visage'],
 null, '#F8F0E8', 5, 2, 10),

('Panthénol',
 'Panthenol',
 'actif',
 'Pro-vitamine B5. Hydrate en profondeur, renforce le cheveu et donne du volume.',
 ARRAY['abimes','volume','peau_seche','eczema','peau_sensible','colores','fin'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['hydratant','reparateur','conditionneur','volume'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#E8F4F8', 5, 1, 8),

('Extrait de romarin',
 'Rosmarinus Officinalis Leaf Extract',
 'actif',
 'Stimule la microcirculation du cuir chevelu. Freine la chute et lutte contre les pellicules.',
 ARRAY['chute','cheveux_gras','pellicules','peau_grasse'],
 ARRAY['peau_sensible','eczema'],
 ARRAY[]::text[],
 ARRAY['stimulant','purifiant','anti_chute'],
 ARRAY['solide','liquide'],
 ARRAY['cheveux','visage'],
 'boise', '#C8E8A0', 3, 1, 5),

('Extrait d''ortie',
 'Urtica Dioica Leaf Extract',
 'actif',
 'Anti-pelliculaire et purifiant. Régule l''excès de sébum du cuir chevelu.',
 ARRAY['pellicules','cheveux_gras','chute','peau_grasse','exces_sebum'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['purifiant','anti_pellicules','detoxifiant','regulateur_sebum'],
 ARRAY['solide','liquide'],
 ARRAY['cheveux','visage'],
 null, '#A8C870', 3, 1, 5),

('Extrait de quinine',
 'Cinchona Succirubra Bark Extract',
 'actif',
 'Fortifiant capillaire. Combat la chute et stimule la pousse.',
 ARRAY['chute','volume','abimes'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['stimulant','anti_chute','fortifiant'],
 ARRAY['solide','liquide'],
 ARRAY['cheveux'],
 null, '#D4B880', 3, 1, 5),

('Huile de nigelle',
 'Nigella Sativa Seed Oil',
 'actif',
 'Huile de la graine de nigelle. Puissante contre les pellicules et les irritations.',
 ARRAY['pellicules','peau_grasse','acne','eczema','peau_sensible','psoriasis'],
 ARRAY['peau_seche'],
 ARRAY[]::text[],
 ARRAY['anti_pellicules','purifiant','anti_inflammatoire','antibacterien'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','cheveux'],
 null, '#A08040', 5, 2, 10),

-- ── COLORANTS ────────────────────────────────────────────────

('Dioxyde de titane',
 'Titanium Dioxide (CI 77891)',
 'colorant',
 'Pigment minéral blanc pur. Opacifiant et protecteur UV léger.',
 ARRAY['peau_normale','peau_grasse','peau_seche','peau_sensible','peau_mixte'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['colorant','opacifiant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#FFFFFF', 1, 0.5, 3),

('Indigo en poudre',
 'Indigofera Tinctoria Leaf Powder',
 'colorant',
 'Colorant végétal bleu-violet naturel. Utilisé en cosmétique depuis des siècles.',
 ARRAY['peau_normale','peau_grasse','peau_seche','peau_sensible','peau_mixte'],
 ARRAY[]::text[],
 ARRAY[]::text[],
 ARRAY['colorant'],
 ARRAY['solide','liquide'],
 ARRAY['visage','corps','mains','cheveux'],
 null, '#2C3E7A', 0.5, 0.2, 1);

-- ============================================================
-- UPDATE good_for sur les ingrédients existants
-- pour couvrir les nouveaux problèmes et types de peau du wizard
-- ============================================================

-- Pre-flight: vérifie que 002_seed_ingredients.sql a été exécuté
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM ingredients WHERE name = 'Argile verte') THEN
    RAISE EXCEPTION '002_seed_ingredients.sql must be loaded before running this migration.';
  END IF;
END $$;

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'pellicules','cheveux_gras','exces_sebum','pores_dilates','points_noirs'
  ])
) WHERE name = 'Argile verte';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'sensibilite','rougeurs','irritations'
  ])
) WHERE name = 'Argile blanche';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'teint_terne','rougeurs'
  ])
) WHERE name = 'Argile rose';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'cheveux_gras','pellicules','exces_sebum','points_noirs'
  ])
) WHERE name = 'Huile de jojoba';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'abimes','colores','frises','anti_jaunissement'
  ])
) WHERE name = 'Huile d''argan';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'frises','boucles','afro','colores','abimes'
  ])
) WHERE name = 'Beurre de karité';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'colores','abimes','cicatrices','sensibilite','rougeurs'
  ])
) WHERE name = 'Aloe vera';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'rougeurs','sensibilite','irritations','cicatrices'
  ])
) WHERE name = 'Calendula';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'pellicules','exces_sebum','pores_dilates','points_noirs'
  ])
) WHERE name = 'HE Tea Tree';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'rougeurs','cicatrices','sensibilite','abimes'
  ])
) WHERE name = 'HE Lavande vraie';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'taches','teint_terne','cicatrices'
  ])
) WHERE name = 'Miel';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'cicatrices','taches'
  ])
) WHERE name = 'Huile d''olive';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'rougeurs','irritations'
  ])
) WHERE name = 'Avoine colloïdale';

UPDATE ingredients SET good_for = array(
  SELECT DISTINCT unnest(good_for || ARRAY[
    'teint_terne','pores_dilates','points_noirs'
  ])
) WHERE name = 'Charbon actif';
