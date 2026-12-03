// Puts the explanations written in data/why/*.json into `explanations`
// (supabase/pro.sql): idea, one line per option, «À retenir», and `held` for
// the ones whose key looks wrong — those are never shown until staff decide.
//
//   node scripts/qcm/import-why.mjs --mock         the local mock
//   node scripts/qcm/import-why.mjs --prod --dry   production, reading only
//   node scripts/qcm/import-why.mjs --prod         production — only on the owner's word
//
// Looks first, inserts what is missing, updates what changed (never ON
// CONFLICT against this schema). Run scripts/qcm/check-why.mjs first.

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

const dir = new URL('../../data/why/', import.meta.url);
const rows = new Map();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  for (const x of JSON.parse(readFileSync(new URL(f, dir), 'utf8')).items) {
    rows.set(x.id, { question: x.id, idea: x.e, lines: x.o, keep: x.k || null, held: x.flag || null });
  }
}

const ids = [...rows.keys()];
const have = new Map();
for (let i = 0; i < ids.length; i += 200) {
  const { data, error } = await db.from('explanations').select('question, idea, lines, keep, held').in('question', ids.slice(i, i + 200));
  if (error) {
    if (!dry) { console.error(`explanations: ${error.message} — paste supabase/pro.sql first`); process.exit(1); }
    console.log('(the explanations table is not there yet — paste supabase/pro.sql; counting as if empty)');
    break;
  }
  for (const r of data) have.set(r.question, r);
}

// Only questions that exist: an id the database has never heard of is
// reported, not inserted against a foreign key that will refuse it.
const exists = new Set();
for (let i = 0; i < ids.length; i += 200) {
  const { data, error } = await db.from('questions').select('id').in('id', ids.slice(i, i + 200));
  if (error) throw error;
  for (const r of data) exists.add(r.id);
}

const add = [], change = [];
let same = 0, missing = 0;
for (const r of rows.values()) {
  if (!exists.has(r.question)) { missing++; continue; }
  const old = have.get(r.question);
  if (!old) add.push(r);
  else if (old.idea !== r.idea || JSON.stringify(old.lines) !== JSON.stringify(r.lines) || old.keep !== r.keep || old.held !== r.held) change.push(r);
  else same++;
}

if (!dry) {
  for (let i = 0; i < add.length; i += 200) {
    const { error } = await db.from('explanations').insert(add.slice(i, i + 200));
    if (error) throw error;
  }
  for (const r of change) {
    const { error } = await db.from('explanations').update({ idea: r.idea, lines: r.lines, keep: r.keep, held: r.held, updated_at: new Date().toISOString() }).eq('question', r.question);
    if (error) throw error;
  }
}
const held = [...rows.values()].filter((r) => r.held && exists.has(r.question)).length;
console.log(`${dry ? '(dry) ' : ''}added ${add.length}, updated ${change.length}, unchanged ${same}, held for staff ${held}, questions not found ${missing}`);
