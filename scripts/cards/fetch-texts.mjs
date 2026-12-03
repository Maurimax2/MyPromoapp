// Fetches the lectures of some subjects from Drive (shared by link, read
// only) and extracts their text, page by page, for writing cards.
//
//   node scripts/cards/fetch-texts.mjs <module-id> [<module-id> …]
//
// Writes ../papers/cards/<fid>.pdf and <fid>.txt (pages split by form feeds)
// and prints, per lecture, how much text it holds: a scan holds almost none.
// Reads the database for the list only; writes nothing to it.

import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(readFileSync(new URL('../../.env.local', import.meta.url), 'utf8')
  .split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const OUT = new URL('../../../papers/cards/', import.meta.url);
mkdirSync(OUT, { recursive: true });

async function download(fid, dest) {
  let r = await fetch(`https://drive.google.com/uc?export=download&id=${fid}`, { redirect: 'follow' });
  let buf = Buffer.from(await r.arrayBuffer());
  if (buf.slice(0, 4).toString() !== '%PDF') {
    // A large file: Drive answers with a page asking to confirm.
    const html = buf.toString('utf8');
    const uuid = html.match(/name="uuid" value="([^"]+)"/)?.[1];
    const conf = html.match(/name="confirm" value="([^"]+)"/)?.[1] || 't';
    r = await fetch(`https://drive.usercontent.google.com/download?id=${fid}&export=download&confirm=${conf}${uuid ? `&uuid=${uuid}` : ''}`);
    buf = Buffer.from(await r.arrayBuffer());
  }
  if (buf.slice(0, 4).toString() !== '%PDF') throw new Error('not a PDF');
  writeFileSync(dest, buf);
}

for (const mod of process.argv.slice(2)) {
  const { data } = await db.from('documents').select('id, n, title, drive_id, bytes, section')
    .eq('module', mod).eq('where_shown', 'archive').eq('published', true).in('section', ['lecture', 'poly', 'polys']).order('position');
  console.log(`# ${mod}: ${data.length} lectures`);
  for (const d of data) {
    if (!d.drive_id || (d.bytes || 0) > 40e6) { console.log(`skip\t${d.drive_id}\t${d.title} (${Math.round((d.bytes || 0) / 1e6)} MB)`); continue; }
    const pdf = new URL(`${d.drive_id}.pdf`, OUT), txt = new URL(`${d.drive_id}.txt`, OUT);
    try {
      if (!existsSync(pdf)) await download(d.drive_id, pdf);
      if (!existsSync(txt)) execFileSync('pdftotext', ['-enc', 'UTF-8', pdf.pathname.replace(/^\/([A-Z]:)/, '$1'), txt.pathname.replace(/^\/([A-Z]:)/, '$1')]);
      const text = readFileSync(txt, 'utf8');
      const pages = text.split('\f').length;
      const chars = text.replace(/\s+/g, '').length;
      console.log(`${chars > pages * 400 ? 'text' : 'scan'}\t${d.drive_id}\t${pages}p\t${chars}c\t${d.n ?? '-'}\t${d.title}`);
    } catch (e) {
      console.log(`fail\t${d.drive_id}\t${d.title}: ${e.message}`);
    }
  }
}
