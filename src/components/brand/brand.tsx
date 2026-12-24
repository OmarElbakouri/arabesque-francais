import { forwardRef, useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { rise } from '@/pages/landing/motion';
import { syncThemeColor, useTheme } from '@/lib/theme';

// Several components can ask for the brand look at once (the navbar and the page): count them, so the class only
// leaves <body> when the last one unmounts.
let users = 0;

/**
 * Puts the brand look (src/styles/brand.css) on <body> while the calling component is mounted. On <body> rather than
 * on a wrapper so that Radix portals (dialogs, selects, toasts), which render at the end of <body>, get it too.
 */
export function useBrandBody() {
  useEffect(() => {
    users += 1;
    document.body.classList.add('brand');
    syncThemeColor();
    return () => {
      users -= 1;
      if (users === 0) document.body.classList.remove('brand');
      syncThemeColor();
    };
  }, []);
}

/** Page shell for a redesigned page: brand look, cream background, optional soft blobs behind the top. */
export function BrandPage({ children, className = '', blobs = true }: { children: ReactNode; className?: string; blobs?: boolean }) {
  useBrandBody();
  return (
    <div className={`relative min-h-screen overflow-x-hidden bg-[var(--cream)] text-[var(--ink)] ${className}`}>
      {blobs && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden">
          <div className="blob -top-24 start-[-8rem] h-80 w-80 bg-[var(--gold-soft)]" />
          <div className="blob top-16 end-[-6rem] h-96 w-96 bg-[var(--brand-soft)]" />
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Section/page title in the landing's style. */
export function PageHeader({ title, sub, children, className = '' }: { title: ReactNode; sub?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <motion.div {...rise} className={className}>
      <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
      {sub && <p className="mt-2 text-[var(--ink-soft)] sm:text-lg">{sub}</p>}
      {children}
    </motion.div>
  );
}

const PILL = {
  brand: 'bg-[var(--brand-soft)] text-[var(--brand)]',
  gold: 'bg-[var(--gold-soft)] text-[var(--gold-ink)]',
  mint: 'bg-[var(--mint-soft)] text-[var(--mint-ink)]',
  coral: 'bg-[var(--coral-soft)] text-[var(--coral-ink)]',
  ink: 'bg-[var(--ink)] text-white',
  plain: 'bg-white text-[var(--ink-soft)] ring-1 ring-black/5',
} as const;
export type PillTone = keyof typeof PILL;

/** Small rounded label, like the landing's course pills. */
export function Pill({ tone = 'brand', children, className = '', dir }: { tone?: PillTone; children: ReactNode; className?: string; dir?: 'ltr' | 'rtl' }) {
  return <span dir={dir} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${PILL[tone]} ${className}`}>{children}</span>;
}

const PRESS = {
  gold: 'bg-[var(--gold)] text-[var(--ink)] [--lip:var(--gold-deep)]',
  white: 'bg-white text-[var(--ink)] ring-1 ring-black/5 [--lip:var(--lip-white)]',
  ink: 'bg-[var(--ink)] text-white [--lip:#0b141f]',
  mint: 'bg-[var(--mint)] text-white [--lip:#22795b]',
  brand: 'bg-[var(--brand)] text-white [--lip:#334a62]',
} as const;
export type PressTone = keyof typeof PRESS;

/** Classes of the landing's "pressable" button, for links styled as buttons. */
export const pressClass = (tone: PressTone = 'gold', size: 'md' | 'lg' | 'sm' = 'md') =>
  `btn-press inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-colors ${PRESS[tone]} ${
    size === 'lg' ? 'px-7 py-4 text-lg' : size === 'sm' ? 'px-3.5 py-2 text-sm' : 'px-5 py-3 text-[15px]'}`;

/** The landing's "pressable" button. */
export const PressButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { tone?: PressTone; size?: 'md' | 'lg' | 'sm' }>(
  ({ tone = 'gold', size = 'md', className = '', ...props }, ref) => (
    <button ref={ref} {...props} className={`${pressClass(tone, size)} disabled:cursor-not-allowed ${className}`} />
  ),
);
PressButton.displayName = 'PressButton';

/** White rounded card, the landing's main surface. */
export function BrandCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[28px] bg-white ring-1 ring-black/5 ${className}`}>{children}</div>;
}

/** Sun/moon switch between the light and dark theme (remembered on this device). */
export function ThemeToggle({ className = '', lang = 'ar' }: { className?: string; lang?: 'ar' | 'fr' }) {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  const label = lang === 'fr'
    ? (dark ? 'Mode clair' : 'Mode sombre')
    : (dark ? 'الوضع الفاتح' : 'الوضع الداكن');
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} aria-pressed={dark}
      className={`grid h-10 w-10 place-items-center rounded-full text-[var(--ink-soft)] transition hover:bg-white hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${className}`}>
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
