// A subject's card (owner, 2026-12-03: the Pro page's style, and no 3D renders):
// a pale wash of the subject's colour, its name, its drawn object
// (public/subjects, made by scripts/subject-art.mjs), and — when we know it —
// how far this student is through it.

import Link from '@/components/Link';
import { glyphOf } from '@/lib/subjectArt';

/**
 * @param {object} p
 * @param {{ id: string, name: string }} p.subject
 * @param {string} p.href
 * @param {string} [p.tag]      a line over the name, e.g. «PCEM2 · S1»
 * @param {number} [p.done]     chapters covered, when the planner knows
 * @param {number} [p.of]
 * @param {'wide'} [p.size]
 */
export default function SubjectBanner({ subject, href, tag, done = 0, of = 0, size }) {
  const g = glyphOf(subject.name);
  // A long name, or one long word, shrinks rather than being cut.
  const name = String(subject.name || '');
  const long = name.length > 26 || name.split(/[\s-]+/).some((w) => w.length > 11);
  return (
    <Link href={href} className={`sban${size ? ` sban-${size}` : ''}`} style={{ '--a': g.a, '--b': g.b }}>
      <span className="sban-txt">
        {tag && <span className="sban-tag" dir="ltr">{tag}</span>}
        <b dir="ltr" data-long={long || undefined}>{name}</b>
        {of > 0 && (
          <span className="sban-foot">
            <span className="sban-n" dir="ltr">{done}<em>/{of}</em></span>
            <span className="sban-track"><i style={{ width: `${Math.round((done / of) * 100)}%` }} /></span>
          </span>
        )}
      </span>
      <img src={`/subjects/${g.glyph}.svg`} alt="" loading="lazy" />
    </Link>
  );
}

/** A subject's object on its colour, as a square tile. */
export function SubjectTile({ name, size = 46, radius, className = '' }) {
  const g = glyphOf(name);
  return (
    <span className={`stile ${className}`}
          style={{ '--a': g.a, '--b': g.b, width: size, height: size, borderRadius: radius }}
          aria-hidden="true">
      <img src={`/subjects/${g.glyph}.svg`} alt="" loading="lazy" />
    </span>
  );
}
