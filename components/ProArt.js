// What MyPromo does, each thing drawn as a small object (owner,
// 2026-12-03: the line icons on the Pro page said nothing and looked cheap).
// One family: a 48 grid, light from the top left, the same soft shadow on the
// ground. The free ones are in the app's green; the paid ones have their own
// colours. Decorative: the name is always written beside them.

const Grad = ({ id, a, b }) => (
  <linearGradient id={`pa-${id}`} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
  </linearGradient>
);
const G = (id) => `url(#pa-${id})`;

const ART = {
  // An open book.
  cours: (
    <>
      <defs><Grad id="c1" a="#4FC496" b="#1F8A63" /><Grad id="c2" a="#2E9E74" b="#0F5A43" /></defs>
      <path d="M5 13c0-1.7 1.3-3 3-3h9c4 0 7 2.4 7 6v24c-1.800-2.400-4.200-3.500-7-3.500H8c-1.700 0-3-1.300-3-3z" fill={G('c1')} />
      <path d="M43 13c0-1.700-1.300-3-3-3h-9c-4 0-7 2.400-7 6v24c1.800-2.400 4.200-3.500 7-3.500h9c1.700 0 3-1.300 3-3z" fill={G('c2')} />
      <path d="M10.500 17.500H17M10.500 23H19M10.500 28.500H17" stroke="#fff" strokeOpacity=".9" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M31 17.500h6.500M29 23h8.500M31 28.500h6.500" stroke="#fff" strokeOpacity=".5" strokeWidth="2.200" strokeLinecap="round" />
    </>
  ),
  // A question with its answer ticked.
  qcm: (
    <>
      <defs><Grad id="q1" a="#FFFFFF" b="#D5EBE1" /><Grad id="q2" a="#3DB98A" b="#0F5A43" /></defs>
      <rect x="8" y="5" width="32" height="38" rx="7" fill={G('q2')} />
      <rect x="11" y="8" width="26" height="32" rx="4.500" fill={G('q1')} />
      <circle cx="17" cy="16" r="2.600" fill="none" stroke="#8DBBA8" strokeWidth="1.800" />
      <circle cx="17" cy="24" r="3.700" fill="#159464" />
      <path d="m15.300 24 1.300 1.300 2.300-2.500" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17" cy="32" r="2.600" fill="none" stroke="#8DBBA8" strokeWidth="1.800" />
      <path d="M24 16h8.500M24 32h6.500" stroke="#A9CDBD" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M24 24h9" stroke="#159464" strokeWidth="2.600" strokeLinecap="round" />
    </>
  ),
  // Two flashcards, the top one turned.
  cartes: (
    <>
      <defs><Grad id="k1" a="#2A8E69" b="#0D4D3A" /><Grad id="k2" a="#FFFFFF" b="#CFE9DD" /></defs>
      <rect x="7" y="12" width="26" height="31" rx="5.500" fill={G('k1')} transform="rotate(-11 20 27)" />
      <rect x="15" y="7" width="26" height="33" rx="5.500" fill={G('k2')} stroke="#9CCBB7" strokeWidth="1" transform="rotate(6 28 23)" />
      <path d="M23.500 17.500h10.500M22.800 23.500h10.500M22.300 29.500h5.800" stroke="#1C7E5C" strokeWidth="2.600" strokeLinecap="round" transform="rotate(6 28 23)" />
    </>
  ),
  // A bone, turned in space.
  corps: (
    <>
      <defs><Grad id="b1" a="#FFFDF4" b="#E2D3AE" /></defs>
      <path d="M6 31c5 8 22 8 33-1" fill="none" stroke="#1F8A63" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(24 23) rotate(45) scale(1.15) translate(-24 -23)">
        <path d="M20.500 13.500a5 5 0 1 1 3.500-7 5 5 0 1 1 3.500 7v19a5 5 0 1 1-3.500 7 5 5 0 1 1-3.500-7z" fill={G('b1')} stroke="#CDBB8E" strokeWidth="1" />
        <path d="M22.400 15v16" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" />
      </g>
      <path d="M39 30c4-4 5-9 2-13" fill="none" stroke="#1F8A63" strokeWidth="3" strokeLinecap="round" />
      <path d="m37.200 18.800 3.400-3.300 3.200 3.500" fill="none" stroke="#1F8A63" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // The year together.
  promo: (
    <>
      <defs><Grad id="p1" a="#A5D9C4" b="#5FB191" /><Grad id="p2" a="#36AD80" b="#0F5A43" /></defs>
      <circle cx="13" cy="17" r="5.500" fill={G('p1')} /><path d="M3 37c0-7 4-11.500 10-11.500S23 30 23 37z" fill={G('p1')} />
      <circle cx="35" cy="17" r="5.500" fill={G('p1')} /><path d="M25 37c0-7 4-11.500 10-11.500S45 30 45 37z" fill={G('p1')} />
      <circle cx="24" cy="16" r="7.500" fill={G('p2')} stroke="#fff" strokeWidth="2" />
      <path d="M10.500 42c0-9 5.500-15 13.500-15s13.500 6 13.500 15z" fill={G('p2')} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  // Two players, and the spark between them.
  duel: (
    <>
      <defs><Grad id="d1" a="#54C79B" b="#17805A" /><Grad id="d2" a="#2A8E69" b="#0B4634" /><Grad id="d3" a="#FFE08A" b="#F2A11D" /></defs>
      <path d="M5 13a6 6 0 0 1 6-6h17L18 41h-7a6 6 0 0 1-6-6z" fill={G('d1')} />
      <path d="M43 35a6 6 0 0 1-6 6H20L30 7h7a6 6 0 0 1 6 6z" fill={G('d2')} />
      <path d="M27.500 8 15.500 26.500h7L19.500 40.500 33 20.500h-7.500z" fill={G('d3')} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  // A résumé with its key line marked.
  notes: (
    <>
      <defs><Grad id="s1" a="#FFFFFF" b="#D5EBE1" /><Grad id="s2" a="#4FC496" b="#0F5A43" /></defs>
      <path d="M9 10a5 5 0 0 1 5-5h13l10 10v23a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z" fill={G('s1')} stroke="#9CCBB7" strokeWidth="1.200" />
      <path d="M27 5v7a3 3 0 0 0 3 3h7z" fill="#8CC9AE" />
      <rect x="13.500" y="20" width="17" height="5" rx="1.500" fill="#FFD873" />
      <path d="M15 15h7M15 22.500h14M15 30h9M15 36h6" stroke="#1C7E5C" strokeWidth="2.300" strokeLinecap="round" />
      <path d="m27 38.500 1.500-5.500L39.500 22a2.800 2.800 0 0 1 4 4L32.500 37z" fill={G('s2')} stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
    </>
  ),
  // A call, live.
  salle: (
    <>
      <defs><Grad id="r1" a="#4FC496" b="#0F5A43" /><Grad id="r2" a="#8ED8BA" b="#2A8E69" /></defs>
      <path d="m31 22 10.500-7a1.700 1.700 0 0 1 2.600 1.400v15.200a1.700 1.700 0 0 1-2.600 1.400L31 26z" fill={G('r2')} />
      <rect x="4" y="10" width="30" height="28" rx="8" fill={G('r1')} />
      <circle cx="19" cy="20.500" r="4.500" fill="#fff" /><path d="M10.500 32.500c.6-4.700 3.800-6.800 8.500-6.800s7.900 2.100 8.500 6.800z" fill="#fff" />
    </>
  ),
  // A question, and its answer behind it.
  qa: (
    <>
      <defs><Grad id="a1" a="#A5D9C4" b="#5FB191" /><Grad id="a2" a="#36AD80" b="#0F5A43" /></defs>
      <path d="M22 17h15a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-1v5l-6.500-5H22a6 6 0 0 1-6-6V23a6 6 0 0 1 6-6z" fill={G('a1')} />
      <path d="M11 4h17a7 7 0 0 1 7 7v11a7 7 0 0 1-7 7H18l-7.500 6v-6a6.500 6.500 0 0 1-6.500-6.500V11a7 7 0 0 1 7-7z" fill={G('a2')} stroke="#fff" strokeWidth="1.600" />
      <path d="M15.800 12.800a3.900 3.900 0 1 1 5.600 3.500c-1.300.7-1.900 1.300-1.900 2.700" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
      <circle cx="19.500" cy="23.300" r="1.700" fill="#fff" />
    </>
  ),
  // Every proposition answered: right, wrong, and why.
  why: (
    <>
      <defs><Grad id="w1" a="#FFD873" b="#F0A21B" /><Grad id="w2" a="#FFFFFF" b="#FFF1CF" /></defs>
      <path d="M12 5h24a7 7 0 0 1 7 7v17a7 7 0 0 1-7 7H25l-8.500 7c-.8.600-1.900.1-1.900-.9V36H12a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7z" fill={G('w1')} />
      <rect x="9" y="9" width="30" height="23" rx="4" fill={G('w2')} />
      <path d="m13 15.500 2 2 3.500-4" fill="none" stroke="#159464" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m13.500 23.500 4 4m0-4-4 4" stroke="#DC4A3D" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M23 16h11.500M23 25.500h8" stroke="#C98B1C" strokeWidth="2.600" strokeLinecap="round" />
    </>
  ),
  // The microscope, a stained slide on its stage.
  labo: (
    <>
      <defs><Grad id="l1" a="#C77BDF" b="#6E2A96" /><Grad id="l2" a="#8B46B0" b="#43146A" /></defs>
      <g transform="translate(24 24) scale(1.06) translate(-24.500 -23.500)"><path d="M27 12.500c9 1.500 13 8.500 11.500 16-.8 4-3 7.300-6.500 9.500" fill="none" stroke={G('l2')} strokeWidth="5" strokeLinecap="round" />
      <rect x="8" y="38" width="33" height="6" rx="3" fill={G('l2')} />
      <rect x="8" y="30.500" width="20" height="4" rx="2" fill={G('l2')} />
      <rect x="12" y="28" width="12" height="3" rx="1" fill="#FF8FC2" />
      <g transform="rotate(-18 22 15)">
        <rect x="18.500" y="2.500" width="7" height="5" rx="1.500" fill="#43146A" />
        <rect x="16.500" y="6" width="11" height="15" rx="3" fill={G('l1')} />
        <rect x="19" y="21" width="6" height="4.500" rx="1.200" fill="#43146A" />
        <path d="M19.500 9v8.500" stroke="#fff" strokeOpacity=".6" strokeWidth="1.800" strokeLinecap="round" />
      </g></g>
    </>
  ),
  // The answer sheet, and the clock over it.
  examen: (
    <>
      <defs><Grad id="e1" a="#FFFFFF" b="#FFE3D3" /><Grad id="e2" a="#FF9A5C" b="#DF4E10" /></defs>
      <rect x="5" y="4" width="29" height="37" rx="5.500" fill={G('e1')} stroke="#F3B592" strokeWidth="1.200" />
      {[11, 18, 25, 32].map((y, r) => [11.500, 19.500, 27.500].map((x, c) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.500" fill={[1, 0, 2, 0][r] === c ? '#2B2430' : '#fff'}
          stroke={[1, 0, 2, 0][r] === c ? '#2B2430' : '#E39B74'} strokeWidth="1.300" />
      )))}
      <rect x="32" y="18.500" width="5" height="4" rx="1" fill="#B93C08" />
      <circle cx="34.500" cy="32.500" r="11" fill={G('e2')} stroke="#fff" strokeWidth="1.800" />
      <circle cx="34.500" cy="32.500" r="7" fill="#fff" />
      <path d="M34.500 28.500v4l2.800 1.900" fill="none" stroke="#B93C08" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // The calendar, up to the day that matters.
  plan: (
    <>
      <defs><Grad id="n1" a="#FFFFFF" b="#DCE8FF" /><Grad id="n2" a="#5E8FFF" b="#2350C8" /></defs>
      <rect x="5" y="8" width="38" height="35" rx="7" fill={G('n1')} stroke="#AEC6FA" strokeWidth="1.200" />
      <path d="M5 18v-3a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v3z" fill={G('n2')} />
      <path d="M15 4.500v7M33 4.500v7" stroke="#1B3E9E" strokeWidth="3.400" strokeLinecap="round" />
      {[[12.500, 25], [20, 25], [27.500, 25], [12.500, 33], [20, 33]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x - 2.300} y={y - 2.300} width="4.600" height="4.600" rx="1.500" fill="#9DBBFA" />
      ))}
      <circle cx="33" cy="33" r="7" fill="#F26B1D" />
      <path d="m29.900 33.100 2.200 2.200 4-4.400" fill="none" stroke="#fff" strokeWidth="2.300" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

export default function ProArt({ name, size = 40 }) {
  return <svg className="px-art" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">{ART[name]}</svg>;
}
