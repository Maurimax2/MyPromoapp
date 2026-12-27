// الرئيسية while the promo is being read.
//
// Drawn in the shape the screen arrives in — the bar, the days left, the large
// card, the next lectures, then the feed — so little moves when it lands.

import { SkPost } from '@/components/Skeleton';

export default function Loading() {
  return (
    <div className="scroll flow h-flow">
      <header className="ho">
        <div className="ho-bar"><b dir="ltr">MyPromo</b></div>
        <div className="ho-now"><div className="sk" style={{ width: '64%', height: 28, borderRadius: 10 }} /></div>
        <div className="sk" style={{ height: 264, borderRadius: 22 }} />
        <div className="sk" style={{ height: 96, borderRadius: 18, marginTop: 10 }} />
        <div className="sk sk-line" style={{ width: 140, marginTop: 20 }} />
        <div className="sk" style={{ height: 44, borderRadius: 12, marginTop: 10 }} />
        <div className="sk" style={{ height: 44, borderRadius: 12, margin: '8px 0 18px' }} />
      </header>

      <div className="sk" style={{ height: 52, borderRadius: 18 }} />
      <SkPost />
      <SkPost />
    </div>
  );
}
