import ChooseSubject from '@/components/ChooseSubject';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// The subjects that have flashcards.
export default function Page() {
  const has = async (m) => {
    const { data } = await supabaseAdmin().from('cards').select('id').eq('module', m.id).eq('status', 'published').limit(1);
    return !!data?.length;
  };
  return <ChooseSubject title="Flashcards" has={has} hrefOf={(m) => `/archive/${m.id}?tab=cards`} />;
}
