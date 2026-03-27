-- ============================================================
-- 005_seed_users_soaps.sql
-- 15 faux utilisateurs + 65 savons publics pour démo / tests
-- Exécuter APRÈS 004_update_ingredients.sql
-- Exécuter dans le Supabase SQL editor (service_role)
-- ============================================================

-- Guard : évite une double exécution accidentelle
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = 'user01@savon.demo') THEN
    RAISE EXCEPTION 'Migration 005 already applied. Comment out this guard if intentional.';
  END IF;
END $$;

-- Pre-flight: vérifie que 004_update_ingredients.sql a été exécuté
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM ingredients WHERE name = 'SCI (Sodium Cocoyl Isethionate)') THEN
    RAISE EXCEPTION '004_update_ingredients.sql must be loaded before running this migration.';
  END IF;
END $$;

-- ── HELPERS ──────────────────────────────────────────────────

-- Table temporaire : ingrédients sérialisés en JSON
CREATE TEMP TABLE _ing AS
  SELECT name, row_to_json(i)::jsonb AS j
  FROM ingredients i;

-- Fonction helper : construit un objet RecetteIngredient {ingredient, pct}
CREATE OR REPLACE FUNCTION _i(n text, p numeric)
RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  ing jsonb;
BEGIN
  SELECT j INTO ing FROM _ing WHERE name = n LIMIT 1;
  IF ing IS NULL THEN
    RAISE EXCEPTION '_i(): ingredient not found: %', n;
  END IF;
  RETURN jsonb_build_object('ingredient', ing, 'pct', p);
END;
$$;

-- Table temporaire : 15 UUIDs pour les utilisateurs
CREATE TEMP TABLE _u AS
SELECT generate_series AS n, gen_random_uuid() AS id
FROM generate_series(1, 15);

-- ── AUTH.USERS ───────────────────────────────────────────────

INSERT INTO auth.users (
  id, instance_id, aud, role,
  email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
SELECT
  id,
  '00000000-0000-0000-0000-000000000000'::uuid,
  'authenticated',
  'authenticated',
  'user' || lpad(n::text, 2, '0') || '@savon.demo',
  crypt('savon2026', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  now() - (n || ' days')::interval,
  now(),
  '', '', '', ''
FROM _u;

-- ── PROFILS ───────────────────────────────────────────────────

UPDATE profiles SET username = 'savon_naturo',  skin_type = 'sensible', allergies = ARRAY['linalool']     WHERE id = (SELECT id FROM _u WHERE n = 1);
UPDATE profiles SET username = 'la_mousse',      skin_type = 'normale',  allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 2);
UPDATE profiles SET username = 'kariteQueen',    skin_type = 'seche',    allergies = ARRAY['amande']        WHERE id = (SELECT id FROM _u WHERE n = 3);
UPDATE profiles SET username = 'zero_dechet',    skin_type = 'mixte',    allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 4);
UPDATE profiles SET username = 'peau_zen',       skin_type = 'sensible', allergies = ARRAY['propolis']      WHERE id = (SELECT id FROM _u WHERE n = 5);
UPDATE profiles SET username = 'huiles_et_moi',  skin_type = 'grasse',   allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 6);
UPDATE profiles SET username = 'barre_solide',   skin_type = 'normale',  allergies = ARRAY['gluten']        WHERE id = (SELECT id FROM _u WHERE n = 7);
UPDATE profiles SET username = 'savonette_pro',  skin_type = 'seche',    allergies = ARRAY['asteraceae']    WHERE id = (SELECT id FROM _u WHERE n = 8);
UPDATE profiles SET username = 'fleur_de_soie',  skin_type = 'sensible', allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 9);
UPDATE profiles SET username = 'le_chimiste',    skin_type = 'mixte',    allergies = ARRAY['terpinene']     WHERE id = (SELECT id FROM _u WHERE n = 10);
UPDATE profiles SET username = 'coco_mousse',    skin_type = 'grasse',   allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 11);
UPDATE profiles SET username = 'argile_verde',   skin_type = 'mixte',    allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 12);
UPDATE profiles SET username = 'soin_cheveux',   skin_type = 'normale',  allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 13);
UPDATE profiles SET username = 'fresh_bar',      skin_type = 'grasse',   allergies = ARRAY[]::text[]       WHERE id = (SELECT id FROM _u WHERE n = 14);
UPDATE profiles SET username = 'douceur_mains',  skin_type = 'seche',    allergies = ARRAY['amande']        WHERE id = (SELECT id FROM _u WHERE n = 15);

DO $$ BEGIN
  IF (SELECT COUNT(*) FROM profiles WHERE id IN (SELECT id FROM _u)) <> 15 THEN
    RAISE EXCEPTION '005: expected 15 profile rows — check on_auth_user_created trigger';
  END IF;
END $$;

-- ── SAVONS VISAGE (20) ────────────────────────────────────────

INSERT INTO soaps (user_id, name, mode, format, body_zone, color, shape, scent_profile, target_problem, ingredients, is_public, fork_count) VALUES

((SELECT id FROM _u WHERE n=1), 'Savon Zen', 'novice', 'solide', 'visage',
 '#E8A830', 'ovale', 'floral', 'rides',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Huile d''olive', 30.0), _i('Beurre de karité', 15.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0), _i('Aloe vera', 5.0)),
 true, 18),

((SELECT id FROM _u WHERE n=2), 'Savon Anti-Acné', 'novice', 'solide', 'visage',
 '#F0D080', 'rectangle', 'frais', 'acne',
 jsonb_build_array(_i('Huile de jojoba', 35.0), _i('Huile de coco', 30.0), _i('Argile verte', 15.0), _i('Aloe vera', 10.0), _i('HE Tea Tree', 5.0), _i('Charbon actif', 5.0)),
 true, 15),

((SELECT id FROM _u WHERE n=3), 'Savon Éclat Miel', 'novice', 'solide', 'visage',
 '#E8A830', 'rond', 'fruite', 'teint_terne',
 jsonb_build_array(_i('Huile d''argan', 30.0), _i('Miel', 25.0), _i('Huile d''olive', 25.0), _i('Argile rose', 10.0), _i('Calendula', 5.0), _i('HE Orange douce', 5.0)),
 true, 12),

((SELECT id FROM _u WHERE n=4), 'Savon Pores Nets', 'novice', 'solide', 'visage',
 '#FFF8E7', 'rectangle', 'frais', 'pores_dilates',
 jsonb_build_array(_i('Huile de coco', 30.0), _i('Huile de jojoba', 25.0), _i('Charbon actif', 20.0), _i('Argile verte', 15.0), _i('HE Tea Tree', 5.0), _i('Argile rose', 5.0)),
 true, 9),

((SELECT id FROM _u WHERE n=5), 'Savon Douceur Sensible', 'novice', 'solide', 'visage',
 '#F5E6C8', 'coeur', 'floral', 'sensibilite',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Huile d''olive', 30.0), _i('Argile blanche', 15.0), _i('Aloe vera', 10.0), _i('Calendula', 5.0), _i('HE Lavande vraie', 5.0)),
 true, 7),

((SELECT id FROM _u WHERE n=6), 'Savon Anti-Rougeurs', 'novice', 'solide', 'visage',
 '#C8D96B', 'ovale', 'floral', 'rougeurs',
 jsonb_build_array(_i('Huile d''olive', 35.0), _i('Beurre de karité', 25.0), _i('Calendula', 20.0), _i('HE Lavande vraie', 10.0), _i('Argile blanche', 5.0), _i('Avoine colloïdale', 5.0)),
 true, 11),

((SELECT id FROM _u WHERE n=7), 'Savon Détox Noir', 'novice', 'solide', 'visage',
 '#FFF8E7', 'rectangle', 'frais', 'points_noirs',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Charbon actif', 25.0), _i('Argile verte', 20.0), _i('Huile de jojoba', 10.0), _i('HE Tea Tree', 5.0), _i('Argile rose', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=8), 'Savon Anti-Taches', 'novice', 'solide', 'visage',
 '#E8A830', 'ovale', 'fruite', 'taches',
 jsonb_build_array(_i('Huile d''argan', 30.0), _i('Miel', 25.0), _i('Huile d''olive', 25.0), _i('Calendula', 10.0), _i('Aloe vera', 5.0), _i('HE Orange douce', 5.0)),
 true, 14),

((SELECT id FROM _u WHERE n=9), 'Savon Sébum Control', 'novice', 'solide', 'visage',
 '#F0D080', 'rectangle', 'frais', 'exces_sebum',
 jsonb_build_array(_i('Huile de jojoba', 40.0), _i('Huile de coco', 25.0), _i('Argile verte', 20.0), _i('HE Tea Tree', 5.0), _i('Argile blanche', 5.0), _i('Charbon actif', 5.0)),
 true, 10),

((SELECT id FROM _u WHERE n=10), 'Savon Anti-Âge Luxe', 'novice', 'solide', 'visage',
 '#E8A830', 'coeur', 'floral', 'rides',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Huile d''amande douce', 25.0), _i('Beurre de karité', 20.0), _i('HE Rose de Damas', 10.0), _i('HE Lavande vraie', 5.0), _i('Calendula', 5.0)),
 true, 20),

((SELECT id FROM _u WHERE n=11), 'Savon Hydra Visage', 'novice', 'liquide', 'visage',
 '#F5E6C8', 'bouteille_pompe', 'floral', 'seche',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Huile d''olive', 30.0), _i('Beurre de karité', 20.0), _i('Aloe vera', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=12), 'Savon Cicatrices Zen', 'novice', 'solide', 'visage',
 '#E8A830', 'rectangle', 'floral', 'cicatrices',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Calendula', 25.0), _i('Aloe vera', 20.0), _i('Huile d''olive', 15.0), _i('HE Lavande vraie', 5.0)),
 true, 13),

((SELECT id FROM _u WHERE n=13), 'Savon Charbon Purifiant', 'novice', 'solide', 'visage',
 '#FFF8E7', 'rectangle', 'frais', 'acne',
 jsonb_build_array(_i('Huile de coco', 30.0), _i('Charbon actif', 25.0), _i('Huile de jojoba', 25.0), _i('Argile verte', 10.0), _i('HE Tea Tree', 5.0), _i('Argile blanche', 5.0)),
 true, 16),

((SELECT id FROM _u WHERE n=14), 'Savon Fleurs Sensibles', 'novice', 'solide', 'visage',
 '#F5E6C8', 'coeur', 'floral', 'sensibilite',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Calendula', 30.0), _i('Beurre de karité', 20.0), _i('Argile blanche', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 5),

((SELECT id FROM _u WHERE n=15), 'Savon Quotidien', 'novice', 'solide', 'visage',
 '#C8D96B', 'rectangle', 'floral', 'aucun',
 jsonb_build_array(_i('Huile d''olive', 35.0), _i('Huile de coco', 30.0), _i('Huile de ricin', 10.0), _i('Beurre de karité', 15.0), _i('Argile blanche', 5.0), _i('Calendula', 5.0)),
 true, 4),

((SELECT id FROM _u WHERE n=1), 'Sérum Visage Floral', 'novice', 'liquide', 'visage',
 '#F5E6C8', 'bouteille_pompe', 'floral', 'rides',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Huile d''argan', 30.0), _i('Aloe vera', 20.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 7),

((SELECT id FROM _u WHERE n=2), 'Savon Éclat Curcuma', 'novice', 'solide', 'visage',
 '#E8A830', 'rectangle', 'fruite', 'teint_terne',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Miel', 30.0), _i('Huile d''olive', 20.0), _i('Curcuma', 5.0), _i('Calendula', 5.0), _i('HE Orange douce', 5.0)),
 true, 11),

((SELECT id FROM _u WHERE n=3), 'Savon Purifiant Pro', 'novice', 'solide', 'visage',
 '#F0D080', 'rectangle', 'frais', 'acne',
 jsonb_build_array(_i('Huile de jojoba', 35.0), _i('Huile de coco', 25.0), _i('Argile verte', 20.0), _i('HE Tea Tree', 10.0), _i('Charbon actif', 5.0), _i('Argile blanche', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=4), 'Savon Zen Express', 'novice', 'solide', 'visage',
 '#E8A830', 'coeur', 'floral', 'rides',
 jsonb_build_array(_i('Huile d''argan', 40.0), _i('Beurre de karité', 30.0), _i('Calendula', 15.0), _i('HE Lavande vraie', 10.0), _i('Aloe vera', 5.0)),
 true, 5),

((SELECT id FROM _u WHERE n=5), 'Savon Argile Rose Éclat', 'novice', 'solide', 'visage',
 '#FFF8E7', 'ovale', 'fruite', 'teint_terne',
 jsonb_build_array(_i('Huile de coco', 30.0), _i('Argile rose', 25.0), _i('Miel', 25.0), _i('Huile d''olive', 15.0), _i('HE Orange douce', 5.0)),
 true, 9);

-- ── SAVONS CORPS (15) ─────────────────────────────────────────

INSERT INTO soaps (user_id, name, mode, format, body_zone, color, shape, scent_profile, target_problem, ingredients, is_public, fork_count) VALUES

((SELECT id FROM _u WHERE n=6), 'Savon Lait Corps', 'novice', 'solide', 'corps',
 '#F5ECD0', 'rectangle', 'floral', 'seche',
 jsonb_build_array(_i('Beurre de karité', 35.0), _i('Huile d''olive', 30.0), _i('Huile d''amande douce', 20.0), _i('Avoine colloïdale', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 13),

((SELECT id FROM _u WHERE n=7), 'Savon Cacao Fondant', 'novice', 'solide', 'corps',
 '#8B5E3C', 'ovale', 'fruite', 'seche',
 jsonb_build_array(_i('Beurre de cacao', 30.0), _i('Beurre de karité', 30.0), _i('Huile d''olive', 25.0), _i('Huile de ricin', 10.0), _i('HE Orange douce', 5.0)),
 true, 17),

((SELECT id FROM _u WHERE n=8), 'Savon Exfoliant Avoine', 'novice', 'solide', 'corps',
 '#FFF8E7', 'rectangle', 'neutre', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Huile d''olive', 30.0), _i('Avoine colloïdale', 20.0), _i('Huile de ricin', 10.0), _i('Argile blanche', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=9), 'Savon Soin Eczéma', 'novice', 'solide', 'corps',
 '#C8D96B', 'rectangle', 'floral', 'eczema',
 jsonb_build_array(_i('Huile d''olive', 35.0), _i('Beurre de karité', 25.0), _i('Avoine colloïdale', 25.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 10),

((SELECT id FROM _u WHERE n=10), 'Savon Douceur Psoriasis', 'novice', 'solide', 'corps',
 '#F5E6C8', 'rectangle', 'floral', 'psoriasis',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Beurre de karité', 30.0), _i('Avoine colloïdale', 20.0), _i('Argile blanche', 10.0), _i('Calendula', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=11), 'Savon Sport Tonique', 'novice', 'solide', 'corps',
 '#FFF8E7', 'rectangle', 'frais', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Huile d''olive', 30.0), _i('Huile de ricin', 10.0), _i('Aloe vera', 10.0), _i('HE Menthe poivrée', 10.0), _i('Charbon actif', 5.0)),
 true, 5),

((SELECT id FROM _u WHERE n=12), 'Savon Karité Pur', 'novice', 'solide', 'corps',
 '#F5ECD0', 'rectangle', 'floral', 'seche',
 jsonb_build_array(_i('Beurre de karité', 40.0), _i('Huile d''olive', 30.0), _i('Huile d''amande douce', 20.0), _i('Calendula', 5.0), _i('HE Lavande vraie', 5.0)),
 true, 9),

((SELECT id FROM _u WHERE n=13), 'Lotion Corps Rose', 'novice', 'liquide', 'corps',
 '#F5E6C8', 'bouteille_pompe', 'floral', 'aucun',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Huile d''olive', 30.0), _i('Aloe vera', 20.0), _i('Calendula', 10.0), _i('HE Rose de Damas', 5.0)),
 true, 14),

((SELECT id FROM _u WHERE n=14), 'Savon Bois & Cèdre', 'novice', 'solide', 'corps',
 '#FFF8E7', 'rectangle', 'boise', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Huile d''olive', 30.0), _i('Beurre de karité', 20.0), _i('Huile de ricin', 10.0), _i('HE Cèdre de l Atlas', 5.0)),
 true, 7),

((SELECT id FROM _u WHERE n=15), 'Savon Miel Corps', 'novice', 'solide', 'corps',
 '#F5ECD0', 'ovale', 'fruite', 'seche',
 jsonb_build_array(_i('Beurre de karité', 30.0), _i('Miel', 25.0), _i('Huile d''olive', 25.0), _i('Huile d''amande douce', 15.0), _i('Aloe vera', 5.0)),
 true, 11),

((SELECT id FROM _u WHERE n=1), 'Gel Douche Détox', 'novice', 'liquide', 'corps',
 '#FFF8E7', 'bouteille_pompe', 'frais', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Charbon actif', 25.0), _i('Aloe vera', 20.0), _i('Huile de ricin', 10.0), _i('HE Menthe poivrée', 5.0), _i('Argile blanche', 5.0)),
 true, 3),

((SELECT id FROM _u WHERE n=2), 'Savon Coco Quotidien', 'novice', 'solide', 'corps',
 '#FFF8E7', 'rectangle', 'neutre', 'aucun',
 jsonb_build_array(_i('Huile de coco', 40.0), _i('Huile d''olive', 30.0), _i('Huile de ricin', 15.0), _i('Argile blanche', 10.0), _i('Aloe vera', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=3), 'Savon Argan Cacao', 'novice', 'solide', 'corps',
 '#E8A830', 'ovale', 'fruite', 'seche',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Beurre de cacao', 25.0), _i('Beurre de karité', 25.0), _i('Huile de ricin', 10.0), _i('HE Orange douce', 5.0)),
 true, 4),

((SELECT id FROM _u WHERE n=4), 'Savon Aloe Eczéma', 'novice', 'solide', 'corps',
 '#B8D8A0', 'rectangle', 'floral', 'eczema',
 jsonb_build_array(_i('Aloe vera', 35.0), _i('Avoine colloïdale', 30.0), _i('Beurre de karité', 20.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 3),

((SELECT id FROM _u WHERE n=5), 'Savon Corps Sensible', 'novice', 'solide', 'corps',
 '#F5E6C8', 'rectangle', 'floral', 'sensibilite',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Argile blanche', 25.0), _i('Beurre de karité', 25.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 8);

-- ── SAVONS MAINS (10) ─────────────────────────────────────────

INSERT INTO soaps (user_id, name, mode, format, body_zone, color, shape, scent_profile, target_problem, ingredients, is_public, fork_count) VALUES

((SELECT id FROM _u WHERE n=6), 'Savon Mains Douceur', 'novice', 'solide', 'mains',
 '#F5E6C8', 'ovale', 'floral', 'secheresse',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Beurre de karité', 30.0), _i('Calendula', 20.0), _i('HE Lavande vraie', 10.0), _i('Argile blanche', 5.0)),
 true, 12),

((SELECT id FROM _u WHERE n=7), 'Savon Liquide Mains', 'novice', 'liquide', 'mains',
 '#FFF8E7', 'bouteille_pompe', 'frais', 'aucun',
 jsonb_build_array(_i('Huile de coco', 40.0), _i('Huile de jojoba', 30.0), _i('Aloe vera', 15.0), _i('HE Tea Tree', 10.0), _i('Argile blanche', 5.0)),
 true, 7),

((SELECT id FROM _u WHERE n=8), 'Savon Mains Karité Miel', 'novice', 'solide', 'mains',
 '#F5ECD0', 'coeur', 'fruite', 'secheresse',
 jsonb_build_array(_i('Beurre de karité', 35.0), _i('Miel', 25.0), _i('Huile d''olive', 25.0), _i('Huile d''amande douce', 10.0), _i('Calendula', 5.0)),
 true, 10),

((SELECT id FROM _u WHERE n=9), 'Savon Mains Atelier', 'novice', 'solide', 'mains',
 '#C8D96B', 'rectangle', 'neutre', 'irritations',
 jsonb_build_array(_i('Huile d''olive', 35.0), _i('Beurre de karité', 30.0), _i('Avoine colloïdale', 20.0), _i('Argile blanche', 10.0), _i('Aloe vera', 5.0)),
 true, 5),

((SELECT id FROM _u WHERE n=10), 'Savon Mains Fleurs', 'novice', 'solide', 'mains',
 '#F5E6C8', 'coeur', 'floral', 'aucun',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Calendula', 30.0), _i('Beurre de karité', 20.0), _i('Argile blanche', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 9),

((SELECT id FROM _u WHERE n=11), 'Gel Mains Aloe', 'novice', 'liquide', 'mains',
 '#B8D8A0', 'bouteille_pompe', 'floral', 'irritations',
 jsonb_build_array(_i('Aloe vera', 40.0), _i('Huile de coco', 25.0), _i('Huile d''amande douce', 20.0), _i('Calendula', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=12), 'Savon Mains Calendula', 'novice', 'solide', 'mains',
 '#F5E6C8', 'coeur', 'floral', 'irritations',
 jsonb_build_array(_i('Huile d''amande douce', 35.0), _i('Calendula', 35.0), _i('Beurre de karité', 20.0), _i('HE Lavande vraie', 5.0), _i('Aloe vera', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=13), 'Savon Mains Neutre', 'novice', 'solide', 'mains',
 '#FFF8E7', 'rectangle', 'neutre', 'aucun',
 jsonb_build_array(_i('Huile de coco', 40.0), _i('Huile d''olive', 35.0), _i('Huile de ricin', 15.0), _i('Argile blanche', 5.0), _i('Aloe vera', 5.0)),
 true, 4),

((SELECT id FROM _u WHERE n=14), 'Savon Mains Exfoliant', 'novice', 'solide', 'mains',
 '#FFF8E7', 'rond', 'frais', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Huile d''olive', 30.0), _i('Avoine colloïdale', 20.0), _i('Huile de ricin', 10.0), _i('HE Menthe poivrée', 5.0)),
 true, 3),

((SELECT id FROM _u WHERE n=15), 'Savon Mains Orange', 'novice', 'liquide', 'mains',
 '#FFF8E7', 'bouteille_pompe', 'fruite', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Miel', 30.0), _i('Huile d''amande douce', 20.0), _i('Aloe vera', 10.0), _i('HE Orange douce', 5.0)),
 true, 11);

-- ── SAVONS CHEVEUX (15) ───────────────────────────────────────

INSERT INTO soaps (user_id, name, mode, format, body_zone, color, shape, scent_profile, target_problem, ingredients, is_public, fork_count) VALUES

((SELECT id FROM _u WHERE n=1), 'Bar Shampoing Anti-Pellicules', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'frais', 'pellicules',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 50.0), _i('Coco-Glucoside', 20.0), _i('Huile de nigelle', 15.0), _i('Extrait d''ortie', 10.0), _i('HE Tea Tree', 5.0)),
 true, 22),

((SELECT id FROM _u WHERE n=2), 'Shampoing Cheveux Gras', 'novice', 'liquide', 'cheveux',
 '#F0EEE0', 'bouteille_pompe', 'frais', 'pellicules',
 jsonb_build_array(_i('Coco-Glucoside', 40.0), _i('Décyl Glucoside', 25.0), _i('Huile de nigelle', 15.0), _i('Extrait d''ortie', 10.0), _i('Argile verte', 5.0), _i('HE Tea Tree', 5.0)),
 true, 18),

((SELECT id FROM _u WHERE n=3), 'Shampoing Antipelliculaire Pro', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'frais', 'pellicules',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 45.0), _i('Coco-Glucoside', 25.0), _i('Huile de nigelle', 15.0), _i('Extrait d''ortie', 10.0), _i('HE Tea Tree', 5.0)),
 true, 9),

((SELECT id FROM _u WHERE n=4), 'Bar Cheveux Secs Karité', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'floral', 'abimes',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 40.0), _i('Beurre de karité', 30.0), _i('Protéines de soie', 15.0), _i('Panthénol', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 14),

((SELECT id FROM _u WHERE n=5), 'Shampoing Volume', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'frais', 'volume',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 40.0), _i('SLSA (Sodium Lauryl Sulfoacetate)', 20.0), _i('Panthénol', 15.0), _i('HE Menthe poivrée', 15.0), _i('Extrait de romarin', 10.0)),
 true, 11),

((SELECT id FROM _u WHERE n=6), 'Bar Boucles & Frisés', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'fruite', 'frises',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 35.0), _i('Protéines de soie', 30.0), _i('Beurre de karité', 20.0), _i('Beurre de cacao', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=7), 'Shampoing Cuir Chevelu Doux', 'novice', 'liquide', 'cheveux',
 '#F0F0EC', 'bouteille_pompe', 'neutre', 'aucun',
 jsonb_build_array(_i('Décyl Glucoside', 40.0), _i('Coco-Glucoside', 30.0), _i('Aloe vera', 15.0), _i('Panthénol', 10.0), _i('Argile blanche', 5.0)),
 true, 7),

((SELECT id FROM _u WHERE n=8), 'Bar Cheveux Afro', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'fruite', 'abimes',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 35.0), _i('Beurre de karité', 30.0), _i('Huile d''argan', 20.0), _i('Protéines de soie', 10.0), _i('Beurre de cacao', 5.0)),
 true, 15),

((SELECT id FROM _u WHERE n=9), 'Shampoing Anti-Chute', 'novice', 'liquide', 'cheveux',
 '#F0EEE0', 'bouteille_pompe', 'boise', 'chute',
 jsonb_build_array(_i('Coco-Glucoside', 35.0), _i('Extrait de romarin', 25.0), _i('Extrait de quinine', 20.0), _i('Panthénol', 15.0), _i('Décyl Glucoside', 5.0)),
 true, 19),

((SELECT id FROM _u WHERE n=10), 'Bar Cheveux Colorés', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'floral', 'colores',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 40.0), _i('Huile d''argan', 25.0), _i('Protéines de soie', 20.0), _i('Panthénol', 10.0), _i('Calendula', 5.0)),
 true, 13),

((SELECT id FROM _u WHERE n=11), 'Shampoing Nourrissant', 'novice', 'liquide', 'cheveux',
 '#F0EEE0', 'bouteille_pompe', 'fruite', 'abimes',
 jsonb_build_array(_i('Coco-Glucoside', 35.0), _i('Beurre de karité', 25.0), _i('Huile d''argan', 20.0), _i('Protéines de soie', 15.0), _i('Beurre de cacao', 5.0)),
 true, 10),

((SELECT id FROM _u WHERE n=12), 'Bar Anti-Frisottis', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'fruite', 'frisottis',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 35.0), _i('Protéines de soie', 30.0), _i('Beurre de mangue', 20.0), _i('Panthénol', 10.0), _i('Calendula', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=13), 'Shampoing Purifiant Profond', 'novice', 'liquide', 'cheveux',
 '#F0EEE0', 'bouteille_pompe', 'frais', 'pellicules',
 jsonb_build_array(_i('Coco-Glucoside', 40.0), _i('Argile verte', 25.0), _i('Huile de nigelle', 15.0), _i('Extrait d''ortie', 10.0), _i('HE Tea Tree', 10.0)),
 true, 16),

((SELECT id FROM _u WHERE n=14), 'Bar Cheveux Fins Volume', 'novice', 'solide', 'cheveux',
 '#F8F8F0', 'rectangle', 'boise', 'volume',
 jsonb_build_array(_i('SCI (Sodium Cocoyl Isethionate)', 45.0), _i('SLSA (Sodium Lauryl Sulfoacetate)', 25.0), _i('Panthénol', 20.0), _i('Décyl Glucoside', 5.0), _i('Extrait de romarin', 5.0)),
 true, 9),

((SELECT id FROM _u WHERE n=15), 'Shampoing Brillance Colorés', 'novice', 'liquide', 'cheveux',
 '#F0EEE0', 'bouteille_pompe', 'fruite', 'colores',
 jsonb_build_array(_i('Coco-Glucoside', 35.0), _i('Huile d''argan', 30.0), _i('Protéines de soie', 20.0), _i('Panthénol', 10.0), _i('Beurre de cacao', 5.0)),
 true, 7);

-- ── SAVONS SUPPLÉMENTAIRES (5) ────────────────────────────────

INSERT INTO soaps (user_id, name, mode, format, body_zone, color, shape, scent_profile, target_problem, ingredients, is_public, fork_count) VALUES

((SELECT id FROM _u WHERE n=1), 'Savon Zen Boisé', 'novice', 'solide', 'visage',
 '#E8A830', 'rectangle', 'boise', 'sensibilite',
 jsonb_build_array(_i('Huile d''argan', 35.0), _i('Huile d''olive', 30.0), _i('Beurre de karité', 20.0), _i('Aloe vera', 10.0), _i('HE Cèdre de l Atlas', 5.0)),
 true, 8),

((SELECT id FROM _u WHERE n=2), 'Savon Curcuma Soleil', 'novice', 'solide', 'visage',
 '#F0A830', 'rectangle', 'fruite', 'teint_terne',
 jsonb_build_array(_i('Miel', 30.0), _i('Huile d''argan', 30.0), _i('Huile d''olive', 25.0), _i('Curcuma', 5.0), _i('Argile rose', 5.0), _i('HE Orange douce', 5.0)),
 true, 12),

((SELECT id FROM _u WHERE n=3), 'Savon Bambou Menthe Corps', 'novice', 'solide', 'corps',
 '#FFF8E7', 'rectangle', 'frais', 'aucun',
 jsonb_build_array(_i('Huile de coco', 35.0), _i('Charbon actif', 25.0), _i('Huile d''olive', 25.0), _i('Huile de ricin', 10.0), _i('HE Menthe poivrée', 5.0)),
 true, 4),

((SELECT id FROM _u WHERE n=4), 'Savon Mains Healing', 'novice', 'solide', 'mains',
 '#F5ECD0', 'coeur', 'floral', 'secheresse',
 jsonb_build_array(_i('Beurre de karité', 40.0), _i('Calendula', 25.0), _i('Aloe vera', 20.0), _i('Huile d''amande douce', 10.0), _i('HE Lavande vraie', 5.0)),
 true, 6),

((SELECT id FROM _u WHERE n=5), 'Savon Anti-Acné Intense', 'novice', 'solide', 'visage',
 '#F0D080', 'rectangle', 'frais', 'acne',
 jsonb_build_array(_i('Huile de jojoba', 35.0), _i('Argile verte', 25.0), _i('Charbon actif', 20.0), _i('Huile de coco', 10.0), _i('HE Tea Tree', 5.0), _i('Argile blanche', 5.0)),
 true, 7);

-- ── FORKS ────────────────────────────────────────────────────

CREATE TEMP TABLE _soaps AS
  SELECT id, name FROM soaps
  WHERE user_id IN (SELECT id FROM _u);

UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Anti-Acné')         WHERE name = 'Savon Purifiant Pro' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Zen')               WHERE name = 'Savon Zen Express' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Anti-Acné')         WHERE name = 'Savon Anti-Acné Intense' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Cacao Fondant')     WHERE name = 'Savon Argan Cacao' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Soin Eczéma')       WHERE name = 'Savon Aloe Eczéma' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Savon Bois & Cèdre')      WHERE name = 'Savon Bambou Menthe Corps' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Bar Shampoing Anti-Pellicules') WHERE name = 'Shampoing Antipelliculaire Pro' AND user_id IN (SELECT id FROM _u);
UPDATE soaps SET forked_from = (SELECT id FROM _soaps WHERE name = 'Bar Cheveux Colorés')     WHERE name = 'Shampoing Brillance Colorés' AND user_id IN (SELECT id FROM _u);

-- ── CLEANUP ───────────────────────────────────────────────────

DROP FUNCTION IF EXISTS _i(text, numeric);
DROP TABLE IF EXISTS _soaps;
DROP TABLE IF EXISTS _ing;
DROP TABLE IF EXISTS _u;
