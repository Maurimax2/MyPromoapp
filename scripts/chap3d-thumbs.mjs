// The Atlas cards' pictures: each chapter's cell cut out of its subject's
// chap.webp (4 across, 400×340) into public/anatomy/chap3d/<subject>-<place>.webp.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { chapters3D } from '../lib/anatomy/chapters3d.js';

const OUT = 'public/anatomy/chap3d';
mkdirSync(OUT, { recursive: true });
for (const { subject, rows } of [...chapters3D('pcem2', 's1'), ...chapters3D('pcem1', 's1')]) {
  for (const [place] of rows) {
    await sharp(`public/anatomie3d/${subject}/chap.webp`)
      .extract({ left: (place % 4) * 400, top: Math.floor(place / 4) * 340, width: 400, height: 340 })
      .webp({ quality: 84 }).toFile(`${OUT}/${subject}-${place}.webp`);
  }
}
