import { redirect } from 'next/navigation';
import BackButton from './BackButton';
import SubjectBanner from './SubjectBanner';
import { currentProfile } from '@/lib/supabase/server';
import { subjectsOf } from '@/lib/catalogue';
import { getT } from '@/lib/lang';

// «Which subject?» — between a tool on الرئيسية and the subject it is used on.
// `has` says whether a subject has anything for that tool.
export default async function ChooseSubject({ title, has, hrefOf }) {
  const t = await getT();
  const me = await currentProfile();
  if (!me) redirect('/login');
  const rows = await subjectsOf(me.promo || 'pcem2');
  const some = await Promise.all(rows.map((m) => has(m).catch(() => false)));
  const list = rows.filter((_, i) => some[i]);
  return (
    <>
      <header className="head">
        <div className="head-row">
          <BackButton fallback="/feed" />
          <div className="grow"><div className="head-t">{t(title)}</div></div>
        </div>
      </header>
      <div className="scroll">
        <div className="pick-s">
          {list.map((m, i) => (
            <SubjectBanner key={m.id} subject={m} href={hrefOf(m)} index={i} tag={m.semester} size="wide" />
          ))}
          {!list.length && <div className="empty"><div className="empty-t">{t('لا شيء لسنتك بعد')}</div></div>}
        </div>
      </div>
    </>
  );
}
