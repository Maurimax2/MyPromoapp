'use client';

// الرئيسية.
//
// White or black, green only where something is pressed (owner, 2026-12-26: no
// green head, no purple; 3D anatomy is «what you want everyone to use at all
// time»). How long is left, Anatomie 3D large, the histology lab or the teeth,
// the next lectures, the exam programme, the QCM; then the other tools, the
// student's subjects and what the promo says.

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/Link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import Post from '@/components/Post';
import PickPromo from './PickPromo';
import { imageThumb, pdfThumb } from '@/lib/thumb';
import { dueCount } from '@/lib/review';
import { daysKnown } from '@/lib/streak';
import Flame from '@/components/Flame';
import { streakOf, dayOf } from '@/lib/habit';
import Today from './Today';
import PushAsk from './PushAsk';
import SubjectBanner from '@/components/SubjectBanner';
import ProArt from '@/components/ProArt';
import { useT } from '@/components/Lang';
import { daysWord } from '@/lib/i18n';

// A face needs a colour, and it has to be the same colour tomorrow or a promo
// of forty people becomes a promo of forty strangers — so it is read off the
// id rather than handed out.
const FACES = ['#2A5B3E', '#A8502A', '#14555F', '#8A6A14', '#4B5B3A', '#6B4A3A'];
const faceOf = (id = '') => {
  let n = 0;
  for (let i = 0; i < id.length; i += 1) n = (n * 31 + id.charCodeAt(i)) % 997;
  return FACES[n % FACES.length];
};
const initials = (name = '') => name.trim().slice(0, 2);

const mb = (b) => (b ? `${(b / 1048576).toFixed(1)} Mo` : '');

// How long is left, blurred until the student asks: many would rather not know.
// Blurred again every time the screen opens.
function DaysLeft({ left }) {
  const t = useT();
  const [on, setOn] = useState(false);
  // One sentence, cut where its number goes: French puts it first too, or not.
  const [before, after] = t('{left} على الامتحانات', { left: '|' }).split('|');
  return (
    <>
      {before}
      <button className="hh-days" data-on={on} onClick={() => setOn(!on)}
              aria-label={on ? `${daysWord(t, left)} — ${t('أخفِ الأيام الباقية')}` : t('أظهر الأيام الباقية')}>
        <span aria-hidden="true">{daysWord(t, left)}</span>
        {!on && <Icon name="eye" size={24} />}
      </button>
      {after}
    </>
  );
}

/** The little crown on what is paid. */
export const ProTag = () => <u className="ho-pro"><Icon name="crown" size={12} />Pro</u>;

export default function Home({ me, posts, subjects, mySubjects = [],
                               promos = [], unseen = 0, every = false,
                               studying = [], rooms = [], duels = [], rivals = [],
                               readError = null, refused = 0,
                               next = null, term = null, now = 0, habitDays = null,
                               features = null, examIn = 0 }) {
  const t = useT();
  const router = useRouter();
  // These two live in this browser, so they can only be read once we are in
  // one. Until then each draws its own resting state rather than a number that
  // changes a tick later.
  const [due, setDue] = useState(0);
  const [streak, setStreak] = useState(0);
  const [writing, setWriting] = useState(false);
  const [body, setBody] = useState('');
  const [files, setFiles] = useState([]);      // what has been uploaded, not what is chosen
  const [module, setModule] = useState('');    // the subject it belongs to
  // A post, or a résumé: a résumé is filed under its subject in الملخصات as
  // well as shown here, which is why it cannot go without one. Questions are
  // asked in سؤال وجواب.
  const [kind, setKind] = useState('post');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const picker = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    setDue(dueCount());
    // This phone's days and the server's (habits.sql), counted with the
    // freezes the server counts, so the number here and on أنا agree.
    setStreak(streakOf(Object.keys(daysKnown(habitDays)), dayOf()).current);
  }, [habitDays]);

  // `/feed?write=1` opens the composer, for the few places that link here to
  // post something.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('write')) {
      setWriting(true);
      setTimeout(() => {
        field.current?.focus();
        field.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 0);
    }
  }, []);

  // Files go up as they are chosen, not when the post is sent — a student on
  // LTE should be waiting while they write, not after.
  const take = async (list) => {
    setError('');
    for (const file of Array.from(list).slice(0, 6 - files.length)) {
      const kind = file.type.startsWith('image/') ? 'image' : 'file';
      const holding = { name: file.name, kind, bytes: file.size,
                        pending: true, id: `${Date.now()}-${Math.random()}`,
                        thumb: kind === 'image' ? imageThumb(file) : null };
      setFiles((f) => [...f, holding]);

      if (kind === 'file') {
        pdfThumb(file).then((thumb) => {
          if (thumb) setFiles((f) => f.map((x) => (x.id === holding.id ? { ...x, thumb } : x)));
        });
      }

      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFiles((f) => f.filter((x) => x.id !== holding.id));
        setError(data.error || t('تعذّر الرفع ({status})', { status: res.status }));
        continue;
      }
      setFiles((f) => f.map((x) => (
        x.id === holding.id ? { ...data, id: holding.id, thumb: x.thumb } : x)));
    }
  };

  const send = async () => {
    if (busy) return;
    if (kind === 'note' && !module) { setError(t('اختر مادة الملخص')); return; }
    if (kind === 'note' && !files.some((f) => !f.pending)) { setError(t('أرفق الملخص: ملف أو صورة')); return; }
    setBusy(true); setError('');
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        body,
        kind,
        module: module || null,
        media: files.filter((f) => !f.pending).map(({ kind, path, name, bytes }) =>
          ({ kind, path, name, bytes })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || t('تعذّر النشر ({status})', { status: res.status })); return; }
    setBody(''); setFiles([]); setModule(''); setKind('post'); setWriting(false);
    router.refresh();
  };

  const ready = !busy && (body.trim() || files.some((f) => !f.pending))
    && !files.some((f) => f.pending);
  const yourTurn = duels.filter((d) => d.at === 'invited' || d.at === 'play').length;
  const year = me.promo && (promos.find((p) => p.id === me.promo)?.name || me.promo.toUpperCase());

  const tools = [
    features && ['/cards', 'cartes', 'Flashcards', 0, 'new'],
    features && ['/examen', 'examen', t('امتحان تجريبي'), 0, 'pro'],
    ['/review', 'cours', t('المراجعة'), due],
    ['/duel', 'duel', t('التحدّي'), yourTurn],
    ['/notes', 'notes', t('الملخصات')],
    ['/rooms', 'salle', t('الغرف'), studying.length],
    ['/qa', 'qa', t('الأسئلة')],
  ].filter(Boolean);

  return (
    <>
      <div className="scroll flow h-flow">
        <header className="ho r1">
          <div className="ho-bar">
            <b dir="ltr">MyPromo</b>
            <Link href="/study" className="ho-ic" aria-label={t('ابحث في موادك')}><Icon name="search" size={23} /></Link>
            <Link href="/notifications" className="ho-ic"
                  aria-label={t('الإشعارات{v0}', {
                    v0: unseen ? t(' — {unseen} جديدة', { unseen }) : ''
                  })}>
              <Icon name="bell" size={23} />
              {unseen > 0 && <i />}
            </Link>
          </div>
          <div className="ho-now">
            <h1>{examIn > 0 ? <DaysLeft left={examIn} /> : t('ماذا تراجع اليوم؟')}</h1>
            {streak > 0 && (
              <span className="ho-streak"><Flame streak={streak} size={16} />{daysWord(t, streak)}</span>
            )}
          </div>

          {features?.ana.length > 1 && (
            <section className="ho-two" dir="ltr">
              <h2>Anatomie 3D</h2>
              {features.ana.map((s) => (
                <Link key={s.href} href={s.href} data-img={s.img}>
                  <img src={`/home/${s.img}.webp`} alt="" />
                  <b>{s.name}</b>
                  <span className="ho-play" aria-hidden="true"><Icon name="play" size={15} />Explorer</span>
                </Link>
              ))}
            </section>
          )}
          {features?.ana.length === 1 && (
            <section className="ho-ana" dir="ltr" data-img={features.ana[0].img}>
              <img src={`/home/${features.ana[0].img}.webp`} alt="" />
              <Link href={features.ana[0].href} className="ho-ana-all" aria-label="Anatomie 3D" />
              <h2>Anatomie<br />3D</h2>
              <p>Tourne, ouvre,<br />dissèque.</p>
              <span className="ho-play" aria-hidden="true"><Icon name="play" size={15} />Explorer</span>
              <nav>{features.ana.map((s) => <Link key={s.href} href={s.href}><span>{s.name}</span></Link>)}</nav>
            </section>
          )}
          {features?.lab && (
            <Link href={features.lab} className="ho-card ho-histo" dir="ltr">
              <img src="/home/cellule.webp" alt="" />
              <ProTag /><b>Laboratoire d’histologie</b><s>Les tissus en 3D, jusqu’à la cellule</s>
            </Link>
          )}
          {features?.dents && (
            <Link href={features.dents} className="ho-card ho-dents" dir="ltr">
              <img src="/home/dentaire.webp" alt="" />
              <b>Anatomie dentaire</b><s>Chaque dent en 3D</s>
            </Link>
          )}

          <Today next={next} now={now} />
          <Link href="/quiz" className="ho-qcm">
            <span><b>{t('أسئلة QCM')}</b><s>{t('مع التصحيح والشرح')}</s></span>
            <Icon name="chev" size={20} />
          </Link>
        </header>

        <section className="hh-sheet r2">
          <nav className="hh-tools" aria-label={t('أدوات')}>
            {tools.map(([href, art, label, n, tag]) => (
              <Link key={href} href={href}>
                {tag && <u className={`hh-tag ${tag}`}>{tag === 'pro' ? 'Pro' : t('جديد')}</u>}
                <ProArt name={art} size={40} />
                <span>{label}</span>
                {n > 0 && <i>{n}</i>}
              </Link>
            ))}
          </nav>
          {subjects.length > 0 && (
            <>
              <div className="h-sec">
                <b>{t('موادك')}</b>
                <Link href="/study" className="h-sec-all">{t('الكل')}</Link>
              </div>
              <div className="hh-strip">
                {subjects.map((m, i) => (
                  <SubjectBanner key={m.id} subject={m} href={`/archive/${m.id}`} index={i}
                                 tag={[year, m.semester].filter(Boolean).join(' · ')} />
                ))}
              </div>
            </>
          )}
        </section>

        <PushAsk />

        {/* ================= the promo, or every promo ================= */}
        <div className="fd-head r6">
          <b>{every ? t('من الدفعات') : t('من دفعتك')}</b>
          <span className="fd-switch" role="tablist" aria-label={t('المنشورات')}>
            <Link href="/feed" scroll={false} replace role="tab" aria-selected={!every} data-on={!every}>{t('دفعتي')}</Link>
            <Link href="/feed?all=1" scroll={false} replace role="tab" aria-selected={every} data-on={every}>{t('كل الدفعات')}</Link>
          </span>
        </div>

        {!me.promo ? <PickPromo /> : !writing ? (
          <button className="h-say" onClick={() => {
            setWriting(true);
            setTimeout(() => field.current?.focus(), 0);
          }}>
            <span className="face" style={{ background: faceOf(me.id) }}>{initials(me.name)}</span>
            <span className="grow">{t('شارك ملخّصًا أو اسأل دفعتك…')}</span>
            <ProArt name="notes" size={32} />
            <ProArt name="qa" size={32} />
          </button>
        ) : (
        <div className="composer">
          <div className="composer-top">
            <div className="face composer-me" style={{ background: faceOf(me.id) }}>
              {initials(me.name)}
            </div>
            <textarea
              ref={field}
              className="composer-field"
              dir="auto"
              rows={3}
              placeholder={t('شارك شيئًا مع دفعتك…')}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              aria-label={t('منشور جديد')}
            />
          </div>

          {files.length > 0 && (
            <div className="draft">
              {files.map((f) => (
                <div key={f.id} className={`draft-f${f.pending ? ' up' : ''}`}>
                  {f.thumb
                    ? <img className="draft-thumb" src={f.thumb} alt="" />
                    : <Icon name={f.kind === 'image' ? 'image' : 'file'} size={17} />}
                  <span className="grow" dir="ltr">{f.name}</span>
                  <span className="draft-mb">{f.pending ? '…' : mb(f.bytes)}</span>
                  {!f.pending && (
                    <button aria-label={t('احذف')}
                      onClick={() => setFiles((l) => l.filter((x) => x.id !== f.id))}>
                      <Icon name="x" size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {(body.trim() || files.length > 0) && (
            <div className="composer-kind" role="radiogroup" aria-label={t('نوع المنشور')}>
              {[['post', t('منشور')], ['note', t('ملخص')]].map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} data-on={kind === k}
                        onClick={() => { setKind(k); setError(''); }}>{label}</button>
              ))}
            </div>
          )}

          {/* Your own year's subjects: the post is going into your year. Tap
              the chosen one again to post without a subject. */}
          {(body.trim() || files.length > 0) && mySubjects.length > 0 && (
            <div className="composer-subjects" role="radiogroup" aria-label={t('المادة')}>
              {mySubjects.map((m) => (
                <button key={m.id} type="button" role="radio" dir="ltr"
                        aria-checked={module === m.id} data-on={module === m.id}
                        onClick={() => { setModule(module === m.id ? '' : m.id); setError(''); }}>
                  {m.name}
                </button>
              ))}
            </div>
          )}

          {error && <div className="admin-err">{error}</div>}

          <div className="composer-acts">
            <input
              ref={picker} type="file" hidden multiple
              accept="image/*,application/pdf"
              onChange={(e) => { take(e.target.files); e.target.value = ''; }}
            />
            <button onClick={() => picker.current?.click()}>
              <span className="ic-img"><Icon name="image" size={18} /></span>{t('صورة')}</button>
            <button onClick={() => picker.current?.click()}>
              <span className="ic-pdf"><Icon name="file" size={18} /></span>{t('ملف')}</button>
            <button className="composer-send" disabled={!ready} onClick={send}>
              {busy ? '…' : t('انشر')}
            </button>
          </div>
        </div>
        )}

        {/* Silence here is what cost an afternoon: the feed came back refused
            and drew an empty screen, which reads exactly like "nobody has
            posted yet". */}
        {readError && (
          <div className="admin-err" style={{ padding: '0 2px' }}>{t('تعذّرت قراءة المنشورات — {readError}', { readError })}</div>
        )}

        {!readError && refused > 0 && (
          <div className="admin-err" style={{ padding: '0 2px' }}>{t(
              'في دفعتك {refused} منشورًا لا يسمح لك الخادم بقراءتها — تحقّق من حالة حسابك وسنتك في اللوحة.',
              {
                refused
              }
            )}</div>
        )}

        {posts.length > 0
          ? posts.map((p) => <Post key={p.id} post={p} me={me} />)
          : (
            <div className="empty">
              <ProArt name="promo" size={84} />
              <div className="empty-t">{t('لا منشورات بعد')}</div>
            </div>
          )}
      </div>
    </>
  );
}
