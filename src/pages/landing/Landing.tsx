import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpenText, Check, Languages, Mic, Play, Sparkles, X } from 'lucide-react';
import { FREE_LESSON_PATH } from '@/lib/guest';
import logoImg from '@/assets/logo.jpg';
import { useAuthStore } from '@/stores/authStore';
import { Showcase } from './Showcase';
import { HeroDemo } from './HeroDemo';
import { PlacementQuiz } from './PlacementQuiz';
import { AccountMenu } from './AccountMenu';
import { InstallSection } from './InstallSection';
import { hasLiveSession } from './session';
import { CoursesSection, FaqSection, FinalCta, LandingFooter, PricingSection } from './Sections';
import { rise } from './motion';
import { LANGS, copyFor, type Lang, type Track } from './copy';
import { totalLessons, useCatalog } from './data';
import { track } from './track';
import { rememberTrack, saveLang, savedLang } from './prefs';
import './landing.css';

// Folder of the platform tour (public/landing), shown in the /french hero. Set it to undefined to show the Anas demo
// there instead. /english always shows the Anas demo in English (the tour is narrated in French).
const PROMO: string | undefined = '/landing';

const PATHS: Record<Track, string> = { en: '/english', fr: '/french' };

/**
 * A public landing page for one language, Arabic first, with French and English interfaces:
 * /english shows only the English courses (Anas demo in English as the hero); /french only the French courses (the
 * platform tour in the hero, the Anas demo in French below).
 */
export default function Landing({ track: landing }: { track: Track }) {
  const [lang, setLangState] = useState<Lang>(savedLang);
  const [watching, setWatching] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const signedIn = hasLiveSession(useAuthStore(s => s.isAuthenticated));
  const catalog = useCatalog();
  const courses = catalog.filter(c => c.taught === landing);
  const { t, title } = copyFor(lang, landing);
  const promo = landing === 'fr' ? PROMO : undefined;
  const rtl = lang === 'ar';
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  const setLang = (next: Lang) => {
    setLangState(next);
    track('language_switch', { lang: next });
    saveLang(next);
  };

  // Each landing is its own canonical page (the tag would be wrong on the app's other routes).
  useEffect(() => {
    const link = Object.assign(document.createElement('link'), { rel: 'canonical', href: `https://www.bcltacademy.com${PATHS[landing]}` });
    document.head.appendChild(link);
    rememberTrack(landing);
    track('landing_view', { track: landing });
    return () => link.remove();
  }, [landing]);

  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);

  // The mobile sticky button appears once the hero's own buttons are out of view.
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openQuiz = (from: string) => { setQuizOpen(true); track('quiz_open', { from }); };

  const demo = (
    <div className="relative mx-auto w-full max-w-[410px]">
      <HeroDemo t={t.demo} initialLang={landing} locked suspended={watching} />
      {!promo && <div className="float absolute -end-12 top-44 z-30 hidden items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm font-semibold shadow-lg ring-1 ring-black/5 sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--mint-soft)]"><Check className="h-4 w-4 text-[var(--mint)]" /></span>
        {t.badge}
      </div>}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="landing min-h-screen overflow-x-hidden">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-[var(--cream)]/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoImg} alt="" className="h-9 w-9 rounded-xl object-cover" />
            <span className="font-display hidden text-lg font-bold sm:inline">BCLT Academy</span>
          </Link>
          <div className="hidden items-center gap-6 text-[15px] font-medium text-[var(--ink-soft)] md:flex">
            <a href="#courses" className="hover:text-[var(--ink)]">{t.nav.courses}</a>
            <a href="#pricing" className="hover:text-[var(--ink)]">{t.nav.pricing}</a>
            <a href="#faq" className="hover:text-[var(--ink)]">{t.nav.faq}</a>
          </div>
          <div className="ms-auto flex items-center gap-3">
            <div role="radiogroup" aria-label="Language" className="flex rounded-full bg-white p-1 text-sm font-semibold ring-1 ring-black/5">
              {LANGS.map(l => (
                <button key={l.id} role="radio" aria-checked={lang === l.id} onClick={() => setLang(l.id)}
                  className={`h-7 min-w-9 rounded-full px-2.5 transition ${lang === l.id ? 'bg-[var(--ink)] text-white' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`}>
                  {l.label}
                </button>
              ))}
            </div>
            {signedIn ? (
              <AccountMenu t={t.nav} lang={lang} />
            ) : (
              <>
                <Link to="/login" className="btn-press whitespace-nowrap rounded-2xl bg-[var(--brand)] px-3 py-2 text-sm font-bold text-white [--lip:#364c64] sm:px-4 sm:text-[15px]">{t.nav.login}</Link>
                <Link to="/register" onClick={() => track('nav_start_click')} className="btn-press hidden rounded-2xl bg-[var(--gold)] px-4 py-2 text-[15px] font-bold text-[var(--ink)] sm:block">
                  {t.nav.start}
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="blob -top-20 start-[-8rem] h-80 w-80 bg-[var(--gold-soft)]" />
          <div className="blob top-40 end-[-6rem] h-96 w-96 bg-[var(--brand-soft)]" />
          <div className={`relative mx-auto grid items-center px-5 ${promo ? 'max-w-7xl gap-8 pb-12 pt-7 md:py-16 lg:grid-cols-[.94fr_1.06fr] lg:gap-12' : 'max-w-6xl gap-12 pb-20 pt-10 md:pt-16 lg:grid-cols-[1.15fr_.85fr]'}`}>
            <motion.div {...rise} className={promo ? "contents lg:block lg:text-start" : "text-center lg:text-start"}>
              <div className="text-center lg:text-start">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[var(--brand)] shadow-sm ring-1 ring-black/5">
                  <Sparkles className="h-4 w-4 text-[var(--gold-deep)]" /> {t.hero.badge}
                </span>
                <h1 className={`font-display mt-6 font-extrabold leading-[1.2] ${rtl ? 'text-[2.5rem] sm:text-5xl xl:text-[3.6rem]' : 'text-[2.2rem] sm:text-[2.6rem] xl:text-[3.1rem]'}`}>
                  <span className="block">{t.hero.title1}</span>
                  <span className="mt-1 block text-[var(--brand)]">{t.hero.title2}</span>
                </h1>
                <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-[var(--ink-soft)] lg:mx-0">{t.hero.sub}</p>
              </div>
              <div className={promo ? "order-3 lg:mt-8" : "mt-8"}>
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                  <button onClick={() => openQuiz('hero')} className="btn-press inline-flex items-center gap-2 rounded-2xl bg-[var(--gold)] px-7 py-4 text-lg font-bold text-[var(--ink)]">
                    {t.hero.cta} <Arrow className="h-5 w-5" />
                  </button>
                  {landing === 'fr' ? (
                    <Link to={FREE_LESSON_PATH} onClick={() => track('free_lesson_click', { from: 'hero' })} style={{ ['--lip' as string]: '#e6dccd' }}
                      className="btn-press inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-lg font-bold text-[var(--ink)] ring-1 ring-black/5">
                      <Play className="h-5 w-5 text-[var(--gold-deep)]" />{t.freeLesson.cta}
                    </Link>
                  ) : (
                    <a href="#courses" style={{ ['--lip' as string]: '#e6dccd' }}
                      className="btn-press rounded-2xl bg-white px-7 py-4 text-lg font-bold text-[var(--ink)] ring-1 ring-black/5">
                      {t.hero.ctaAlt}
                    </a>
                  )}
                </div>
                <ul className="mt-8 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  {t.hero.stats(courses.length, Math.floor(totalLessons(courses) / 50) * 50).map((s, i) => (
                    <li key={s} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${['bg-[var(--brand-soft)] text-[var(--brand)]', 'bg-[var(--gold-soft)] text-[#8a5d0b]', 'bg-[var(--mint-soft)] text-[#1f7a5a]'][i % 3]}`}>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            <motion.div {...rise} transition={{ ...rise.transition, delay: .1 }} className="relative flex justify-center">
              {promo ? <Showcase promo={promo} signedIn={signedIn} lang={lang} open={watching} setOpen={setWatching} /> : demo}
            </motion.div>
          </div>
        </section>

        {/* One full lesson without an account (French only) */}
        {landing === 'fr' && !signedIn && (
          <section className="mx-auto max-w-6xl px-5 pb-16">
            <motion.div {...rise} className="flex flex-col items-center gap-6 rounded-[32px] bg-[var(--mint-soft)] p-7 text-center md:flex-row md:p-10 md:text-start">
              <div className="flex-1">
                <h2 className="font-display text-3xl font-extrabold">{t.freeLesson.title}</h2>
                <p className="mt-2 text-lg text-[var(--ink-soft)]">{t.freeLesson.sub}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                  {t.freeLesson.points.map(p => <li key={p} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold"><Check className="h-4 w-4 text-[var(--mint)]" />{p}</li>)}
                </ul>
              </div>
              <Link to={FREE_LESSON_PATH} onClick={() => track('free_lesson_click', { from: 'section' })}
                className="btn-press inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[var(--gold)] px-7 py-4 text-lg font-bold text-[var(--ink)]">
                {t.freeLesson.cta} <Arrow className="h-5 w-5" />
              </Link>
            </motion.div>
          </section>
        )}

        <InstallSection t={t.app} />

        {/* How it works */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-6xl px-5">
            <motion.h2 {...rise} className="font-display text-center text-3xl font-extrabold sm:text-4xl">{t.how.title}</motion.h2>
            <div className={promo ? 'mt-12 grid items-center gap-12 lg:grid-cols-2' : 'mt-12'}>
              {promo && demo}
              <div className={promo ? "grid gap-5" : "grid gap-5 md:grid-cols-3"}>
                {t.how.steps.map((step, i) => (
                  <motion.article key={step.title} {...rise} transition={{ ...rise.transition, delay: i * .08 }}
                    className={`relative overflow-hidden rounded-[28px] p-6 transition-transform duration-300 hover:-translate-y-1 ${['bg-[var(--brand-soft)]', 'bg-[var(--gold-soft)]', 'bg-[var(--mint-soft)]'][i]}`}>
                    {!promo && <div className="mb-6 h-40 rounded-2xl bg-white/70 p-4 ring-1 ring-black/5">{VISUALS[i]}</div>}
                    <div className="flex items-center gap-3">
                      <span className="font-display grid h-9 w-9 place-items-center rounded-full bg-white text-lg font-extrabold shadow-sm">{i + 1}</span>
                      <h3 className="font-display text-2xl font-extrabold">{step.title}</h3>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-soft)]">{step.text}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <CoursesSection t={t.courses} lang={lang} courses={courses} />
        <PricingSection t={t.pricing} />
        <FaqSection t={t.faq} />
        <FinalCta t={t.final} onStart={() => openQuiz('final')} />
      </main>

      <LandingFooter t={t.footer} nav={t.nav} />

      {/* Mobile: one thumb-reachable action once the hero buttons have scrolled away. */}
      <AnimatePresence>
        {pastHero && !quizOpen && !watching && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-[var(--cream)]/90 p-3 backdrop-blur-md sm:hidden">
            <button onClick={() => openQuiz('sticky')} className="btn-press w-full rounded-2xl bg-[var(--gold)] py-3.5 text-[17px] font-bold text-[var(--ink)]">{t.hero.cta}</button>
          </motion.div>
        )}
      </AnimatePresence>

      <PlacementQuiz open={quizOpen} onOpenChange={setQuizOpen} t={t.quiz} lang={lang} courses={courses} only={landing} />
    </div>
    </MotionConfig>
  );
}

/** Small product-like illustrations for the three steps (the lesson content itself stays Arabic + English). */
const VISUALS = [
  // Learn: the tutor explains a phrase in Arabic.
  <div key="learn" dir="rtl" className="flex h-full flex-col justify-center gap-2 text-sm">
    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand)]"><BookOpenText className="h-4 w-4" /> الأستاذ أنس</div>
    <div className="rounded-xl rounded-tr-sm bg-[var(--brand-soft)] px-3 py-2">
      <bdi dir="ltr" className="font-semibold">How are you?</bdi> تعني «كيف حالك؟»
    </div>
    <div className="rounded-xl rounded-tr-sm bg-[var(--brand-soft)] px-3 py-2 text-[var(--ink-soft)]">نستعملها مع الأصدقاء والزملاء.</div>
  </div>,
  // Speak: the learner repeats out loud.
  <div key="speak" className="flex h-full flex-col items-center justify-center gap-3">
    <div className="relative grid h-14 w-14 place-items-center rounded-full bg-[var(--gold)] shadow-[0_4px_0_var(--gold-deep)]">
      <span className="absolute inset-0 animate-ping rounded-full bg-[var(--gold)]/40 motion-reduce:animate-none" />
      <Mic className="relative h-6 w-6 text-[var(--ink)]" />
    </div>
    <div className="flex h-6 items-center gap-1">
      {[0, 1, 2, 3, 4, 5, 6].map(i => <span key={i} className="wave-bar h-6 w-1 rounded-full bg-[var(--gold-deep)]" style={{ animationDelay: `${i * 0.1}s` }} />)}
    </div>
    <span dir="ltr" className="text-sm font-semibold">"I'm fine, thank you."</span>
  </div>,
  // Improve: correction + score.
  <div key="improve" className="flex h-full flex-col justify-center gap-3 text-sm">
    <div dir="ltr" className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--coral-soft)] px-2 py-1 text-[#b5452a] line-through"><X className="h-3.5 w-3.5" />She go</span>
      <span className="text-[var(--ink-soft)]">→</span>
      <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-semibold text-[#1f7a5a] ring-1 ring-[var(--mint)]/30"><Check className="h-3.5 w-3.5" />She goes</span>
    </div>
    <div className="flex items-center gap-2">
      <Languages className="h-4 w-4 text-[var(--mint)]" />
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white">
        <div className="h-full w-4/5 rounded-full bg-[var(--mint)]" />
      </div>
      <span className="font-bold text-[#1f7a5a]">16/20</span>
    </div>
  </div>,
];
