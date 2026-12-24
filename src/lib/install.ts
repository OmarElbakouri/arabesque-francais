import { useSyncExternalStore } from 'react';

/**
 * Installing the site on the home screen (PWA). Imported by main.tsx, because Chrome fires `beforeinstallprompt`
 * once, early, before the page that needs it has loaded.
 */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type Platform = 'ios' | 'android' | 'in-app' | 'desktop';

let promptEvent: InstallPromptEvent | null = null;
let justInstalled = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();   // no browser banner: our own button opens the dialog
  promptEvent = event as InstallPromptEvent;
  notify();
});
window.addEventListener('appinstalled', () => {
  promptEvent = null;
  justInstalled = true;
  notify();
});

/** Running as an app: opened from the home screen, or the native (Capacitor) build. */
export function isInstalledApp(): boolean {
  const native = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
  return !!native
    || window.matchMedia('(display-mode: standalone)').matches
    || (navigator as { standalone?: boolean }).standalone === true;
}

export function detectPlatform(ua = navigator.userAgent, touchPoints = navigator.maxTouchPoints): Platform {
  // Browsers inside social apps cannot install anything ("; wv" = Android web view)
  if (/FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok|Snapchat|LinkedInApp|; wv\)/i.test(ua)) return 'in-app';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) return 'ios';   // iPads say "Macintosh"
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

/** Opens the browser's install dialog; resolves to true if the visitor accepted. */
export async function promptInstall(): Promise<boolean> {
  const event = promptEvent;
  if (!event) return false;
  promptEvent = null;       // an event can only be used once
  await event.prompt();
  const { outcome } = await event.userChoice;
  notify();
  return outcome === 'accepted';
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function useInstall() {
  const canPrompt = useSyncExternalStore(subscribe, () => promptEvent !== null);
  const installedNow = useSyncExternalStore(subscribe, () => justInstalled);
  return { isApp: isInstalledApp(), installed: installedNow || isInstalledApp(), canPrompt, platform: detectPlatform() };
}
