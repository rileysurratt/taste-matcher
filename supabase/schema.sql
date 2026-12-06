-- A room is one shared session, joined by its 6-letter code
create table rooms (
  id text primary key,
  created_at timestamptz not null default now()
);

-- One row per favorite, per person, per room
create table favorites (
  id bigint generated always as identity primary key,
  room_id text not null references rooms(id) on delete cascade,
  person_name text not null,
  item_id text not null,          -- like "movie-438631"
  item jsonb not null,            -- { id, type, title, year, genres, poster }
  created_at timestamptz not null default now(),
  unique (room_id, person_name, item_id)
);

-- Row Level Security: no accounts in v1, so anyone with the app can read and add
alter table rooms enable row level security;
alter table favorites enable row level security;

create policy "Anyone can read rooms"   on rooms for select to anon using (true);
create policy "Anyone can create rooms" on rooms for insert to anon with check (true);

create policy "Anyone can read favorites"   on favorites for select to anon using (true);
create policy "Anyone can add favorites"    on favorites for insert to anon with check (true);
create policy "Anyone can remove favorites" on favorites for delete to anon using (true);


-- Let the app's public (anon) key use the tables; the policies above still decide which rows
grant select, insert on rooms to anon;
grant select, insert, delete on favorites to anon;
-- #8: who is in each room, and the genres they picked
create table members (
  id bigint generated always as identity primary key,
  room_id text not null references rooms(id) on delete cascade,
  name text not null,
  genres jsonb not null default '{"top": [], "also": []}',  -- { top: [...], also: [...] }
  created_at timestamptz not null default now(),
  unique (room_id, name)
);

alter table members enable row level security;

create policy "Anyone can read members"   on members for select to anon using (true);
create policy "Anyone can join rooms"     on members for insert to anon with check (true);
create policy "Anyone can update genres"  on members for update to anon using (true) with check (true);

grant select, insert, update on members to anon;

-- Live updates: tell Supabase Realtime to send changes to these tables
alter publication supabase_realtime add table members, favorites;
