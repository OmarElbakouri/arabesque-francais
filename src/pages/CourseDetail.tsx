import { useState, useEffect } from 'react';
import { ChapterTitle, MixedText, dirOf } from '@/lib/textDirection';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Lock, BookOpen, Video, FileText, CheckCircle, ArrowRight, Sparkles, Clock, Mic, Languages, Gift, BarChart3, Loader2 } from 'lucide-react';
import { courseService, CoursePublic } from '@/services/courseService';
import { useToast } from '@/hooks/use-toast';
import { SecureImage } from '@/components/SecureImage';
import { getFullUrl } from '@/lib/utils';
import { BrandPage, Pill, PressButton, pressClass } from '@/components/brand/brand';
import { rise } from '@/pages/landing/motion';
import { presentationFor } from '@/pages/landing/data';
import { ExplanationSwitch, type Explanation } from '@/components/brand/ExplanationSwitch';

const LEVEL_ICON: Record<string, string> = { 'Débutant': '🌱', 'Intermédiaire': '🚀', 'Avancé': '👑' };

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [course, setCourse] = useState<CoursePublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasTutor, setHasTutor] = useState(false);
  // Explanation language chosen for this course (null until the student view answers) and the chapter titles
  // and descriptions in that language.
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [studentDescription, setStudentDescription] = useState<string | null>(null);
  const [studentText, setStudentText] = useState<Map<number, { title: string; description?: string | null }>>(new Map());
  // Per-chapter access and numbering come from the student API (the public course endpoint only locks whole
  // courses, and names the fields locked/orderIndex, not isLocked/displayOrder).
  const [access, setAccess] = useState<Map<number, { locked: boolean; order: number }>>(new Map());

  useEffect(() => {
    if (id) {
      loadCourse(Number(id));
    }
  }, [id]);

  const loadCourse = async (courseId: number, quiet = false) => {
    if (!quiet) setLoading(true);
    // The student view gives per-chapter access and the tutor flag; if it fails, the public course still shows.
    const [publicCourse, studentCourse] = await Promise.allSettled([
      courseService.getPublicCourseById(courseId),
      courseService.getStudentCourse(courseId),
    ]);
    if (studentCourse.status === 'fulfilled') {
      const ch = studentCourse.value.chapters ?? [];
      setHasTutor(ch.some(c => c.hasVoiceTutor));
      setAccess(new Map(ch.map(c => [c.id, { locked: !!c.locked, order: c.orderIndex }])));
      setStudentText(new Map(ch.map(c => [c.id, { title: c.title, description: c.description }])));
      setStudentDescription(studentCourse.value.description ?? null);
      const e = studentCourse.value.explanation;
      setExplanation(e === 'ar' || e === 'fr' ? e : null);
    } else {
      setHasTutor(false);
      setAccess(new Map());
      setStudentText(new Map());
      setStudentDescription(null);
      setExplanation(null);
    }
    if (publicCourse.status === 'fulfilled') {
      setCourse(publicCourse.value);
    } else {
      console.error('Erreur lors du chargement du cours:', publicCourse.reason);
      setCourse(null);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger le cours',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <BrandPage>
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[var(--gold-deep)]" />
          <p className="font-medium text-[var(--ink-soft)]">Chargement du cours...</p>
        </div>
      </BrandPage>
    );
  }

  if (!course) {
    return (
      <BrandPage>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
          <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-[var(--brand-soft)]">
            <BookOpen className="h-10 w-10 text-[var(--brand)]" />
          </div>
          <h2 className="font-display mb-5 text-2xl font-bold">Cours introuvable</h2>
          <PressButton onClick={() => navigate('/courses')}>
            <ArrowRight className="h-4 w-4" /> Retour aux cours
          </PressButton>
        </div>
      </BrandPage>
    );
  }

  const p = presentationFor(course.imageUrl);
  const title = p?.name.ar ?? course.name;
  const taught = p?.taught ?? (course.language === 'en' ? 'en' : 'fr');
  const isLocked = (chapterId: number) => access.get(chapterId)?.locked ?? false;
  const chapters = (course.chapters ?? []).map((c, i) => ({
    ...c,
    isLocked: isLocked(c.id),
    displayOrder: access.get(c.id)?.order ?? (c as { orderIndex?: number }).orderIndex ?? i + 1,
  }));
  const chapterCount = course.publishedChapters || course.totalChapters || chapters.length;
  const unlockedChapters = chapters.filter(c => !c.isLocked).length;
  const lockedChapters = chapters.length - unlockedChapters;
  const progressPercent = chapters.length > 0 ? (unlockedChapters / chapters.length) * 100 : 100;
  const firstUnlocked = chapters.find(c => !c.isLocked);
  const start = () => navigate(`/learn/${course.id}`);

  // Facts only: each line is true for this course (or not shown).
  const facts: { icon: typeof BookOpen; text: string; tone: string }[] = [
    { icon: BookOpen, text: `${chapterCount} درسًا`, tone: 'bg-[var(--gold-soft)] text-[var(--gold-ink)]' },
    ...(p?.levels ? [{ icon: BarChart3, text: `المستوى ${p.levels}`, tone: 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' }] : []),
    ...((explanation ?? (p?.arabic ? 'ar' : null))
      ? [{ icon: Languages, text: (explanation ?? 'ar') === 'ar' ? 'الشرح بالعربية' : 'الشرح بالفرنسية', tone: 'bg-[var(--brand-soft)] text-[var(--brand)]' }]
      : []),
    ...(hasTutor ? [{ icon: Mic, text: 'محادثة صوتية مع الأستاذ أنس (ذكاء اصطناعي)', tone: 'bg-[var(--coral-soft)] text-[var(--coral-ink)]' }] : []),
    ...(lockedChapters > 0 && firstUnlocked ? [{ icon: Gift, text: 'الدرس الأول مجاني', tone: 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' }] : []),
  ];

  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-5 sm:pt-8">
        <Link to="/courses" className={pressClass('white', 'sm')}>
          <ArrowRight className="h-4 w-4" /> <bdi>Retour aux cours</bdi>
        </Link>

        {/* Header */}
        <motion.section {...rise} className="mt-6 grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="order-2 lg:order-1">
            <div className="flex flex-wrap gap-2">
              <Pill tone="brand">{taught === 'en' ? '🇬🇧 English' : '🇫🇷 Français'}</Pill>
              {p?.levels ? <Pill tone="mint" dir="ltr">{p.levels}</Pill> : course.level && <Pill tone="mint" dir="ltr">{LEVEL_ICON[course.level]} {course.level}</Pill>}
              <Pill tone="gold" dir="ltr">{chapterCount} chapitres</Pill>
            </div>
            <h1 className="font-display mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
            {p && <p dir="ltr" className="mt-1 text-end text-lg text-[var(--ink-soft)]">{course.name}</p>}
            {(studentDescription || course.description) && (
              <p dir="auto" className="mt-4 text-lg leading-relaxed text-[var(--ink-soft)]">{studentDescription || course.description}</p>
            )}
            <PressButton size="lg" className="mt-7" onClick={start}>
              <Play className="h-5 w-5 fill-current" /> <bdi>Commencer le cours</bdi>
            </PressButton>
          </div>
          <div className="order-1 lg:order-2">
            <button type="button" onClick={start} aria-label="Commencer le cours"
              className="group relative block w-full overflow-hidden rounded-[28px] shadow-[0_30px_60px_-30px_rgba(78,106,136,.5)] ring-1 ring-black/5">
              {course.imageUrl ? (
                <SecureImage src={course.imageUrl} alt="" className="aspect-[20/11] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              ) : (
                <div className="grid aspect-[20/11] w-full place-items-center bg-[var(--brand-soft)] text-7xl">{LEVEL_ICON[course.level] ?? '📚'}</div>
              )}
              <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/20">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-[var(--gold)] shadow-[0_4px_0_var(--gold-deep)] transition-transform group-hover:scale-105">
                  <Play className="h-7 w-7 fill-[var(--ink)] text-[var(--ink)]" />
                </span>
              </span>
            </button>
          </div>
        </motion.section>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* About */}
            <section className="rounded-[28px] bg-white p-6 ring-1 ring-black/5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold"><bdi>À propos de cette formation</bdi></h2>
                {explanation && (
                  <ExplanationSwitch courseId={course.id} value={explanation} onChanged={() => loadCourse(course.id, true)} />
                )}
              </div>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {facts.map(f => (
                  <li key={f.text} className="flex items-center gap-3 rounded-2xl bg-[var(--cream)] p-3">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${f.tone}`}><f.icon className="h-[18px] w-[18px]" /></span>
                    <span className="text-[15px] font-semibold">{f.text}</span>
                  </li>
                ))}
              </ul>
              {course.pdfUrl && (
                <a href={getFullUrl(course.pdfUrl)} download target="_blank" rel="noopener noreferrer" className={`${pressClass('white', 'sm')} mt-5`}>
                  <FileText className="h-4 w-4" /> <bdi>Télécharger le syllabus</bdi>
                </a>
              )}
            </section>

            {/* Chapters */}
            <section className="rounded-[28px] bg-white p-4 ring-1 ring-black/5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1">
                <div>
                  <h2 className="font-display text-2xl font-extrabold"><bdi>Contenu du cours</bdi></h2>
                  <p className="text-sm text-[var(--ink-soft)]"><bdi>{chapterCount} chapitres</bdi></p>
                </div>
                {lockedChapters > 0 && <Pill tone="gold"><Lock className="h-3 w-3" /> <bdi>Contenu Premium</bdi></Pill>}
              </div>

              {lockedChapters > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[var(--gold-soft)] p-4 sm:flex-row sm:items-center">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--gold)]"><Lock className="h-5 w-5 text-[var(--ink)]" /></span>
                  <div dir="ltr" className="flex-1 text-left">
                    <p className="font-bold text-[var(--gold-ink)]">Contenu Premium</p>
                    <p className="text-sm text-[var(--gold-ink)]">{lockedChapters} chapitres nécessitent un abonnement NORMAL ou VIP</p>
                  </div>
                  <Link to="/premium-plans" className={pressClass('ink', 'sm')}><Sparkles className="h-4 w-4" /> <bdi>Passer à Premium</bdi></Link>
                </div>
              )}

              {chapters.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[var(--brand-soft)]">
                    <BookOpen className="h-8 w-8 text-[var(--brand)]" />
                  </div>
                  <p className="text-[var(--ink-soft)]">Aucun chapitre disponible pour le moment</p>
                </div>
              ) : (
                <ol className="mt-4 space-y-2">
                  {chapters.map(chapter => {
                    const locked = chapter.isLocked;
                    const open = () => { if (!locked) navigate(`/learn/${course.id}?chapter=${chapter.id}`); };
                    return (
                      <li key={chapter.id}>
                        <button type="button" onClick={open} disabled={locked} aria-label={locked ? 'Chapitre verrouillé' : undefined}
                          className={`group flex w-full items-center gap-4 rounded-2xl p-3 text-start transition sm:p-4 ${locked ? 'cursor-not-allowed bg-[color-mix(in_srgb,var(--cream)_60%,transparent)]' : 'bg-[var(--cream)] hover:bg-[var(--cream-deep)] hover:ring-1 hover:ring-[color-mix(in_srgb,var(--gold)_40%,transparent)]'}`}>
                          <span className={`font-display grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-bold ${locked ? 'bg-black/5 text-[var(--ink-soft)]' : 'bg-white text-[var(--ink)] ring-1 ring-black/5'}`}>
                            {chapter.displayOrder}
                          </span>
                          <span className={`min-w-0 flex-1 ${locked ? 'opacity-60' : ''}`}>
                            <span className="block font-bold"><ChapterTitle title={studentText.get(chapter.id)?.title || chapter.title} /></span>
                            {(studentText.get(chapter.id)?.description ?? chapter.description) && (
                              <MixedText as="p" dir={dirOf(studentText.get(chapter.id)?.description ?? chapter.description)} text={(studentText.get(chapter.id)?.description ?? chapter.description)!} className="mt-0.5 line-clamp-1 text-sm text-[var(--ink-soft)]" />
                            )}
                            {(chapter.durationMinutes > 0 || chapter.videoUrl || chapter.pdfUrl) && (
                              <span dir="ltr" className="mt-1.5 flex flex-wrap justify-end gap-1.5">
                                {chapter.durationMinutes > 0 && <Pill tone="plain" className="py-0.5"><Clock className="h-3 w-3" /> {chapter.durationMinutes} min</Pill>}
                                {chapter.videoUrl && <Pill tone="plain" className="py-0.5"><Video className="h-3 w-3" /> Vidéo</Pill>}
                                {chapter.pdfUrl && <Pill tone="plain" className="py-0.5"><FileText className="h-3 w-3" /> PDF</Pill>}
                              </span>
                            )}
                          </span>
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${locked ? 'bg-black/5' : 'bg-[var(--gold)] shadow-[0_3px_0_var(--gold-deep)] transition-transform group-hover:scale-105'}`}>
                            {locked ? <Lock className="h-4 w-4 text-[var(--ink-soft)]" /> : <Play className="h-4 w-4 fill-[var(--ink)] text-[var(--ink)]" />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-4 rounded-[28px] bg-white p-6 ring-1 ring-black/5">
              <div>
                <div dir="ltr" className="mb-2 flex justify-between text-sm">
                  <span className="text-[var(--ink-soft)]">Accès au contenu</span>
                  <span className="font-bold">{Math.round(progressPercent)}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[var(--cream-deep)]">
                  <div className="h-full rounded-full bg-[var(--mint)]" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
              <dl dir="ltr" className="space-y-2 text-[15px]">
                <div className="flex items-center justify-between rounded-2xl bg-[var(--cream)] px-4 py-3">
                  <dt className="text-[var(--ink-soft)]">Niveau</dt>
                  <dd className="font-bold">{p?.levels ?? `${LEVEL_ICON[course.level] ?? ''} ${course.level}`}</dd>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[var(--cream)] px-4 py-3">
                  <dt className="text-[var(--ink-soft)]">Chapitres</dt>
                  <dd className="font-bold">{chapterCount}</dd>
                </div>
                {course.durationHours > 0 && (
                  <div className="flex items-center justify-between rounded-2xl bg-[var(--cream)] px-4 py-3">
                    <dt className="text-[var(--ink-soft)]">Durée totale</dt>
                    <dd className="font-bold">{course.durationHours}h</dd>
                  </div>
                )}
              </dl>
              {lockedChapters > 0 ? (
                <div className="space-y-3 border-t border-black/5 pt-4">
                  <p dir="ltr" className="text-left text-sm text-[var(--ink-soft)]">Certains chapitres sont verrouillés. Passez à Premium pour un accès complet.</p>
                  <Link to="/premium-plans" className={`${pressClass('gold')} w-full`}><Sparkles className="h-4 w-4" /> <bdi>Passer à Premium</bdi></Link>
                </div>
              ) : (
                <div dir="ltr" className="flex items-center gap-2 rounded-2xl bg-[var(--mint-soft)] p-3 text-[var(--mint-ink)]">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span className="text-sm font-semibold">Accès complet à tous les chapitres</span>
                </div>
              )}
              <PressButton tone="white" className="w-full" onClick={start}>
                <Play className="h-4 w-4" /> <bdi>Commencer maintenant</bdi>
              </PressButton>
            </div>
          </aside>
        </div>
      </div>
    </BrandPage>
  );
}
