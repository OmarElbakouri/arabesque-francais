import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Mic, Volume2, VolumeX, X } from 'lucide-react';
import type { TutorMode } from '@/components/ProfessorVideo';
import type { SophieSpeech } from '@/lib/sophieAudioPlayer';
import cues from '@/assets/landing-demo/cues';
import type { Copy } from './copy';
import { track } from './track';

// The avatar engine (video clips + lip sync) is its own chunk: it loads after the page, when the demo is on screen.
const ProfessorVideo = lazy(() => import('@/components/ProfessorVideo').then(m => ({ default: m.ProfessorVideo })));

type Line = keyof typeof cues;
export type DemoLang = 'en' | 'fr';

// Pre-rendered on the local voice server (Azure voices, lipsync=1); the mouth cues are in cues.ts.
const AUDIO = Object.fromEntries(Object.entries(import.meta.glob<string>('@/assets/landing-demo/*.mp3', { eager: true, import: 'default' }))
  .map(([path, url]) => [path.split('/').pop()!.replace('.mp3', ''), url])) as Record<Line, string>;

/** The taught language inside an Arabic line: isolated so punctuation stays where it belongs. */
const T = ({ children }: { children: ReactNode }) => (
  <bdi dir="ltr" className="whitespace-nowrap font-semibold text-[var(--brand)]">{children}</bdi>
);
const Gloss = ({ children }: { children: ReactNode }) => (
  <span className="block text-[13px] text-[var(--ink-soft)]">{children}</span>
);

interface Script {
  lines: [Line, ReactNode][];   // hello, explanation, repeat-after-me
  learner: string;
  fix: [Line, ReactNode];
  wrong: string;
  right: string;
}

const SCRIPTS: Record<DemoLang, Script> = {
  en: {
    lines: [
      ['hello', <><span dir="ltr" className="block font-semibold">Hi! I'm Professor Anas.</span><Gloss>مرحبًا! أنا الأستاذ أنس.</Gloss></>],
      ['today', <>اليوم سنتعلّم كيف نقدّم أنفسنا بالإنجليزية.</>],
      ['repeat', <>كرّر بعدي: <T>Nice to meet you.</T><Gloss>«سعدتُ بلقائك»</Gloss></>],
    ],
    learner: 'Nice to meeting you.',
    fix: ['fix', <>ممتاز! فقط قل <T>meet</T> وليس <T>meeting</T>.</>],
    wrong: 'meeting', right: 'meet',
  },
  fr: {
    lines: [
      ['fr_hello', <><span dir="ltr" className="block font-semibold">Bonjour ! Je suis le professeur Anas.</span><Gloss>مرحبًا! أنا الأستاذ أنس.</Gloss></>],
      ['fr_today', <>اليوم سنتعلّم كيف نتكلّم عن أنفسنا بالفرنسية.</>],
      ['fr_repeat', <>كرّر بعدي: <T>J'ai vingt ans.</T><Gloss>«عمري عشرون سنة»</Gloss></>],
    ],
    learner: 'Je suis vingt ans.',
    fix: ['fr_fix', <>ممتاز! لكن بالفرنسية نقول <T>J'ai vingt ans</T> وليس <T>Je suis</T>.</>],
    wrong: 'Je suis', right: "J'ai",
  },
};

type Msg = { id: string; from: 'tutor' | 'you'; body: ReactNode; fix?: boolean };

/**
 * A scripted 20-second mini-lesson played by the real avatar engine: pre-rendered voice lines (muted until the visitor
 * asks for sound) drive the gestures and lip sync, and the chat below follows the script. Runs only while in view.
 */
export function HeroDemo({ t, initialLang, suspended = false, locked = false }: { t: Copy['demo']; initialLang: DemoLang; suspended?: boolean; locked?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const audios = useRef<Partial<Record<Line, HTMLAudioElement>>>({});
  const soundRef = useRef(false);
  const [lang, setLang] = useState<DemoLang>(initialLang);
  const [sound, setSound] = useState(false);
  const [visible, setVisible] = useState(false);
  const [run, setRun] = useState(0);
  const [mode, setMode] = useState<TutorMode>('idle');
  const [speech, setSpeech] = useState<SophieSpeech>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typed, setTyped] = useState('');
  // The avatar's clips (~3 MB) load only once the page itself has finished loading and the demo is on screen.
  const [engine, setEngine] = useState(false);

  useEffect(() => setLang(initialLang), [initialLang]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || engine) return;
    const start = () => setEngine(true);
    if (document.readyState === 'complete') {
      const handle = window.setTimeout(start, 150);
      return () => window.clearTimeout(handle);
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, [visible, engine]);

  useEffect(() => {
    if (!visible || !engine || suspended) return;
    const script = SCRIPTS[lang];
    let cancelled = false;
    let playing: HTMLAudioElement | null = null;
    const timers: number[] = [];
    const sleep = (ms: number) => new Promise<void>(resolve => { timers.push(window.setTimeout(resolve, ms)); });
    const audioFor = (line: Line) => (audios.current[line] ??= Object.assign(new Audio(AUDIO[line]), { preload: 'auto' }));

    const say = (line: Line) => new Promise<void>(resolve => {
      const audio = audioFor(line);
      const lineCues = cues[line];
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        audio.removeEventListener('ended', finish);
        setSpeech(null);
        resolve();
      };
      audio.currentTime = 0;
      audio.muted = !soundRef.current;
      audio.addEventListener('ended', finish);
      // If the browser blocks playback, the script still moves on.
      timers.push(window.setTimeout(finish, ((lineCues[lineCues.length - 1]?.end ?? 3) + 1.5) * 1000));
      playing = audio;
      setSpeech({ audio, clip: AUDIO[line], cues: lineCues });
      void audio.play().catch(() => {});
    });
    const push = (msg: Omit<Msg, 'id'>) => setMsgs(m => [...m, { ...msg, id: `${msg.from}-${m.length}-${Date.now()}` }]);

    (async () => {
      while (!cancelled) {
        setMsgs([]); setTyped(''); setMode('idle');
        await sleep(250); if (cancelled) return;
        for (const [line, body] of script.lines) {
          push({ from: 'tutor', body });
          await say(line); if (cancelled) return;
          await sleep(350); if (cancelled) return;
        }
        setMode('listening'); push({ from: 'you', body: null });
        await sleep(1100);
        for (let i = 1; i <= script.learner.length && !cancelled; i++) { setTyped(script.learner.slice(0, i)); await sleep(55); }
        if (cancelled) return;
        setMode('thinking');
        await sleep(1200); if (cancelled) return;
        setMode('encouraging'); push({ from: 'tutor', body: script.fix[1], fix: true });
        await say(script.fix[0]); if (cancelled) return;
        setMode('idle');
        await sleep(3500);
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      playing?.pause();
      setSpeech(null);
    };
  }, [visible, engine, run, lang, suspended]);

  const toggleSound = () => {
    const next = !sound;
    soundRef.current = next;
    setSound(next);
    track('demo_sound', { on: next });
    if (next) setRun(r => r + 1);  // start the lesson over, now audible
    else Object.values(audios.current).forEach(a => { if (a) a.muted = true; });
  };

  const script = SCRIPTS[lang];
  return (
    <div ref={root} className="relative w-full rounded-[32px] bg-white p-3 shadow-[0_30px_60px_-20px_rgba(78,106,136,.35)] ring-1 ring-black/5">
      <div className="relative h-[290px] overflow-hidden rounded-[24px] sm:h-[330px]">
        {/* First paint: a 13 KB still, preloaded from index.html; the moving avatar replaces it after load. */}
        <img src="/landing/hero-poster.webp" alt="" width={720} height={640} {...{ fetchpriority: 'high' }}
          className="absolute inset-0 h-full w-full bg-[#e9d2bd] object-cover" style={{ objectPosition: '50% 0%' }} />
        {engine && (
          <Suspense fallback={null}>
            <ProfessorVideo mode={mode} speech={speech} greet focus="face" />
          </Suspense>
        )}
        <span className="absolute start-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--ink)] backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--coral)]" /> {t.live}
        </span>
        <button onClick={toggleSound} aria-pressed={sound}
          className="absolute end-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[rgba(29,42,58,.82)] px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-[rgb(29,42,58)]">
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {sound ? t.soundOff : t.soundOn}
        </button>
        {!locked && <div role="tablist" aria-label={t.pick} className="absolute inset-x-0 bottom-3 z-20 flex justify-center">
          <div className="flex rounded-full bg-white/90 p-1 text-xs font-bold shadow-sm backdrop-blur">
            {(['en', 'fr'] as const).map(l => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => { setLang(l); track('demo_language', { lang: l }); }}
                className={`rounded-full px-3 py-1 transition ${lang === l ? 'bg-[var(--ink)] text-white' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`}>
                {l === 'en' ? '🇬🇧 English' : '🇫🇷 Français'}
              </button>
            ))}
          </div>
        </div>}
      </div>

      <div dir="rtl" className="flex h-[220px] flex-col justify-end gap-2 overflow-hidden px-1 pb-1 pt-3 text-[15px] leading-relaxed">
        <AnimatePresence initial={false}>
          {msgs.slice(-2).map(m => m.from === 'you' ? (
            <motion.div key={m.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: .3 }}
              className="max-w-[80%] self-end rounded-2xl rounded-tl-md bg-[var(--gold-soft)] px-4 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#9a6a10]"><Mic className="h-3.5 w-3.5" />{t.you}</div>
              {typed ? (
                <span dir="ltr" className="block font-medium">{typed}{mode === 'listening' && <span className="caret">|</span>}</span>
              ) : (
                <span className="flex h-6 items-center gap-1" aria-label={t.listening}>
                  {[0, 1, 2, 3, 4].map(i => <span key={i} className="wave-bar h-5 w-1 rounded-full bg-[var(--gold-deep)]" style={{ animationDelay: `${i * 0.12}s` }} />)}
                </span>
              )}
            </motion.div>
          ) : (
            <motion.div key={m.id} layout initial={{ opacity: 0, y: 12, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: .3 }}
              className="max-w-[88%] self-start rounded-2xl rounded-tr-md bg-[var(--brand-soft)] px-4 py-2.5">
              {m.body}
              {m.fix && (
                <div dir="ltr" className="mt-2 flex items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--coral-soft)] px-2 py-0.5 text-[#b5452a] line-through"><X className="h-3.5 w-3.5" />{script.wrong}</span>
                  <span className="text-[var(--ink-soft)]">→</span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--mint-soft)] px-2 py-0.5 font-semibold text-[#1f7a5a]"><Check className="h-3.5 w-3.5" />{script.right}</span>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
