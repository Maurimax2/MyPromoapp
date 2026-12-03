import Link from '@/components/Link';
import Icon from '@/components/Icon';
import Filling from './Filling';
import Settings from './Settings';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// A count that cannot be read comes back as a number anyway, and zero is a
// perfectly believable number — which is how "the database refused me" spent
// a morning looking like "there is nothing here". The error comes back too.
const count = async (sb, table, filter) => {
  let q = sb.from(table).select('*', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count: n, error } = await q;
  return { n: n || 0, error: error?.message || null };
};

export default async function AdminHome() {
  const sb = await supabaseServer();

  const [pending, needAnswer, drafts, published, documents, reports] = await Promise.all([
    count(sb, 'profiles', (q) => q.eq('status', 'pending')),
    count(sb, 'questions', (q) => q.eq('status', 'needs_answer')),
    count(sb, 'questions', (q) => q.eq('status', 'draft')),
    count(sb, 'questions', (q) => q.eq('status', 'published')),
    count(sb, 'documents'),
    count(sb, 'reports', (q) => q.eq('state', 'open')),
  ]);

  // Receipts for Pro: no policy on the table, so the server's key counts them.
  // A database without pro.sql says nothing rather than an error.
  const { count: receipts } = await supabaseAdmin().from('pro_requests')
    .select('*', { count: 'exact', head: true }).eq('status', 'pending')
    .then((r) => r, () => ({ count: 0 }));

  const failed = [pending, needAnswer, drafts, published, documents, reports]
    .map((c) => c.error).filter(Boolean);
  // The panel offers to migrate whenever the file has a subject the database
  // does not — a whole year catalogued after the first migration, not only an
  // empty database. Filling asks the server what is missing and shows nothing
  // when the answer is nothing.
  const empty = !failed.length;

  return (
    <div className="admin-body">
      <Settings />

      {/* If a count could not be read, say so rather than printing a zero
          that reads as "nothing here yet". */}
      {failed.length > 0 && (
        <div className="admin-err">تعذّرت قراءة الأرقام — {failed[0]}</div>
      )}

      {empty && <Filling />}

      <div className="admin-grid">
        <Link href="/admin/users" className="admin-tile">
          <Icon name="user" size={19} />
          <b>{pending.n}</b>
          <span>طلب انضمام</span>
        </Link>
        <Link href="/admin/questions" className="admin-tile">
          <Icon name="quiz" size={19} />
          <b>{drafts.n + needAnswer.n}</b>
          <span>سؤال بانتظار المراجعة</span>
        </Link>
        <Link href="/admin/content" className="admin-tile">
          <Icon name="archive" size={19} />
          <b>{documents.n}</b>
          <span>ملف</span>
        </Link>
        <Link href="/admin/questions?status=published" className="admin-tile">
          <Icon name="check" size={19} />
          <b>{published.n}</b>
          <span>سؤال منشور</span>
        </Link>
      </div>

      {reports.n > 0 && (
        <Link href="/admin/reports" className="admin-card admin-import">
          <div className="admin-import-ic" style={{ background: 'var(--wrong)' }}>
            <Icon name="alert" size={22} />
          </div>
          <div className="grow">
            <div className="admin-card-t">{reports.n} بلاغ بانتظار المراجعة</div>
            <div className="admin-card-b">محتوى اعترض عليه طالب</div>
          </div>
          <Icon name="chev" size={18} />
        </Link>
      )}

      <Link href="/admin/pro" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--clay)' }}><Icon name="sparkle" size={22} /></div>
        <div className="grow">
          <div className="admin-card-t">{receipts ? `الاشتراكات · ${receipts} إيصال بانتظار التحقّق` : 'الاشتراكات'}</div>
          <div className="admin-card-b">إيصالات MyPromo Pro، ومن هو مشترك الآن</div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      <Link href="/admin/activity" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--olive)' }}><Icon name="friends" size={22} /></div>
        <div className="grow">
          <div className="admin-card-t">النشاط</div>
          <div className="admin-card-b">من على التطبيق الآن، ماذا يفعلون، وكم دخلوا من كل سنة</div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      <Link href="/admin/news" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--clay)' }}><Icon name="bell" size={22} /></div>
        <div className="grow">
          <div className="admin-card-t">إعلان للطلبة</div>
          <div className="admin-card-b">إشعار يصل إلى هواتف الجميع، أو سنة واحدة</div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      <Link href="/admin/feedback" className="admin-card admin-import">
        <div className="admin-import-ic"><Icon name="msgs" size={22} /></div>
        <div className="grow">
          <div className="admin-card-t">آراء الطلبة</div>
          <div className="admin-card-b">ما كتبه الطلبة في صفحة شاركنا رأيك</div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      <Link href="/admin/import" className="admin-card admin-import">
        <div className="admin-import-ic"><Icon name="plus" size={22} /></div>
        <div className="grow">
          <div className="admin-card-t">استيراد من Drive</div>
          <div className="admin-card-b">
            الصق رابط مجلد — يقرأ الملفات، يستخرج الأسئلة، ويعرضها للمراجعة
          </div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      {/* Reading a photographed exam on the server needs a key, a Drive round
          trip and a function that lives long enough to finish. This route
          around it costs nothing and has no limits. */}
      <Link href="/admin/paste" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--olive)' }}>
          <Icon name="quiz" size={22} />
        </div>
        <div className="grow">
          <div className="admin-card-t">الصق أسئلة من أيّ ذكاء اصطناعي</div>
          <div className="admin-card-b">
            أعطِ الورقة لـ ChatGPT أو Claude أو Gemini، والصق ردّه هنا
          </div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      {/* A question knows the paper it was printed on, which is where it came
          from rather than what it is about. Until somebody says which lecture
          each one revises, اختبر نفسك can only offer a student a year. */}
      {/* Which lectures a student cannot open, because Drive stopped sharing
          them with everybody. */}
      <Link href="/admin/files" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--clay)' }}>
          <Icon name="alert" size={22} />
        </div>
        <div className="grow">
          <div className="admin-card-t">ملفات لا يفتحها الطلبة</div>
          <div className="admin-card-b">
            افحص أيّ ملف في الأرشيف توقّفت مشاركته على Drive
          </div>
        </div>
        <Icon name="chev" size={18} />
      </Link>

      <Link href="/admin/lectures" className="admin-card admin-import">
        <div className="admin-import-ic" style={{ background: 'var(--olive-light)' }}>
          <Icon name="book" size={22} />
        </div>
        <div className="grow">
          <div className="admin-card-t">صنّف الأسئلة حسب المحاضرة</div>
          <div className="admin-card-b">
            حتى يختار الطالب محاضرة بدل ورقة امتحان
          </div>
        </div>
        <Icon name="chev" size={18} />
      </Link>
    </div>
  );
}
