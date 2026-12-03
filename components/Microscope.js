'use client';

// The histology lab's microscope: real slides, pinched from the whole section
// down to the cells, each structure the lecture names in a column down the
// side with a line to where it is, and what the course says about it.
//
// The slides are read straight from the NCI Imaging Data Commons
// (lib/histo/dicom.js): a field the student looks at costs our servers
// nothing. OpenSeadragon draws them; it is loaded with this screen only.

import { useCallback, useEffect, useRef, useState } from 'react';
import BackButton from '@/components/BackButton';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { dicomSource } from '@/lib/histo/dicom';

// An objective is how much of the slide fits across the screen, in µm.
const OBJECTIVES = [[4, 3600], [10, 1400], [40, 360]];
const objectiveOf = (um) => OBJECTIVES.reduce((best, o) => (Math.abs(Math.log(o[1] / um)) < Math.abs(Math.log(best[1] / um)) ? o : best))[0];

export default function Microscope({ title, back, slides, first = null, credit }) {
  const t = useT();
  const [at, setAt] = useState(() => Math.max(0, slides.findIndex((s) => s.id === first)));
  const slide = slides[at];
  const [sel, setSel] = useState(0);
  const [namesOn, setNamesOn] = useState(true);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const [obj, setObj] = useState(10);

  const stage = useRef(null);
  const host = useRef(null);
  const lines = useRef(null);
  const column = useRef(null);
  const sheet = useRef(null);
  const scale = useRef(null);
  const viewer = useRef(null);
  const osd = useRef(null);
  const field = useRef(null);
  const shownObj = useRef(10);
  const live = useRef({ slide, sel, namesOn });
  live.current = { slide, sel, namesOn };

  // Where the sheet starts: the names point only into what is not under it.
  const floor = useCallback(() => {
    const s = stage.current?.getBoundingClientRect();
    const sh = sheet.current?.getBoundingClientRect();
    if (!s) return 0;
    return (sh && sh.height ? sh.top : s.bottom - 8) - s.top - 8;
  }, []);

  // A field of `width` slide pixels centred on (cx, cy), in the part of the
  // stage the sheet leaves free.
  const show = useCallback((cx, cy, width, now = false) => {
    const v = viewer.current;
    if (!v || !v.world.getItemAt(0)) return;
    field.current = [cx, cy, width];
    const W = stage.current.clientWidth, H = stage.current.clientHeight, free = Math.max(80, floor());
    const s = width / W;
    v.viewport.fitBounds(v.viewport.imageToViewportRectangle(cx - (W * s) / 2, cy - (free * s) / 2, W * s, H * s), now);
  }, [floor]);

  // The lines and the scale bar follow the slide, frame by frame, outside React.
  const draw = useCallback(() => {
    const v = viewer.current, svg = lines.current, st = stage.current;
    if (!v || !st || !v.world.getItemAt(0)) return;
    const { slide: s, sel: chosen, namesOn: on } = live.current;
    const sr = st.getBoundingClientRect();
    const low = Math.min(sr.height - 6, floor());
    const rtl = getComputedStyle(st).direction === 'rtl';
    let out = '';
    const pills = column.current ? [...column.current.children] : [];
    s.names.forEach((nm, i) => {
      const p = v.viewport.imageToViewerElementCoordinates(new osd.current.Point(nm.p[0], nm.p[1]));
      const ok = p.x > 6 && p.y > 6 && p.x < sr.width - 6 && p.y < low;
      pills[i]?.toggleAttribute('data-off', !ok);
      if (!on || !ok || !pills[i]) return;
      const r = pills[i].getBoundingClientRect();
      const x0 = (rtl ? r.left : r.right) - sr.left, y0 = r.top - sr.top + r.height / 2;
      // A dark line under a light one, so it reads on any stain.
      const hot = i === chosen ? ' on' : '';
      const seg = `x1="${x0}" y1="${y0}" x2="${p.x}" y2="${p.y}"`;
      out += `<line ${seg} class="u${hot}"/><line ${seg} class="t${hot}"/><circle cx="${p.x}" cy="${p.y}" r="${i === chosen ? 6 : 4.5}" class="${hot.trim()}"/>`;
    });
    if (svg) svg.innerHTML = out;
    // The scale bar and the objective the field now matches.
    const zoom = v.viewport.viewportToImageZoom(v.viewport.getZoom(true));
    const umPerPx = s.src.um / zoom;
    const L = [10, 20, 50, 100, 200, 500, 1000, 2000].find((l) => l / umPerPx >= 56) || 2000;
    if (scale.current) {
      scale.current.querySelector('i').style.width = `${L / umPerPx}px`;
      scale.current.querySelector('span').textContent = L >= 1000 ? `${L / 1000} mm` : `${L} µm`;
      scale.current.style.top = `${Math.max(40, low - 32)}px`;
    }
    const o = objectiveOf(umPerPx * sr.width);
    if (o !== shownObj.current) { shownObj.current = o; setObj(o); }
  }, [floor]);

  // The viewer, once.
  useEffect(() => {
    let gone = false;
    let raf = 0;
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    import('openseadragon').then(({ default: OSD }) => {
      if (gone) return;
      osd.current = OSD;
      const v = OSD({
        element: host.current,
        showNavigationControl: false,
        visibilityRatio: 0.4,
        minZoomImageRatio: 0.5,
        maxZoomPixelRatio: 2.2,
        animationTime: 0.8,
        springStiffness: 8,
        imageLoaderLimit: 6,
        preserveImageSizeOnResize: true,
        drawer: 'canvas',
        gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true },
        gestureSettingsTouch: { pinchRotate: false },
      });
      viewer.current = v;
      v.addHandler('animation', later);
      v.addHandler('update-viewport', later);
      v.addHandler('resize', () => { if (field.current) setTimeout(() => show(...field.current, true), 0); });
      v.addHandler('open', () => setTimeout(() => {
        const s = live.current.slide;
        show(...s.start, true);
        const item = v.world.getItemAt(0);
        const done = () => setBusy(false);
        if (item.getFullyLoaded()) done(); else item.addOnceHandler('fully-loaded-change', done);
        setTimeout(done, 8000);
        later();
      }, 0));
      v.addHandler('open-failed', () => { setFailed(true); setBusy(false); });
      let misses = 0;
      v.addHandler('tile-load-failed', () => { misses += 1; if (misses > 6) { setFailed(true); setBusy(false); } });
      v.open(dicomSource(OSD, live.current.slide.src));
    });
    return () => { gone = true; cancelAnimationFrame(raf); viewer.current?.destroy(); viewer.current = null; };
  }, [draw, show]);

  // Another slide.
  const open = (i) => {
    if (i === at) return;
    setAt(i); setSel(0); setBusy(true); setFailed(false);
    const v = viewer.current, OSD = osd.current;
    if (v && OSD) v.open(dicomSource(OSD, slides[i].src));
  };
  const retry = () => {
    setFailed(false); setBusy(true);
    const v = viewer.current, OSD = osd.current;
    if (v && OSD) v.open(dicomSource(OSD, slide.src));
  };

  // Choosing a name brings its place into the free part of the screen.
  const choose = (i) => {
    setSel(i);
    const v = viewer.current;
    if (!v) return;
    const b = v.viewport.viewportToImageRectangle(v.viewport.getBounds());
    const width = Math.min(b.width, (OBJECTIVES[1][1] / slide.src.um));
    requestAnimationFrame(() => show(slide.names[i].p[0], slide.names[i].p[1], width));
  };

  // The next objective, keeping the middle of the field where it is.
  const lens = () => {
    const v = viewer.current;
    if (!v) return;
    const i = OBJECTIVES.findIndex((o) => o[0] === obj);
    const [, um] = OBJECTIVES[(i + 1) % OBJECTIVES.length];
    const b = v.viewport.viewportToImageRectangle(v.viewport.getBounds());
    const k = b.width / stage.current.clientWidth;
    show(b.x + b.width / 2, b.y + (floor() * k) / 2, um / slide.src.um);
  };

  useEffect(() => { requestAnimationFrame(draw); }, [sel, namesOn, at, draw]);

  const name = namesOn && sel != null ? slide.names[sel] : null;

  return (
    <div className="hs">
      <header className="m3d-top">
        <BackButton fallback={back} className="m3d-back" />
        <div className="grow">
          {/* The lecture and the slide name material: French in both interfaces. */}
          <b dir="ltr">{title}</b>
          <s dir="ltr">{slide.subtitle}</s>
        </div>
      </header>

      {slides.length > 1 && (
        <div className="bd-regions hs-slides" role="tablist" aria-label={t('الشرائح')}>
          {slides.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === at} data-on={i === at} onClick={() => open(i)} dir="ltr">{s.title}</button>
          ))}
        </div>
      )}

      <div className="hs-stage" ref={stage}>
        <div className="hs-osd" ref={host} />
        <svg className="hs-lines" ref={lines} aria-hidden="true" />
        {namesOn && (
          <div className="hs-names" ref={column}>
            {slide.names.map((nm, i) => (
              <button key={nm.n} data-on={i === sel} onClick={() => choose(i)} dir="ltr">{nm.n}</button>
            ))}
          </div>
        )}
        <div className="hs-scale" ref={scale} dir="ltr"><i /><span /></div>
        {busy && !failed && <div className="bd-busy"><i />{t('جارٍ تحميل الشريحة…')}</div>}
        {failed && (
          <div className="bd-error" role="alert">
            {t('تعذّر تحميل الشريحة')}
            <button onClick={retry}>{t('أعد المحاولة')}</button>
          </div>
        )}
      </div>

      {name && (
        <section className="hs-sheet" ref={sheet}>
          <div className="hs-sheet-h">
            <span className="hs-dot" />
            <b dir="ltr">{name.n}</b>
            <button onClick={() => setSel(null)} aria-label={t('إغلاق')}><Icon name="x" size={16} /></button>
          </div>
          {name.d.length > 0 && (
            <div className="hs-facts" dir="ltr">
              {name.d.map(([k, v]) => <p key={k}><b>{k}</b> — {v}</p>)}
            </div>
          )}
        </section>
      )}

      <div className="bd-foot">
        <nav className="bd-dock" aria-label={t('أدوات المجهر')}>
          <button onClick={lens}>
            <Icon name="micro" size={22} /><s>{t('العدسة')} <span dir="ltr">×{obj}</span></s>
          </button>
          <button onClick={() => setNamesOn((x) => !x)} data-on={namesOn}>
            <Icon name="list" size={22} /><s>{t('الأسماء')}</s>
          </button>
          <button onClick={() => { setSel(0); show(...slide.start); }}>
            <Icon name="again" size={22} /><s>{t('إعادة')}</s>
          </button>
        </nav>
        <p className="bd-credit" dir="ltr">{credit}</p>
      </div>
    </div>
  );
}
