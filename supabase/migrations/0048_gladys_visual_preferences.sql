-- GLADYS HUMAN AI: per-user visual preferences.
-- Existing theme column is retained for compatibility with the legacy preference RPC.
alter table public.user_preferences
  add column if not exists brand_theme text not null default 'lavender'
    check (brand_theme in ('lavender','mint','sky')),
  add column if not exists dark_mode boolean not null default false,
  add column if not exists locale text not null default 'fr'
    check (locale in ('fr','en'));

alter table public.user_preferences enable row level security;
