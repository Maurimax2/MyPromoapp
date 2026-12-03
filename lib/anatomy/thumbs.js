import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { regionArt } from '@/lib/subjectArt';

// The pictures of the lessons, rendered from the lessons themselves
// (scripts/lesson-thumbs.mjs). A lesson without one wears its region's art.
let thumbs = null;
export const thumbOf = (l) => {
  if (!thumbs) {
    try { thumbs = new Set(readdirSync(join(process.cwd(), 'public/anatomy/thumbs'))); } catch { thumbs = new Set(); }
  }
  return thumbs.has(`${l.id}.webp`) ? `/anatomy/thumbs/${l.id}.webp` : regionArt({ id: l.region || l.id, title: l.title });
};
