import { Link, useLocation } from 'react-router-dom';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Menu as MenuIcon, X, LogOut, MessageSquare, Smartphone, User, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useBrandBody, pressClass, ThemeToggle } from '@/components/brand/brand';
import { useInstall } from '@/lib/install';
import logo from '@/assets/logo.jpg';

const PLAN_PILL: Record<string, { label: string; className: string }> = {
  FREE: { label: 'مجاني', className: 'bg-[var(--brand-soft)] text-[var(--brand)]' },
  NORMAL: { label: 'عادي', className: 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' },
  VIP: { label: 'VIP', className: 'bg-[var(--gold)] text-[var(--ink)]' },
  ADMIN: { label: 'مدير', className: 'bg-[var(--coral-soft)] text-[var(--coral-ink)]' },
  COMMERCIAL: { label: 'تجاري', className: 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' },
};

/** The signed-in app's top bar, in the landing's style (cream, blurred, rounded pills). */
export function Navbar() {
  useBrandBody();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();
  const { installed } = useInstall();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);
  const role = user?.role;
  const pill = PLAN_PILL[role === 'ADMIN' || role === 'COMMERCIAL' ? role : (user?.plan || 'FREE')] ?? PLAN_PILL.FREE;
  const name = [user?.prenom, user?.nom].filter(Boolean).join(' ');
  const initial = (user?.prenom || user?.email || '?').trim().charAt(0).toUpperCase();

  const links: { to: string; label: string; live?: boolean }[] = [
    ...(role !== 'COMMERCIAL' ? [{ to: '/courses', label: 'الدورات' }] : []),
    { to: '/documents', label: 'المستندات' },
    ...(isAuthenticated && role === 'ADMIN' ? [{ to: '/admin', label: 'الإدارة' }] : []),
    ...(isAuthenticated && role === 'COMMERCIAL' ? [{ to: '/commercial', label: 'Tableau de Bord' }] : []),
  ];

  return (
    <nav dir="rtl" className="sticky top-0 z-50 border-b border-black/5 bg-[color-mix(in_srgb,var(--cream)_85%,transparent)] text-[var(--ink)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-5">
        <Link to={isAuthenticated ? '/courses' : '/'} className="flex shrink-0 items-center gap-2.5">
          <img src={logo} alt="BCLT" className="h-9 w-9 rounded-xl object-cover" />
          <span className="font-display hidden text-lg font-bold sm:inline">BCLT Academy</span>
        </Link>

        {/* Desktop links */}
        <div className="ms-4 hidden items-center gap-1 md:flex">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[15px] font-semibold transition ${isActive(l.to) ? 'bg-white text-[var(--ink)] shadow-sm ring-1 ring-black/5' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`}>
              {l.live && <span className="h-2 w-2 rounded-full bg-[var(--coral)]" />}
              {l.label}
            </Link>
          ))}
        </div>

        {/* Desktop account */}
        <div className="ms-auto hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link to="/messages" aria-label="Messages"
                className={`grid h-10 w-10 place-items-center rounded-full transition ${isActive('/messages') ? 'bg-white ring-1 ring-black/5' : 'text-[var(--ink-soft)] hover:bg-white hover:text-[var(--ink)]'}`}>
                <MessageSquare className="h-5 w-5" />
              </Link>
              <Menu.Root dir="rtl">
                <Menu.Trigger className="flex items-center gap-2 rounded-full bg-white py-1 pe-3 ps-1 ring-1 ring-black/5 transition hover:ring-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]">
                  <span className="font-display grid h-8 w-8 place-items-center rounded-full bg-[var(--brand)] text-sm font-bold text-white">{initial}</span>
                  <span className="max-w-[140px] truncate text-sm font-semibold">{name || user?.email}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${pill.className}`}>{pill.label}</span>
                  <ChevronDown className="h-4 w-4 text-[var(--ink-soft)]" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Content align="end" sideOffset={8} dir="rtl"
                    className="z-50 w-60 rounded-2xl bg-white p-2 text-[var(--ink)] shadow-xl ring-1 ring-black/5">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold">{name}</p>
                      <p dir="ltr" className="truncate text-end text-xs text-[var(--ink-soft)]">{user?.email}</p>
                    </div>
                    <Menu.Separator className="my-1 h-px bg-black/5" />
                    <Menu.Item asChild>
                      <Link to="/profile" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold outline-none data-[highlighted]:bg-[var(--cream)]">
                        <User className="h-4 w-4" /> الملف الشخصي
                      </Link>
                    </Menu.Item>
                    {!installed && (
                      <Menu.Item asChild>
                        <Link to="/install" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold outline-none data-[highlighted]:bg-[var(--cream)]">
                          <Smartphone className="h-4 w-4" /> التطبيق على هاتفك
                        </Link>
                      </Menu.Item>
                    )}
                    <Menu.Item onSelect={logout} className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--coral-ink)] outline-none data-[highlighted]:bg-[var(--coral-soft)]">
                      <LogOut className="h-4 w-4" /> تسجيل الخروج
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Portal>
              </Menu.Root>
            </>
          ) : (
            <>
              <Link to="/login" className="px-2 text-[15px] font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]">تسجيل الدخول</Link>
              <Link to="/register" className={pressClass('gold', 'sm')}>إنشاء حساب</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <ThemeToggle className="ms-auto md:hidden" />
        <button onClick={() => setIsOpen(o => !o)} aria-label="Menu" aria-expanded={isOpen}
          className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-black/5 md:hidden">
          {isOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="border-t border-black/5 bg-[var(--cream)] px-4 pb-5 pt-3 md:hidden">
          {isAuthenticated && (
            <Link to="/profile" onClick={() => setIsOpen(false)} className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/5">
              <span className="font-display grid h-10 w-10 place-items-center rounded-full bg-[var(--brand)] font-bold text-white">{initial}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{name || user?.email}</span>
                <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${pill.className}`}>{pill.label}</span>
              </span>
            </Link>
          )}
          <div className="grid gap-1">
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold ${isActive(l.to) ? 'bg-white ring-1 ring-black/5' : 'text-[var(--ink-soft)]'}`}>
                {l.live && <span className="h-2 w-2 rounded-full bg-[var(--coral)]" />}
                {l.label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link to="/messages" onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold ${isActive('/messages') ? 'bg-white ring-1 ring-black/5' : 'text-[var(--ink-soft)]'}`}>
                <MessageSquare className="h-4 w-4" /> الرسائل
              </Link>
            )}
            {!installed && (
              <Link to="/install" onClick={() => setIsOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold text-[var(--ink-soft)]">
                <Smartphone className="h-4 w-4" /> ثبّت التطبيق
              </Link>
            )}
          </div>
          <div className="mt-4">
            {isAuthenticated ? (
              <button onClick={() => { logout(); setIsOpen(false); }} className={`${pressClass('white')} w-full text-[var(--coral-ink)]`}>
                <LogOut className="h-4 w-4" /> تسجيل الخروج
              </button>
            ) : (
              <div className="grid gap-2">
                <Link to="/register" onClick={() => setIsOpen(false)} className={`${pressClass('gold')} w-full`}>إنشاء حساب</Link>
                <Link to="/login" onClick={() => setIsOpen(false)} className={`${pressClass('white')} w-full`}>تسجيل الدخول</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
