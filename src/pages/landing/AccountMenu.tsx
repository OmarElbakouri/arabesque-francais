import { Link } from 'react-router-dom';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { BookOpen, LogOut, Smartphone } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useInstall } from '@/lib/install';
import type { Copy, Lang } from './copy';
import { track } from './track';

/** Signed-in visitors: "My courses" plus an account menu (name, email, log out). */
export function AccountMenu({ t, lang }: { t: Copy['nav']; lang: Lang }) {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const name = [user?.prenom, user?.nom].filter(Boolean).join(' ');
  const initial = (user?.prenom || user?.email || '?').trim().charAt(0).toUpperCase();
  const rtl = lang === 'ar';
  const { installed } = useInstall();

  return (
    <div className="flex items-center gap-2">
      <Link to="/courses" className="btn-press hidden rounded-2xl bg-[var(--gold)] px-4 py-2 text-[15px] font-bold text-[var(--ink)] sm:block">
        {t.myCourses}
      </Link>
      <Menu.Root dir={rtl ? 'rtl' : 'ltr'}>
        <Menu.Trigger aria-label={t.account}
          className="font-display grid h-10 w-10 place-items-center rounded-full bg-[var(--ink)] text-base font-bold text-white ring-2 ring-white transition hover:scale-105 focus-visible:outline-none focus-visible:ring-[var(--gold)]">
          {initial}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="end" sideOffset={8}
            className="landing z-50 w-64 rounded-2xl p-2 shadow-xl ring-1 ring-black/5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
            <div className="px-3 py-2">
              {name && <p className="font-bold">{name}</p>}
              {user?.email && <p dir="ltr" className={`truncate text-sm text-[var(--ink-soft)] ${rtl ? 'text-right' : ''}`}>{user.email}</p>}
            </div>
            <Menu.Separator className="my-1 h-px bg-black/5" />
            <Menu.Item asChild>
              <Link to="/courses" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-semibold outline-none data-[highlighted]:bg-white">
                <BookOpen className="h-4 w-4 text-[var(--brand)]" /> {t.myCourses}
              </Link>
            </Menu.Item>
            {!installed && (
              <Menu.Item asChild>
                <Link to="/install" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-semibold outline-none data-[highlighted]:bg-white">
                  <Smartphone className="h-4 w-4 text-[var(--brand)]" /> {t.install}
                </Link>
              </Menu.Item>
            )}
            <Menu.Item onSelect={() => { track('logout'); logout(); }}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-[#b5452a] outline-none data-[highlighted]:bg-[var(--coral-soft)]">
              <LogOut className="h-4 w-4" /> {t.logout}
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
