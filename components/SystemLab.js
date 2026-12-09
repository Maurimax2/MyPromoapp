'use client';

// A system of histologie spéciale as a lab (the owner, 2026-11-28: «it needs
// to be interactive»): the organ in 3D, and every structure a door to the
// level under it — the kidney, a nephron, a corpuscle, the filtration
// barrier — the way turning the objective goes from the section to the
// cells. Touching a structure names it and gives the course's own words;
// a mechanism is played step by step in the scene of its level, each step
// one sentence of the course. «اختبار» asks where a structure is.
//
// The 3D is lib/histo/lab3d.js and the scenes lib/histo/scenes/<system>.js,
// loaded with this screen only.
//
// It is laid out sideways (the owner, 2026-11-29: «way more space»): the
// levels along the top, the actions in a column under the thumb, the text in
// a panel beside the model — never over it. Held upright, it asks to be
// turned, and «تابع عموديًا» stacks the same pieces instead.

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BackButton from '@/components/BackButton';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { useLabGate } from '@/components/LabGate';
import * as URINAIRE from '@/lib/histo/systems/urinaire';
import * as DIGESTIF from '@/lib/histo/systems/digestif';
import * as RESPIRATOIRE from '@/lib/histo/systems/respiratoire';
import * as GLANDES from '@/lib/histo/systems/glandes';
import * as PEAU from '@/lib/histo/systems/peau';
import * as LYMPHOIDE from '@/lib/histo/systems/lymphoide';
import * as ENDOCRINE from '@/lib/histo/systems/endocrine';
import * as EPITHELIAL from '@/lib/histo/systems/epithelial';
import * as CONJONCTIF from '@/lib/histo/systems/conjonctif';
import * as OSSEUX from '@/lib/histo/systems/osseux';
import * as SANG from '@/lib/histo/systems/sang';
import * as MUSCULAIRE from '@/lib/histo/systems/musculaire';
import * as NERVEUX from '@/lib/histo/systems/nerveux';

const SYSTEMS = {
  urinaire: { data: URINAIRE, scenes: () => import('@/lib/histo/scenes/urinaire') },
  digestif: { data: DIGESTIF, scenes: () => import('@/lib/histo/scenes/digestif') },
  respiratoire: { data: RESPIRATOIRE, scenes: () => import('@/lib/histo/scenes/respiratoire') },
  glandes: { data: GLANDES, scenes: () => import('@/lib/histo/scenes/glandes') },
  peau: { data: PEAU, scenes: () => import('@/lib/histo/scenes/peau') },
  lymphoide: { data: LYMPHOIDE, scenes: () => import('@/lib/histo/scenes/lymphoide') },
  endocrine: { data: ENDOCRINE, scenes: () => import('@/lib/histo/scenes/endocrine') },
  epithelial: { data: EPITHELIAL, scenes: () => import('@/lib/histo/scenes/epithelial') },
  conjonctif: { data: CONJONCTIF, scenes: () => import('@/lib/histo/scenes/conjonctif') },
  osseux: { data: OSSEUX, scenes: () => import('@/lib/histo/scenes/osseux') },
  sang: { data: SANG, scenes: () => import('@/lib/histo/scenes/sang') },
  musculaire: { data: MUSCULAIRE, scenes: () => import('@/lib/histo/scenes/musculaire') },
  nerveux: { data: NERVEUX, scenes: () => import('@/lib/histo/scenes/nerveux') },
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// A mechanism's sentence is written out as it plays, at a pace that can be
// read along with; once written it stays this long before the next step.
const TYPE_MS = 38;
const HOLD_MS = 2600;

export default function SystemLab({ system, title, back, credit }) {
  const t = useT();
  const gate = useLabGate();                        // asks for Pro; null when the lab is open
  const sys = SYSTEMS[system];
  const { LEVELS, PARTS, MECHANISMS, INTRO, SOURCE } = sys.data;

  const [level, setLevel] = useState(LEVELS[0].id);
  const [sel, setSel] = useState(null);
  const [panel, setPanel] = useState(null);         // null | 'parts' | 'mechs'
  // Names are up from the start, each with its line: the model reads like a plate.
  const [names, setNames] = useState(true);
  const [mech, setMech] = useState(null);           // { id, step }
  const [playing, setPlaying] = useState(false);
  const [typed, setTyped] = useState(0);
  const [slider, setSlider] = useState(0);
  const [quiz, setQuiz] = useState(null);           // { ask, right, of, said }
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fading, setFading] = useState(false);
  const [legend, setLegend] = useState(null);
  // A level drawn in several versions (the wall: œsophage, estomac…): which one.
  const [variants, setVariants] = useState({});
  // Held upright, and whether the student chose to stay that way.
  const [upright, setUpright] = useState(false);
  const [stayUpright, setStayUpright] = useState(false);

  const stage = useRef(null);
  const labelsHost = useRef(null);
  const track = useRef(null);
  const lab = useRef(null);
  const scenes = useRef(null);
  const live = useRef({});
  live.current = { level, quiz, mech, variants, gate };

  const lv = LEVELS.find((l) => l.id === level);
  const variantOf = (id, vs = variants) => vs[id] || LEVELS.find((l) => l.id === id)?.variants?.[0]?.id || null;
  const variant = variantOf(level);
  const partsHere = useMemo(() => Object.entries(PARTS).filter(([, p]) => p.level === level && (!p.only || p.only.includes(variant))), [PARTS, level, variant]);
  const mechsHere = MECHANISMS.filter((m) => m.level === level);
  const M = mech ? MECHANISMS.find((m) => m.id === mech.id) : null;
  const step = M ? M.steps[mech.step] : null;
  const part = sel ? PARTS[sel] : null;

  // ---------- the stage ----------
  const onPick = useCallback((id) => {
    const { quiz: q, gate: closed } = live.current;
    if (closed) { if (id) closed(); return; }
    if (q && !q.said) {
      if (!id) return;
      const ok = id === q.ask;
      setQuiz({ ...q, said: ok ? 'ok' : 'no', got: id, right: q.right + (ok ? 1 : 0), of: q.of + 1 });
      lab.current?.select(q.ask, { fly: false });
      setSel(null);
      return;
    }
    setSel(id);
    if (id) setPanel(null);
  }, []);

  useEffect(() => {
    let lb = null;
    let gone = false;
    (async () => {
      try {
        const [{ createLab }, sc] = await Promise.all([import('@/lib/histo/lab3d'), sys.scenes()]);
        if (gone) return;
        scenes.current = sc.SCENES;
        lb = createLab(stage.current, { onPick: (id) => live.current.onPick?.(id) });
        lab.current = lb;
        lb.load(sc.SCENES[LEVELS[0].id]);
        if (LEVELS[0].variants) lb.param('variant', LEVELS[0].variants[0].id);
        setReady(true);
      } catch (e) {
        console.error(e);
        setFailed(true);
      }
    })();
    return () => { gone = true; lb?.dispose(); lab.current = null; };
  }, [sys, LEVELS]);
  live.current.onPick = onPick;

  // The chosen part glows, and its name is lit.
  useEffect(() => { lab.current?.select(sel); }, [sel, ready]);
  useEffect(() => { lab.current?.showLabels(names ? labelsHost.current : null, Object.fromEntries(partsHere.map(([id, p]) => [id, p.n]))); }, [names, ready, level, partsHere]);

  // Which way the phone is held. Asked again at every opening: staying upright lasts
  // only until the student leaves (owner, 2026-12-03).
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const on = () => setUpright(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // The level being looked at stays in view in the track along the top.
  useEffect(() => {
    track.current?.querySelector('[data-on="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [level, upright]);

  // ---------- going from level to level ----------
  const pickVariant = useCallback((v, lvl) => {
    const at = lvl || live.current.level;
    setVariants((x) => ({ ...x, [at]: v }));
    lab.current?.param('variant', v);
    setSel(null);
  }, []);

  const go = useCallback(async (to, { diveFrom = null, variant: want = null } = {}) => {
    const lb = lab.current;
    if (!lb || !scenes.current) return;
    if (to === live.current.level) { if (want) pickVariant(want, to); return; }
    setSel(null); setPanel(null); setMech(null); setPlaying(false); setQuiz(null); setLegend(null);
    if (diveFrom) await lb.dive(diveFrom);
    setFading(true);
    await new Promise((r) => setTimeout(r, 180));
    lb.load(scenes.current[to], { arrive: !!diveFrom });
    const vs = LEVELS.find((l) => l.id === to)?.variants;
    if (vs) {
      const v = want || live.current.variants[to] || vs[0].id;
      setVariants((x) => ({ ...x, [to]: v }));
      lb.param('variant', v);
    }
    setLevel(to);
    requestAnimationFrame(() => setFading(false));
  }, [LEVELS, pickVariant]);

  // ---------- mechanisms ----------
  const startMech = async (id) => {
    const m = MECHANISMS.find((x) => x.id === id);
    await go(m.level, { variant: m.variant || null });
    setPanel(null); setSel(null); setQuiz(null);
    setMech({ id, step: 0 });
    setPlaying(true);
    if (m.slider) {
      const v = m.slider.start ?? (m.slider.name === 'adh' ? 1 : 0);
      setSlider(v);
      lab.current?.param(m.slider.name, v);
    }
  };
  useEffect(() => {
    const lb = lab.current;
    if (!lb) return;
    if (!mech) { lb.mech(null, null); lb.labelsOnly(null); lb.select(sel); setLegend(lb.legend(null, null)); return; }
    // A step may be about another segment of the same level.
    if (step.variant && step.variant !== variantOf(live.current.level, live.current.variants)) pickVariant(step.variant);
    lb.mech(mech.id, step.show);
    // The step's structure is named with its line, the rest fades back.
    lb.labelsOnly([step.part]);
    lb.select(step.part, { fly: true, center: true, see: 0.35 });
    // A step that says empty or full moves the slider with the scene.
    if (step.show === 'vide' || step.show === 'plein') setSlider(step.show === 'plein' ? 1 : 0);
    setLegend(lb.legend(mech.id, step.show));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mech, ready]);
  // Each step starts unwritten; while playing it is written out, held, and the
  // next one begins on its own. Paused, the whole sentence is shown.
  useEffect(() => { setTyped(0); }, [mech?.id, mech?.step]);
  useEffect(() => {
    if (!playing || !M || !step) return undefined;
    if (typed < step.t.length) {
      const h = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
      return () => clearTimeout(h);
    }
    if (mech.step >= M.steps.length - 1) { setPlaying(false); return undefined; }
    const h = setTimeout(() => setMech((x) => (x ? { ...x, step: x.step + 1 } : x)), HOLD_MS);
    return () => clearTimeout(h);
  }, [playing, typed, mech, M, step]);
  const stepTo = (k) => { setMech((x) => ({ ...x, step: Math.max(0, Math.min(M.steps.length - 1, k)) })); };
  const restart = () => { setMech((x) => ({ ...x, step: 0 })); setTyped(0); setPlaying(true); };
  const moveSlider = (v) => {
    setSlider(v);
    lab.current?.param(M.slider.name, v);
  };
  const closeMech = () => { setMech(null); setPlaying(false); lab.current?.select(null); };

  // ---------- the quiz ----------
  const ask = (prev) => {
    const pool = partsHere.map(([id]) => id).filter((id) => id !== prev?.ask);
    const id = pool[Math.floor(Math.random() * pool.length)];
    lab.current?.select(null);
    setQuiz({ ask: id, right: prev?.right || 0, of: prev?.of || 0, said: null });
  };
  const startQuiz = () => {
    if (quiz) { setQuiz(null); setNames(true); lab.current?.select(null); return; }
    setMech(null); setPlaying(false); setSel(null); setPanel(null); setNames(false);
    ask(null);
  };

  const resetAll = () => {
    setSel(null); setMech(null); setPlaying(false); setQuiz(null); setPanel(null);
    lab.current?.reset();
  };

  const idx = LEVELS.findIndex((l) => l.id === level);

  // What the panel beside the model holds, if anything.
  const side = M && step ? 'mech' : panel || (part ? 'part' : null);
  const stepName = step && PARTS[step.part] ? PARTS[step.part].n : null;

  return (
    <div className="hl" data-upright={upright}>
      <header className="hl-top">
        <BackButton fallback={back} className="hl-back" />
        <b className="hl-title" dir="ltr">{title}</b>

        {/* The levels, from the organ to the barrier: the objective's turret. */}
        <nav className="hl-track" dir="ltr" role="tablist" aria-label={t('المستويات')} ref={track}>
          {LEVELS.map((l, i) => (
            <Fragment key={l.id}>
              {i > 0 && <i aria-hidden="true">›</i>}
              <button data-free role="tab" aria-selected={l.id === level} data-on={l.id === level} data-past={i < idx} onClick={() => go(l.id)}>
                {cap(l.title.replace(/^(Le |La |L')/, ''))}<em>{l.zoom}</em>
              </button>
            </Fragment>
          ))}
        </nav>

        {/* The same level in each segment the course compares. */}
        {lv.variants && (
          <div className="hl-seg" role="tablist" dir="ltr">
            {lv.variants.map((v) => (
              <button key={v.id} data-free role="tab" aria-selected={v.id === variant} data-on={v.id === variant} onClick={() => pickVariant(v.id)}>{v.title}</button>
            ))}
          </div>
        )}
      </header>

      <div className="hl-body">
        <nav className="hl-rail" aria-label={t('أدوات الـ Laboratoire')}>
          <button data-free onClick={() => setPanel((p) => (p === 'parts' ? null : 'parts'))} data-on={side === 'parts'}>
            <Icon name="list" size={21} /><s>{t('الأجزاء')}</s>
          </button>
          <button data-free className="main" onClick={() => setPanel((p) => (p === 'mechs' ? null : 'mechs'))} data-on={side === 'mechs' || side === 'mech'}>
            {/* French in both interfaces: in Arabic it was missed (owner, 2026-12-03). */}
            <Icon name="play" size={26} /><s dir="ltr">Mécanismes</s>
          </button>
          <button onClick={startQuiz} data-on={!!quiz}>
            <Icon name="quiz" size={21} /><s>{t('اختبار')}</s>
          </button>
          <button data-free className="small" onClick={resetAll} aria-label={t('إعادة')}>
            <Icon name="again" size={19} />
          </button>
        </nav>

        {/* A structure: its name, the course's words, and the way in. */}
        {side === 'part' && (
          <aside className="hl-side" key={sel}>
            <div className="hl-side-h">
              <i className="hl-dot" />
              <b dir="ltr">{part.n}</b>
              <button onClick={() => setSel(null)} aria-label={t('إغلاق')}><Icon name="x" size={16} /></button>
            </div>
            <div className="hl-scroll">
              <div className="hl-facts" dir="ltr">
                {[...part.d, ...(part.v?.[variant] || [])].map(([k, v]) => <p key={k}><b>{k}</b> — {v}</p>)}
              </div>
              <small className="hl-src" dir="ltr">{part.src || SOURCE}, p. {part.p}</small>
            </div>
            {part.dive && (
              <button className="hl-dive" onClick={() => go(part.dive, { diveFrom: sel, variant: part.variant || null })}>
                <Icon name="zoomIn" size={18} /> {t('ادخل إلى')} <span dir="ltr">{LEVELS.find((l) => l.id === part.dive).title}</span>
              </button>
            )}
          </aside>
        )}

        {/* A mechanism, one sentence of the course per step, written as it plays. */}
        {side === 'mech' && (
          <aside className="hl-side hl-mech">
            <div className="hl-kick" dir="ltr"><span>{M.title}</span><span>{mech.step + 1} / {M.steps.length}</span></div>
            <div className="hl-scroll">
              {stepName && <h3 className="hl-h" dir="ltr"><i className="hl-dot" />{stepName}</h3>}
              <p className="hl-step-t" dir="ltr" key={`${M.id}${mech.step}`}>
                {playing ? step.t.slice(0, typed) : step.t}
                {playing && typed < step.t.length && <i className="hl-caret" />}
              </p>
              {legend && legend.length > 0 && (
                <div className="hl-legend" dir="ltr">
                  {legend.map(([c, l]) => <span key={l}><i style={{ background: c }} />{l}</span>)}
                </div>
              )}
              {M.slider && (
                <label className="hl-slider" dir="ltr">
                  <span>{M.slider.from}</span>
                  <input type="range" min="0" max="1" step="0.01" value={slider} onChange={(e) => moveSlider(Number(e.target.value))} />
                  <span>{M.slider.to}</span>
                </label>
              )}
              <small className="hl-src" dir="ltr">{step.src || SOURCE}, p. {step.p}</small>
            </div>
            <div className="hl-steps" dir="ltr">
              {M.steps.map((_, k) => <button key={k} data-on={k === mech.step} data-done={k < mech.step} onClick={() => stepTo(k)} aria-label={t('الخطوة {n}', { n: k + 1 })} />)}
            </div>
            <div className="hl-ctrl">
              <button onClick={restart} aria-label={t('من البداية')}><Icon name="again" size={18} /></button>
              <button onClick={() => stepTo(mech.step - 1)} disabled={mech.step === 0} aria-label={t('السابق')}><Icon name="chevR" size={20} /></button>
              <button className="play" onClick={() => {
                if (mech.step >= M.steps.length - 1 && !playing) { setMech({ ...mech, step: 0 }); setPlaying(true); }
                else setPlaying((x) => !x);
              }}>
                <Icon name={playing ? 'pause' : 'play'} size={22} /><span className="hl-sr">{playing ? t('إيقاف') : t('تشغيل')}</span>
              </button>
              <button onClick={() => stepTo(mech.step + 1)} disabled={mech.step >= M.steps.length - 1} aria-label={t('التالي')}><Icon name="chev" size={20} /></button>
              <button onClick={closeMech} aria-label={t('إغلاق')}><Icon name="x" size={18} /></button>
            </div>
          </aside>
        )}

        {side === 'parts' && (
          <aside className="hl-side">
            <div className="hl-side-h"><b>{t('الأجزاء')}</b><button data-free onClick={() => setPanel(null)} aria-label={t('إغلاق')}><Icon name="x" size={16} /></button></div>
            <div className="hl-scroll">
              <div className="hl-chips" dir="ltr">
                {partsHere.map(([id, p]) => (
                  <button key={id} data-on={id === sel} onClick={() => { setSel(id); setPanel(null); }}>
                    {p.n}{p.dive && <Icon name="zoomIn" size={13} />}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {side === 'mechs' && (
          <aside className="hl-side">
            <div className="hl-side-h"><b dir="ltr">Mécanismes</b><button data-free onClick={() => setPanel(null)} aria-label={t('إغلاق')}><Icon name="x" size={16} /></button></div>
            <div className="hl-scroll">
              {idx === 0 && INTRO?.length > 0 && <div className="hl-intro" dir="ltr">{INTRO.map((x) => <p key={x}>{x}</p>)}</div>}
              <div className="hl-mlist">
                {[...mechsHere, ...MECHANISMS.filter((m) => m.level !== level)].map((m) => (
                  <button key={m.id} onClick={() => startMech(m.id)} data-here={m.level === level}>
                    <Icon name="play" size={16} />
                    <span dir="ltr"><b>{m.title}</b><s>{LEVELS.find((l) => l.id === m.level).title} {LEVELS.find((l) => l.id === m.level).zoom}</s></span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        <div className="hl-stage" ref={stage} data-fading={fading}>
          <div className="hl-labels" ref={labelsHost} />
          {!ready && !failed && <div className="hl-busy"><i />{t('جارٍ تحميل النموذج…')}</div>}
          {failed && <div className="hl-error" role="alert">{t('تعذّر تحميل النموذج')}</div>}

          {quiz && (
            <div className={`hl-quiz${quiz.said ? ` ${quiz.said}` : ''}`}>
              <span className="hl-quiz-n" dir="ltr">{quiz.right}/{quiz.of}</span>
              {!quiz.said && <p>{t('المسها على النموذج:')} <b dir="ltr">{PARTS[quiz.ask].n}</b></p>}
              {quiz.said === 'ok' && <p><Icon name="check" size={16} /> {t('صحيح')} — <b dir="ltr">{PARTS[quiz.ask].n}</b></p>}
              {quiz.said === 'no' && <p>{t('هذه هي')} <b dir="ltr">{PARTS[quiz.ask].n}</b>{quiz.got && PARTS[quiz.got] ? <> — {t('لمستَ')} <span dir="ltr">{PARTS[quiz.got].n}</span></> : null}</p>}
              {quiz.said && <button onClick={() => ask(quiz)}>{t('التالي')}</button>}
            </div>
          )}

          {!mech && legend && legend.length > 0 && (
            <div className="hl-legend hl-legend-stage" dir="ltr">
              {legend.map(([c, l]) => <span key={l}><i style={{ background: c }} />{l}</span>)}
            </div>
          )}
          <p className="hl-credit" dir="ltr">{credit}</p>
        </div>

        {/* Held upright: the lab is laid out sideways, so it asks to be turned. */}
        {upright && !stayUpright && (
          <div className="hl-turn" role="dialog" aria-label={t('أدِر هاتفك')}>
            <div className="hl-turn-ph" aria-hidden="true" />
            <b>{t('أدِر هاتفك')}</b>
            <p>{t('الـ Laboratoire مصمَّم بالعرض: مساحة أكبر للنموذج والنص معًا.')}</p>
            <button data-free onClick={() => setStayUpright(true)}>{t('تابع عموديًا')}</button>
          </div>
        )}
      </div>
    </div>
  );
}
