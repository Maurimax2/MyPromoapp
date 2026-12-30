// What a ref stands for, in the words the app itself uses: a lecture's title, a
// paper's, a lab's. Server only (service key). The refs are made by placeOf()
// in lib/activity.js.

import { supabaseAdmin } from '@/lib/supabase/admin';
import { SUBJECTS_3D } from '@/lib/anatomy/subjects3d';
import { labEntryOf } from '@/lib/histo/lab';
import { lessonOf } from '@/lib/anatomy/lessons';

const FIXED = { '3d:corps': 'Le corps entier', '3d:planches': 'Planches d’anatomie', '3d:feminin': 'Le bassin féminin' };
const rest = (ref) => ref.slice(ref.indexOf(':') + 1);

/** Map of ref → { title, module }. A ref nothing answers to is simply absent. */
export async function nameRefs(refs) {
  const list = [...new Set(refs.filter(Boolean))];
  const of = (kind) => list.filter((r) => r.startsWith(`${kind}:`)).map(rest);
  const db = supabaseAdmin();
  const out = new Map();

  const read = async (table, columns, key, values) => {
    const rows = [];
    for (let i = 0; i < values.length; i += 80) {
      const { data } = await db.from(table).select(columns).in(key, values.slice(i, i + 80));
      rows.push(...(data || []));
    }
    return rows;
  };

  const banks = of('bank').map((x) => ({ x, module: x.split('/')[0], id: x.split('/')[1] }));
  const [files, papers, posts] = await Promise.all([
    read('documents', 'drive_id, title, module', 'drive_id', of('file')),
    read('question_banks', 'id, title', 'id', banks.map((b) => b.id).filter((n) => /^\d+$/.test(n))),
    read('posts', 'id, body', 'id', of('post').filter((n) => /^[\w-]+$/.test(n))),
  ]);
  const modules = new Map((await read('modules', 'id, name', 'id',
    [...new Set([...of('module'), ...banks.map((b) => b.module), ...files.map((f) => f.module)].filter(Boolean))]))
    .map((m) => [m.id, m.name]));

  for (const f of files) if (!out.has(`file:${f.drive_id}`)) out.set(`file:${f.drive_id}`, { title: f.title, module: modules.get(f.module) || null });
  for (const id of of('module')) if (modules.has(id)) out.set(`module:${id}`, { title: modules.get(id), module: null });
  const paper = new Map(papers.map((p) => [String(p.id), p.title]));
  for (const b of banks) out.set(`bank:${b.x}`, { title: paper.get(b.id) || modules.get(b.module) || '', module: modules.get(b.module) || null });
  for (const p of posts) out.set(`post:${p.id}`, { title: String(p.body || '').slice(0, 80), module: null });

  for (const r of list) {
    const [a, b, c] = rest(r).split('/');
    if (FIXED[r]) out.set(r, { title: FIXED[r], module: null });
    else if (r.startsWith('3d:') && Object.hasOwn(SUBJECTS_3D, a)) out.set(r, { title: SUBJECTS_3D[a].title, module: null });
    else if (r.startsWith('lab:')) { const e = labEntryOf(a, b, c); if (e) out.set(r, { title: e.title, module: null }); }
    else if (r.startsWith('lesson:')) { const l = lessonOf(a, b, c); if (l) out.set(r, { title: l.title, module: null }); }
  }
  return out;
}
