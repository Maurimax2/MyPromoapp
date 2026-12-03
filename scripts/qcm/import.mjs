// Puts the practice questions written in data/qcm/*.json into
// question_banks / questions: one bank per lecture, «QCM — <the lecture's
// title in the database>», linked to that lecture.
//
//   node scripts/qcm/import.mjs --mock         the local mock (127.0.0.1:54322)
//   node scripts/qcm/import.mjs --prod --dry   production, reading only: says what it would do
//   node scripts/qcm/import.mjs --prod         production — only on the owner's word
//
// Looks first and inserts what is missing (never ON CONFLICT against this
// schema); a question already there with other words is updated in place.
// Run scripts/qcm/check.mjs first: it refuses an explanation that is not the
// course's own words.

import { readFileSync, readdirSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const mode = process.argv[2];
const dry = process.argv.includes('--dry');
if (!['--mock', '--prod'].includes(mode)) { console.error('say --mock or --prod'); process.exit(1); }
let url = `http://127.0.0.1:${process.env.MOCK_PORT || 54322}`, key = 'mock';
if (mode === '--prod') {
  const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
  url = env.NEXT_PUBLIC_SUPABASE_URL; key = env.SUPABASE_SERVICE_ROLE_KEY;
}
const db = createClient(url, key, { auth: { persistSession: false } });
const fail = (what, error) => { throw new Error(`${what}: ${error.message}`); };
const tidy = (x) => x.replace(/‟/g, '’');

const dir = new URL('../../data/qcm/', import.meta.url);
const files = readdirSync(dir).filter((x) => x.endsWith('.json'))
  .map((f) => ({ f, ...JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }));

let banksAdded = 0, added = 0, changed = 0, same = 0, skipped = 0;
for (const q of files) {
  const { data: docs, error: de } = await db.from('documents').select('id, title')
    .eq('module', q.module).eq('drive_id', q.fid);
  if (de) fail(q.f, de);
  if (!docs?.length) { console.error(`${q.f}: no lecture ${q.fid} in ${q.module} — skipped`); skipped++; continue; }
  const doc = docs[0];
  const title = `QCM — ${doc.title}`;

  const { data: banks, error: be } = await db.from('question_banks').select('id, title, position').eq('module', q.module);
  if (be) fail(q.f, be);
  let bank = banks.find((b) => b.title === title);
  if (!bank) {
    banksAdded++;
    if (dry) { added += q.questions.length; continue; }
    const position = banks.reduce((m, b) => Math.max(m, b.position + 1), 0);
    const { data: made, error: me } = await db.from('question_banks')
      .insert({ module: q.module, title, section: null, document: doc.id, position }).select('id').single();
    if (me) fail(`${q.f} bank`, me);
    bank = made;
  }

  const { data: have, error: he } = await db.from('questions').select('id, n, stem, options, answer, why').eq('bank', bank.id);
  if (he) fail(q.f, he);
  const byN = new Map((have || []).map((r) => [r.n, r]));
  const rows = [];
  for (const [i, x] of q.questions.entries()) {
    const row = {
      bank: bank.id, n: i + 1, kind: 'qcm', stem: tidy(x.stem), options: x.options.map(tidy),
      answer: x.answer, why: tidy(x.why) + (x.page != null ? ` (${q.ref}, p. ${x.page})` : ''),
      source: 'claude', status: 'published', lecture: doc.id,
    };
    const old = byN.get(row.n);
    if (!old) { rows.push(row); continue; }
    if (old.stem === row.stem && old.why === row.why
        && JSON.stringify(old.options) === JSON.stringify(row.options)
        && JSON.stringify(old.answer) === JSON.stringify(row.answer)) { same++; continue; }
    changed++;
    if (!dry) {
      const { error: ue } = await db.from('questions').update({ stem: row.stem, options: row.options, answer: row.answer, why: row.why }).eq('id', old.id);
      if (ue) fail(`${q.f} #${row.n}`, ue);
    }
  }
  added += rows.length;
  if (!dry && rows.length) {
    const { error: ie } = await db.from('questions').insert(rows);
    if (ie) fail(`${q.f} insert`, ie);
  }
}
console.log(`${dry ? '(dry) ' : ''}banks added ${banksAdded}, questions added ${added}, updated ${changed}, unchanged ${same}, lectures missing ${skipped}`);
