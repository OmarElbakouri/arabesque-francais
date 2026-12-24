import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import poster from '@/assets/professor-video/poster.jpg';
import logoImg from '@/assets/logo.jpg';
import { useInstall } from '@/lib/install';
import type { Copy, Lang } from './copy';
import { rememberCourse, type LandingCourse, type Taught } from './data';
import { track } from './track';
import { rise } from './motion';


const SectionTitle = ({ children, sub }: { children: string; sub?: string }) => (
  <motion.div {...rise} className="text-center">
    <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{children}</h2>
    {sub && <p className="mt-3 text-[var(--ink-soft)]">{sub}</p>}
  </motion.div>
);

export function CoursesSection({ t, lang, courses }: { t: Copy['courses']; lang: Lang; courses: LandingCourse[] }) {
  const [filter, setFilter] = useState<'all' | Taught>('all');
  const shown = courses.filter(c => filter === 'all' || c.taught === filter);
  const mixed = new Set(courses.map(c => c.taught)).size > 1;   // one-language landings need no filter
  return (
    <section id="courses" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle>{t.title}</SectionTitle>
        {mixed && <div role="radiogroup" className="mt-8 flex justify-center gap-2">
          {(['all', 'en', 'fr'] as const).map(f => (
            <button key={f} role="radio" aria-checked={filter === f} onClick={() => { setFilter(f); track('course_filter', { filter: f }); }}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${filter === f ? 'bg-[var(--ink)] text-white' : 'bg-white text-[var(--ink-soft)] ring-1 ring-black/5 hover:text-[var(--ink)]'}`}>
              {f === 'en' && '🇬🇧 '}{f === 'fr' && '🇫🇷 '}{t.filters[f]}
            </button>
          ))}
        </div>}
        {/* A swipeable rail on phones, a grid from tablets up. */}
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {shown.map((c, i) => (
            <motion.article key={c.key} {...rise} transition={{ ...rise.transition, delay: i * .05 }}
              className="group flex w-[78%] shrink-0 snap-center flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-black/5 transition-shadow hover:shadow-[0_20px_40px_-20px_rgba(78,106,136,.4)] sm:w-auto">
              <div className="overflow-hidden">
                <img src={c.cover} alt="" loading="lazy" className="aspect-[20/11] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl font-bold leading-snug">{c.name[lang]}</h3>
                {lang === 'ar' && <p dir="ltr" className="mt-0.5 text-end text-sm text-[var(--ink-soft)]">{c.name[c.taught === 'fr' ? 'fr' : 'en']}</p>}
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-[var(--brand)]">{c.taught === 'en' ? '🇬🇧 English' : '🇫🇷 Français'}</span>
                  {c.levels && <span dir="ltr" className="rounded-full bg-[var(--mint-soft)] px-2.5 py-1 text-[#1f7a5a]">{c.levels}</span>}
                  <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[#8a5d0b]">{t.lessons(c.chapters)}</span>
                </div>
                <Link to="/register" onClick={() => { rememberCourse(c); track('course_start_click', { course: c.key }); }}
                  className="mt-auto pt-5 text-[15px] font-bold text-[var(--brand)] hover:text-[var(--ink)]">
                  {t.start} {lang === 'ar' ? '←' : '→'}
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingSection({ t }: { t: Copy['pricing'] }) {
  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-20">
      <div className="mx-auto max-w-5xl px-5">
        <SectionTitle sub={t.sub}>{t.title}</SectionTitle>
        <div className="mt-12 grid items-start gap-5 md:grid-cols-3">
          {t.plans.map((p, i) => {
            const best = i === 2;
            return (
              <motion.div key={p.name} {...rise} transition={{ ...rise.transition, delay: i * .08 }}
                className={`relative rounded-[28px] p-6 ${best ? 'bg-[var(--ink)] text-white shadow-[0_30px_60px_-25px_rgba(29,42,58,.6)] md:-mt-4 md:pb-10' : 'bg-[var(--cream)] ring-1 ring-black/5'}`}>
                {best && <span className="absolute -top-3 start-6 rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--ink)]">{t.best}</span>}
                <h3 className="font-display text-xl font-bold">{p.name}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-extrabold">{p.price}</span>
                  <span className={best ? 'text-white/70' : 'text-[var(--ink-soft)]'}>{t.currency}</span>
                </p>
                {p.price !== '0' && <p className={`mt-1 text-sm ${best ? 'text-white/70' : 'text-[var(--ink-soft)]'}`}>{t.oneTime}</p>}
                <ul className="mt-6 space-y-3 text-[15px]">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${best ? 'bg-[var(--gold)]' : 'bg-[var(--mint-soft)]'}`}>
                        <Check className={`h-3 w-3 ${best ? 'text-[var(--ink)]' : 'text-[var(--mint)]'}`} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" onClick={() => track('pricing_click', { plan: ['free', 'normal', 'vip'][i] })}
                  style={best ? undefined : { ['--lip' as string]: '#e6dccd' }}
                  className={`btn-press mt-8 block rounded-2xl py-3.5 text-center font-bold ${best ? 'bg-[var(--gold)] text-[var(--ink)]' : 'bg-white text-[var(--ink)] ring-1 ring-black/5'}`}>
                  {p.cta}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ t }: { t: Copy['faq'] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-2xl px-5">
        <SectionTitle>{t.title}</SectionTitle>
        <div className="mt-10 space-y-3">
          {t.items.map((item, i) => {
            const expanded = open === i;
            return (
              <div key={item.q} className="rounded-2xl bg-white ring-1 ring-black/5">
                <h3>
                  <button aria-expanded={expanded} aria-controls={`faq-${i}`} onClick={() => { setOpen(expanded ? null : i); if (!expanded) track('faq_open', { item: i + 1 }); }}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-[17px] font-bold">
                    {item.q}
                    <ChevronDown className={`h-5 w-5 shrink-0 text-[var(--ink-soft)] transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                </h3>
                <motion.div id={`faq-${i}`} initial={false} animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
                  transition={{ duration: .25 }} className="overflow-hidden">
                  <p className="px-5 pb-5 leading-relaxed text-[var(--ink-soft)]">{item.a}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ t, onStart }: { t: Copy['final']; onStart: () => void }) {
  return (
    <section className="px-5 pb-20">
      <motion.div {...rise}
        className="relative mx-auto flex max-w-5xl flex-col items-center gap-8 overflow-hidden rounded-[32px] bg-[var(--gold-soft)] p-8 text-center sm:p-12 md:flex-row md:text-start">
        <div className="blob -bottom-24 end-[-4rem] h-72 w-72 bg-[var(--gold)]/50" />
        <img src={poster} alt="" className="relative h-36 w-36 shrink-0 rounded-full object-cover object-top ring-8 ring-white" />
        <div className="relative flex-1">
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t.title}</h2>
          <p className="mt-2 text-lg text-[var(--ink-soft)]">{t.sub}</p>
        </div>
        <button onClick={onStart} className="btn-press relative rounded-2xl bg-[var(--ink)] px-7 py-4 text-lg font-bold text-white" style={{ ['--lip' as string]: '#000' }}>
          {t.cta}
        </button>
      </motion.div>
    </section>
  );
}

export function LandingFooter({ t, nav }: { t: Copy['footer']; nav: Copy['nav'] }) {
  const { installed } = useInstall();
  return (
    <footer className="border-t border-black/5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-sm text-[var(--ink-soft)] sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2.5">
          <img src={logoImg} alt="" className="h-8 w-8 rounded-lg object-cover" />
          <span className="font-display font-bold text-[var(--ink)]">BCLT Academy</span>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <a href="#courses" className="hover:text-[var(--ink)]">{nav.courses}</a>
          <a href="#pricing" className="hover:text-[var(--ink)]">{nav.pricing}</a>
          <a href="#faq" className="hover:text-[var(--ink)]">{nav.faq}</a>
          <Link to="/login" className="hover:text-[var(--ink)]">{nav.login}</Link>
          {!installed && <Link to="/install" className="hover:text-[var(--ink)]">{nav.install}</Link>}
        </nav>
        <p>© {new Date().getFullYear()} BCLT Academy · {t.rights}</p>
      </div>
    </footer>
  );
}
