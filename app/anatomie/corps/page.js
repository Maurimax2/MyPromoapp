import { redirect } from 'next/navigation';
import BackButton from '@/components/BackButton';
import Body3D from '@/components/Body3D';
import { currentProfile } from '@/lib/supabase/server';
import { VIEWS } from '@/lib/anatomy/body';
import { atlasOf } from '@/lib/anatomy/lessons';
import { thumbOf } from '@/lib/anatomy/thumbs';
import { programOf } from '@/lib/anatomy/program';

// Le corps entier: every system, to switch on, thin out and take apart. The
// regional models stay where they are, one per lecture; this is the table the
// lectures are about.
export const dynamic = 'force-dynamic';

export default async function BodyPage({ searchParams }) {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const q = (await searchParams) || {};
  // `?vue=neuro` opens on a ready-made dissection — the nerves, say — when a
  // link wants one.
  const start = VIEWS.some((v) => v.id === q.vue) ? q.vue : null;
  // It opens on what the student's year is being taught, unless asked for whole.
  const p = q.entier === '1' ? null : programOf(me.promo, /^S[12]$/.test(q.s) ? q.s : undefined);
  const program = p && {
    parts: p.parts,
    lessons: atlasOf(p.promo, p.semester).map((c) => ({
      title: c.title, lessons: c.lessons.map((l) => ({ href: l.href, title: l.title, img: l.img || thumbOf(l) })),
    })),
  };

  return (
    <div className="m3d-page bd-page">
      <header className="m3d-top">
        <BackButton fallback="/study" className="m3d-back" />
        <div className="grow">
          <b dir="ltr">{program ? 'Anatomie 3D' : 'Le corps entier'}</b>
        </div>
      </header>
      <Body3D start={start} quiz={q.quiz === '1'} program={program} />
    </div>
  );
}
