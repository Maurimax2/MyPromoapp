'use client';

// A Pro feature opened without Pro: what it is, and the way to /pro.
// «اشترك» opens /pro in the phone's browser (owner, 2026-12-03), the same as
// the lock under a quiz's Justification.

import Icon from './Icon';
import BackButton from './BackButton';
import { useT } from './Lang';

export default function ProLock({ title, what, back = '/study', fr = false }) {
  const t = useT();
  return (
    <>
      <header className="head">
        <div className="head-row">
          <BackButton fallback={back} />
          <div className="grow"><div className="head-t">{fr ? <span dir="ltr">{title}</span> : title}</div></div>
        </div>
      </header>
      <div className="scroll">
        <div className="card pro-lock" style={{ margin: 14 }}>
          <span className="pro-big"><Icon name="lock" size={30} /></span>
          <span className="pro-badge">PRO</span>
          <h3>{t('يتطلّب MyPromo Pro')}</h3>
          {what && <p>{t(what)}</p>}
          <a href="/pro" target="_blank" rel="noopener">{t('اشترك')} <Icon name="external" size={16} /></a>
        </div>
      </div>
    </>
  );
}
