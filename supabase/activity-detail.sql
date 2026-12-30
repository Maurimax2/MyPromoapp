-- What a student is doing, not only which screen they opened.
--
-- Paste this once into Supabase → SQL editor, after activity.sql. It is safe to
-- run twice.
--
--   presence   learns the exact thing in front of the student (a lecture, a set
--              of questions, a 3D chapter), since when, and whether they have
--              just put the app away.
--   activity   one row per thing a student stayed on for a few seconds, and for
--              how long. Kept sixty days.
--
-- The phone writes both through saw(), straight to the database: a call to
-- Vercel per screen is what nearly stopped the app. saw() writes only about the
-- person who calls it. Neither table has a policy, so nobody's own key can read
-- them; the panel does, with the server's.

alter table presence add column if not exists ref   text;
alter table presence add column if not exists note  text;
alter table presence add column if not exists since timestamptz;
alter table presence add column if not exists away  boolean not null default false;

create table if not exists activity (
  id      bigint generated always as identity primary key,
  person  uuid        not null references profiles on delete cascade,
  promo   text,
  k       bigint      not null,                -- the phone's own mark: a row sent twice is kept once
  screen  text        not null,
  ref     text,                                -- file:<id>, bank:<module>/<id>, 3d:<subject>…
  note    text,                                -- the 3D chapter
  secs    int         not null default 0,
  at      timestamptz not null default now(),  -- when it began
  unique (person, k)
);

create index if not exists activity_at_idx on activity (at desc);

alter table activity enable row level security;

create or replace function saw(here jsonb, trail jsonb default '[]'::jsonb) returns void
  language plpgsql volatile security definer set search_path = public as $$
declare
  me   uuid := auth.uid();
  yr   text;
  long int := least(greatest(coalesce((here->>'t')::numeric, 0), 0), 14400)::int;
begin
  select promo into yr from profiles
   where id = me and (status = 'approved' or role in ('owner', 'admin', 'editor'));
  if not found then return; end if;

  update presence set
    promo = yr, screen = left(coalesce(here->>'s', 'other'), 24), ref = left(here->>'r', 160),
    note = left(here->>'n', 90), since = now() - make_interval(secs => long),
    away = coalesce((here->>'away')::boolean, false), seen_at = now()
  where person = me;
  if not found then
    insert into presence (person, promo, screen, ref, note, since, away)
    values (me, yr, left(coalesce(here->>'s', 'other'), 24), left(here->>'r', 160), left(here->>'n', 90),
            now() - make_interval(secs => long), coalesce((here->>'away')::boolean, false))
    on conflict do nothing;
  end if;

  if jsonb_typeof(trail) = 'array' then
    insert into activity (person, promo, k, screen, ref, note, secs, at)
    select me, yr, (x->>'k')::bigint, left(coalesce(x->>'s', 'other'), 24), left(x->>'r', 160), left(x->>'n', 90),
           least(greatest((x->>'t')::numeric, 0), 14400)::int,
           now() - make_interval(secs => least(greatest((x->>'ago')::numeric, 0), 604800)::int)
      from (select x from jsonb_array_elements(trail) x limit 60) rows
     where x->>'k' is not null and x->>'t' is not null and x->>'ago' is not null
    on conflict do nothing;
  end if;

  if random() < 0.01 then
    delete from activity where at < now() - interval '60 days';
  end if;
end $$;

revoke all on function saw(jsonb, jsonb) from public, anon;
grant execute on function saw(jsonb, jsonb) to authenticated;
