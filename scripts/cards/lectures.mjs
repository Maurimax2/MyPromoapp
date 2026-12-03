// Read-only: the lectures of some subjects, with their Drive file ids.
//   node scripts/cards/lectures.mjs <module-name-regex> [promo]
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
  .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const [re, promo] = process.argv.slice(2);
let q = db.from('modules').select('id, promo, semester, name');
if (promo) q = q.eq('promo', promo);
const mods = (await q).data.filter((m) => new RegExp(re, 'i').test(m.name));
for (const m of mods) {
  const { data } = await db.from('documents').select('id, n, section, title, drive_id, bytes, chapter').eq('module', m.id).eq('where_shown', 'archive').eq('published', true).order('position');
  console.log(`# ${m.promo} ${m.semester} ${m.name} (${m.id})`);
  for (const d of data) console.log([d.id, d.section, d.n ?? '-', d.drive_id, Math.round((d.bytes || 0) / 1e6) + 'MB', d.title].join('\t'));
}
