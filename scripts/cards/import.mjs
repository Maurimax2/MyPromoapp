// Puts the cards written in data/cards/*.json into the `cards` table.
//
//   node scripts/cards/import.mjs --mock      the local mock (127.0.0.1:54322)
//   node scripts/cards/import.mjs --prod      production — only on the owner's word
//
// Looks first and inserts what is missing (never ON CONFLICT against this
// schema); a card already there with other words is updated in place.
// Run scripts/cards/check.mjs first: it refuses a back that is not the
// course's own words.

import { readFileSync, readdirSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const mode = process.argv[2];
if (!['--mock', '--prod'].includes(mode)) { console.error('say --mock or --prod'); process.exit(1); }
let url = `http://127.0.0.1:${process.env.MOCK_PORT || 54322}`, key = 'mock';
if (mode === '--prod') {
  const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
  url = env.NEXT_PUBLIC_SUPABASE_URL; key = env.SUPABASE_SERVICE_ROLE_KEY;
}
const db = createClient(url, key, { auth: { persistSession: false } });

const dir = new URL('../../data/cards/', import.meta.url);
let added = 0, changed = 0, same = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const deck = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  for (const target of deck.targets) {
    const { data: have, error } = await db.from('cards').select('id, n, front, back, ref').eq('fid', target.fid);
    if (error) throw new Error(`${f}: ${error.message}`);
    const byN = new Map((have || []).map((c) => [c.n, c]));
    const rows = [];
    deck.cards.forEach((c, i) => {
      const n = i + 1;
      const ref = c.page != null ? `${deck.ref}, p. ${c.page}` : deck.ref;
      // The polycopiés' odd apostrophe (U+201F) is printed as an ordinary one.
      const tidy = (x) => x.replace(/‟/g, '’');
      const row = { fid: target.fid, module: target.module, n, front: tidy(c.front), back: tidy(c.back), ref, source: deck.source || 'claude', status: 'published' };
      const old = byN.get(n);
      if (!old) rows.push(row);
      else if (old.front !== row.front || old.back !== row.back || old.ref !== row.ref) { changed++; db.from('cards').update({ front: row.front, back: row.back, ref: row.ref }).eq('id', old.id).then(({ error: e }) => e && console.error(e.message)); }
      else same++;
    });
    for (let i = 0; i < rows.length; i += 200) {
      const { error: e } = await db.from('cards').insert(rows.slice(i, i + 200));
      if (e) throw new Error(`${f} → ${target.fid}: ${e.message}`);
    }
    added += rows.length;
  }
}
console.log(`added ${added}, updated ${changed}, unchanged ${same}`);
