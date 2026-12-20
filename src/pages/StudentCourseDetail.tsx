import { useState, useEffect, useRef } from 'react';
import { ChapterTitle, MixedText, dirOf, explainsInArabic as explainsInArabicLang } from '@/lib/textDirection';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { rememberLastCourse } from '@/pages/landing/data';
import {
  Play,
  Lock,
  Clock,
  BookOpen,
  Video,
  FileText,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Download,
  Headphones,
  Circle,
  Crown,
  Sparkles,
  Trophy,
  Pause,
  Mic,
} from 'lucide-react';
import { PressButton, Pill, pressClass } from '@/components/brand/brand';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  courseService,
  StudentCourseDTO,
  StudentChapterDTO,
} from '@/services/courseService';
import { useToast } from '@/hooks/use-toast';
import { ExplanationSwitch } from '@/components/brand/ExplanationSwitch';
import { useAuthStore } from '@/stores/authStore';
import { useCourseContextStore } from '@/stores/courseContextStore';
import { StudentLessonDTO } from '@/services/courseService';
import HLSVideoPlayer from '@/components/HLSVideoPlayer';
import ChapterQuiz from '@/components/ChapterQuiz';
import VoiceQuiz from '@/components/VoiceQuiz';
import VocalExercise from '@/components/VocalExercise';
import communicationProImage from '@/assets/communication-pro.png';

export default function StudentCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuthStore();

  // Check if user has FREE plan (no access to AI Quiz features)
  const isFreePlan = user?.plan === 'FREE';

  const [course, setCourse] = useState<StudentCourseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTimedOut, setLoadingTimedOut] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set());
  const [selectedChapter, setSelectedChapter] = useState<StudentChapterDTO | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<StudentLessonDTO | null>(null);
  const [markingComplete, setMarkingComplete] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('description');
  const tabsRef = useRef<HTMLDivElement>(null);
  const setCourseContext = useCourseContextStore((s) => s.setCourseContext);
  const clearCourseContext = useCourseContextStore((s) => s.clearCourseContext);

  // Keep ?chapter=<id> in the address in step with the open chapter, so a reload or a shared link reopens it.
  useEffect(() => {
    if (!selectedChapter) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('chapter') === String(selectedChapter.id)) return;
    url.searchParams.set('chapter', String(selectedChapter.id));
    window.history.replaceState(window.history.state, '', url);
  }, [selectedChapter?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (courseId) {
      rememberLastCourse(Number(courseId));
      loadCourse(Number(courseId));
    }
    return () => clearCourseContext();
  }, [courseId]);

  useEffect(() => {
    if (selectedChapter?.id) {
      setActiveTab('description');
      setCourseContext({
        courseId: course?.id ?? null,
        courseName: course?.name ?? null,
        chapterId: selectedChapter.id,
        chapterTitle: selectedChapter.title,
      });
    }
  }, [selectedChapter?.id, course?.id]);

  // Loading timeout - show retry button after 15 seconds
  useEffect(() => {
    if (!loading) {
      setLoadingTimedOut(false);
      return;
    }
    const timer = setTimeout(() => setLoadingTimedOut(true), 15000);
    return () => clearTimeout(timer);
  }, [loading]);

  const loadCourse = async (id: number, preserveSelection = false) => {
    const currentChapterId = selectedChapter?.id;
    const currentLessonId = selectedLesson?.id;
    try {
      if (!preserveSelection) {
        setLoading(true);
        setLoadingTimedOut(false);
      }
      const data = await courseService.getStudentCourse(id);
      setCourse(data);

      if (data.chapters && data.chapters.length > 0) {
        const allChapterIds = new Set(data.chapters.map(c => c.id));
        setExpandedChapters(allChapterIds);

        if (preserveSelection && currentChapterId) {
          const restoredChapter = data.chapters.find(c => c.id === currentChapterId);
          if (restoredChapter) {
            setSelectedChapter(restoredChapter);
            if (currentLessonId && restoredChapter.lessons?.length > 0) {
              const restoredLesson = restoredChapter.lessons.find(l => l.id === currentLessonId);
              setSelectedLesson(restoredLesson || restoredChapter.lessons[0]);
            } else if (!currentLessonId && restoredChapter.lessons?.length > 0) {
              // Chapter now has lessons (e.g. after auto-creation) but none was selected before
              setSelectedLesson(restoredChapter.lessons[0]);
            } else if (!restoredChapter.lessons || restoredChapter.lessons.length === 0) {
              setSelectedLesson(null);
            }
          } else {
            const firstUnlocked = data.chapters.find(c => !c.locked);
            if (firstUnlocked) {
              setSelectedChapter(firstUnlocked);
              if (firstUnlocked.lessons?.length > 0) setSelectedLesson(firstUnlocked.lessons[0]);
            }
          }
        } else {
          // ?chapter=<id> (from the course page) opens that chapter if it is unlocked; otherwise the first unlocked one.
          const wanted = Number(new URLSearchParams(window.location.search).get('chapter'));
          const firstUnlocked = data.chapters.find(c => c.id === wanted && !c.locked) ?? data.chapters.find(c => !c.locked);
          if (firstUnlocked) {
            setSelectedChapter(firstUnlocked);
            if (firstUnlocked.lessons && firstUnlocked.lessons.length > 0) {
              setSelectedLesson(firstUnlocked.lessons[0]);
            }
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du cours:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger le cours',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleChapter = (chapterId: number) => {
    setExpandedChapters((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(chapterId)) {
        newSet.delete(chapterId);
      } else {
        newSet.add(chapterId);
      }
      return newSet;
    });
  };

  const handleChapterClick = (chapter: StudentChapterDTO) => {
    if (chapter.locked) {
      // Redirect to premium plans page for locked chapters
      navigate('/premium-plans');
      return;
    }
    setSelectedChapter(chapter);
    setActiveTab('description');
    // Select first lesson of the chapter if available
    if (chapter.lessons && chapter.lessons.length > 0) {
      setSelectedLesson(chapter.lessons[0]);
    } else {
      setSelectedLesson(null);
    }
  };

  const handleLessonClick = (lesson: StudentLessonDTO) => {
    setSelectedLesson(lesson);
  };

  // Get current video URL - prioritize lesson video, then chapter video
  const getCurrentVideoUrl = (): string | null => {
    if (selectedLesson?.videoUrl) {
      return selectedLesson.videoUrl;
    }
    if (selectedChapter?.videoUrl) {
      return selectedChapter.videoUrl;
    }
    return null;
  };

  // Get current content title
  const getCurrentTitle = (): string => {
    if (selectedLesson) {
      return selectedLesson.title;
    }
    return selectedChapter?.title || '';
  };

  const handleMarkChapterComplete = async (chapterId: number, currentlyCompleted: boolean) => {
    try {
      setMarkingComplete(chapterId);
      if (currentlyCompleted) {
        await courseService.markChapterIncomplete(chapterId);
      } else {
        await courseService.markChapterComplete(chapterId);
      }
      // Reload course to update progress, preserving current selection
      if (courseId) {
        await loadCourse(Number(courseId), true);
      }
      toast({
        title: 'Succès',
        description: currentlyCompleted ? 'Chapitre marqué comme non terminé' : 'Chapitre terminé !',
      });
    } catch (error) {
      console.error('Erreur:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour la progression',
        variant: 'destructive',
      });
    } finally {
      setMarkingComplete(null);
    }
  };

  const navigateToChapter = (direction: 'prev' | 'next') => {
    if (!course || !selectedChapter) return;

    const unlockedChapters = (course.chapters || []).filter(c => !c.locked);
    const currentIndex = unlockedChapters.findIndex(c => c.id === selectedChapter.id);

    if (direction === 'prev' && currentIndex > 0) {
      const chapter = unlockedChapters[currentIndex - 1];
      setSelectedChapter(chapter);
      if (chapter.lessons && chapter.lessons.length > 0) {
        setSelectedLesson(chapter.lessons[0]);
      } else {
        setSelectedLesson(null);
      }
      setActiveTab('description');
    } else if (direction === 'next' && currentIndex < unlockedChapters.length - 1) {
      const chapter = unlockedChapters[currentIndex + 1];
      setSelectedChapter(chapter);
      if (chapter.lessons && chapter.lessons.length > 0) {
        setSelectedLesson(chapter.lessons[0]);
      } else {
        setSelectedLesson(null);
      }
      setActiveTab('description');
    }
  };

  const canNavigate = (direction: 'prev' | 'next') => {
    if (!course || !selectedChapter) return false;

    const unlockedChapters = (course.chapters || []).filter(c => !c.locked);
    const currentIndex = unlockedChapters.findIndex(c => c.id === selectedChapter.id);

    if (direction === 'prev') return currentIndex > 0;
    return currentIndex < unlockedChapters.length - 1;
  };

  // Video player functions
  const getVideoType = (url: string): 'bunny-stream' | 'bunny-cdn' | 'youtube' | 'vimeo' | 'direct' => {
    if (!url) return 'direct';
    // Bunny Stream embed or play URLs
    if (url.includes('iframe.mediadelivery.net') || url.includes('video.bunnycdn.com')) {
      return 'bunny-stream';
    }
    // Bunny CDN direct video URLs (HLS streams or direct files)
    if (url.includes('.b-cdn.net') || url.includes('vz-') && url.includes('.b-cdn.net')) {
      return 'bunny-cdn';
    }
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return 'youtube';
    }
    if (url.includes('vimeo.com') || url.includes('player.vimeo.com')) {
      return 'vimeo';
    }
    return 'direct';
  };

  const getBunnyEmbedUrl = (url: string): string => {
    // Already an embed URL - just ensure proper params
    if (url.includes('iframe.mediadelivery.net/embed/')) {
      // Add responsive and preload params if not present
      const separator = url.includes('?') ? '&' : '?';
      if (!url.includes('responsive=true')) {
        return `${url}${separator}responsive=true&preload=metadata`;
      }
      return url;
    }

    // Convert video.bunnycdn.com/play/ to embed format
    if (url.includes('video.bunnycdn.com/play/')) {
      const parts = url.split('video.bunnycdn.com/play/')[1];
      if (parts) {
        return `https://iframe.mediadelivery.net/embed/${parts}?responsive=true&preload=metadata`;
      }
    }

    // Handle Bunny CDN direct links (vz-xxx.b-cdn.net format) 
    // These need to be converted to embed format using library ID and video ID
    const vzMatch = url.match(/vz-([a-zA-Z0-9]+)\.b-cdn\.net\/([a-zA-Z0-9-]+)/);
    if (vzMatch) {
      const [, pullZone, videoId] = vzMatch;
      // Note: This requires knowing the library ID - the URL structure is different
      // For now, return the direct URL and use native video player
      return url;
    }

    return url;
  };

  const getYouTubeEmbedUrl = (url: string): string => {
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  const getVimeoEmbedUrl = (url: string): string => {
    if (url.includes('player.vimeo.com/video/')) {
      return url;
    }
    const match = url.match(/vimeo\.com\/(\d+)/);
    if (match) {
      return `https://player.vimeo.com/video/${match[1]}`;
    }
    return url;
  };

  // Count total chapters
  const getTotalChapters = () => {
    return course?.chapters?.length || 0;
  };

  // Get total duration
  const getTotalDuration = () => {
    return course?.durationHours || 0;
  };

  // Check if current lesson is the last lesson of the chapter
  // Quiz IA and Voice Quiz should only be available on the last lesson
  const isLastLesson = (): boolean => {
    if (!selectedChapter) return false;

    // If chapter has no lessons, allow quiz (single content chapter)
    if (!selectedChapter.lessons || selectedChapter.lessons.length === 0) {
      return true;
    }

    // If chapter has only one lesson, allow quiz
    if (selectedChapter.lessons.length === 1) {
      return true;
    }

    // If no lesson selected, check if we're viewing the chapter directly
    if (!selectedLesson) {
      return false;
    }

    // Check if current lesson is the last one
    const lastLesson = selectedChapter.lessons[selectedChapter.lessons.length - 1];
    return selectedLesson.id === lastLesson.id;
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[var(--cream)] flex items-center justify-center px-4">
        <div className="text-center">
          {loadingTimedOut ? (
            <>
              <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-[var(--cream-deep)] flex items-center justify-center">
                <Play className="w-9 h-9 text-[var(--ink-soft)]" />
              </div>
              <p className="font-display text-xl font-bold text-[var(--ink)] mb-1">Le chargement prend plus de temps que prévu</p>
              <p className="text-[var(--ink-soft)] text-sm mb-6">Le serveur est peut-être en cours de démarrage</p>
              <PressButton onClick={() => loadCourse(Number(courseId))}>Réessayer</PressButton>
            </>
          ) : (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 border-4 border-[var(--gold-soft)] rounded-full" />
                <div className="w-20 h-20 border-4 border-[var(--gold)] border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-8 h-8 text-[var(--gold-deep)]" />
                </div>
              </div>
              <p className="font-display text-xl font-bold text-[var(--ink)]">Chargement du cours...</p>
              <p className="text-[var(--ink-soft)] text-sm mt-1">Préparation de votre expérience d'apprentissage</p>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[var(--cream)] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-[var(--cream-deep)] flex items-center justify-center">
            <BookOpen className="h-10 w-10 text-[var(--ink-soft)]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[var(--ink)] mb-5">Cours introuvable</h2>
          <PressButton tone="white" onClick={() => navigate('/courses')}>
            Retour aux cours
            <ArrowRight className="h-4 w-4" />
          </PressButton>
        </div>
      </div>
    );
  }

  // When this course has no chapter/lesson videos at all (e.g. "Communication
  // Professionnelle"), show a representative illustration instead of the
  // "Aucune vidéo" placeholder on every chapter.
  const courseHasNoVideos = (course.chapters || []).every(
    (c) => !c.videoUrl && (c.lessons || []).every((l) => !l.videoUrl)
  );

  // Chapters without a video but with an AI voice tutor open on a "start with the tutor" call to action.
  // Labels are in Arabic for courses explained in Arabic ("en", "fr-ar"), in French otherwise.
  const explainsInArabic = explainsInArabicLang(course.language);
  const tutorCta = (chapter: StudentChapterDTO) => {
    const learn = chapter.writtenQuiz === false;
    if (explainsInArabic) {
      return {
        title: learn ? 'ابدأ التعلّم مع المدرّب الذكي' : 'ابدأ التدريب مع المدرّب الذكي',
        subtitle: learn ? 'استمع إلى الشرح، ثم كرّر كل عبارة بصوتك.' : 'طبّق ما تعلّمته في محادثة حقيقية.',
        button: learn ? 'ابدأ الآن' : 'ابدأ التدريب',
        dir: 'rtl' as const,
      };
    }
    return {
      title: learn ? 'Apprendre avec le tuteur IA' : "S'entraîner avec le tuteur IA",
      subtitle: learn ? 'Écoute, répète et parle à voix haute.' : 'Mets en pratique ce que tu as appris.',
      button: 'Commencer',
      dir: 'ltr' as const,
    };
  };
  const startWithTutor = () => {
    setActiveTab('voice-quiz');
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  // Calculate progress
  const completedChapters = (course.chapters || []).filter(c => c.completed).length;
  const totalChapters = (course.chapters || []).length;
  const progressPercent = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;
  const hasLocked = (course.chapters || []).some(c => c.locked);
  const courseHasTutor = (course.chapters || []).some(c => c.hasVoiceTutor);
  const totalHours = getTotalDuration();

  const tabClass =
    'rounded-full px-4 py-2 text-sm font-bold text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)] data-[state=active]:bg-[var(--ink)] data-[state=active]:text-white data-[state=active]:shadow-none';
  const resourceRow =
    'flex items-center gap-4 p-4 rounded-2xl bg-[var(--cream)] border border-[var(--line)] hover:border-[var(--gold)] hover:bg-white transition-colors group';

  return (
    <div dir="ltr" className="min-h-[calc(100vh-64px)] bg-[var(--cream)] text-[var(--ink)]">
      {/* Course bar */}
      <div className="border-b border-[var(--line)] bg-white/70">
        <div className="mx-auto max-w-[1400px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg leading-tight truncate"><bdi>{course.name}</bdi></h1>
            <div className="mt-0.5 flex items-center gap-3 text-xs text-[var(--ink-soft)]">
              <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{totalChapters} chapitres</span>
              {totalHours > 0 && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{totalHours}h</span>}
            </div>
            {(course.explanation === 'ar' || course.explanation === 'fr') && (
              <ExplanationSwitch compact courseId={course.id} value={course.explanation}
                onChanged={() => loadCourse(course.id, true)} className="mt-2 md:hidden" />
            )}
          </div>
          {(course.explanation === 'ar' || course.explanation === 'fr') && (
            <ExplanationSwitch compact courseId={course.id} value={course.explanation}
              onChanged={() => loadCourse(course.id, true)} className="hidden md:inline-flex" />
          )}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-3 rounded-full bg-[var(--cream)] border border-[var(--line)] px-4 py-1.5">
              <div className="leading-tight">
                <p className="text-[11px] text-[var(--ink-soft)]">Progression</p>
                <p className="text-sm font-bold">{Math.round(progressPercent)}%</p>
              </div>
              <div className="w-24 h-2 rounded-full bg-[var(--cream-deep)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--mint)] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            {hasLocked && (
              <Link to="/premium-plans" className={pressClass('gold', 'sm')}>
                <Crown className="h-4 w-4" />
                Premium
              </Link>
            )}
            <button type="button" onClick={() => navigate('/courses')} className={pressClass('white', 'sm')}>
              Retour
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] flex flex-col lg:flex-row gap-6 px-4 py-6">
        {/* Main Content - Video & Details */}
        <div className="flex-1 min-w-0 order-1">
          {selectedChapter ? (
            <div>
              {/* Chapter Header */}
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <Pill tone="gold">
                    Chapitre {(course.chapters || []).findIndex(c => c.id === selectedChapter.id) + 1}
                  </Pill>
                  {selectedChapter.completed && (
                    <Pill tone="mint"><CheckCircle className="w-3 h-3" />Terminé</Pill>
                  )}
                </div>
                <h2 className="font-display text-2xl md:text-3xl font-bold leading-tight mb-1">
                  <ChapterTitle title={selectedChapter.title} subClassName="text-base font-medium text-[var(--ink-soft)] mt-1" />
                </h2>
                {/* The lesson title only adds something when the chapter has several lessons */}
                {selectedLesson && (selectedChapter.lessons?.length ?? 0) > 1 && (
                  <p dir="auto" className="text-lg text-[var(--brand)] font-semibold mb-1">{selectedLesson.title}</p>
                )}
                {!!selectedChapter.duration && (
                  <p className="text-[var(--ink-soft)] text-sm flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {selectedChapter.duration} minutes
                  </p>
                )}
              </div>

              {/* Lesson Selector - if chapter has multiple lessons */}
              {selectedChapter.lessons && selectedChapter.lessons.length > 1 && (
                <div className="mb-5 p-4 rounded-3xl bg-white border border-[var(--line)]">
                  <p className="text-sm text-[var(--ink-soft)] mb-3 font-semibold">Leçons du chapitre :</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedChapter.lessons.map((lesson, index) => (
                      <button
                        key={lesson.id}
                        onClick={() => handleLessonClick(lesson)}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${selectedLesson?.id === lesson.id
                          ? 'bg-[var(--ink)] text-white'
                          : 'bg-[var(--cream)] text-[var(--ink-soft)] border border-[var(--line)] hover:text-[var(--ink)]'
                          }`}
                      >
                        <span className="flex items-center gap-2">
                          {lesson.videoUrl && <Play className="w-3 h-3" />}
                          Leçon {index + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Video Player - stays on a dark panel */}
              {getCurrentVideoUrl() && (
                <div className="relative rounded-[28px] overflow-hidden bg-[var(--ink)] mb-5 shadow-[0_24px_60px_-30px_rgba(29,42,58,0.6)]">
                  <div className="relative aspect-video w-full">
                    {getVideoType(getCurrentVideoUrl()!) === 'bunny-stream' ? (
                      <iframe
                        src={getBunnyEmbedUrl(getCurrentVideoUrl()!)}
                        title={getCurrentTitle()}
                        className="w-full h-full border-0"
                        style={{ border: 'none' }}
                        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    ) : getVideoType(getCurrentVideoUrl()!) === 'bunny-cdn' ? (
                      // HLS streams from Bunny CDN (.m3u8)
                      <HLSVideoPlayer
                        src={getCurrentVideoUrl()!}
                        title={getCurrentTitle()}
                        className="w-full h-full"
                      />
                    ) : getVideoType(getCurrentVideoUrl()!) === 'youtube' ? (
                      <iframe
                        src={getYouTubeEmbedUrl(getCurrentVideoUrl()!)}
                        title={getCurrentTitle()}
                        className="w-full h-full border-0"
                        style={{ border: 'none' }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : getVideoType(getCurrentVideoUrl()!) === 'vimeo' ? (
                      <iframe
                        src={getVimeoEmbedUrl(getCurrentVideoUrl()!)}
                        title={getCurrentTitle()}
                        className="w-full h-full border-0"
                        style={{ border: 'none' }}
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={getCurrentVideoUrl()!}
                        title={getCurrentTitle()}
                        className="w-full h-full"
                        controls
                        controlsList="nodownload"
                        playsInline
                      >
                        Votre navigateur ne supporte pas la lecture vidéo.
                      </video>
                    )}
                  </div>
                </div>
              )}

              {/* No video: tutor call to action, illustration for video-less courses, or a neutral placeholder */}
              {!getCurrentVideoUrl() && (
                selectedChapter.hasVoiceTutor && !selectedChapter.locked && isLastLesson() ? (
                  (() => {
                    const cta = tutorCta(selectedChapter);
                    return (
                      <div className="relative rounded-[28px] overflow-hidden mb-5 border border-[var(--line)] bg-gradient-to-br from-[var(--gold-soft)] via-white to-[var(--brand-soft)]">
                        <div className="blob absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[color-mix(in_srgb,var(--gold)_25%,transparent)]" />
                        <div className="blob absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[color-mix(in_srgb,var(--brand)_15%,transparent)]" />
                        <div dir={cta.dir} className="relative min-h-[260px] sm:aspect-video w-full flex flex-col items-center justify-center text-center px-6 py-10">
                          <button
                            type="button"
                            onClick={startWithTutor}
                            aria-label={cta.title}
                            className="btn-press group relative mb-5 w-24 h-24 rounded-full bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[color-mix(in_srgb,var(--gold)_40%,transparent)]"
                          >
                            <span className="absolute inset-0 rounded-full bg-[color-mix(in_srgb,var(--gold)_50%,transparent)] animate-ping opacity-40" />
                            <Mic className="relative h-10 w-10" />
                          </button>
                          <h3 className="font-display text-xl md:text-2xl font-bold mb-1">{cta.title}</h3>
                          <p className="text-[var(--ink-soft)] mb-5 max-w-md">{cta.subtitle}</p>
                          <PressButton tone="ink" onClick={startWithTutor} className="px-8">
                            {cta.button}
                          </PressButton>
                        </div>
                      </div>
                    );
                  })()
                ) : courseHasNoVideos ? (
                  <div className="relative rounded-[28px] overflow-hidden mb-5 border border-[var(--line)]">
                    <img
                      src={communicationProImage}
                      alt={`Illustration — ${selectedChapter.title}`}
                      className="relative w-full aspect-video object-cover"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full rounded-[28px] bg-white mb-5 flex items-center justify-center border border-[var(--line)]">
                    <div className="text-center px-4">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--cream-deep)] flex items-center justify-center">
                        <Video className="h-8 w-8 text-[var(--ink-soft)]" />
                      </div>
                      <p className="font-semibold">Aucune vidéo pour ce contenu</p>
                      <p className="text-[var(--ink-soft)] text-sm mt-1">Consultez les ressources ci-dessous</p>
                    </div>
                  </div>
                )
              )}

              {/* Navigation Buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6 sm:flex sm:justify-between sm:items-center">
                <button
                  type="button"
                  onClick={() => navigateToChapter('next')}
                  disabled={!canNavigate('next')}
                  className={`${pressClass('white', 'sm')} whitespace-nowrap px-3 text-[13px] sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <ArrowRight className="h-4 w-4" />
                  Chapitre suivant
                </button>

                {/* Marquer comme lu - shown only on last lesson or single-content chapters */}
                {selectedChapter && !selectedChapter.locked && isLastLesson() && (
                  <button
                    type="button"
                    onClick={() => handleMarkChapterComplete(selectedChapter.id, selectedChapter.completed)}
                    disabled={markingComplete === selectedChapter.id}
                    className={`${pressClass(selectedChapter.completed ? 'white' : 'mint', 'sm')} px-5 disabled:opacity-60 col-span-2 order-first sm:order-none`}
                  >
                    {markingComplete === selectedChapter.id ? (
                      <>
                        <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        Mise à jour...
                      </>
                    ) : selectedChapter.completed ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-[var(--mint)]" />
                        Marquer comme non lu
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Marquer comme lu
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigateToChapter('prev')}
                  disabled={!canNavigate('prev')}
                  className={`${pressClass('white', 'sm')} whitespace-nowrap px-3 text-[13px] sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  Chapitre précédent
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>

              {/* Content Tabs */}
              <div ref={tabsRef} className="rounded-[28px] bg-white border border-[var(--line)] overflow-hidden scroll-mt-20">
                <Tabs key={`tabs-${selectedChapter.id}`} value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <div className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--cream)_60%,transparent)] p-2 overflow-x-auto">
                    <TabsList className="h-auto bg-transparent p-0 gap-1 flex flex-wrap justify-start">
                      <TabsTrigger value="description" className={tabClass}>
                        <FileText className="w-4 h-4 mr-1.5" />
                        Description
                      </TabsTrigger>
                      <TabsTrigger value="course" className={tabClass}>
                        <BookOpen className="w-4 h-4 mr-1.5" />
                        Cours
                      </TabsTrigger>
                      <TabsTrigger value="resources" className={tabClass}>
                        <Download className="w-4 h-4 mr-1.5" />
                        Ressources
                      </TabsTrigger>
                      {/* Quiz IA and Voice Quiz - Only show on last lesson of chapter */}
                      {isLastLesson() && (
                        <>
                          {/* Voice-only chapters ("Learn") have no written or spoken quiz */}
                          {selectedChapter.writtenQuiz !== false && (
                            <>
                              <TabsTrigger value="quiz" className={tabClass}>
                                <Sparkles className="w-4 h-4 mr-1.5" />
                                Exercice
                              </TabsTrigger>
                              <TabsTrigger value="vocal-exercise" className={tabClass}>
                                <Mic className="w-4 h-4 mr-1.5" />
                                ExerciceParVocale
                              </TabsTrigger>
                            </>
                          )}
                          <TabsTrigger value="voice-quiz" className={tabClass}>
                            <Mic className="w-4 h-4 mr-1.5" />
                            Communication
                          </TabsTrigger>
                        </>
                      )}
                    </TabsList>
                  </div>

                  <div className="p-4 sm:p-6">
                    <TabsContent value="description" className="mt-0">
                      <div className="prose max-w-none">
                        {selectedChapter.description ? (
                          <MixedText as="p" dir={dirOf(selectedChapter.description)} text={selectedChapter.description} className="text-[var(--ink)] leading-relaxed" />
                        ) : (
                          <p className="text-[var(--ink-soft)]">Aucune description disponible pour ce chapitre.</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="course" className="mt-0">
                      <div className="prose max-w-none">
                        {selectedChapter.content ? (
                          <div dangerouslySetInnerHTML={{ __html: selectedChapter.content }} className="text-[var(--ink)]" />
                        ) : (
                          <div className="text-center py-8">
                            <BookOpen className="w-12 h-12 text-[var(--line)] mx-auto mb-3" />
                            <p className="text-[var(--ink-soft)]">Aucun contenu de cours disponible.</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="resources" className="mt-0">
                      <div className="space-y-3">
                        {selectedLesson?.pdfUrl && (
                          <a href={selectedLesson.pdfUrl} target="_blank" rel="noopener noreferrer" className={resourceRow}>
                            <div className="p-3 rounded-2xl bg-[var(--coral-soft)] text-[var(--coral)]"><FileText className="h-6 w-6" /></div>
                            <div className="flex-1">
                              <p className="font-bold">Document PDF - Leçon</p>
                              <p className="text-sm text-[var(--ink-soft)]">Support de la leçon à télécharger</p>
                            </div>
                            <Download className="h-5 w-5 text-[var(--ink-soft)] group-hover:text-[var(--ink)]" />
                          </a>
                        )}
                        {selectedLesson?.audioUrl && (
                          <a href={selectedLesson.audioUrl} target="_blank" rel="noopener noreferrer" className={resourceRow}>
                            <div className="p-3 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]"><Headphones className="h-6 w-6" /></div>
                            <div className="flex-1">
                              <p className="font-bold">Audio - Leçon</p>
                              <p className="text-sm text-[var(--ink-soft)]">Écoutez la leçon en audio</p>
                            </div>
                            <Download className="h-5 w-5 text-[var(--ink-soft)] group-hover:text-[var(--ink)]" />
                          </a>
                        )}
                        {selectedChapter.pdfUrl && (
                          <a href={selectedChapter.pdfUrl} target="_blank" rel="noopener noreferrer" className={resourceRow}>
                            <div className="p-3 rounded-2xl bg-[var(--coral-soft)] text-[var(--coral)]"><FileText className="h-6 w-6" /></div>
                            <div className="flex-1">
                              <p className="font-bold">Document PDF - Chapitre</p>
                              <p className="text-sm text-[var(--ink-soft)]">Support de cours à télécharger</p>
                            </div>
                            <Download className="h-5 w-5 text-[var(--ink-soft)] group-hover:text-[var(--ink)]" />
                          </a>
                        )}
                        {selectedChapter.audioUrl && (
                          <a href={selectedChapter.audioUrl} target="_blank" rel="noopener noreferrer" className={resourceRow}>
                            <div className="p-3 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]"><Headphones className="h-6 w-6" /></div>
                            <div className="flex-1">
                              <p className="font-bold">Audio - Chapitre</p>
                              <p className="text-sm text-[var(--ink-soft)]">Écoutez le cours en audio</p>
                            </div>
                            <Download className="h-5 w-5 text-[var(--ink-soft)] group-hover:text-[var(--ink)]" />
                          </a>
                        )}
                        {!selectedChapter.pdfUrl && !selectedChapter.audioUrl && !selectedLesson?.pdfUrl && !selectedLesson?.audioUrl && (
                          <div className="text-center py-10">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--cream-deep)] flex items-center justify-center">
                              <FileText className="h-8 w-8 text-[var(--ink-soft)]" />
                            </div>
                            <p className="font-semibold">Aucune ressource disponible</p>
                            <p className="text-[var(--ink-soft)] text-sm mt-1">Ce contenu ne contient pas de fichiers téléchargeables</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    {/* Quiz IA Tab - Only on last lesson */}
                    {isLastLesson() && selectedChapter.writtenQuiz !== false && (
                      <TabsContent value="quiz" className="mt-0">
                        <ChapterQuiz
                          key={`quiz-${selectedChapter.id}`}
                          language={course?.language}
                          chapterId={selectedChapter.id}
                          chapterTitle={selectedChapter.title}
                          thematicGroup={Math.min(Math.max(Math.ceil((selectedChapter.orderIndex || 1) / 5), 1), 6)}
                        />
                      </TabsContent>
                    )}

                    {/* Vocal Exercise Tab - Only on last lesson */}
                    {isLastLesson() && selectedChapter.writtenQuiz !== false && (
                      <TabsContent value="vocal-exercise" className="mt-0">
                        <VocalExercise
                          key={`vocal-${selectedChapter.id}`}
                          language={course?.language}
                          chapterId={selectedChapter.id}
                          chapterTitle={selectedChapter.title}
                          thematicGroup={Math.min(Math.max(Math.ceil((selectedChapter.orderIndex || 1) / 5), 1), 6)}
                        />
                      </TabsContent>
                    )}

                    {/* Voice Quiz Tab - Only on last lesson */}
                    {isLastLesson() && (
                      <TabsContent value="voice-quiz" className="mt-0">
                        <VoiceQuiz
                          key={`voice-${selectedChapter.id}`}
                          language={course?.language}
                          chapterId={selectedChapter.id}
                          chapterTitle={selectedChapter.title}
                          thematicGroup={Math.min(Math.max(Math.ceil((selectedChapter.orderIndex || 1) / 5), 1), 6)}
                        />
                      </TabsContent>
                    )}
                  </div>
                </Tabs>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[50vh]">
              <div className="text-center p-8">
                <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-[var(--gold-soft)] flex items-center justify-center">
                  <Play className="h-10 w-10 text-[var(--gold-deep)]" />
                </div>
                <h3 className="font-display text-2xl font-bold mb-2">Sélectionnez un chapitre</h3>
                <p className="text-[var(--ink-soft)] max-w-sm mx-auto">
                  Choisissez un chapitre dans le menu à droite pour commencer votre apprentissage
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - progress + chapters */}
        <aside className="w-full lg:w-[360px] shrink-0 order-2 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] flex flex-col gap-4">
          {/* Progress card */}
          <div className="rounded-[28px] bg-white border border-[var(--line)] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[var(--gold-soft)] text-[var(--gold-deep)] flex items-center justify-center">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-[var(--ink-soft)]">Votre progression</p>
                  <p className="font-display text-xl font-bold">{completedChapters}/{totalChapters}</p>
                </div>
              </div>
              <p className="font-display text-2xl font-bold text-[var(--mint)]">{Math.round(progressPercent)}%</p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-[var(--cream-deep)] overflow-hidden">
              <div className="h-full rounded-full bg-[var(--mint)] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          {/* Chapters list */}
          <div className="rounded-[28px] bg-white border border-[var(--line)] p-2 lg:overflow-y-auto lg:min-h-0">
            {(course.chapters || []).map((chapter, chapterIndex) => {
              const active = selectedChapter?.id === chapter.id;
              return (
                <button
                  type="button"
                  key={chapter.id}
                  onClick={() => handleChapterClick(chapter)}
                  aria-current={active ? 'true' : undefined}
                  className={`w-full text-left mb-1 last:mb-0 rounded-2xl p-3 flex items-center gap-3 transition-colors ${chapter.locked
                    ? 'opacity-55 hover:bg-[var(--cream)]'
                    : active
                      ? 'bg-[var(--gold-soft)] ring-2 ring-[var(--gold)]'
                      : 'hover:bg-[var(--cream)]'
                    }`}
                >
                  <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${chapter.locked
                    ? 'bg-[var(--cream-deep)] text-[var(--ink-soft)]'
                    : chapter.completed
                      ? 'bg-[var(--mint-soft)] text-[var(--mint)]'
                      : active
                        ? 'bg-[var(--gold)] text-[var(--ink)]'
                        : 'bg-[var(--cream)] text-[var(--ink-soft)]'
                    }`}>
                    {chapter.locked ? (
                      <Lock className="h-4 w-4" />
                    ) : chapter.completed ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : active ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-[var(--ink-soft)]">Chapitre {chapterIndex + 1}</span>
                      {chapter.completed && (
                        <span className="rounded-full bg-[var(--mint-soft)] text-[var(--mint)] text-[10px] font-bold px-2 py-0.5">Terminé</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm min-w-0">
                      <ChapterTitle title={chapter.title} truncate />
                    </h3>
                    {!!chapter.duration && (
                      <p className="text-xs text-[var(--ink-soft)] mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {chapter.duration} min
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    {chapter.videoUrl && <Video className="h-3.5 w-3.5 text-[var(--brand)]" />}
                    {chapter.pdfUrl && <FileText className="h-3.5 w-3.5 text-[var(--coral)]" />}
                    {chapter.audioUrl && <Headphones className="h-3.5 w-3.5 text-[var(--brand)]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Premium upgrade */}
          {hasLocked && (
            <Link to="/premium-plans" className="block rounded-[28px] bg-[var(--ink)] text-white p-5 hover:bg-[#26364a] transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold">Contenu Premium</p>
                  <p className="text-xs text-white/70">Débloquez tous les chapitres</p>
                </div>
              </div>
            </Link>
          )}

          {/* AI tutor card: only for courses that really have it */}
          {courseHasTutor && (
            <div dir="rtl" className="rounded-[28px] bg-[var(--brand-soft)] p-5 flex items-center gap-3">
              <img src="/landing/hero-poster.webp" alt="الأستاذ أنس" className="w-14 h-14 rounded-2xl object-cover object-top shrink-0 bg-white" />
              <div>
                <p className="font-bold">الأستاذ أنس</p>
                <p className="text-xs text-[var(--ink-soft)]">مدرّبك الذكي: يشرح لك ويحاورك بالصوت.</p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
