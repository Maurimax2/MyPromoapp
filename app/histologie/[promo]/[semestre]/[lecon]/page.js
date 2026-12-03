import { notFound, redirect } from 'next/navigation';
import Microscope from '@/components/Microscope';
import SystemLab from '@/components/SystemLab';
import { currentProfile } from '@/lib/supabase/server';
import { subjectsOf } from '@/lib/catalogue';
import { labEntryOf, isHistologySubject, GTEX_CREDIT } from '@/lib/histo/lab';
import SLIDES from '@/lib/histo/slides.json';
import { isPro, PRICE_MRU } from '@/lib/pro';
import LabGate from '@/components/LabGate';

// One lecture of the histology lab: its slides under the microscope.
export const dynamic = 'force-dynamic';

/** The subject this lecture belongs to, for the way back. */
async function subjectOf(promo, semester) {
  try {
    const rows = await subjectsOf(String(promo).toLowerCase());
    const m = rows.find((r) => isHistologySubject(r.name, promo, semester) && String(r.semester).toUpperCase() === semester);
    return m ? `/archive/${m.id}?tab=lab` : '/study';
  } catch {
    return '/study';
  }
}

export default async function LabPage({ params, searchParams }) {
  const me = await currentProfile();
  if (!me) redirect('/login');

  const { promo, semestre, lecon } = await params;
  const q = (await searchParams) || {};
  const entry = labEntryOf(promo, semestre, lecon);
  if (!entry) notFound();
  const back = await subjectOf(entry.promo, entry.semester);

  // The lab is MyPromo Pro (owner, 2026-12-03): without it, a student sees all
  // of it and can use none of it (components/LabGate.js). Staff use it.
  const locked = !['owner', 'admin', 'editor'].includes(me.role) && !(await isPro(me.id));

  // A system of histologie spéciale is a lab of its own: the organ in 3D,
  // down to the cells, with its mechanisms.
  if (entry.kind === 'system') {
    return (
      <div className="m3d-page bd-page hl-page">
        <LabGate locked={locked} price={PRICE_MRU}>
          <SystemLab
            system={entry.id}
            title={entry.title}
            back={back}
            credit="Modèles schématiques dessinés d’après le cours — MyPromo"
          />
        </LabGate>
      </div>
    );
  }

  // Only what the screen draws travels to the phone: each slide's own levels.
  const slides = entry.slides.filter((s) => SLIDES[s.id]).map((s) => ({ ...s, src: SLIDES[s.id] }));
  if (!slides.length) notFound();

  return (
    <div className="m3d-page bd-page">
      <LabGate locked={locked} price={PRICE_MRU}>
        <Microscope
          title={entry.title}
          back={back}
          slides={slides}
          first={typeof q.lame === 'string' ? q.lame : null}
          credit={GTEX_CREDIT}
        />
      </LabGate>
    </div>
  );
}
