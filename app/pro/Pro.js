'use client';

// The Pro page and its paying, one screen in three states: not Pro (the
// comparison, then the two steps), waiting (a receipt is with staff), Pro
// (until when, and the same two steps to add a month).

import BackButton from '@/components/BackButton';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { daysWord } from '@/lib/i18n';
import { payPhone, spacedPhone } from '@/lib/payPhone';
import { Why, Bento, Compare } from './Sell';

// The three apps' own icons, from their App Store pages (owner, 2026-12-03).
const APPS = [
  { id: 'bankily', name: 'Bankily' },
  { id: 'masrvi', name: 'Masrvi' },
  { id: 'sedad', name: 'Sedad' },
];

const DAY = 86400000;
const dayOf = (iso, lang) => new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Pro({ status, price, number, gives, examIn }) {
  const t = useT();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [app, setApp] = useState(null);
  const [from, setFrom] = useState('');
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const pick = useRef(null);

  const left = status.active ? Math.max(1, Math.ceil((new Date(status.until) - Date.now()) / DAY)) : 0;
  const sender = payPhone(from);
  const ours = sender === number;
  const wrong = ours || (!sender && from.replace(/\D/g, '').length >= 8);

  const copy = async () => {
    try { await navigator.clipboard.writeText(number); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };

  const send = async () => {
    if (!app || !sender || ours || !file || busy) return;
    setBusy(true); setError(null);
    const form = new FormData();
    form.set('method', app); form.set('sender', sender); form.set('file', file);
    const res = await fetch('/api/pro', { method: 'POST', body: form }).catch(() => null);
    const out = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { setError(out?.error || t('تعذّر الإرسال، حاول مرة أخرى')); return; }
    setPaying(false); setFile(null);
    router.refresh();
  };

  if (!paying) {
    return (
      <div className="px">
        <header className="px-hero">
          <div className="px-top">
            <BackButton fallback="/profile" size={19} />
            <span className="px-mark" dir="ltr">MyPromo <em>PRO</em></span>
          </div>
          {status.active ? (
            <div className="px-on">
              <h1>{t('Pro مفعّل')}</h1>
              <p>{t('حتى {date} · بقي {left}', { date: dayOf(status.until, t.lang), left: daysWord(t, left) })}</p>
            </div>
          ) : (
            <h1>{gives.why ? t('افهم كل سؤال قبل أن تراه في الامتحان') : t('ادخل الامتحان وأنت جاهز')}</h1>
          )}
          {status.pending && (
            <div className="px-note"><Icon name="clock" size={20} /><div><b>{t('نراجع إيصالك')}</b><span>{t('سيصلك إشعار حين يُفتح Pro.')}</span></div></div>
          )}
          {status.refused && !status.pending && (
            <div className="px-note bad"><Icon name="alert" size={20} /><div><b>{t('لم نقبل إيصالك')}</b>{status.refused.reason && <span dir="auto">{status.refused.reason}</span>}</div></div>
          )}
          {gives.why && <Why count={gives.why} />}
        </header>

        <div className="px-sheet">
          <Bento gives={gives} left={examIn} />
          <h2>{t('المجاني يبقى مجانيًا')}</h2>
          <Compare gives={gives} />
        </div>

        {!status.pending && (
          <div className="px-bar">
            <div><b dir="ltr">{price} MRU</b><span>{t('للشهر، بلا تجديد تلقائي')}</span></div>
            <button onClick={() => { setPaying(true); window.scrollTo(0, 0); }}>{status.active ? t('جدّد') : t('اشترك')}</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <header className="head">
        <div className="head-row">
          <button className="icobtn" aria-label={t('رجوع')} onClick={() => setPaying(false)}><Icon name="chevR" size={19} /></button>
          <div className="grow"><div className="head-t">{t('الدفع')}</div></div>
        </div>
      </header>

      <div className="scroll pro-body">
        {paying && (
          <>
            <div className="card pro-steps">
              <div className="pro-step"><span className="n">1</span><p>{t('اختر تطبيقك وحوّل المبلغ إلى هذا الرقم.')}</p></div>
              <div className="pro-apps">
                {APPS.map((a) => (
                  <button key={a.id} className={`pro-app${app === a.id ? ' on' : ''}`} onClick={() => setApp(a.id)} aria-pressed={app === a.id}>
                    <img className="pro-logo" src={`/pay/${a.id}.webp`} alt="" width="52" height="52" />
                    <span dir="ltr">{a.name}</span>
                  </button>
                ))}
              </div>
              <div className="pro-num">
                <b dir="ltr">{spacedPhone(number)}</b>
                <button className="pro-copy" onClick={copy}>{copied ? t('نُسخ') : t('نسخ')}</button>
              </div>
              <div className="pro-amount"><span>{t('المبلغ')}</span><b dir="ltr">{price} MRU</b></div>
            </div>

            <div className="card pro-steps">
              <label className="pro-step" htmlFor="pro-from"><span className="n">2</span><p>{t('اكتب الرقم الذي دفعت منه.')}</p></label>
              <input id="pro-from" className={`pro-from${wrong ? ' bad' : ''}`} type="tel" inputMode="tel" autoComplete="tel-national" dir="ltr"
                placeholder="__ __ __ __" maxLength={20} value={from} onChange={(e) => setFrom(e.target.value)} aria-invalid={wrong} />
              {wrong && <p className="pro-from-err">{ours ? t('هذا رقمنا. اكتب رقمك أنت.') : t('الرقم من 8 أرقام، ويبدأ بـ 2 أو 3 أو 4.')}</p>}
            </div>

            <div className="card pro-steps">
              <div className="pro-step"><span className="n">3</span><p>{t('ارفع صورة الإيصال من التطبيق.')}</p></div>
              <input ref={pick} type="file" accept="image/*,application/pdf" hidden
                onChange={(e) => { setFile(e.target.files?.[0] || null); e.target.value = ''; }} />
              {file ? (
                <div className="pro-receipt">
                  <span className="pro-th"><Icon name={file.type === 'application/pdf' ? 'file' : 'image'} size={20} /></span>
                  <div className="grow"><b dir="auto">{file.name}</b><span dir="ltr">{Math.max(1, Math.round(file.size / 1024))} KB</span></div>
                  <button className="pro-del" onClick={() => setFile(null)}>{t('حذف')}</button>
                </div>
              ) : (
                <button className="pro-drop" onClick={() => pick.current?.click()}>
                  <Icon name="image" size={26} />
                  <span>{t('اختر صورة الإيصال')}</span>
                </button>
              )}
            </div>

            {error && <div className="pro-err">{error}</div>}

            <button className="pro-go dark" disabled={!app || !sender || ours || !file || busy} onClick={send}>
              {busy ? t('يُرسَل…') : t('أرسل للتحقّق')}
            </button>
          </>
        )}
      </div>
    </>
  );
}
