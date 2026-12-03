// Read-only: which lectures already have their text in the database
// (documents.ocr_text), year by year and subject by subject. Writes nothing.
//
//   node scripts/cards/survey.mjs        (reads .env.local; prints counts only)

import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
  .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const mods = (await db.from('modules').select('id, promo, semester, name')).data || [];
const rows = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from('documents')
    .select('id, module, section, where_shown, title, ocr_text')
    .eq('published', true).range(from, from + 999);
  if (error) throw error;
  rows.push(...data.map((d) => ({ ...d, len: (d.ocr_text || '').length, ocr_text: undefined })));
  if (data.length < 1000) break;
}
const byMod = {};
for (const d of rows) {
  const m = byMod[d.module] ??= { lectures: 0, withText: 0, chars: 0, poly: 0 };
  if (d.where_shown === 'archive' && ['lecture', 'poly', 'resume'].includes(d.section)) {
    m.lectures++;
    if (d.section === 'poly') m.poly++;
    if (d.len > 2000) { m.withText++; m.chars += d.len; }
  }
}
const out = mods.map((m) => ({ promo: m.promo, sem: m.semester, name: m.name, ...(byMod[m.id] || {}) }))
  .filter((m) => m.lectures).sort((a, b) => a.promo.localeCompare(b.promo) || (b.withText - a.withText));
for (const m of out) console.log(`${m.promo}\t${m.sem}\t${m.name.slice(0, 32).padEnd(32)}\tlectures ${m.lectures}\twith text ${m.withText}\tpoly ${m.poly}\t${Math.round(m.chars / 1000)}k chars`);
console.log('total documents read', rows.length);
