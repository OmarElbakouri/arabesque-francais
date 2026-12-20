import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';
import logo from '@/assets/logo.jpg';
import { BrandPage, pressClass, ThemeToggle } from './brand';
import { rise } from '@/pages/landing/motion';

/** Inputs on the auth pages: taller, rounder, warm border, gold focus ring. */
export const authInput =
  'h-12 rounded-2xl border-[var(--line)] bg-white text-[15px] shadow-none transition focus-visible:border-[var(--gold)] focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--gold)_30%,transparent)] focus-visible:ring-offset-0 hover:border-[color-mix(in_srgb,var(--ink-soft)_30%,transparent)]';

/** Icon inside an auth input (RTL: on the right). */
export const authIcon = 'pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-soft)]';

/** Login, sign-up and password pages: cream page, logo, a white rounded card, the landing's look. */
export function AuthShell({ title, sub, children, footer, wide = false }: {
  title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  return (
    <BrandPage>
      <div dir="rtl" className="relative flex min-h-screen flex-col items-center px-4 py-8 sm:py-12">
        <ThemeToggle className="absolute end-4 top-4" />
        <Link to="/" className="mb-6 flex items-center gap-2.5">
          <img src={logo} alt="" className="h-10 w-10 rounded-xl object-cover" />
          <span className="font-display text-xl font-bold">BCLT Academy</span>
        </Link>
        <motion.div {...rise} className={`w-full ${wide ? 'max-w-lg' : 'max-w-md'} rounded-[32px] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(78,106,136,.35)] ring-1 ring-black/5 sm:p-8`}>
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl font-extrabold">{title}</h1>
            {sub && <p className="mt-2 text-[var(--ink-soft)]">{sub}</p>}
          </div>
          {children}
        </motion.div>
        {footer}
        <Link to="/" className={`${pressClass('white', 'sm')} mt-6`}>
          <Home className="h-4 w-4" /> العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </BrandPage>
  );
}

/** "No account yet? → create one" line under the auth card. */
export function AuthSwitch({ question, to, label }: { question: string; to: string; label: string }) {
  return (
    <p className="mt-6 text-center text-[15px] text-[var(--ink-soft)]">
      {question}{' '}
      <Link to={to} className="font-bold text-[var(--brand)] hover:text-[var(--ink)]">{label}</Link>
    </p>
  );
}
