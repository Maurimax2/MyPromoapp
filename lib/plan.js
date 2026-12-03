// What a study program is made from, on the server: the year's first-semester
// subjects and their lectures. Read by /plan and by the evening message.

import { subjectsInProgram, moduleOf } from '@/lib/catalogue';
import { subjectName } from '@/lib/data-core';
import weights from '@/lib/plan-weights.json';

// How much work each first-semester lecture needs, judged one by one by Claude
// from its title and text: what makes the program one an AI made.
const HEAVY = new Set(weights.heavy);
const LIGHT = new Set(weights.light);

export async function planSubjects(promo) {
  const s1 = (await subjectsInProgram(promo)).filter((m) => /1/.test(String(m.semester || '')));
  return (await Promise.all(s1.map(async (m) => {
    const full = await moduleOf(m.id);
    const lectures = (full?.chapters || []).flatMap((ch) => ch.lectures || [])
      .map((l, i) => ({ fid: l.fid, n: l.n ?? i + 1, title: l.title, w: HEAVY.has(l.fid) ? 1 : LIGHT.has(l.fid) ? -1 : 0 }))
      .filter((l) => l.fid);
    return { id: m.id, name: subjectName(m.name), lectures };
  }))).filter((s) => s.lectures.length);
}
