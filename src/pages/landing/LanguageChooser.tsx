import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import logoImg from '@/assets/logo.jpg';
import { useAuthStore } from '@/stores/authStore';
import { AccountMenu } from './AccountMenu';
import { InstallLink } from './InstallLink';
import { hasLiveSession } from './session';
import { rise } from './motion';
import { CHOOSER, COPY, LANGS, PAGE_TITLES, type Lang, type Track } from './copy';
import { lastChoice, saveLang, savedLang } from './prefs';
import { track } from './track';
import './landing.css';

/** The home page: pick English (→ /english) or French (→ /french). */
export default function LanguageChooser() {
  const [lang, setLangState] = useState<Lang>(savedLang);
  const [last] = useState<Track | null>(lastChoice);
  const signedIn = hasLiveSession(useAuthStore(s => s.isAuthenticated));
  const t = CHOOSER[lang];
  const nav = COPY[lang].nav;
  const rtl = lang === 'ar';
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  const setLang = (next: Lang) => {
    setLangState(next);
    track('language_switch', { lang: next, page: 'chooser' });
    saveLang(next);
  };

  useEffect(() => {
    const link = Object.assign(document.createElement('link'), { rel: 'canonical', href: 'https://www.bcltacademy.com/' });
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLES[lang];
    return () => { document.title = previous; };
  }, [lang]);

  const cards: { id: Track; to: string; flag: string; name: string; line: string; bg: string; ring: string }[] = [
    { id: 'en', to: '/english', flag: '🇬🇧', ...t.en, bg: 'bg-[var(--brand-soft)]', ring: 'hover:ring-[var(--brand)]' },
    { id: 'fr', to: '/french', flag: '🇫🇷', ...t.fr, bg: 'bg-[var(--gold-soft)]', ring: 'hover:ring-[var(--gold-deep)]' },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="landing flex min-h-screen flex-col overflow-x-hidden">
      <header className="relative z-10">
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoImg} alt="" className="h-9 w-9 rounded-xl object-cover" />
            <span className="font-display hidden text-lg font-bold sm:inline">BCLT Academy</span>
          </Link>
          <div className="ms-auto flex items-center gap-3">
            <div role="radiogroup" aria-label="Language" className="flex rounded-full bg-white p-1 text-sm font-semibold ring-1 ring-black/5">
              {LANGS.map(l => (
                <button key={l.id} role="radio" aria-checked={lang === l.id} onClick={() => setLang(l.id)}
                  className={`h-7 min-w-9 rounded-full px-2.5 transition ${lang === l.id ? 'bg-[var(--ink)] text-white' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`}>
                  {l.label}
                </button>
              ))}
            </div>
            {signedIn
              ? <AccountMenu t={nav} lang={lang} />
              : <Link to="/login" className="btn-press whitespace-nowrap rounded-2xl bg-[var(--brand)] px-3 py-2 text-sm font-bold text-white [--lip:#364c64] sm:px-4 sm:text-[15px]">{nav.login}</Link>}
          </div>
        </nav>
      </header>

      <main className="relative flex flex-1 items-center">
        <div className="blob -top-24 start-[-8rem] h-80 w-80 bg-[var(--gold-soft)]" />
        <div className="blob bottom-0 end-[-6rem] h-96 w-96 bg-[var(--brand-soft)]" />
        <div className="relative mx-auto w-full max-w-4xl px-5 pb-16 pt-6 sm:pt-10">
          <motion.div {...rise} className="text-center">
            <h1 className={`font-display font-extrabold leading-[1.25] ${rtl ? 'text-[2.3rem] sm:text-5xl' : 'text-[2rem] sm:text-[2.8rem]'}`}>{t.title}</h1>
          </motion.div>

          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5">
            {cards.map((c, i) => (
              <motion.div key={c.id} {...rise} transition={{ ...rise.transition, delay: .08 + i * .08 }}>
                <Link to={c.to} onClick={() => track('chooser_pick', { track: c.id })}
                  className={`group relative flex h-full items-center gap-4 rounded-[28px] bg-white p-5 text-start ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(78,106,136,.45)] hover:ring-2 focus-visible:ring-2 focus-visible:outline-none sm:flex-col sm:gap-0 sm:rounded-[32px] sm:p-8 sm:text-center ${c.ring} ${last === c.id ? 'ring-2 ring-[var(--gold)]' : ''}`}>
                  {last === c.id && (
                    <span className="absolute -top-3 start-6 rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--ink)]">{t.last}</span>
                  )}
                  <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-full text-3xl sm:h-24 sm:w-24 sm:text-5xl ${c.bg}`} aria-hidden>{c.flag}</span>
                  <span className="flex min-w-0 flex-1 flex-col sm:items-center">
                    <h2 className="font-display text-2xl font-extrabold sm:mt-5 sm:text-3xl">{c.name}</h2>
                    <p className="mt-1 text-[15px] leading-relaxed text-[var(--ink-soft)] sm:mt-2 sm:text-[16px]">{c.line}</p>
                  </span>
                  {/* Phones: the whole row is the button; an arrow is enough. */}
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--gold)] text-[var(--ink)] sm:hidden" aria-hidden>
                    <Arrow className="h-5 w-5" />
                  </span>
                  <span className="btn-press mt-6 hidden w-full items-center justify-center gap-2 rounded-2xl bg-[var(--gold)] px-6 py-3.5 text-lg font-bold text-[var(--ink)] sm:inline-flex">
                    {t.cta} <Arrow className="h-5 w-5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center sm:mt-10"><InstallLink label={nav.installPhone} from="chooser" /></div>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-[var(--ink-soft)]">
        © {new Date().getFullYear()} BCLT Academy · {COPY[lang].footer.rights}
      </footer>
    </div>
    </MotionConfig>
  );
}
