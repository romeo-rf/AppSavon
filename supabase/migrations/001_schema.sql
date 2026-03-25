-- Users profile (extension de auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  skin_type text,
  target_problem text,
  allergies text[] default '{}',
  is_public boolean default true,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "Public profiles are viewable" on profiles for select using (is_public = true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Trigger : créer profil à l'inscription
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Ingredients
create table ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  inci_name text not null,
  category text not null,
  description text,
  good_for text[] default '{}',
  avoid_for text[] default '{}',
  allergens text[] default '{}',
  properties text[] default '{}',
  compatible_formats text[] default '{"solide","liquide"}',
  compatible_zones text[] default '{"visage","corps","mains","cheveux"}',
  scent_profile text,
  color_hex text not null default '#CCCCCC',
  default_pct numeric not null,
  min_pct numeric not null,
  max_pct numeric not null
);

-- Soaps
create table soaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  mode text not null default 'novice',
  ingredients jsonb not null default '[]',
  format text not null default 'solide',
  body_zone text not null default 'corps',
  color text,
  shape text,
  scent_profile text,
  target_problem text,
  image_url text,
  is_public boolean default false,
  forked_from uuid references soaps(id),
  fork_count integer default 0,
  likes_count integer default 0,
  created_at timestamptz default now()
);
alter table soaps enable row level security;
create policy "Public soaps viewable" on soaps for select using (is_public = true or auth.uid() = user_id);
create policy "Users manage own soaps" on soaps for all using (auth.uid() = user_id);
create index soaps_scent_profile_idx on soaps(scent_profile);
create index soaps_target_problem_idx on soaps(target_problem);
create index soaps_format_idx on soaps(format);
create index soaps_body_zone_idx on soaps(body_zone);
create index soaps_is_public_idx on soaps(is_public);

-- Likes
create table likes (
  user_id uuid references profiles(id) on delete cascade,
  soap_id uuid references soaps(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, soap_id)
);
alter table likes enable row level security;
create policy "Likes viewable" on likes for select using (true);
create policy "Users manage own likes" on likes for all using (auth.uid() = user_id);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  soap_id uuid references soaps(id),
  size text not null,
  quantity integer not null default 1,
  gift_message text,
  address jsonb,
  status text default 'confirmed',
  created_at timestamptz default now()
);
alter table orders enable row level security;
create policy "Users view own orders" on orders for select using (auth.uid() = user_id);
create policy "Users create orders" on orders for insert with check (auth.uid() = user_id);
