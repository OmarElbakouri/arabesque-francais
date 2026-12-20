import { useQuery } from '@tanstack/react-query';
import type { Lang } from './copy';

export type Taught = 'en' | 'fr';
export type Goal = 'daily' | 'work' | 'basics';

export interface LandingCourse {
  key: string;           // cover file name: the same on every environment, unlike course ids
  id?: number;           // course id on the environment the page talks to (from the live catalogue)
  taught: Taught;
  cover: string;
  chapters: number;
  levels?: string;
  arabic?: boolean;      // lessons explained in Arabic (all English courses, and the French daily course)
  name: Record<Lang, string>;
}

const cover = (key: string) => `/course-covers/${key}.jpg`;

/** Presentation for the known courses. Ids and chapter counts come from the live catalogue; these are the fallback. */
const KNOWN: LandingCourse[] = [
  { key: 'english-daily-communication', id: 18, arabic: true, taught: 'en', cover: cover('english-daily-communication'), chapters: 40, levels: 'A1 → B1',
    name: { ar: 'التواصل اليومي بالإنجليزية', fr: 'Anglais du quotidien', en: 'English Daily Communication' } },
  { key: 'english-grammar', id: 20, arabic: true, taught: 'en', cover: cover('english-grammar'), chapters: 55, levels: 'A1 → B1',
    name: { ar: 'قواعد الإنجليزية للمبتدئين', fr: 'Grammaire anglaise pour débutants', en: 'English Grammar for Beginners' } },
  { key: 'english-professional-communication', id: 17, arabic: true, taught: 'en', cover: cover('english-professional-communication'), chapters: 20,
    name: { ar: 'التواصل المهني بالإنجليزية', fr: 'Anglais professionnel', en: 'English Professional Communication' } },
  { key: 'communication-journaliere', id: 19, arabic: true, taught: 'fr', cover: cover('communication-journaliere'), chapters: 40, levels: 'A1 → B1',
    name: { ar: 'التواصل اليومي بالفرنسية', fr: 'Communication journalière', en: 'Everyday French' } },
  { key: 'communication-professionnelle', id: 15, taught: 'fr', cover: cover('communication-professionnelle'), chapters: 20,
    name: { ar: 'التواصل المهني بالفرنسية', fr: 'Communication professionnelle', en: 'Professional French' } },
  { key: 'cours-francais', id: 1, taught: 'fr', cover: cover('cours-francais'), chapters: 61,
    name: { ar: 'دروس اللغة الفرنسية', fr: 'Cours de français', en: 'French Lessons' } },
];

/** The landing's presentation of a course (names, levels, taught language), found by its cover path. */
export function presentationFor(imageUrl: string | null | undefined): LandingCourse | undefined {
  return imageUrl ? KNOWN.find(k => k.cover === imageUrl) : undefined;
}

/** Last course the student opened (/learn/:id), for the "continue" card on the courses page. */
export const LAST_COURSE_KEY = 'bclt_last_course';
export function rememberLastCourse(courseId: number) {
  try { localStorage.setItem(LAST_COURSE_KEY, String(courseId)); } catch { /* private mode */ }
}
export function lastCourseId(): number | null {
  try { const v = Number(localStorage.getItem(LAST_COURSE_KEY)); return Number.isFinite(v) && v > 0 ? v : null; } catch { return null; }
}

/** Placement quiz: language + goal → course key. */
export const RECOMMEND: Record<Taught, Record<Goal, string>> = {
  en: { daily: 'english-daily-communication', work: 'english-professional-communication', basics: 'english-grammar' },
  fr: { daily: 'communication-journaliere', work: 'communication-professionnelle', basics: 'cours-francais' },
};

interface CatalogCourse { id: number; name: string; language: string | null; imageUrl: string | null; chapters: number }

const API = import.meta.env.VITE_API_URL || 'https://bclt-academy-backend.onrender.com/api';

/** Live published courses merged into the known presentation; unknown new courses are appended with their own name. */
export function mergeCatalog(live: CatalogCourse[] | undefined): LandingCourse[] {
  if (!live?.length) return KNOWN;
  const byCover = new Map(live.filter(c => c.imageUrl).map(c => [c.imageUrl!, c]));
  const known = KNOWN.flatMap(k => {
    const match = byCover.get(k.cover);
    return match ? [{ ...k, id: match.id, chapters: match.chapters }] : [];
  });
  const extra = live
    .filter(c => !KNOWN.some(k => k.cover === c.imageUrl) && c.chapters > 0)
    .map<LandingCourse>(c => ({
      key: `course-${c.id}`, id: c.id, taught: c.language === 'en' ? 'en' : 'fr', cover: c.imageUrl ?? '/placeholder.svg',
      chapters: c.chapters, name: { ar: c.name, fr: c.name, en: c.name },
    }));
  return [...known, ...extra];
}

/** The catalogue as the landing page shows it: static first paint, then live data (cached by the browser for 10 min). */
export function useCatalog(): LandingCourse[] {
  const { data } = useQuery({
    queryKey: ['public-catalog'],
    queryFn: async (): Promise<CatalogCourse[]> => {
      const response = await fetch(`${API}/public/catalog`);
      if (!response.ok) throw new Error(`catalog ${response.status}`);
      return response.json();
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
  return mergeCatalog(data);
}

export const totalLessons = (courses: LandingCourse[]) => courses.reduce((sum, c) => sum + c.chapters, 0);

/** Remembered for after sign-up (read by nothing yet; a later step can open this course first). */
export const RECOMMENDED_KEY = 'bclt_recommended_course';
export function rememberCourse(course: LandingCourse) {
  if (course.id === undefined) return;
  try { localStorage.setItem(RECOMMENDED_KEY, String(course.id)); } catch { /* private mode */ }
}
