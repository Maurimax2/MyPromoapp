'use client';

// One receipt at a time, full width: staff check the number it came from,
// the number it was sent to, the amount and the date, then open Pro for the months it paid for or refuse with a reason
// the student is shown.

import { useState } from 'react';
import { useSureRefresh } from '@/lib/useSureRefresh';
import { spacedPhone } from '@/lib/payPhone';
import Icon from '@/components/Icon';

const METHOD = { bankily: 'Bankily', masrvi: 'Masrvi', sedad: 'Sedad' };
const day = (iso) => new Date(iso).toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const since = (iso) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return `منذ ${m} دقيقة`;
  const h = Math.round(m / 60);
  return h < 24 ? `منذ ${h} ساعة` : day(iso);
};

const monthsAr = (n) => (n === 1 ? 'شهر' : n === 2 ? 'شهرين' : `${n} أشهر`);

function Request({ r, number, onDone }) {
  const [busy, setBusy] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);

  const act = async (action) => {
    setBusy(true); setError(null);
    const res = await fetch('/api/admin/pro', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: r.id, action, reason }),
    }).catch(() => null);
    const out = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { setError(out?.error || 'تعذّر الحفظ'); return; }
    onDone(r.id);
  };

  return (
    <div className="admin-card apro-req">
      <div className="apro-who">
        <div className="grow">
          <b dir="auto">{r.who.name}</b>{r.who.promo && <span className="apro-promo">{r.who.promo.toUpperCase()}</span>}
          <div className="apro-sub"><span dir="ltr">{METHOD[r.method]}</span> · {since(r.created_at)}</div>
        </div>
        <span className="apro-pill">جديد</span>
      </div>
      <div className="apro-from"><span>دفع من الرقم</span><b dir="ltr">{spacedPhone(r.sender)}</b></div>
      <div className="apro-check">تحقّق: إلى <b dir="ltr">{number}</b> · <b dir="ltr">{r.price} MRU</b> · {monthsAr(r.months || 1)}</div>
      {r.url ? (
        r.pdf
          ? <a className="apro-pdf" href={r.url} target="_blank" rel="noreferrer"><Icon name="file" size={20} /> افتح الإيصال (PDF)</a>
          : <a href={r.url} target="_blank" rel="noreferrer"><img className="apro-img" src={r.url} alt="الإيصال" /></a>
      ) : <div className="admin-err">تعذّر فتح الإيصال</div>}
      {refusing ? (
        <div className="apro-refuse">
          <input className="admin-input" value={reason} onChange={(e) => setReason(e.target.value)}
            placeholder="السبب، يراه الطالب (مثلًا: المبلغ ناقص)" maxLength={200} dir="auto" />
          <div className="apro-two">
            <button className="apro-no" disabled={busy} onClick={() => act('refuse')}>أرسل الرفض</button>
            <button className="apro-ghost" disabled={busy} onClick={() => setRefusing(false)}>تراجع</button>
          </div>
        </div>
      ) : (
        <div className="apro-two">
          <button className="apro-ok" disabled={busy} onClick={() => act('approve')}>افتح Pro {r.months > 1 ? `لمدة ${monthsAr(r.months)}` : 'لشهر'}</button>
          <button className="apro-no" disabled={busy} onClick={() => setRefusing(true)}>رفض</button>
        </div>
      )}
      {error && <div className="admin-err">{error}</div>}
    </div>
  );
}

export default function ProQueue({ queue: sent, active, recent, number }) {
  // Answered here: gone at once, whatever the refresh does.
  const refresh = useSureRefresh(sent);
  const [done, setDone] = useState([]);
  const queue = sent.filter((r) => !done.includes(r.id));
  const onDone = (id) => { setDone((d) => [...d, id]); refresh(); };
  return (
    <div className="admin-body">
      <div className="admin-card-t">{queue.length ? `${queue.length} بانتظار التحقّق` : 'لا إيصال بانتظار التحقّق'}</div>
      {queue.map((r) => <Request key={r.id} r={r} number={number} onDone={onDone} />)}

      <div className="admin-card-t" style={{ marginTop: 10 }}>مشتركون الآن · {active.length}</div>
      <div className="admin-card apro-list">
        {active.length === 0 && <div className="admin-card-b">لا أحد بعد.</div>}
        {active.map((a) => (
          <div key={a.user_id} className="apro-row">
            <b dir="auto" className="grow">{a.who.name}</b>
            {a.who.promo && <span className="apro-promo">{a.who.promo.toUpperCase()}</span>}
            <span className="apro-sub">حتى {day(a.until)}</span>
          </div>
        ))}
      </div>

      {recent.length > 0 && (
        <>
          <div className="admin-card-t" style={{ marginTop: 10 }}>آخر ما عولج</div>
          <div className="admin-card apro-list">
            {recent.map((r) => (
              <div key={r.id} className="apro-row">
                <b dir="auto" className="grow">{r.who.name}</b>
                <span className="apro-sub" dir="ltr">{spacedPhone(r.sender)}</span>
                <span className={r.status === 'approved' ? 'apro-yes' : 'apro-nope'}>{r.status === 'approved' ? `فُتح ${monthsAr(r.months || 1)}` : 'رُفض'}</span>
                <span className="apro-sub">{r.decided_at ? since(r.decided_at) : ''}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
