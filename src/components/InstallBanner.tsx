import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useInstall } from '@/lib/install';
import { pressClass } from '@/components/brand/brand';
import { track } from '@/pages/landing/track';

const KEY = 'bclt_install_banner_hidden_until';
const HIDE_MS = 30 * 24 * 60 * 60 * 1000;
const isHidden = () => { try { return Number(localStorage.getItem(KEY)) > Date.now(); } catch { return false; } };

/** Phones only: invites the student to put the app on the home screen. Closing it hides it for 30 days. */
export function InstallBanner() {
  const { installed, platform } = useInstall();
  const [hidden, setHidden] = useState(isHidden);
  if (installed || hidden || platform === 'desktop') return null;

  const close = () => {
    try { localStorage.setItem(KEY, String(Date.now() + HIDE_MS)); } catch { /* private mode: hidden for now only */ }
    setHidden(true);
    track('install_banner_close');
  };

  return (
    <div dir="rtl" className="mb-6 flex items-center gap-3 rounded-[24px] bg-white p-3 ring-1 ring-black/5">
      <img src="/icons/icon-192x192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-tight">ثبّت BCLT على هاتفك</p>
        <p className="mt-0.5 text-sm text-[var(--ink-soft)]">افتح دروسك بلمسة واحدة</p>
      </div>
      <Link to="/install" onClick={() => track('install_banner_click')} className={`${pressClass('gold', 'sm')} shrink-0`}>تثبيت</Link>
      <button type="button" onClick={close} aria-label="إغلاق" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--ink-soft)]">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
