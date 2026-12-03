// An OpenSeadragon tile source that reads a whole-slide image straight out of
// its DICOM files on the Imaging Data Commons' public bucket.
//
// A level of the pyramid is one file: a header, the basic offset table (one
// uint32 per tile, from the first tile), then the tiles, each a JPEG behind an
// 8-byte item header. lib/histo/slides.json says where the table and the
// tiles start; the table is fetched once per level, the first time that level
// is wanted, then every tile is one HTTP range. The bucket answers ranges to
// any page (it allows the Range header and exposes Content-Range), and no
// server of ours is asked anything.
//
// The pyramid's levels are not powers of two (×1, ×4, ×16…), so the source
// gives OpenSeadragon each level's own scale and tile grid.

export function dicomSource(OSD, slide) {
  const L = slide.levels;                 // smallest first, as OpenSeadragon counts
  const full = L[L.length - 1];
  const tables = new Map();

  function table(level) {
    if (!tables.has(level)) {
      const lv = L[level];
      const [at, len] = lv.bot;
      const p = fetch(`${slide.base}${lv.i}.dcm`, { headers: { Range: `bytes=${at}-${at + len - 1}` } })
        .then((r) => {
          if (r.status !== 206 && r.status !== 200) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        // Little-endian, like every phone.
        .then((b) => new Uint32Array(b.byteLength === len ? b : b.slice(at, at + len)));
      p.catch(() => tables.delete(level));
      tables.set(level, p);
    }
    return tables.get(level);
  }

  class Source extends OSD.TileSource {
    constructor() {
      super({ width: full.w, height: full.h, tileSize: full.tw, tileOverlap: 0, minLevel: 0, maxLevel: L.length - 1, ready: true });
    }
    getLevelScale(level) { return L[level].w / full.w; }
    getTileWidth(level) { return L[level].tw; }
    getTileHeight(level) { return L[level].th; }
    getNumTiles(level) { const lv = L[level]; return new OSD.Point(Math.ceil(lv.w / lv.tw), Math.ceil(lv.h / lv.th)); }
    // Not an address: a name for the tile, which the cache keys on.
    getTileUrl(level, x, y) { return `dicom:${slide.gtex}/${level}/${x}/${y}`; }
    hasTransparency() { return false; }
    downloadTileStart(job) {
      const [level, x, y] = job.src.split('/').slice(1).map(Number);
      const lv = L[level];
      const nx = Math.ceil(lv.w / lv.tw);
      const i = y * nx + x;
      const ctl = new AbortController();
      job.userData.ctl = ctl;
      table(level)
        .then((t) => {
          const from = lv.first + t[i] + 8;
          // The last tile runs to the sequence delimiter at the end of the file.
          const to = (i + 1 < t.length ? lv.first + t[i + 1] : lv.size - 8) - 1;
          return fetch(`${slide.base}${lv.i}.dcm`, { headers: { Range: `bytes=${from}-${to}` }, signal: ctl.signal });
        })
        .then((r) => {
          if (r.status !== 206) throw new Error(`HTTP ${r.status}`);
          return r.blob();
        })
        .then((b) => job.finish(new Blob([b], { type: 'image/jpeg' }), null, 'rasterBlob'))
        .catch((e) => { if (!ctl.signal.aborted) job.fail(`[dicom] ${e?.message || e}`, null); });
    }
    downloadTileAbort(job) { job.userData.ctl?.abort(); }
  }
  return new Source();
}
