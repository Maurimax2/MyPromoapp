// What people get wrong at the door, in one place. No data and no server, so
// the phone and the route (app/api/auth/sign-in) use the same rules.
//
// 2026-12-03: 21 accounts had been made with a misspelled address (gamil.com,
// gmail.con). Typing the right one afterwards read as «wrong password».

const MAIL = ['gmail.com', 'icloud.com', 'yahoo.com', 'yahoo.fr', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr'];
// Real addresses that only look like a slip.
const REAL = new Set([...MAIL, 'mail.com', 'email.com', 'ymail.com', 'gmx.com', 'live.com', 'live.fr', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com']);

function apart(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  let before = null;
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      // Two letters swapped is one slip: gamil.
      if (before && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row; row = next;
  }
  return row[b.length];
}

/** The address they probably meant, or null when this one looks right. */
export function meantEmail(raw) {
  const [local, domain, more] = String(raw || '').trim().toLowerCase().split('@');
  if (!local || !domain || more !== undefined || REAL.has(domain)) return null;
  const best = MAIL.map((d) => [apart(domain, d), d]).sort((x, y) => x[0] - y[0])[0];
  return best[0] <= 2 ? `${local}@${best[1]}` : null;
}

/**
 * The password as typed, then as it was probably meant: no space the keyboard
 * added at the end, Latin digits for Arabic ones, the first letter's other
 * case. Never anything that makes a guess easier than one key.
 */
export function passwordTries(raw) {
  const typed = String(raw || '');
  const clean = typed.trim()
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0);
  const c = clean[0] || '';
  const other = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
  return [...new Set([typed, clean, other + clean.slice(1)])].filter(Boolean).slice(0, 3);
}

export const refused = (error) => /invalid login credentials|invalid credentials|invalid_credentials/i.test(`${error?.message} ${error?.code}`);
