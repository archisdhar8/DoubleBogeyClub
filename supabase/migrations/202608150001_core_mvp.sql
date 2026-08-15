-- Double Bogey Club private-beta schema. Apply with the Supabase CLI.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Golfer',
  initials text not null default 'G',
  avatar_path text,
  handicap numeric(4,1),
  home_courses text[] not null default '{}',
  discoverable boolean not null default true,
  activity_visibility text not null default 'friends' check (activity_visibility in ('public','friends','private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.friendships (
  id text primary key default gen_random_uuid()::text,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id)
);

create table if not exists public.clubs (
  id text primary key default gen_random_uuid()::text,
  owner_id uuid not null references public.profiles(id),
  name text not null,
  description text not null default '',
  emoji text not null default '⛳',
  visibility text not null default 'private' check (visibility in ('public','private')),
  created_at timestamptz not null default now()
);

create table if not exists public.club_members (
  club_id text not null references public.clubs(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  joined_at timestamptz not null default now(),
  primary key (club_id, profile_id)
);

create table if not exists public.rounds (
  id text primary key,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'completed' check (status in ('draft','active','paused','completed','syncPending','synced')),
  course_provider text not null default 'OpenGolfAPI',
  course_provider_id text not null,
  course_name text not null,
  course_snapshot jsonb,
  tee_snapshot jsonb,
  played_at timestamptz not null default now(),
  completed_at timestamptz,
  feedback_mode text not null default 'Friendly Banter',
  caption text not null default '',
  visibility text not null default 'friends' check (visibility in ('public','friends','private')),
  shared_to_feed boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.round_participants (
  id text primary key default gen_random_uuid()::text,
  round_id text not null references public.rounds(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  guest_name text,
  position integer,
  unique (round_id, profile_id)
);

create table if not exists public.hole_scores (
  id text primary key,
  round_id text not null references public.rounds(id) on delete cascade,
  participant_id text references public.round_participants(id) on delete cascade,
  hole_number integer not null check (hole_number between 1 and 36),
  par integer not null,
  strokes integer not null,
  putts integer not null default 0,
  fairway text,
  gir boolean not null default false,
  penalties integer not null default 0,
  notes text,
  unique (round_id, participant_id, hole_number)
);

create table if not exists public.shots (
  id text primary key,
  round_id text not null references public.rounds(id) on delete cascade,
  participant_id text references public.round_participants(id) on delete cascade,
  hole_number integer not null,
  sequence integer not null,
  start_location jsonb not null,
  end_location jsonb not null,
  distance_yards integer not null,
  club text,
  lie text,
  outcome text,
  source text not null check (source in ('suggested','manual')),
  confidence numeric(4,3),
  motion_evidence boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.friendly_matches (
  id text primary key default gen_random_uuid()::text,
  round_id text not null unique references public.rounds(id) on delete cascade,
  format text not null check (format in ('Stroke Play','Match Play','Skins','Nassau','Wolf')),
  stake_points integer not null default 0 check (stake_points between 0 and 1000),
  prize text not null default 'Bragging rights',
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.reactions (
  id text primary key,
  round_id text not null references public.rounds(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  hole_number integer,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id text primary key,
  round_id text not null references public.rounds(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hole_number integer,
  created_at timestamptz not null default now()
);

create index if not exists rounds_feed_idx on public.rounds (shared_to_feed, played_at desc);
create index if not exists comments_round_idx on public.comments (round_id, created_at);
create index if not exists reactions_round_idx on public.reactions (round_id, type);
create index if not exists shots_round_hole_idx on public.shots (round_id, hole_number, sequence);
alter table public.reactions replica identity full;
alter table public.comments replica identity full;

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.rounds enable row level security;
alter table public.round_participants enable row level security;
alter table public.hole_scores enable row level security;
alter table public.shots enable row level security;
alter table public.friendly_matches enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;

create policy "authenticated profiles are readable" on public.profiles for select to authenticated using (true);
create policy "profiles insert self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "friendships visible to participants" on public.friendships for select to authenticated using (auth.uid() in (requester_id, addressee_id));
create policy "friend requests created by requester" on public.friendships for insert to authenticated with check (requester_id = auth.uid());
create policy "friendships updated by participants" on public.friendships for update to authenticated using (auth.uid() in (requester_id, addressee_id));

create policy "clubs visible to members or public" on public.clubs for select to authenticated using (visibility = 'public' or owner_id = auth.uid() or exists (select 1 from public.club_members m where m.club_id = id and m.profile_id = auth.uid()));
create policy "clubs created by owner" on public.clubs for insert to authenticated with check (owner_id = auth.uid());
create policy "clubs managed by owner" on public.clubs for update to authenticated using (owner_id = auth.uid());
create policy "club membership visible to members" on public.club_members for select to authenticated using (profile_id = auth.uid() or exists (select 1 from public.clubs c where c.id = club_id and (c.visibility = 'public' or c.owner_id = auth.uid())));
create policy "users may join public clubs" on public.club_members for insert to authenticated with check (profile_id = auth.uid());

create policy "round feed respects visibility" on public.rounds for select to authenticated using (owner_id = auth.uid() or visibility = 'public' or (visibility = 'friends' and exists (select 1 from public.friendships f where f.status = 'accepted' and ((f.requester_id = auth.uid() and f.addressee_id = owner_id) or (f.addressee_id = auth.uid() and f.requester_id = owner_id)))));
create policy "rounds created by owner" on public.rounds for insert to authenticated with check (owner_id = auth.uid());
create policy "rounds updated by owner" on public.rounds for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "rounds deleted by owner" on public.rounds for delete to authenticated using (owner_id = auth.uid());

create policy "round children readable with round" on public.round_participants for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "round participants managed by owner" on public.round_participants for all to authenticated using (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid()));
create policy "scores readable with round" on public.hole_scores for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "scores managed by round owner" on public.hole_scores for all to authenticated using (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid()));
create policy "shots readable with round" on public.shots for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "shots managed by round owner" on public.shots for all to authenticated using (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid()));
create policy "matches readable with round" on public.friendly_matches for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "matches managed by round owner" on public.friendly_matches for all to authenticated using (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.rounds r where r.id = round_id and r.owner_id = auth.uid()));

create policy "reactions readable with round" on public.reactions for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "users manage own reactions" on public.reactions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "comments readable with round" on public.comments for select to authenticated using (exists (select 1 from public.rounds r where r.id = round_id));
create policy "users create own comments" on public.comments for insert to authenticated with check (user_id = auth.uid());
create policy "users delete own comments" on public.comments for delete to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;
create policy "avatar images public" on storage.objects for select using (bucket_id = 'avatars');
create policy "users upload own avatar" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users update own avatar" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete own avatar" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, initials)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Golfer'), upper(left(coalesce(new.raw_user_meta_data->>'display_name', new.email, 'G'), 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
