import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

/**
 * A visitor trying the free lesson without an account. The backend gives the browser a guest token, which only opens
 * that lesson's exercises and professor. It is separate from a real login and only sent from the free lesson page.
 */
export const FREE_LESSON_PATH = '/free-lesson';
const TOKEN = 'bclt_guest_token';
const TRIED = 'bclt_free_lesson';           // lesson to come back to after signing up
const AFTER_SIGNUP = 'bclt_after_signup';
const QUIZ_DONE = 'bclt_guest_quiz_done';

const memory = new Map<string, string>();   // private mode without storage: lasts as long as the page
const read = (key: string) => { try { return localStorage.getItem(key) ?? memory.get(key) ?? null; } catch { return memory.get(key) ?? null; } };
const write = (key: string, value: string) => { memory.set(key, value); try { localStorage.setItem(key, value); } catch { /* memory */ } };
const drop = (key: string) => { memory.delete(key); try { localStorage.removeItem(key); } catch { /* memory */ } };

const payload = (token: string): { exp?: number; userId?: number } => {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; }
};

export const onFreeLesson = () => window.location.pathname === FREE_LESSON_PATH;

export function guestToken(): string | null {
  const token = read(TOKEN);
  return token && (payload(token).exp ?? 0) * 1000 > Date.now() ? token : null;
}
export function clearGuest() { drop(TOKEN); drop(QUIZ_DONE); }

/** Gets a guest token when the visitor opens an AI activity. */
export async function ensureGuest(): Promise<void> {
  if (guestToken()) return;
  clearGuest();
  const response = await api.post('/public/free-lesson/guest', {});
  write(TOKEN, response.data.data.token);
}

/** Owner of the pending AI requests kept in the browser: the account, or the guest on the free lesson page. */
export function aiAccountId(): string | undefined {
  if (!onFreeLesson()) return useAuthStore.getState().user?.id;
  const token = guestToken();
  return token ? `guest-${payload(token).userId}` : undefined;
}

export const guestQuizDone = () => read(QUIZ_DONE) === 'true';
export const rememberGuestQuizDone = () => write(QUIZ_DONE, 'true');

export const rememberFreeLesson = (path: string) => write(TRIED, path);
/** At sign-up: did this browser try the free lesson? Also plans the return to it, after the level test. */
export function convertFreeLesson(): boolean {
  const path = read(TRIED);
  if (!path) return false;
  write(AFTER_SIGNUP, path);
  drop(TRIED); clearGuest();
  return true;
}
/** Where a student goes after the level test. */
export function afterLevelTest(): string {
  const path = read(AFTER_SIGNUP);
  drop(AFTER_SIGNUP);
  return path && /^\/learn\/\d+\?chapter=\d+$/.test(path) ? path : '/courses';
}
