// Checks data/why/<module>.json against the exported questions in ../papers/why:
// every id exists, one line per option, nothing empty, no Arabic in study content.
// Prints coverage and how many keys were flagged for staff.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const dir = new URL('../../data/why/', import.meta.url);
const src = new URL('../../../papers/why/', import.meta.url);
let bad = 0, total = 0, done = 0, flagged = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const w = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const p = new URL(f.replace(/__[^.]*.json$/, '.json'), src);
  if (!existsSync(p)) { console.log(`${f}: no export`); bad++; continue; }
  const qs = new Map(JSON.parse(readFileSync(p, 'utf8')).questions.map((q) => [q.id, q]));
  const say = (m) => { bad++; console.log(`${f} ${m}`); };
  for (const it of w.items) {
    const q = qs.get(it.id);
    if (!q) { say(`#${it.id}: not in export`); continue; }
    if (!it.e?.trim()) say(`#${it.id}: empty e`);
    if (!Array.isArray(it.o) || it.o.length !== q.options.length) say(`#${it.id}: ${it.o?.length} lines for ${q.options.length} options`);
    else it.o.forEach((l, i) => { if (!l?.trim()) say(`#${it.id}: option ${i} empty`); });
    if (/[؀-ۿ]/.test(JSON.stringify(it))) say(`#${it.id}: Arabic`);
    if (it.flag) flagged++;
  }
  total += qs.size; done += w.items.length;
  console.log(`${f.replace('.json','')}: ${w.items.length}/${qs.size}${w.items.some((x) => x.flag) ? `, ${w.items.filter((x) => x.flag).length} flagged` : ''}`);
}
console.log(`${done} explained, ${flagged} flagged, ${bad} problems`);
