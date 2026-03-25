-- Demo data for hackathon presentation
-- Run this only in the Supabase SQL editor for demo purposes

-- Note: This requires a real user to be created first via Supabase Auth
-- Replace 'YOUR_USER_UUID' with the actual UUID from auth.users after creating a demo account

-- Insert demo profile (only if not exists)
-- INSERT INTO profiles (id, username) VALUES ('YOUR_USER_UUID', 'demo_savon') ON CONFLICT DO NOTHING;

-- Insert sample public soaps for the community feed
-- These use a placeholder UUID - replace with real user UUID from auth.users
-- Example soaps to demonstrate the community feed:

-- 1. Savon Zen (boisé, visage, solide)
-- INSERT INTO soaps (user_id, name, mode, format, body_zone, ingredients, color, shape, scent_profile, target_problem, is_public, likes_count, fork_count)
-- VALUES ('YOUR_USER_UUID', 'Savon Zen', 'novice', 'solide', 'visage', '[]', '#D2B48C', 'ovale', 'boise', 'rides', true, 12, 3);

-- 2. Savon Fraîcheur (frais, corps, liquide)
-- INSERT INTO soaps (user_id, name, mode, format, body_zone, ingredients, color, shape, scent_profile, target_problem, is_public, likes_count, fork_count)
-- VALUES ('YOUR_USER_UUID', 'Savon Fraîcheur', 'novice', 'liquide', 'corps', '[]', '#B0E0E6', 'bouteille_pompe', 'frais', 'aucun', true, 8, 1);

-- 3. Savon Rose (floral, mains, solide)
-- INSERT INTO soaps (user_id, name, mode, format, body_zone, ingredients, color, shape, scent_profile, target_problem, is_public, likes_count, fork_count)
-- VALUES ('YOUR_USER_UUID', 'Savon Rose', 'novice', 'solide', 'mains', '[]', '#FFB6C1', 'coeur', 'floral', 'aucun', true, 15, 5);

-- Instructions for demo:
-- 1. Create a demo account at your Supabase Auth (Settings > Authentication > Users > Add user)
-- 2. Copy the UUID from the created user
-- 3. Uncomment and run the above INSERT statements replacing 'YOUR_USER_UUID'
-- 4. The soaps will appear in the community feed
