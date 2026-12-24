import { Link } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { useInstall } from '@/lib/install';
import { track } from './track';

/** Visible way to the install guide on the public pages; nothing inside the installed app. */
export function InstallLink({ label, from, className = '' }: { label: string; from: string; className?: string }) {
  const { installed } = useInstall();
  if (installed) return null;
  return (
    <Link to="/install" onClick={() => track('install_link_click', { from })}
      className={`inline-flex items-center gap-2.5 rounded-full bg-white py-2 pe-5 ps-2 text-[15px] font-bold text-[var(--ink)] shadow-sm ring-1 ring-black/5 transition hover:ring-2 hover:ring-[var(--gold)] ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--gold-soft)] text-[#8a5d0b]"><Smartphone className="h-4 w-4" /></span>
      {label}
    </Link>
  );
}
