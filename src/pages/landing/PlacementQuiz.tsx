import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Copy, Lang } from './copy';
import { RECOMMEND, rememberCourse, type Goal, type LandingCourse, type Taught } from './data';
import { track } from './track';

type Answers = { taught?: Taught; goal?: Goal; level?: 0 | 1 | 2 };

/** Three taps → a recommended course → sign-up. Pure front end: answers stay in the browser. */
export function PlacementQuiz({ open, onOpenChange, t, lang, courses, only }: {
  open: boolean; onOpenChange: (open: boolean) => void; t: Copy['quiz']; lang: Lang; courses: LandingCourse[];
  /** One-language landing: the language question is skipped. */
  only?: Taught;
}) {
  const navigate = useNavigate();
  const start: Answers = only ? { taught: only } : {};
  const [answers, setAnswers] = useState<Answers>(start);
  const rtl = lang === 'ar';
  const Back = rtl ? ArrowRight : ArrowLeft;

  const step = !answers.taught ? 0 : !answers.goal ? 1 : answers.level === undefined ? 2 : 3;
  const first = only ? 1 : 0;   // the first step this landing asks
  const course = answers.taught && answers.goal ? courses.find(c => c.key === RECOMMEND[answers.taught!][answers.goal!]) : undefined;

  const back = () => setAnswers(a => step === 3 ? { ...a, level: undefined } : step === 2 ? { ...a, goal: undefined } : start);
  const reset = (next: boolean) => { onOpenChange(next); if (!next) window.setTimeout(() => setAnswers(start), 250); };
  const signUp = () => {
    if (course) rememberCourse(course);
    track('quiz_signup_click', { course: course?.key ?? 'none' });
    navigate('/register');
  };

  const questions: { title: string; options: { emoji: string; label: string; pick: () => void }[] }[] = [
    { title: t.q1, options: [
      { emoji: '🇬🇧', label: t.en, pick: () => { setAnswers({ taught: 'en' }); track('quiz_answer', { step: 1, value: 'en' }); } },
      { emoji: '🇫🇷', label: t.fr, pick: () => { setAnswers({ taught: 'fr' }); track('quiz_answer', { step: 1, value: 'fr' }); } },
    ] },
    { title: t.q2, options: [
      { emoji: '💬', label: t.daily, pick: () => { setAnswers(a => ({ ...a, goal: 'daily' })); track('quiz_answer', { step: 2, value: 'daily' }); } },
      { emoji: '💼', label: t.work, pick: () => { setAnswers(a => ({ ...a, goal: 'work' })); track('quiz_answer', { step: 2, value: 'work' }); } },
      { emoji: '📘', label: t.basics, pick: () => { setAnswers(a => ({ ...a, goal: 'basics' })); track('quiz_answer', { step: 2, value: 'basics' }); } },
    ] },
    { title: t.q3, options: [
      { emoji: '🌱', label: t.l0, pick: () => { setAnswers(a => ({ ...a, level: 0 })); track('quiz_answer', { step: 3, value: 0 }); } },
      { emoji: '🙂', label: t.l1, pick: () => { setAnswers(a => ({ ...a, level: 1 })); track('quiz_answer', { step: 3, value: 1 }); } },
      { emoji: '🚀', label: t.l2, pick: () => { setAnswers(a => ({ ...a, level: 2 })); track('quiz_answer', { step: 3, value: 2 }); } },
    ] },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={reset}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgba(29,42,58,.45)] backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content dir={rtl ? 'rtl' : 'ltr'} lang={lang}
          className="landing fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md rounded-t-[28px] p-6 pb-8 shadow-2xl outline-none sm:bottom-auto sm:top-[12vh] sm:rounded-[28px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8">
          <div className="mb-5 flex items-center gap-3">
            {step > first ? (
              <button onClick={back} aria-label={t.back} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-black/5 hover:bg-[var(--cream-deep)]">
                <Back className="h-4 w-4" />
              </button>
            ) : <span className="h-9 w-9" />}
            <div className="flex flex-1 gap-1.5" aria-hidden>
              {[0, 1, 2, 3].slice(first).map(i => (
                <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-[var(--gold)]' : 'bg-black/10'}`} />
              ))}
            </div>
            <Dialog.Close aria-label={t.close} className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-black/5 hover:bg-[var(--cream-deep)]">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: rtl ? -24 : 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: rtl ? 24 : -24 }}
              transition={{ duration: .22 }}>
              {step < 3 ? (
                <>
                  <Dialog.Title className="font-display text-2xl font-extrabold">{questions[step].title}</Dialog.Title>
                  <Dialog.Description className="sr-only">{t.step(step + 1 - first, 3 - first)}</Dialog.Description>
                  <div className="mt-5 grid gap-3">
                    {questions[step].options.map(o => (
                      <button key={o.label} onClick={o.pick}
                        className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 text-start text-lg font-semibold ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-[var(--gold)] focus-visible:ring-2 focus-visible:ring-[var(--gold)]">
                        <span className="text-2xl" aria-hidden>{o.emoji}</span>{o.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : course && (
                <>
                  <Dialog.Title className="font-display text-2xl font-extrabold">{t.result}</Dialog.Title>
                  <Dialog.Description className="sr-only">{course.name[lang]}</Dialog.Description>
                  <div className="mt-5 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
                    <img src={course.cover} alt="" className="aspect-[20/11] w-full object-cover" />
                    <div className="p-4">
                      <p className="font-display text-xl font-bold">{course.name[lang]}</p>
                      <p className="mt-1 text-sm text-[var(--ink-soft)]">{t.tips[answers.level ?? 0]}</p>
                    </div>
                  </div>
                  <button onClick={signUp} className="btn-press mt-5 w-full rounded-2xl bg-[var(--gold)] py-4 text-lg font-bold text-[var(--ink)]">
                    {t.signup}
                  </button>
                  <button onClick={() => setAnswers(start)} className="mt-3 w-full py-2 text-sm font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]">
                    {t.redo}
                  </button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
