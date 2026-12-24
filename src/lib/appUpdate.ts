import { registerSW } from 'virtual:pwa-register';

/** Pages where a reload would cost the student something: a lesson with the tutor or a quiz, the level test. */
const isBusy = () => /^\/(learn|orientation-test)(\/|$)/.test(window.location.pathname);

/**
 * Registers the service worker. A new version is applied by reloading (old pages would miss their JS files), but
 * never in the middle of a lesson: it then waits until the student leaves it.
 */
export function startAppUpdates() {
  let waiting: number | undefined;
  const updateSW = registerSW({
    onNeedRefresh() {
      if (!isBusy()) { updateSW(true); return; }
      window.clearInterval(waiting);
      waiting = window.setInterval(() => {
        if (isBusy()) return;
        window.clearInterval(waiting);
        updateSW(true);
      }, 1500);
    },
    onRegisteredSW(_url, registration) {
      // An installed app can stay open for days: look for a new version when it comes back to the foreground
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => { /* offline */ });
      });
    },
  });
}
