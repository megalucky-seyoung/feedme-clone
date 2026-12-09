-- Profiles: one row per Auth user, owner-only access.
-- Follows Supabase's user-management pattern (https://supabase.com/docs/guides/auth/managing-user-data).

create table public.profiles (
  id uuid not null primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- New tables are not exposed to the Data API automatically; grant only what the app needs.
-- Clients never insert or delete profiles (the trigger and the FK cascade do that),
-- and only display_name is editable.
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create the profile when an Auth user is created. Email is copied once and not kept in sync.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The database, not the app, moves updated_at forward on every update; created_at stays fixed.
create function public.set_profile_timestamps()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.set_profile_timestamps() from public, anon, authenticated;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute function public.set_profile_timestamps();
