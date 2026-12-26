-- Calisthenics trainer: one profile row and one row per workout for each account.
-- Row level security: people can only reach rows that carry their own user id.
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 65536),
  updated_ms bigint not null
);
create table if not exists public.workouts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  data jsonb check (data is null or (jsonb_typeof(data) = 'object' and pg_column_size(data) < 32768)),
  deleted boolean not null default false,
  primary key (user_id, id),
  check (deleted or data is not null)
);
alter table public.profiles enable row level security;
alter table public.workouts enable row level security;

create policy "profiles: read own" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "profiles: insert own" on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "profiles: update own" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "workouts: read own" on public.workouts for select to authenticated using ((select auth.uid()) = user_id);
create policy "workouts: insert own" on public.workouts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "workouts: update own" on public.workouts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.profiles, public.workouts from public, anon, authenticated;
grant select, insert, update on public.profiles, public.workouts to authenticated;

-- An older device never overwrites a newer profile.
create or replace function public.keep_newest_profile() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.updated_ms < old.updated_ms then return null; end if;
  return new;
end $$;
create trigger keep_newest_profile before update on public.profiles for each row execute function public.keep_newest_profile();
revoke all on function public.keep_newest_profile() from public, anon, authenticated;

-- At most 5000 workouts per account.
create or replace function public.workout_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.workouts w where w.user_id = new.user_id and w.id = new.id)
     and (select count(*) from public.workouts w where w.user_id = new.user_id) >= 5000 then
    raise exception 'workout limit reached';
  end if;
  return new;
end $$;
create trigger workout_limit before insert on public.workouts for each row execute function public.workout_limit();
revoke all on function public.workout_limit() from public, anon, authenticated;

-- Delete account: removes the caller's sign-in, and their rows with it.
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_me() from public, anon, authenticated;
grant execute on function public.delete_me() to authenticated;
