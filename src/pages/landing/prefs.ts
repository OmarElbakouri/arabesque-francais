import type { Lang, Track } from './copy';

// Remembered in the browser only (private mode just forgets).
const LANG_KEY = 'bclt_landing_lang';        // interface language of the public pages
const CHOICE_KEY = 'bclt_landing_track';     // last language picked on the chooser, highlighted next time
export const SIGNUP_TRACK_KEY = 'bclt_signup_track';  // landing the visitor came from, sent at sign-up

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

export function savedLang(): Lang {
  const value = read(LANG_KEY);
  return value === 'fr' || value === 'en' ? value : 'ar';
}
export const saveLang = (lang: Lang) => write(LANG_KEY, lang);

export function lastChoice(): Track | null {
  const value = read(CHOICE_KEY);
  return value === 'en' ? 'en' : value === 'fr' || value === 'all' ? 'fr' : null;   // 'all' = earlier local builds
}

/** Called by each landing: the chooser highlights it next time, and sign-up gets the matching course track. */
export function rememberTrack(track: Track) {
  write(CHOICE_KEY, track);
  write(SIGNUP_TRACK_KEY, track);
}

/** "EN" when the visitor's last landing was /english; undefined otherwise (the backend then shows all courses). */
export function signupTrack(): 'EN' | undefined {
  return read(SIGNUP_TRACK_KEY) === 'en' ? 'EN' : undefined;
}
