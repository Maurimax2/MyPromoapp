-- البطاقات: flashcards, lecture by lecture.
--
-- A card belongs to a lecture by the lecture's Drive file id, which is what
-- every screen already calls a lecture by (lib/catalogue.js), whether the
-- subject is in the database or still served from the bundled files.
--
-- A card is a question on the front and the course's own words on the back,
-- with the page they come from. The back is copied from the polycopié, never
-- rewritten; the front is a short question written to ask for it. `source`
-- says who wrote the front: 'claude' (shown to the student as prepared by
-- MyPromo from the course), 'staff' or 'prof'.
--
-- Cards are their own table rather than a kind of question: a question is
-- printed on a paper and answered against a key; a card has no paper and is
-- not marked right or wrong by anybody but the student. They share the
-- review schedule all the same — the browser keys a card as `card:<id>`.
--
-- Paste after schema.sql. Safe to paste again.

create table if not exists cards (
  id         bigint generated always as identity primary key,
  fid        text   not null,                       -- the lecture's Drive file id, as the catalogue knows it
  module     text   not null,                       -- the subject it is shown under
  n          int    not null,                       -- order within the lecture
  front      text   not null,
  back       text   not null,
  ref        text,                                  -- where the back is printed: «Polycopié …, p. 12»
  source     text   not null default 'claude',      -- claude|staff|prof
  status     text   not null default 'published',   -- draft|published|hidden
  created_at timestamptz not null default now()
);

-- One card per place in a lecture: the import script looks first and inserts
-- what is missing (never ON CONFLICT against this schema).
create unique index if not exists cards_fid_n_idx on cards (fid, n);
create index if not exists cards_module_idx on cards (module) where status = 'published';

alter table cards enable row level security;

-- Anybody approved reads the published cards of any year: they are course
-- material, like the documents they come from.
drop policy if exists cards_read on cards;
create policy cards_read on cards for select
  using (status = 'published' and is_approved());

-- Only staff write them (the import script uses the service key).
drop policy if exists cards_staff on cards;
create policy cards_staff on cards for all
  using (is_staff()) with check (is_staff());
