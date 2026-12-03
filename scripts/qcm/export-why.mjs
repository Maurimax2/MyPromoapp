// Reads every published QCM of the given promos into ../papers/why/<module>.json
// (id, bank title, n, stem, options, answer, why) so explanations can be written
// offline. Reads only.
//   node scripts/qcm/export-why.mjs pcem1 pcem2
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
  .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const out = new URL('../../../papers/why/', import.meta.url); mkdirSync(out, { recursive: true });
const { data: mods, error } = await db.from('modules').select('id, promo, name').in('promo', process.argv.slice(2));
if (error) throw error;
for (const m of mods) {
  const { data: banks } = await db.from('question_banks').select('id, title').eq('module', m.id);
  if (!banks?.length) continue;
  const title = new Map(banks.map((b) => [b.id, b.title]));
  const qs = [];
  const ids = banks.map((b) => b.id);
  for (let i = 0; i < ids.length; i += 50) {
    for (let from = 0; ; from += 1000) {
      const { data, error: e } = await db.from('questions').select('id, bank, n, stem, options, answer, why, source')
        .in('bank', ids.slice(i, i + 50)).eq('status', 'published').eq('kind', 'qcm').order('id').range(from, from + 999);
      if (e) throw e;
      qs.push(...data);
      if (data.length < 1000) break;
    }
  }
  if (!qs.length) continue;
  const rows = qs.map((q) => ({ id: q.id, bank: title.get(q.bank), n: q.n, stem: q.stem, options: q.options, answer: q.answer, why: q.why || null, source: q.source }));
  writeFileSync(new URL(`${m.id}.json`, out), JSON.stringify({ module: m.id, promo: m.promo, name: m.name, questions: rows }, null, 1));
  console.log(m.promo, m.id, m.name, rows.length);
}
