import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Loader2, Lock, MessageCircle, Mic, Play, Sparkles, UserPlus } from 'lucide-react';
import logoImg from '@/assets/logo.jpg';
import professorPoster from '@/assets/professor-video/poster.jpg';
import { BrandPage, Pill, PressButton, pressClass } from '@/components/brand/brand';
import HLSVideoPlayer from '@/components/HLSVideoPlayer';
import ChapterQuiz from '@/components/ChapterQuiz';
import VoiceQuiz from '@/components/VoiceQuiz';
import api from '@/lib/api';
import { ensureGuest, guestQuizDone, rememberFreeLesson, rememberGuestQuizDone } from '@/lib/guest';
import { useAuthStore } from '@/stores/authStore';
import { hasLiveSession } from '@/pages/landing/session';
import { rememberTrack } from '@/pages/landing/prefs';
import { track } from '@/pages/landing/track';

interface FreeLessonData {
  courseId: number; courseName: string; language: string; chapterId: number; title: string; content: string | null;
  thematicGroup: number; videos: { id: number; title: string; videoUrl: string }[]; aiEnabled: boolean; professorMinutes: number;
}
type Tab = 'text' | 'quiz' | 'professor' | 'vocal';

/** Invitation shown once the visitor has used the free exercises or the professor. */
function SignUpCard({ title, text }: { title: string; text: string }) {
  return (
    <div dir="rtl" className="flex flex-col items-center gap-5 rounded-[28px] bg-[var(--gold-soft)] p-6 text-center text-[var(--ink)] sm:flex-row sm:text-start">
      <img src={professorPoster} alt="الأستاذ أنس" className="h-24 w-24 shrink-0 rounded-3xl object-cover object-top" />
      <div className="flex-1">
        <h3 className="font-display text-2xl font-extrabold">{title}</h3>
        <p className="mt-1 text-[var(--ink-soft)]">{text}</p>
        <Link to="/register" onClick={() => track('free_lesson_signup_click')} className={`${pressClass('gold')} mt-4`}>
          <UserPlus className="h-5 w-5" />أنشئ حسابًا مجانيًا
        </Link>
      </div>
    </div>
  );
}

const LESSON_TEXT = 'overflow-x-auto leading-relaxed text-[var(--ink)] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold '
  + '[&_h3]:font-display [&_h3]:mb-2 [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[var(--brand)] [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 '
  + '[&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-[var(--line)] [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-[var(--line)] [&_th]:bg-[var(--gold-soft)] [&_th]:px-3 [&_th]:py-2 [&_th]:text-start';

const OFFER = 'الحساب المجاني يعطيك 5 مجموعات تمارين ومحادثة من 20 دقيقة مع الأستاذ أنس، ودرسًا إضافيًا.';

/** Prepares the visitor's guest pass, then shows the activity. */
function WithGuest({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<'loading' | 'ready' | string>('loading');
  const load = () => {
    setState('loading');
    ensureGuest().then(() => setState('ready'))
      .catch(e => setState(e?.response?.data?.message || 'تعذّر الاتصال. تحقق من الإنترنت ثم حاول مرة أخرى.'));
  };
  useEffect(load, []);
  if (state === 'ready') return <div dir="ltr">{children}</div>;
  if (state === 'loading') return <div className="grid place-items-center py-16"><Loader2 className="h-9 w-9 animate-spin text-[var(--brand)]" /></div>;
  return (
    <div className="space-y-5">
      <p role="alert" className="text-center font-bold">{state}</p>
      <div className="text-center"><PressButton tone="white" size="sm" onClick={load}>حاول مرة أخرى</PressButton></div>
      <SignUpCard title="تابع التعلّم بحساب مجاني" text={OFFER} />
    </div>
  );
}

/** One full lesson of the French course, open to everyone without an account. */
export default function FreeLesson() {
  const signedIn = hasLiveSession(useAuthStore(s => s.isAuthenticated));
  const { data: lesson, isError, refetch } = useQuery({
    queryKey: ['free-lesson'], enabled: !signedIn, staleTime: 5 * 60_000,
    queryFn: async () => (await api.get<FreeLessonData>('/public/free-lesson')).data,
  });
  const [video, setVideo] = useState(0);
  const [tab, setTab] = useState<Tab>('text');
  const [quizDone] = useState(guestQuizDone);

  useEffect(() => {
    if (signedIn) return;
    const previous = document.title;
    document.title = 'درس مجاني: être و avoir · BCLT Academy';
    rememberTrack('fr');   // the lesson is French: sign-up opens the French courses
    try {
      if (!sessionStorage.getItem('bclt_free_opened')) {
        sessionStorage.setItem('bclt_free_opened', '1');
        api.post('/public/free-lesson/open').catch(() => { /* count only */ });
      }
    } catch { /* no storage: not counted */ }
    return () => { document.title = previous; };
  }, [signedIn]);
  useEffect(() => { if (lesson) rememberFreeLesson(`/learn/${lesson.courseId}?chapter=${lesson.chapterId}`); }, [lesson]);

  if (signedIn) return <Navigate to="/courses" replace />;

  const tabs: { key: Tab; icon: typeof Play; label: string; note: string }[] = [
    { key: 'text', icon: BookOpen, label: 'اقرأ الدرس', note: 'مجاني' },
    ...(lesson?.aiEnabled ? [
      { key: 'quiz' as const, icon: Sparkles, label: 'تمارين ذكية', note: 'مجموعة واحدة' },
      { key: 'professor' as const, icon: MessageCircle, label: 'تكلّم مع الأستاذ أنس', note: `${lesson.professorMinutes} دقائق` },
    ] : []),
    { key: 'vocal', icon: Mic, label: 'تمارين صوتية', note: 'بحساب مجاني' },
  ];
  const current = lesson?.videos[video];

  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-5xl px-4 pb-16 sm:px-5">
        <header className="flex items-center justify-between py-4">
          <Link to="/french" className="flex items-center gap-2.5 font-display text-lg font-extrabold">
            <img src={logoImg} alt="" className="h-10 w-10 rounded-xl" /><span dir="ltr">BCLT Academy</span>
          </Link>
          <Link to="/register" onClick={() => track('free_lesson_signup_click')} className={pressClass('gold', 'sm')}>إنشاء حساب</Link>
        </header>

        <div className="py-6 text-center">
          <Pill tone="mint">درس مجاني بدون تسجيل</Pill>
          <h1 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl"><bdi dir="ltr">{lesson?.title ?? 'Être et avoir'}</bdi></h1>
          <p className="mt-2 text-[var(--ink-soft)]">شاهد الدرس، تمرّن، ثم تكلّم مع الأستاذ أنس.</p>
        </div>

        {isError && (
          <div role="alert" className="rounded-[28px] bg-white p-8 text-center">
            <p className="font-bold">تعذّر تحميل الدرس.</p>
            <PressButton size="sm" className="mt-4" onClick={() => refetch()}>حاول مرة أخرى</PressButton>
          </div>
        )}
        {!lesson && !isError && <div className="grid place-items-center py-24"><Loader2 className="h-10 w-10 animate-spin text-[var(--brand)]" /></div>}

        {lesson && (
          <>
            {current && (
              <>
                <div dir="ltr" className="aspect-video overflow-hidden rounded-[28px] bg-[var(--ink)]">
                  <HLSVideoPlayer key={current.id} src={current.videoUrl} title={current.title} className="h-full w-full" />
                </div>
                <div className="mt-4 flex justify-center gap-3">
                  {lesson.videos.map((v, i) => (
                    <button key={v.id} type="button" aria-pressed={i === video} onClick={() => setVideo(i)}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition ${i === video ? 'bg-[var(--ink)] text-white' : 'bg-white text-[var(--ink-soft)] ring-1 ring-black/5'}`}>
                      <Play className="h-4 w-4" /><bdi dir="ltr">{i + 1}. {v.title.trim()}</bdi>
                    </button>
                  ))}
                </div>
              </>
            )}

            <div role="tablist" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {tabs.map(({ key, icon: Icon, label, note }) => (
                <button key={key} type="button" role="tab" id={`tab-${key}`} aria-controls="free-panel" aria-selected={tab === key}
                  onClick={() => { setTab(key); track('free_lesson_tab', { tab: key }); }}
                  className={`flex flex-col items-center gap-1 rounded-3xl border-2 p-4 text-center transition ${tab === key ? 'border-[var(--gold)] bg-[var(--gold-soft)]' : 'border-[var(--line)] bg-white hover:border-[var(--gold)]'}`}>
                  <Icon className="h-6 w-6" /><span className="font-bold">{label}</span>
                  <span className="flex items-center gap-1 text-xs text-[var(--ink-soft)]">{key === 'vocal' && <Lock className="h-3 w-3" />}{note}</span>
                </button>
              ))}
            </div>

            <div role="tabpanel" id="free-panel" aria-labelledby={`tab-${tab}`} className="mt-5 rounded-[28px] border border-[var(--line)] bg-white p-4 sm:p-7">
              {tab === 'text' && <div dir="ltr" lang="fr" className={LESSON_TEXT} dangerouslySetInnerHTML={{ __html: lesson.content ?? '' }} />}
              {tab === 'quiz' && (quizDone
                ? <SignUpCard title="أنهيت مجموعتك المجانية" text={OFFER} />
                : <WithGuest>
                    <ChapterQuiz chapterId={lesson.chapterId} chapterTitle={lesson.title} thematicGroup={lesson.thematicGroup} language={lesson.language}
                      onGuestDone={rememberGuestQuizDone} guestCta={<SignUpCard title="أحسنت! تريد المزيد؟" text={OFFER} />} />
                  </WithGuest>)}
              {tab === 'professor' && (
                <WithGuest>
                  <VoiceQuiz chapterId={lesson.chapterId} chapterTitle={lesson.title} thematicGroup={lesson.thematicGroup} language={lesson.language}
                    guestCta={<SignUpCard title="واصل المحادثة مع الأستاذ أنس" text={OFFER} />} />
                </WithGuest>
              )}
              {tab === 'vocal' && <SignUpCard title="التمارين الصوتية للمسجّلين" text={OFFER} />}
            </div>
          </>
        )}
      </div>
    </BrandPage>
  );
}
