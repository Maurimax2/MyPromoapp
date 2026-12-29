import { notFound } from 'next/navigation';
import { sectionsFor, subjectName } from '@/lib/data-core';
import { moduleOf, semestersOf } from '@/lib/catalogue';
import { atlasOf, isAnatomySubject, DENTAL_LESSON } from '@/lib/anatomy/lessons';
import DECKS from '@/lib/deck-names.json';
import { isPro } from '@/lib/pro';
import { thumbOf } from '@/lib/anatomy/thumbs';
import { labOf, isHistologySubject } from '@/lib/histo/lab';
import { banksOf } from '@/lib/quiz-bank';
import { deckIds } from '@/lib/cards';
import { supabaseServer, currentProfile } from '@/lib/supabase/server';
import { urlFor } from '@/lib/storage';
import { glyphOf, chapterArt } from '@/lib/subjectArt';
import Subject from './Subject';
import { getT } from '@/lib/lang';

// Not prerendered any more: what a subject holds is a question for the
// database, and the answer depends on who is asking.
export const dynamic = 'force-dynamic';

const doc = (d) => ({
  n: d.n ?? null, title: d.title, fid: d.fid, ext: d.ext || 'PDF', mb: d.mb,
  prof: d.prof || null, year: d.year || null, pages: d.pages || null,
});

// One subject: its model, and everything it has — lectures, papers, what
// classmates wrote, the regions of the body it covers — one tab each.
export default async function Module({ params, searchParams }) {
  const t = await getT();
  const { id } = await params;
  const q = (await searchParams) || {};
  const m = await moduleOf(id);
  if (!m) notFound();

  const sb = await supabaseServer();
  const [semesters, banks, { data: rows }] = await Promise.all([
    // A subject taught in both semesters is two modules; the hero switches.
    // Only the semesters the viewer's year studies (lib/catalogue.js).
    currentProfile().then((me) => semestersOf(m, me?.promo || null)),
    banksOf(id),
    // What classmates uploaded for this subject. The Drive's own résumés
    // join them below, as الملخصات does.
    sb.from('posts')
      .select(`id, body, likes, created_at,
               author:profiles!posts_author_fkey(id, full_name, email),
               post_media(kind, path, name, bytes, position)`)
      .eq('module', id).eq('kind', 'note').eq('removed', false)
      .order('likes', { ascending: false }).limit(40),
  ]);

  const art = glyphOf(m.name);

  // Anatomy is studied with the body in front of you: the subject's «Atlas»
  // tab is every lecture's 3D scene and drawings, chapter by chapter, and a
  // lecture that has one carries a «3D» chip to it. Only ANATOMIE: ANATOMIE
  // PATHOLOGIQUE is a different subject and does not match, and Biochimie
  // once listed the skull.
  //
  // The dental years' anatomy of the teeth has an Atlas tab too, recognised by
  // its name (lib/anatomy/lessons.js). And PCED1, which studies medicine's
  // first year, reads PCEM1's ANATOMIE: its dental students find «Les dents»
  // added at the end of that subject's Atlas, and nobody else does.
  const isAnatomy = isAnatomySubject(id, m.name);
  const me = await currentProfile();
  const lectures = m.chapters.flatMap((ch) => ch.lectures.map((l) => ({ n: l.n, fid: l.fid, title: l.title })));
  const dentalReader = /^pced/i.test(me?.promo || '') && String(m.promo).toLowerCase() === 'pcem1';
  const atlas = isAnatomy
    ? [
      ...atlasOf(m.promo, m.semester, lectures),
      ...(dentalReader ? atlasOf(DENTAL_LESSON.promo, DENTAL_LESSON.semester, []) : []),
    ].map((c) => ({ title: c.title, lessons: c.lessons.map((l) => ({ ...l, img: l.img || thumbOf(l) })) }))
    : [];
  const lessonsOf = new Map();
  for (const l of atlas.flatMap((c) => c.lessons)) {
    for (const fid of l.fids) lessonsOf.set(fid, [...(lessonsOf.get(fid) || []), { href: l.href, title: l.title }]);
  }

  // Histology has a lab: each lecture of histologie générale its slides under
  // the microscope (lib/histo/lab.js), and a «مجهر» chip to them.
  const lab = isHistologySubject(m.name, m.promo, m.semester) ? labOf(m.promo, m.semester, lectures) : null;
  // Without Pro, each system says so above its card (owner, 2026-12-03).
  const labPro = !!lab && !['owner', 'admin', 'editor'].includes(me?.role) && !(await isPro(me?.id));
  for (const e of (lab || []).flatMap((c) => c.entries)) {
    for (const fid of e.fids) lessonsOf.set(fid, [...(lessonsOf.get(fid) || []), { href: e.href, title: e.title, kind: 'lab' }]);
  }

  const chapters = m.chapters.map((ch) => ({
    title: ch.title,
    subtitle: ch.subtitle || null,
    // An anatomy chapter that names a region keeps the region's own picture;
    // any other wears a drawing — its own when its title names a field
    // («Physiologie cardiaque»), else the subject's.
    img: isAnatomy ? chapterArt(ch.title, null) : null,
    tile: glyphOf(ch.title).glyph !== 'book' ? ch.title : m.name,
    lectures: ch.lectures.map((l) => ({
      ...doc(l), versions: (l.versions || []).map(doc), lessons: lessonsOf.get(l.fid) || [],
    })),
  }));

  // Travaux dirigés, past papers and the rest of what is read rather than
  // answered: after the chapters, in the same shape.
  const extra = sectionsFor(m, 'archive').map((s) => ({
    id: s.id, title: s.title, icon: s.icon,
    items: s.items.map((it) => ({ ...doc(it), correction: it.correction || null })),
  }));

  const uploaded = (rows || []).map((n) => {
    const file = (n.post_media || []).sort((a, b) => a.position - b.position)[0];
    return {
      id: `p${n.id}`,
      title: n.body || file?.name || t('ملخص'),
      who: n.author?.full_name || n.author?.email?.split('@')[0] || null,
      whoId: n.author?.id || '',
      likes: n.likes || 0,
      href: file ? urlFor(file.path) : null,
      external: true,
      ext: file?.name?.split('.').pop()?.toUpperCase() || 'PDF',
      mb: file?.bytes ? (file.bytes / 1048576).toFixed(1) : null,
    };
  }).filter((n) => n.href);

  const fromDrive = sectionsFor(m, 'notes').flatMap((s) => s.items).map((it) => ({
    id: `d${it.fid}`, title: it.title, who: null, whoId: '', likes: null,
    href: `/file/${it.fid}`, external: false, ext: it.ext || 'PDF', mb: it.mb,
  }));


  // البطاقات: the lectures that have flashcards, chapter by chapter. Asked
  // as one narrow read — the ids only — whatever the subject holds.
  const deckOf = await deckIds(lectures.map((l) => l.fid).filter(Boolean));
  const decks = m.chapters.map((ch) => ({
    title: ch.title,
    lectures: ch.lectures.filter((l) => deckOf[l.fid]?.length)
      .map((l) => ({ fid: l.fid, title: DECKS[l.fid] || l.title, ids: deckOf[l.fid] })),
  })).filter((c) => c.lectures.length);
  // The same deck under two copies of a lecture is one deck: the longest.
  const best = {};
  for (const l of decks.flatMap((c) => c.lectures)) if (!best[l.title] || l.ids.length > best[l.title].ids.length) best[l.title] = l;
  let count = 0;
  for (const c of decks) c.lectures = c.lectures.filter((l) => best[l.title] === l).map((l) => ({ ...l, n: ++count }));

  return (
    <Subject
      id={id}
      name={subjectName(m.name)}
      promo={String(m.promo || '').toUpperCase()}
      semester={m.semester}
      semesters={semesters.map((s) => ({ id: s.id, semester: s.semester }))}
      glyph={art.glyph}
      shades={[art.a, art.b]}
      professors={m.professors || []}
      chapters={chapters}
      extra={extra}
      banks={banks.map((b) => ({ fid: b.fid, title: b.title, section: b.section || null, count: b.questions.length }))}
      notes={[...uploaded, ...fromDrive]}
      atlas={isAnatomy ? atlas : null}
      labPro={labPro}
      lab={lab && lab.some((c) => c.entries.length) ? lab : null}
      decks={count ? decks.filter((c) => c.lectures.length) : null}
      empty={!!m.empty}
    />
  );
}
