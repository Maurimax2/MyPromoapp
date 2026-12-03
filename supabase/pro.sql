-- MyPromo Pro: who has it, and the first thing it opens — an explanation on
-- every question.
--
-- Everything that was free stays free. Pro adds new things only; the first
-- is the explanation shown when a student gets an MCQ wrong: the idea, then
-- one line per proposition saying why it is right or wrong, then what to
-- remember. Written in advance (data/why), never generated on the phone.
--
-- Both tables have row-level security on and NO policy, like app_opens: a
-- student's own key can read neither. The server reads them with its own key
-- after it has decided who is asking. That is the lock — an explanation a
-- non-subscriber's phone could fetch would be a lock painted on the door.
-- And Pro is not a column on profiles, because a student may update their
-- own profile row; a column there would be a subscription anyone can grant
-- themselves.
--
-- Paste after schema.sql. Safe to paste again.

create table if not exists explanations (
  question   bigint primary key references questions on delete cascade,
  idea       text   not null,                 -- the mechanism, one or two sentences
  lines      jsonb  not null,                 -- one string per option, in the options' order
  keep       text,                            -- «À retenir», when there is one
  held       text,                            -- why the key looks wrong; held back until staff decide
  written_by text   not null default 'claude',
  updated_at timestamptz not null default now()
);

alter table explanations enable row level security;

create table if not exists pro (
  user_id    uuid primary key references auth.users on delete cascade,
  until      timestamptz not null,            -- Pro until this moment
  note       text,                            -- how it was paid: «Bankily 2026-12-03, 500 MRU»
  granted_by uuid references auth.users,
  updated_at timestamptz not null default now()
);

alter table pro enable row level security;

-- امتحان تجريبي: 75 questions from past exam papers of one subject, put
-- together for the student (lib/exam.js), sat on the clock as in the room.
-- One row per sheet handed in; the server marks it, all or nothing per
-- question as the faculty marks. «Your place in your year» is read from these
-- rows — the best mark of each student of the year in the same subject —
-- nothing else is stored to rank anybody.
create table if not exists exam_attempts (
  id         bigint generated always as identity primary key,
  user_id    uuid   not null references auth.users on delete cascade,
  promo      text,
  module     text   not null,
  correct    int    not null,
  total      int    not null,
  seconds    int    not null,
  answers    jsonb  not null,                 -- { "<question id>": [indexes ticked] }
  created_at timestamptz not null default now()
);

create index if not exists exam_attempts_module_idx on exam_attempts (module, promo);
create index if not exists exam_attempts_user_idx on exam_attempts (user_id);

alter table exam_attempts enable row level security;

-- Paying for Pro (owner, 2026-12-03): 200 MRU a month, sent to 33063008 by
-- Bankily, Masrvi or Sedad. The student uploads the receipt; staff look at it
-- in اللوحة ← الاشتراكات and open Pro for a month, or refuse with a reason.
-- The receipt is in a private bucket (`receipts`), shown to staff by a link
-- that lasts minutes — a payment receipt is not a post.
create table if not exists pro_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid   not null references auth.users on delete cascade,
  method     text   not null check (method in ('bankily', 'masrvi', 'sedad')),
  sender     text   not null check (sender ~ '^[234][0-9]{7}$'), -- the number the money came from
  receipt    text   not null,                 -- path in the private bucket `receipts`
  months     int    not null default 1,
  status     text   not null default 'pending' check (status in ('pending', 'approved', 'refused')),
  reason     text,                            -- why it was refused, shown to the student
  decided_by uuid   references auth.users,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists pro_requests_status_idx on pro_requests (status, created_at);
create index if not exists pro_requests_user_idx on pro_requests (user_id, created_at desc);

alter table pro_requests enable row level security;

-- برنامج المراجعة (lib/plan-core.js): only what the student said or did — the
-- answers, where they are in each lecture, what they finished, what they moved
-- by hand. The plan itself is laid out on the phone every time and never
-- stored, so it cannot go stale. One row per student.
create table if not exists plans (
  user_id    uuid primary key references auth.users on delete cascade,
  answers    jsonb not null default '{}'::jsonb,
  done       jsonb not null default '[]'::jsonb,  -- [{ u: unit id, d: day, at, len }]
  edits      jsonb not null default '{}'::jsonb,  -- { unit id: { off } | { d, at, len } }
  updated_at timestamptz not null default now()
);

alter table plans enable row level security;
