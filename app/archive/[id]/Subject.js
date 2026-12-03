'use client';

// A subject, in the new design: its model standing out of the banner, how far
// you are through it, and one tab for each thing it holds.
//
// What you have read and your best scores live in this browser (lib/resume.js,
// lib/best.js), so they arrive a moment after the page; everything else is
// the server's.

import BackButton from '@/components/BackButton';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { SubjectTile } from '@/components/SubjectBanner';
import { readsOf, isDone } from '@/lib/resume';
import { bests } from '@/lib/best';
import { deckProgress } from '@/lib/cardStore';
import { useT } from '@/components/Lang';
import { plural, lecturesWord, questionsWord, cardsWord } from '@/lib/i18n';

const FACES = ['#2A5B3E', '#A8502A', '#14555F', '#8A6A14', '#4B5B3A', '#6B4A3A'];
const faceOf = (id = '') => {
  let n = 0;
  for (let i = 0; i < id.length; i += 1) n = (n * 31 + id.charCodeAt(i)) % 997;
  return FACES[n % FACES.length];
};

const RING = 150.8;   // 2πr, r = 24
const SMALL = 119.4;  // 2πr, r = 19

// After «من» the dual takes its genitive: «1 من محاضرتين», never «محاضرتان».
const ofLectures = (t, n) => plural(t, n, ['محاضرة واحدة', 'محاضرتين', 'محاضرات', 'محاضرة'], ['cours', 'cours']);
const platesWord = (t, n) => plural(t, n, ['لوحة واحدة', 'لوحتان', 'لوحات', 'لوحة'], ['planche', 'planches']);

function Lecture({ l, i, r }) {
  const t = useT();
  const done = isDone(r);
  const going = !!r && !done;
  const mark = done ? <Icon name="check" size={14} /> : going ? '◐' : (l.n ?? i + 1);
  const sub = done ? t('قرأتها')
    : going ? (r.pages ? t('الصفحة {v0} من {pages}', { v0: r.page || 1, pages: r.pages }) : t('فتحتها'))
    : [l.prof, l.year, l.mb && `${l.mb} MB`].filter(Boolean).join(' · ');
  return (
    <>
      <Link className="sj-lec" href={`/file/${l.fid}`}>
        <span className={`sj-mark${done ? ' done' : going ? ' going' : ''}`}>{mark}</span>
        <span className="grow">
          <b dir="auto">{l.title}</b>
          <s className={going ? 'going' : ''} dir="auto">{sub}</s>
        </span>
        <Icon name="chev" size={14} />
      </Link>
      {/* The lecture's body in 3D, its drawings and its questions: one tap
          from the lecture they explain. */}
      {l.lessons?.length > 0 && (
        <div className="sj-3d">
          {l.lessons.map((x) => (x.kind === 'lab' ? (
            // The lab's entry is named after the lecture: the chip says what it opens.
            <Link key={x.href} href={x.href} className="sj-3d-chip">
              <Icon name="micro" size={14} /><b>{t('مجهر')}</b>
            </Link>
          ) : (
            <Link key={x.href} href={x.href} className="sj-3d-chip">
              <Icon name="box" size={14} /><b>3D</b><span dir="ltr">{x.title}</span>
            </Link>
          )))}
        </div>
      )}
      {l.versions?.length > 0 && (
        <details className="sj-alts">
          <summary>{l.versions.length === 1 ? t('نسخة أخرى') : t('{length} نسخ أخرى', { length: l.versions.length })}</summary>
          {l.versions.map((v) => (
            <Link key={v.fid} className="sj-lec alt" href={`/file/${v.fid}`}>
              <span className="grow">
                <b dir="auto">{v.title}</b>
                <s dir="auto">{[v.prof, v.year, v.mb && `${v.mb} MB`].filter(Boolean).join(' · ')}</s>
              </span>
              <Icon name="chev" size={14} />
            </Link>
          ))}
        </details>
      )}
    </>
  );
}

export default function Subject({
  id, name, promo, semester, semesters, glyph, shades, professors,
  chapters, extra, banks, notes, atlas = null, lab = null, labPro = false, decks = null, empty,
}) {
  const t = useT();
  // The tab is kept in the address, so coming back from a lecture, a deck or
  // the lab lands on the tab it was opened from.
  const asked = useSearchParams().get('tab');
  const tab = { qcm: true, notes: true, atlas, lab, cards: decks }[asked] ? asked : 'lectures';
  const setTab = (k) => window.history.replaceState(null, '', `?tab=${k}`);
  // How much of each lecture's deck this phone knows (lib/cardStore.js).
  const [known, setKnown] = useState({});
  useEffect(() => {
    if (!decks) return;
    setKnown(deckProgress(Object.fromEntries(decks.flatMap((c) => c.lectures).map((l) => [l.fid, l.ids]))));
  }, [decks, tab]);
  const [reads, setReads] = useState({});
  const [best, setBest] = useState({});
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const r = readsOf();
    setReads(r);
    setBest(bests());
    // Open the chapter you are in the middle of, or else the first.
    const at = chapters.findIndex((c) => c.lectures.some((l) => r[l.fid] && !isDone(r[l.fid])));
    let last = null;
    try { last = JSON.parse(sessionStorage.getItem(`mp-ch:${id}`)); } catch { /* no storage */ }
    setOpen(last !== null ? last : at >= 0 ? at : 0);
  }, [chapters, id]);
  // …and on the chapter that was open.
  const openChapter = (k) => {
    setOpen(k);
    try { sessionStorage.setItem(`mp-ch:${id}`, JSON.stringify(k ?? -1)); } catch { /* no storage */ }
  };

  const all = useMemo(() => chapters.flatMap((c) => c.lectures), [chapters]);
  const read = all.filter((l) => isDone(reads[l.fid])).length;
  const pct = all.length ? Math.round((read / all.length) * 100) : 0;
  const total = banks.reduce((n, b) => n + b.count, 0);
  const top = Object.entries(best)
    .filter(([k]) => k.startsWith(`${id}:`))
    .reduce((n, [, v]) => Math.max(n, v.best ?? 0), -1);

  const TABS = [
    ['lectures', t('المحاضرات')],
    ['qcm', 'QCM'],
    // Flashcards, lecture by lecture: the course's own words on the back.
    ...(decks ? [['cards', 'Flashcards']] : []),
    ['notes', t('الملخصات')],
    // Every anatomy subject has one: at the least the whole body and the
    // drawings; for a year whose lectures are mapped, each lecture's own.
    ...(atlas ? [['atlas', t('الأطلس')]] : []),
    // Histology's: real slides under the microscope, lecture by lecture.
    ...(lab ? [['lab', 'Laboratoire']] : []),
  ];

  const topics = chapters.map((c) => c.title).slice(0, 3).join(' · ');

  return (
    <>
      <div className="sj">
        {/* ================= the banner ================= */}
        <div className="sj-hero r1" style={{ '--sj-bg': shades[0], '--a': shades[0], '--b': shades[1] }}>
          <div className="sj-hero-top">
            <BackButton fallback="/study" className="sj-back" />
            <span className="grow" />
            {semesters.length > 1 && (
              <span className="sj-sem" role="group" aria-label={t('السداسي')}>
                {semesters.map((s) => (
                  <Link key={s.id} href={`/archive/${s.id}`} replace data-on={s.id === id} dir="ltr">{s.semester}</Link>
                ))}
              </span>
            )}
          </div>

          <img className="sj-icon" src={`/subjects/${glyph}.svg`} alt="" />

          <div className="sj-hero-t">
            <span className="sj-promo" dir="ltr">{promo} · {semester}</span>
            {/* A long name, or one long word (PARASITOLOGIE, PHARMACOVIGILANCE),
                takes a smaller size rather than breaking in the middle. */}
            <b dir="ltr" data-long={String(name || '').length > 28
              || String(name || '').split(/[\s-]+/).some((w) => w.length > 11) || undefined}>{name}</b>
            {topics && <span className="sj-topics" dir="ltr">{topics}</span>}
          </div>

          <div className="sj-hero-p">
            <span className="sj-ring">
              <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true">
                <circle cx="29" cy="29" r="24" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="5" />
                <circle className="sj-ring-go" cx="29" cy="29" r="24" fill="none" stroke="#FFFDF8" strokeWidth="5"
                  strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - pct / 100)} />
              </svg>
              <b>{pct}%</b>
            </span>
            <span className="sj-hero-n">
              <span><b>{read}</b>{' '}{t('من {ofLectures}', { ofLectures: ofLectures(t, all.length) })}</span>
              <span className="dim">
                {top >= 0 ? <>{t('أفضل نتيجة')}{' '}<b dir="ltr">{top}%</b>{' '}{t('في QCM')}</>
                  : total ? t('{questionsWord} في QCM', { questionsWord: questionsWord(t, total) })
                  : professors.length ? professors.join(' · ') : ' '}
              </span>
            </span>
          </div>
        </div>

        {/* ================= the tabs ================= */}
        <div className="sj-tabs r2" role="tablist">
          {TABS.map(([t, label]) => (
            <button key={t} role="tab" aria-selected={tab === t} data-on={tab === t} onClick={() => setTab(t)}>
              {label}
            </button>
          ))}
        </div>

        <div className="sj-body">
          {/* ---------- المحاضرات ---------- */}
          {tab === 'lectures' && (
            <div className="sj-pane">
              {chapters.map((c, i) => {
                const n = c.lectures.filter((l) => isDone(reads[l.fid])).length;
                const on = open === i;
                return (
                  <div key={`${c.title}-${i}`} className={`sj-ch${on ? ' on' : ''}`}>
                    <button className="sj-ch-h" onClick={() => openChapter(on ? null : i)} aria-expanded={on}>
                      {c.img ? (
                        <span className="sj-ch-art">
                          <img src={c.img} alt="" style={{ animationDelay: `${-i * 0.7}s` }} />
                        </span>
                      ) : <SubjectTile name={c.tile} size={54} radius={16} />}
                      <span className="grow">
                        <b dir="auto">{c.title}</b>
                        <s>{lecturesWord(t, c.lectures.length)}{n ? t(' · {n} مقروءة', { n }) : ''}</s>
                        <span className="sj-bar"><i style={{ width: `${c.lectures.length ? (n / c.lectures.length) * 100 : 0}%` }} /></span>
                      </span>
                      <span className="sj-caret"><Icon name="chev" size={15} /></span>
                    </button>
                    {on && (
                      <div className="sj-ch-b">
                        {c.lectures.map((l, j) => <Lecture key={l.fid || j} l={l} i={j} r={reads[l.fid]} />)}
                      </div>
                    )}
                  </div>
                );
              })}

              {extra.map((s, k) => {
                const key = `x${k}`;
                const on = open === key;
                return (
                  <div key={s.id} className={`sj-ch${on ? ' on' : ''}`}>
                    <button className="sj-ch-h" onClick={() => openChapter(on ? null : key)} aria-expanded={on}>
                      <span className="sj-ch-ic"><Icon name={s.icon || 'file'} size={22} /></span>
                      <span className="grow">
                        <b>{s.title}</b>
                        <s>{t('{length} ملف', { length: s.items.length })}</s>
                      </span>
                      <span className="sj-caret"><Icon name="chev" size={15} /></span>
                    </button>
                    {on && (
                      <div className="sj-ch-b">
                        {s.items.map((it, j) => (
                          <div key={it.fid || j}>
                            <Lecture l={it} i={j} r={reads[it.fid]} />
                            {it.correction && (
                              <Link className="sj-lec alt" href={`/file/${it.correction}`}>
                                <span className="grow"><b>Correction</b></span>
                                <Icon name="chev" size={14} />
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {!chapters.length && !extra.length && (
                <div className="sj-empty">
                  <img src={img} alt="" />
                  <b>{empty ? t('المجلد فارغ في Drive') : t('لم تُفهرس بعد')}</b>
                  <s>{t('لا توجد محاضرات في')}{' '}<span dir="ltr">{name}</span>{' '}{t('حتى الآن.')}</s>
                </div>
              )}
            </div>
          )}

          {/* ---------- QCM ---------- */}
          {tab === 'qcm' && (
            <div className="sj-pane">
              {total > 0 ? (
                <>
                  <Link href={`/quiz/${id}`} className="sj-exam">
                    <span className="sj-exam-wm"><Icon name="quiz" size={110} /></span>
                    <span className="sj-exam-ic"><Icon name="clock" size={24} weight="fill" /></span>
                    <span className="grow">
                      <b>QCM</b>
                      <s>{questionsWord(t, total)}</s>
                    </span>
                    <span className="sj-exam-go">{t('ابدأ')}</span>
                  </Link>
                  {banks.map((b) => {
                    const rec = best[`${id}:${b.fid}`];
                    const ink = !rec ? '#979992' : rec.best >= 70 ? '#2A5B3E' : rec.best >= 50 ? '#8A6A14' : '#A8502A';
                    return (
                      <Link key={b.fid} href={`/quiz/${id}/${b.fid}`} className="sj-bank">
                        <span className="sj-bank-r">
                          <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
                            <circle cx="23" cy="23" r="19" fill="none" stroke="#EAE8E0" strokeWidth="4" />
                            <circle className="sj-ring-go" cx="23" cy="23" r="19" fill="none" stroke={ink} strokeWidth="4"
                              strokeLinecap="round" strokeDasharray={SMALL} strokeDashoffset={SMALL * (1 - (rec?.best || 0) / 100)} />
                          </svg>
                          <b style={{ color: ink }}>{rec ? `${rec.best}%` : '—'}</b>
                        </span>
                        <span className="grow">
                          <b dir="auto">{b.title}</b>
                          <s>{questionsWord(t, b.count)}{rec ? ` · ${rec.runs === 1 ? t('مرة واحدة') : t('{runs} مرات', { runs: rec.runs })}` : t(' · لم تبدأ')}</s>
                        </span>
                        <span className="sj-play"><Icon name="chev" size={16} /></span>
                      </Link>
                    );
                  })}
                </>
              ) : (
                <div className="sj-empty">
                  <img src={img} alt="" />
                  <b>{t('لا أسئلة مستخرجة بعد')}</b>
                  <s>{t('ستظهر هنا أوراق')}{' '}<span dir="ltr">{name}</span>{' '}{t('حين تُستخرج أسئلتها.')}</s>
                </div>
              )}
            </div>
          )}

          {/* ---------- الملخصات ---------- */}
          {tab === 'notes' && (
            <div className="sj-pane">
              {notes.map((n) => {
                const body = (
                  <>
                    <span className="sj-paper" aria-hidden="true">
                      <i style={{ background: n.whoId ? faceOf(n.whoId) : 'var(--olive)' }} />
                      <i /><i /><i />
                      <em>{n.ext}</em>
                    </span>
                    <span className="grow">
                      <b dir="auto">{n.title}</b>
                      {n.who && (
                        <span className="sj-who">
                          <span style={{ background: faceOf(n.whoId) }}>{n.who.slice(0, 2)}</span>
                          <span dir="auto">{n.who}</span>
                        </span>
                      )}
                      <span className="sj-note-m">
                        {n.mb && <span dir="ltr">{n.mb} MB</span>}
                        {n.likes != null && <span className="sj-likes"><Icon name="heartFill" size={12} />{n.likes}</span>}
                        {!n.who && <span>{t('من ملفات المادة')}</span>}
                      </span>
                    </span>
                  </>
                );
                return n.external
                  ? <a key={n.id} className="sj-note" href={n.href} target="_blank" rel="noreferrer">{body}</a>
                  : <Link key={n.id} className="sj-note" href={n.href}>{body}</Link>;
              })}
              <Link href="/notes" className="sj-add"><Icon name="plus" size={16} />{' '}{t('انشر ملخّصك')}</Link>
              {!notes.length && (
                <div className="sj-empty small">
                  <s>{t('لا ملخّصات لهذه المادة بعد')}</s>
                </div>
              )}
            </div>
          )}

          {/* ---------- الأطلس: the course's anatomy, lecture by lecture ---------- */}
          {tab === 'atlas' && atlas && (
            <div className="sj-pane">
              {atlas.filter((c) => c.lessons.length).map((c) => (
                <section key={c.title} className="sj-at">
                  <h3 className="sj-at-h" dir="ltr">{c.title}</h3>
                  <div className="sj-grid">
                    {c.lessons.map((l) => (
                      <Link key={l.id} href={l.href} className="sj-region sj-lesson">
                        <img src={l.img} alt="" />
                        {l.lectures.length > 0 && (
                          <span className="sj-at-n">{t('المحاضرة {n}', { n: l.lectures.join(' · ') })}</span>
                        )}
                        <b dir="ltr">{l.title}</b>
                        {/* Each part isolated: «3D · 5 لوحات» joined as one
                            string came out reordered in Arabic. */}
                        <s className="sj-at-meta">
                          {['3D', l.planches.length ? platesWord(t, l.planches.length) : null, l.region ? null : t('اختبار')]
                            .filter(Boolean).map((x) => <span key={x}>{x}</span>)}
                        </s>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}

              {/* For revising across lectures: every system in one body. */}
              <Link href="/anatomie/corps?entier=1" className="sj-whole">
                <img src="/anatomy/thumbs/corps.webp" alt="" />
                <span className="grow">
                  <b dir="ltr">Le corps entier</b>
                </span>
                <Icon name="chev" size={16} />
              </Link>
              <Link href="/anatomie/planches" className="sj-whole light">
                <span className="sj-whole-ic"><Icon name="images" size={24} /></span>
                <span className="grow">
                  <b dir="ltr">Planches d’anatomie</b>
                </span>
                <Icon name="chev" size={16} />
              </Link>
            </div>
          )}

          {/* ---------- البطاقات: a deck per lecture ---------- */}
          {tab === 'cards' && decks && (
            <div className="sj-pane">
              {decks.map((c) => (
                <section key={c.title}>
                  {decks.length > 1 && <h3 className="cd-h" dir="ltr">{c.title}</h3>}
                  {c.lectures.map((l) => {
                    const p = Math.round((known[l.fid] || 0) * 100);
                    return (
                      <Link key={l.fid} href={`/cards/${l.fid}${p > 0 && p < 100 ? '?only=rest' : ''}`} className="cd-row">
                        <span className="cd-n" dir="ltr">{l.n ?? '·'}</span>
                        <span className="cd-mid"><b dir="ltr">{l.title}</b><s>{cardsWord(t, l.ids.length)}</s></span>
                        <span className="cd-ring" style={{ '--p': `${p}%` }}><i dir="ltr">{p}%</i></span>
                      </Link>
                    );
                  })}
                </section>
              ))}
            </div>
          )}

          {/* ---------- المختبر: histology lecture by lecture, on real slides ---------- */}
          {tab === 'lab' && lab && (
            <div className="sj-pane">
              {lab.filter((c) => c.entries.length).map((c) => (
                <section key={c.title} className="sj-at">
                  <h3 className="sj-at-h" dir="ltr">{c.title}</h3>
                  {/* The organ itself, cut out, on its own colour. */}
                  <div className="lb-grid">
                    {c.entries.map((e) => (
                      <Link key={e.id} href={e.href} className={`lb-card lb-${e.id}`}>
                        {labPro && <u className="hh-tag pro">Pro</u>}
                        <img src={e.img} alt="" />
                        <b dir="ltr">{e.title}</b>
                        {e.lectures.length > 0 && <s>{t('المحاضرة {n}', { n: e.lectures.join(' · ') })}</s>}
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* The one action this screen is for. */}
      {total > 0 && tab !== 'qcm' && tab !== 'atlas' && tab !== 'lab' && tab !== 'cards' && (
        <Link href={`/quiz/${id}`} className="sj-cta">
          <Icon name="quiz" size={19} />{' '}<span dir="ltr">QCM · {name}</span>
        </Link>
      )}
    </>
  );
}
