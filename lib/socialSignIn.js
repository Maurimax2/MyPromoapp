// Google and Apple, from inside the phone app.
//
// Google refuses to show its sign-in page inside an app's own web view, so the
// shell asks the phone itself: Google's account picker on Android and iOS,
// Apple's sheet on iOS (@capgo/capacitor-social-login). The phone hands back
// an ID token and Supabase turns it into a session, so no page ever leaves
// the app and nothing has to find its way back.
//
// Same email, same account: every account here has a confirmed email, and
// Supabase attaches a Google or Apple identity to the account that already
// has its address. A student who forgot their password taps Google and is in
// their own account, with their own posts and progress.
//
// Only a shell built with the plugin offers it. The store versions before
// it have no such plugin, and a button that does nothing is worse than none.

import { supabase } from '@/lib/supabase/browser';

const WEB_ID = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const IOS_ID = process.env.NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID;
// Set once Apple is switched on in Supabase: until then the button would only
// answer «not enabled», so it is not shown.
const APPLE = process.env.NEXT_PUBLIC_APPLE_SIGNIN === '1';

const cap = () => (typeof window !== 'undefined' ? window.Capacitor : null);
const platform = () => cap()?.getPlatform?.();

/** Which of the two the phone can offer here: [] on the website. */
export function nativeProviders() {
  const c = cap();
  if (!c?.isNativePlatform?.() || !c.isPluginAvailable?.('SocialLogin')) return [];
  const ios = platform() === 'ios';
  const out = [];
  if (WEB_ID && (!ios || IOS_ID)) out.push('google');
  // Apple asks for it beside Google on an iPhone (App Store guideline 4.8).
  if (ios && APPLE) out.push('apple');
  return out;
}

// The plugin is handed over inside an object: Capacitor's plugin answers to
// any name, `then` included, so returning it bare from an async function made
// `await` wait for ever (see lib/pushClient.js).
let ready = null;
function plugin() {
  ready ||= (async () => {
    const { SocialLogin } = await import('@capgo/capacitor-social-login');
    const ios = platform() === 'ios';
    await SocialLogin.initialize({
      google: ios ? { iOSClientId: IOS_ID, iOSServerClientId: WEB_ID, mode: 'online' }
        : { webClientId: WEB_ID, mode: 'online' },
      ...(ios ? { apple: { clientId: 'com.mypromo.app' } } : {}),
    });
    return { S: SocialLogin };
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

// Supabase is given the nonce, the provider is given its SHA-256: the token
// carries the hash, and Supabase checks it against the hash of what it got.
async function nonces() {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return { raw, hashed };
}

/**
 * Signs in with the phone's own Google or Apple sheet.
 * @returns {Promise<'ok'|'cancelled'>}
 */
export async function signInNative(provider) {
  const { S } = await plugin();
  const { raw, hashed } = await nonces();
  let res;
  try {
    res = await S.login({
      provider,
      options: provider === 'apple' ? { scopes: ['email', 'name'], nonce: hashed } : { nonce: hashed },
    });
  } catch (e) {
    if (/cancel/i.test(String(e?.message || e?.code || e))) return 'cancelled';
    throw e;
  }
  const token = res?.result?.idToken;
  if (!token) throw new Error('no id token');
  const { error } = await supabase().auth.signInWithIdToken({ provider, token, nonce: raw });
  if (error) throw error;

  // Apple gives the name once, on the first sign-in, and never again. Kept so
  // a new account is not nameless; /waiting asks for the rest.
  const p = provider === 'apple' ? res.result.profile || {} : {};
  const full = [p.givenName, p.familyName].filter(Boolean).join(' ');
  if (full) await supabase().auth.updateUser({ data: { full_name: full } }).catch(() => {});
  return 'ok';
}
