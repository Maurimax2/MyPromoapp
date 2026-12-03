// The number a student paid from, as typed: spaces, +222, Arabic digits.
// Comes back as eight digits, or null when it is not a Mauritanian mobile.
export function payPhone(raw) {
  const d = String(raw || '')
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0)
    .replace(/\D/g, '')
    .replace(/^(00)?222(?=\d{8}$)/, '');
  return /^[234]\d{7}$/.test(d) ? d : null;
}

/** 33063008 → 33 06 30 08 */
export const spacedPhone = (n) => String(n || '').replace(/(\d\d)(?=\d)/g, '$1 ');
