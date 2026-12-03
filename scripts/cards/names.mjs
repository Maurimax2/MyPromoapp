// lib/deck-names.json: what each deck is about, by lecture. A deck is named by
// what is in it, never by its file (owner, 2026-12-03). Run after adding decks.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../../data/cards/', import.meta.url);
const out = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  if (/polycopi|fiche|tome|recueil|\b20\d\d\b/i.test(d.title)) console.log('named like a file:', f, d.title);
  for (const t of d.targets) out[t.fid] = d.title;
}
writeFileSync(new URL('../../lib/deck-names.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
