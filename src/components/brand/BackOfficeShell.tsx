import { useEffect, useState, type ComponentType } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import logoImg from '@/assets/logo.jpg';
import { ThemeToggle, useBrandBody } from './brand';

export type BackOfficeNavItem = { icon: ComponentType<{ className?: string }>; label: string; path: string; exact?: boolean; badge?: number };

/**
 * Shell of the admin and commercial back-offices: the brand palette (and its dark mode) in a compact, left-to-right
 * French layout. `brand-admin` on <body> switches the page direction to LTR (index.css sets RTL for the student side)
 * and maps the status colours the back-office pages use (green/red/blue/yellow badges) to brand tones, see brand.css.
 */
export default function BackOfficeShell({ title, subtitle, role, navItems, user, onLogout }: {
  title: string;
  subtitle: string;
  role: string;
  navItems: BackOfficeNavItem[];
  user: { prenom?: string; nom?: string; email?: string };
  onLogout: () => void;
}) {
  useBrandBody();
  useEffect(() => {
    document.body.classList.add('brand-admin');
    return () => document.body.classList.remove('brand-admin');
  }, []);

  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location.pathname]);

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const isActive = (item: BackOfficeNavItem) =>
    item.exact ? path === item.path : path === item.path || path.startsWith(item.path + '/');

  const initial = (user.prenom || user.email || '?').charAt(0).toUpperCase();

  return (
    <div dir="ltr" lang="fr" className="min-h-screen overflow-x-hidden bg-[var(--cream)] text-[var(--ink)]">
      {/* Phone header */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--cream)_88%,transparent)] px-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <img src={logoImg} alt="" className="h-8 w-8 rounded-lg" />
          <span className="font-display text-lg font-bold">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle lang="fr" />
          <button type="button" onClick={() => setOpen(o => !o)} aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="grid h-10 w-10 place-items-center rounded-full text-[var(--ink)] hover:bg-white">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[var(--line)] bg-white transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="hidden items-center gap-3 border-b border-[var(--line)] px-5 py-4 lg:flex">
          <img src={logoImg} alt="" className="h-10 w-10 rounded-xl" />
          <div className="min-w-0">
            <p className="font-display text-lg font-bold leading-tight">{title}</p>
            <p className="truncate text-xs text-[var(--ink-soft)]">{subtitle}</p>
          </div>
        </div>

        <nav className="mt-14 flex-1 space-y-0.5 overflow-y-auto p-3 lg:mt-0">
          {navItems.map(item => {
            const active = isActive(item);
            return (
              <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${active
                  ? 'bg-[var(--gold)] text-[#1d2a3a] shadow-[0_2px_0_var(--gold-deep)]'
                  : 'text-[var(--ink-soft)] hover:bg-[var(--cream)] hover:text-[var(--ink)]'}`}>
                <item.icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
                {!!item.badge && (
                  <span aria-label={`${item.badge} en attente`} className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1.5 text-[11px] font-bold text-white">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--line)] p-3">
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--cream)] p-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-sm font-bold text-white">{initial}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{[user.prenom, user.nom].filter(Boolean).join(' ')}</p>
              <p className="truncate text-xs text-[var(--ink-soft)]">{role}</p>
            </div>
            <ThemeToggle lang="fr" className="hidden h-9 w-9 lg:grid" />
          </div>
          <button type="button" onClick={onLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--coral-ink)] transition hover:bg-[var(--coral-soft)]">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <main className="min-w-0 pt-14 lg:ml-64 lg:pt-0">
        <div className="mx-auto max-w-[1400px] p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
