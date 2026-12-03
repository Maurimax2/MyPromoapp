import ChooseSubject from '@/components/ChooseSubject';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { looksLikeExam } from '@/lib/exam';

export const dynamic = 'force-dynamic';

// The subjects that have past exam papers to make a mock exam from.
export default function Page() {
  const has = async (m) => {
    const { data } = await supabaseAdmin().from('question_banks').select('title').eq('module', m.id).limit(1000);
    return (data || []).some((b) => looksLikeExam(b.title));
  };
  return <ChooseSubject title="امتحان تجريبي" has={has} hrefOf={(m) => `/examen/${m.id}`} />;
}
