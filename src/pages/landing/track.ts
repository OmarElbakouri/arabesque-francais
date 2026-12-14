type Props = Record<string, string | number | boolean>;

interface AnalyticsWindow {
  gtag?: (command: 'event', name: string, props?: Props) => void;
  plausible?: (name: string, options?: { props?: Props }) => void;
  posthog?: { capture: (name: string, props?: Props) => void };
}

/**
 * Landing-page funnel events. No provider is installed yet: this forwards to whichever one the page gets later
 * (Google Analytics, Plausible or PostHog) and is a no-op otherwise. Never send personal data here.
 */
export function track(event: string, props?: Props) {
  const w = window as unknown as AnalyticsWindow;
  try {
    w.gtag?.('event', event, props);
    w.plausible?.(event, props ? { props } : undefined);
    w.posthog?.capture(event, props);
  } catch { /* analytics must never break the page */ }
  if (import.meta.env.DEV) console.debug('[track]', event, props ?? '');
}
