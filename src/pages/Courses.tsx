import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, BookOpen, ArrowLeft, PlayCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { courseService, CoursePublic, type CourseProgressDTO } from '@/services/courseService';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import { SecureImage } from '@/components/SecureImage';
import { InstallBanner } from '@/components/InstallBanner';
import { BrandPage, Pill, PressButton, pressClass } from '@/components/brand/brand';
import { rise } from '@/pages/landing/motion';
import { lastCourseId, presentationFor } from '@/pages/landing/data';

const LEVEL_ICON: Record<string, string> = { 'Débutant': '🌱', 'Intermédiaire': '🚀', 'Avancé': '👑' };

/** Arabic name (as on the landing) with the course's own name under it; unknown courses keep their own name. */
function courseNames(course: CoursePublic) {
  const p = presentationFor(course.imageUrl);
  return { title: p?.name.ar ?? course.name, original: p ? course.name : undefined, levels: p?.levels, taught: p?.taught ?? (course.language === 'en' ? 'en' : 'fr') };
}

export default function Courses() {
  const { toast } = useToast();
  const user = useAuthStore(s => s.user);
  const [courses, setCourses] = useState<CoursePublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [niveauFilter, setNiveauFilter] = useState('all');
  const [lastId] = useState(lastCourseId);
  const [lastProgress, setLastProgress] = useState<CourseProgressDTO | null>(null);

  useEffect(() => {
    // Clean up orientation result from sessionStorage (no longer needed)
    sessionStorage.removeItem('orientationResult');
    loadCourses();
  }, []);

  // Progress of the last course opened, for the "continue" card (silently skipped if it fails).
  useEffect(() => {
    if (!lastId) return;
    courseService.getCourseProgress(lastId).then(setLastProgress).catch(() => setLastProgress(null));
  }, [lastId]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const data = await courseService.getPublicCourses();
      setCourses(data);
    } catch (error) {
      console.error('Erreur lors du chargement des cours:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les cours',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const query = searchTerm.trim().toLowerCase();
  const filteredCourses = courses.filter(course => {
    const names = courseNames(course);
    const matchesSearch = !query || [course.name, course.description, names.title].some(v => (v ?? '').toLowerCase().includes(query));
    const matchesNiveau = niveauFilter === 'all' || course.level === niveauFilter;
    return matchesSearch && matchesNiveau;
  });

  // Only a course that is still in the student's list (an English-track student never sees a French "continue").
  const lastCourse = lastId ? courses.find(c => c.id === lastId) : undefined;
  const lastPercent = Math.round(lastProgress?.progressPercentage ?? 0);

  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-5 sm:pt-12">
        <InstallBanner />

        {/* Welcome */}
        <motion.div {...rise}>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            مرحبًا{user?.prenom ? `، ${user.prenom}` : ''} 👋
          </h1>
          <p className="mt-2 text-[var(--ink-soft)] sm:text-lg">اختر دورة وتابع التعلّم مع الأستاذ أنس.</p>
        </motion.div>

        {/* Continue where you stopped */}
        {lastCourse && (
          <motion.div {...rise} transition={{ ...rise.transition, delay: .05 }}
            className="mt-6 flex flex-col gap-4 overflow-hidden rounded-[28px] bg-white p-4 ring-1 ring-black/5 sm:flex-row sm:items-center sm:p-5">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-2xl bg-[var(--cream-deep)]">
                {lastCourse.imageUrl && <SecureImage src={lastCourse.imageUrl} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--gold-deep)]">تابع من حيث توقّفت</p>
                <h2 className="font-display truncate text-xl font-bold">{courseNames(lastCourse).title}</h2>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--cream-deep)]">
                    <div className="h-full rounded-full bg-[var(--mint)] transition-all" style={{ width: `${lastPercent}%` }} />
                  </div>
                  <span dir="ltr" className="text-sm font-bold text-[var(--mint-ink)]">{lastPercent}%</span>
                </div>
              </div>
            </div>
            <Link to={`/learn/${lastCourse.id}`} className={`${pressClass('gold')} shrink-0`}>
              <PlayCircle className="h-5 w-5" /> متابعة
            </Link>
          </motion.div>
        )}

        {/* Search + level */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />
            <Input
              placeholder="Rechercher une formation..."
              dir="auto"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 rounded-full border-[var(--line)] bg-white pr-11 shadow-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--gold)_30%,transparent)] focus-visible:ring-offset-0"
            />
          </div>
          <div className="flex items-center gap-3">
            <Select value={niveauFilter} onValueChange={setNiveauFilter} dir="rtl">
              <SelectTrigger dir="ltr" className="h-11 w-48 rounded-full border-[var(--line)] bg-white shadow-none">
                <SelectValue placeholder="Tous les niveaux" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="all">📚 Tous les niveaux</SelectItem>
                <SelectItem value="Débutant">🌱 Débutant</SelectItem>
                <SelectItem value="Intermédiaire">🚀 Intermédiaire</SelectItem>
                <SelectItem value="Avancé">👑 Avancé</SelectItem>
              </SelectContent>
            </Select>
            <Pill tone="plain" dir="ltr" className="h-11 px-4 text-sm">
              Résultats: <span className="text-[var(--ink)]">{filteredCourses.length}</span>
            </Pill>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map(i => (
              <div key={i} className="overflow-hidden rounded-[24px] bg-white ring-1 ring-black/5">
                <div className="aspect-[20/11] animate-pulse bg-[var(--cream-deep)]" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded-full bg-[var(--cream-deep)]" />
                  <div className="h-4 w-1/2 animate-pulse rounded-full bg-[var(--cream-deep)]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filteredCourses.length === 0 && (
          <div className="mt-8 rounded-[28px] bg-white px-6 py-16 text-center ring-1 ring-black/5">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[var(--brand-soft)]">
              <BookOpen className="h-8 w-8 text-[var(--brand)]" />
            </div>
            <h3 className="font-display text-xl font-bold">Aucune formation trouvée</h3>
            <p className="mb-5 mt-1 text-[var(--ink-soft)]">Essayez de modifier vos critères de recherche</p>
            <PressButton tone="white" onClick={() => { setSearchTerm(''); setNiveauFilter('all'); }}>
              Réinitialiser les filtres
            </PressButton>
          </div>
        )}

        {/* Courses */}
        {!loading && filteredCourses.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, i) => {
              const names = courseNames(course);
              return (
                <motion.article key={course.id} {...rise} transition={{ ...rise.transition, delay: Math.min(i, 6) * .05 }}
                  className="group flex flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-black/5 transition-shadow hover:shadow-[0_20px_40px_-20px_rgba(78,106,136,.4)]">
                  <Link to={`/courses/${course.id}`} className="block overflow-hidden" tabIndex={-1} aria-hidden>
                    {course.imageUrl ? (
                      <SecureImage src={course.imageUrl} alt="" className="aspect-[20/11] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    ) : (
                      <div className="grid aspect-[20/11] w-full place-items-center bg-[var(--brand-soft)] text-5xl">{LEVEL_ICON[course.level] ?? '📚'}</div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl font-bold leading-snug">{names.title}</h3>
                    {names.original && <p dir="ltr" className="mt-0.5 text-end text-sm text-[var(--ink-soft)]">{names.original}</p>}
                    {course.description && (
                      <p dir="auto" className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--ink-soft)]">{course.description}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Pill tone="brand">{names.taught === 'en' ? '🇬🇧 English' : '🇫🇷 Français'}</Pill>
                      {names.levels ? <Pill tone="mint" dir="ltr">{names.levels}</Pill> : course.level && <Pill tone="mint" dir="ltr">{LEVEL_ICON[course.level]} {course.level}</Pill>}
                      <Pill tone="gold" dir="ltr">{course.totalChapters} chapitres</Pill>
                    </div>
                    <div className="mt-auto pt-5">
                      <Link to={`/courses/${course.id}`} className={`${pressClass('gold')} w-full`}>
                        <bdi>Découvrir le cours</bdi> <ArrowLeft className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </BrandPage>
  );
}
