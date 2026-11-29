-- đắm say: one row per customer site, plus a storage bucket for their media.
--
-- All access goes through Next.js server routes using the service-role key, which
-- bypasses RLS. RLS is still enabled with NO policies so the public anon key
-- (which ships to browsers) can never read passcode hashes or session tokens.

create table if not exists public.sites (
  slug               text primary key
                       check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 40),
  template_id        text not null,
  passcode_hash      text not null,
  session_hash       text,
  failed_attempts    integer not null default 0,
  locked_until       timestamptz,
  -- everything the customer edits (names, theme, letter, photos, songs, ...)
  data               jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.sites enable row level security;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sites_touch_updated_at on public.sites;
create trigger sites_touch_updated_at
  before update on public.sites
  for each row execute function public.touch_updated_at();

-- Public-read bucket: files get unguessable UUID paths, so they are "unlisted"
-- rather than private. Uploads only happen through short-lived signed URLs that
-- the server issues after checking the customer's session.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'uploads',
  'uploads',
  true,
  52428800, -- 50 MB, the Supabase free-plan ceiling
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic',
    'video/mp4', 'video/webm', 'video/quicktime',
    'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/wav', 'audio/webm', 'audio/ogg'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
